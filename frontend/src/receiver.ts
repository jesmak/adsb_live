/** What the card reads from a receiver: its sensors, found through the device, and what their values mean. */
import { FEEDER_CONNECTION, FEEDER_DETAILS, METER_MAX_DBFS, METER_MIN_DBFS, PLATFORM, RECEIVER_MANUFACTURER, SENSORS } from "./const";
import type { SensorKey } from "./const";
import type { HassEntity, HomeAssistant } from "./hass";
import type { StatisticRow } from "./history";
import type { AdsbReceiverCardConfig, FeederConfig } from "./types";

export type Status = "receiving" | "quiet" | "unavailable";
export type FeederState = "ok" | "error" | "unknown";

/** A reading of a sensor, for the curve. Times are milliseconds. */
export interface Point {
    time: number;
    value: number;
    /** The start of the hour the value is the mean of, and the hour's maximum. The present value has neither. */
    hour?: number;
    max?: number;
}

/** The receivers there are, for the picker and the card's first configuration. */
export function receiverDevices(hass: HomeAssistant): string[] {
    const devices = Object.values(hass.entities ?? {})
        .filter((entry) => entry?.platform === PLATFORM && entry.translation_key === "messages_per_second" && entry.device_id)
        .map((entry) => entry?.device_id as string)
        .filter((device) => hass.devices?.[device]?.manufacturer === RECEIVER_MANUFACTURER);
    return [...new Set(devices)];
}

type ReceiverSensors = Partial<Record<SensorKey, string>>;

const sensorsByRegistry = new WeakMap<object, Map<string, ReceiverSensors>>();

/**
 * The receiver's sensors by what they are. A sensor the receiver doesn't have, such as one from a newer version, is left
 * out. They are looked up again only when the entity registry changes, not at every state change.
 */
export function receiverSensors(hass: HomeAssistant, device: string): ReceiverSensors {
    const registry = hass.entities;
    if (!registry) {
        return {};
    }
    let byDevice = sensorsByRegistry.get(registry);
    if (!byDevice) {
        byDevice = new Map();
        sensorsByRegistry.set(registry, byDevice);
    }
    let found = byDevice.get(device);
    if (!found) {
        found = findSensors(hass, device);
        byDevice.set(device, found);
    }
    return found;
}

function findSensors(hass: HomeAssistant, device: string): ReceiverSensors {
    const found: ReceiverSensors = {};
    for (const entry of Object.values(hass.entities ?? {})) {
        const key = entry?.translation_key as SensorKey | undefined;
        if (entry && entry.device_id === device && entry.platform === PLATFORM && key && SENSORS.includes(key)) {
            found[key] = entry.entity_id;
        }
    }
    return found;
}

/**
 * The feeders added to the receiver in the integration, each a device under the receiver's, by name. A feeder without
 * its connection sensor, as one whose sensor is disabled, is left out.
 */
export function integrationFeeders(hass: HomeAssistant, device: string): FeederConfig[] {
    const feeders: FeederConfig[] = [];
    for (const feederDevice of Object.values(hass.devices ?? {})) {
        if (!feederDevice || feederDevice.via_device_id !== device) {
            continue;
        }
        const own = Object.values(hass.entities ?? {}).filter(
            (entry) => entry?.device_id === feederDevice.id && entry.platform === PLATFORM,
        );
        const connection = own.find((entry) => entry?.translation_key === FEEDER_CONNECTION);
        const detail = own.find((entry) => FEEDER_DETAILS.includes(entry?.translation_key ?? ""));
        if (connection) {
            feeders.push({
                entity: connection.entity_id,
                name: feederDevice.name_by_user || feederDevice.name || undefined,
                ...(detail ? { detail: detail.entity_id } : {}),
            });
        }
    }
    return feeders.sort((one, other) => (one.name ?? one.entity).localeCompare(other.name ?? other.entity));
}

/** The integration's feeders first, then those of the card's own configuration that aren't among them. */
export function feederRows(hass: HomeAssistant | undefined, config: AdsbReceiverCardConfig): FeederConfig[] {
    const found = hass ? integrationFeeders(hass, config.device) : [];
    const shown = new Set(found.map((feeder) => feeder.entity));
    return [...found, ...(config.feeders ?? []).filter((feeder) => !shown.has(feeder.entity))];
}

/** The card's title: its own, which may be empty or only spaces for none, or else the receiver's name. */
export function receiverName(hass: HomeAssistant, config: AdsbReceiverCardConfig): string {
    const device = hass.devices?.[config.device];
    return config.title ?? (device?.name_by_user || device?.name || config.device);
}

/** The sensor's number, or null when it has none right now. */
export function valueOf(hass: HomeAssistant, entityId: string | undefined): number | null {
    const state = entityId ? hass.states[entityId]?.state : undefined;
    const value = state === undefined ? Number.NaN : Number.parseFloat(state);
    return Number.isFinite(value) ? value : null;
}

/**
 * Whether the receiver hears anything. An empty sky is the usual reason for no positions, and readsb counts an aircraft
 * it hears without one too, so neither is a fault. Only a positions sensor that is unavailable, or isn't there, makes the
 * receiver unavailable.
 */
export function receiverStatus(hass: HomeAssistant, sensors: Partial<Record<SensorKey, string>>): Status {
    const positions = sensors.positions_per_minute ? hass.states[sensors.positions_per_minute] : undefined;
    if (!positions || positions.state === "unavailable") {
        return "unavailable";
    }
    return (valueOf(hass, sensors.positions_per_minute) ?? 0) > 0 ? "receiving" : "quiet";
}

/** The viewer's language and Home Assistant's number format setting, from the user's profile. */
export interface NumberFormat {
    language: string;
    /** "language", "system", "comma_decimal", "decimal_comma", "space_comma", "quote_decimal" or "none". */
    number_format?: string;
}

/**
 * The locales the number format setting asks for, as Home Assistant's own frontend reads it: `numberFormatToLocale`, except
 * none, which `formatNumberToParts` writes in en-US without grouping.
 */
function numberLocale(format: NumberFormat): string | string[] | undefined {
    switch (format.number_format) {
        case "comma_decimal":
            return ["en-US", "en"];
        case "decimal_comma":
            return ["de", "es", "it"];
        case "space_comma":
            return ["fr", "sv", "cs"];
        case "quote_decimal":
            return ["de-CH"];
        case "none":
            return "en-US";
        case "system":
            return undefined;
        default:
            return format.language;
    }
}

/** The number formatters made so far, as making one costs far more than using it and a redraw writes dozens of numbers. */
const formatters = new Map<string, Intl.NumberFormat>();

/** A number in the viewer's format, with the sensor's own precision when it has one. */
export function formatNumber(value: number, format: NumberFormat, precision?: number): string {
    const key = `${format.language}|${format.number_format}|${precision}`;
    let formatter = formatters.get(key);
    if (!formatter) {
        formatter = new Intl.NumberFormat(numberLocale(format), {
            ...(precision === undefined ? {} : { minimumFractionDigits: precision, maximumFractionDigits: precision }),
            ...(format.number_format === "none" ? { useGrouping: false } : {}),
        });
        formatters.set(key, formatter);
    }
    return formatter.format(value);
}

/** Where noise and signal fall on the meter, as percentages of its width. Without noise the meter has nothing to compare with. */
export function meter(signal: number | null, noise: number | null): { noise: number; signal: number | null } | null {
    if (noise === null) {
        return null;
    }
    return { noise: meterPlace(noise), signal: signal === null ? null : meterPlace(signal) };
}

/** Where a level in dBFS falls on the meter's scale, as a percentage, the same for the meter and each aircraft's signal. */
export function meterPlace(level: number): number {
    return ((Math.min(Math.max(level, METER_MIN_DBFS), METER_MAX_DBFS) - METER_MIN_DBFS) / (METER_MAX_DBFS - METER_MIN_DBFS)) * 100;
}

const UP = ["on", "connected", "online", "ok", "home"];
const DOWN = ["off", "disconnected", "offline", "not_home"];

/**
 * A feeder's dot, and whether it has a problem, which an unavailable or missing entity is too. A problem sensor is on when
 * something is wrong, so it reads the other way. A state that says neither up nor down, as a sensor's count, is unknown.
 */
export function feederState(entity: HassEntity | undefined): FeederState {
    if (!entity || entity.state === "unavailable") {
        return "error";
    }
    const state = entity.state.toLowerCase();
    const inverted = entity.entity_id.startsWith("binary_sensor.") && entity.attributes.device_class === "problem";
    if (UP.includes(state)) {
        return inverted ? "error" : "ok";
    }
    if (DOWN.includes(state)) {
        return inverted ? "ok" : "error";
    }
    return "unknown";
}

const HALF_HOUR = 30 * 60_000;

/**
 * The curve's points: each hour's mean at the middle of its hour, inside the window, and the sensor's present value at
 * the end, so the curve reaches now although the current hour has no statistics yet. The last hour before the window
 * comes first when the recorder has it, as where the line comes in from at the window's start.
 */
export function curvePoints(rows: StatisticRow[], start: number, now: number, current: number | null): Point[] {
    const all = rows
        .filter((row) => typeof row.mean === "number" && row.start <= now)
        .map((row) => ({
            time: Math.min(row.start + HALF_HOUR, now),
            value: row.mean as number,
            hour: row.start,
            ...(typeof row.max === "number" ? { max: row.max } : {}),
        }))
        .sort((one, other) => one.time - other.time);
    const first = all.findIndex((point) => point.time >= start);
    const points: Point[] = first < 0 ? all.slice(-1) : all.slice(Math.max(first - 1, 0));
    if (current !== null) {
        points.push({ time: now, value: current });
    }
    return points;
}

/** The most aircraft tracked at once in the window: the hours' maximums, and the present value. */
export function peakOf(rows: StatisticRow[], start: number, current: number | null): number {
    const maximums = rows.filter((row) => row.start + 2 * HALF_HOUR > start).map((row) => row.max ?? row.mean ?? 0);
    return Math.max(0, current ?? 0, ...maximums);
}

/**
 * When the receiver last tracked an aircraft, for one that tracks none now: when its count went to 0. A restart of Home
 * Assistant also counts as a change, so a change in an hour whose statistics say that nothing was heard isn't believed,
 * and the end of the last hour with an aircraft is given instead. Null when the statistics have no such hour.
 */
export function lastHeard(rows: StatisticRow[], changed: number): number | null {
    const most = (row: StatisticRow) => row.max ?? row.mean ?? 0;
    const hour = rows.find((row) => row.start <= changed && changed < row.start + 2 * HALF_HOUR);
    if (Number.isFinite(changed) && (!hour || most(hour) > 0)) {
        return changed;
    }
    const heard = rows.filter((row) => most(row) > 0).map((row) => row.start + 2 * HALF_HOUR);
    return heard.length ? Math.max(...heard) : null;
}

/**
 * An SVG path through the points, across a box of the given size, with `max` at the top. A first point before the start
 * is where the line comes from: the line begins at the start, at its value there.
 */
export function linePath(points: Point[], start: number, end: number, width: number, height: number, max: number): string {
    if (!points.length || end <= start) {
        return "";
    }
    const x = (time: number) => ((Math.min(Math.max(time, start), end) - start) / (end - start)) * width;
    // The line keeps a pixel from the box's edges, so a stroke at zero or at the peak isn't cut in half.
    const y = (value: number) => 1 + (1 - Math.min(Math.max(value, 0), max) / max) * (height - 2);
    // A path of one point strokes nothing, so a lone point is a line of no length, which the round cap shows as a dot.
    const [lead, next] = points;
    const entering = next && lead.time < start && next.time > lead.time;
    const edge = entering
        ? { time: start, value: lead.value + ((next.value - lead.value) * (start - lead.time)) / (next.time - lead.time) }
        : lead;
    const drawn = points.length === 1 ? [edge, edge] : [edge, ...points.slice(1)];
    return drawn.map((point, index) => `${index ? "L" : "M"}${x(point.time).toFixed(1)},${y(point.value).toFixed(1)}`).join("");
}
