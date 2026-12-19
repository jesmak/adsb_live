/**
 * A dashboard card for the state of an ADS-B receiver from the ADS-B Live integration.
 *
 * Its parts, each shown or left out: the aircraft it tracks and its range, the aircraft tracked over the last day as a
 * curve, its signal against the noise, and a list of the aircraft it hears and of the networks it feeds, behind tabs. The
 * line layout is the receiver's status on one row, which opens the whole card over itself.
 *
 * The card's height follows from its configuration, so the list scrolls and nothing else changes with the data.
 */
import { LitElement, html, nothing, svg } from "lit";
import type { PropertyValues, TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { byHeard, fetchReceiverAircraft, hasReceiverAircraft, heardAgo } from "./aircraft";
import type { HeardAircraft, ReceiverAircraft } from "./aircraft";
import { AIRCRAFT_REFRESH_MS, CARD_VERSION, HISTORY_HOURS, HISTORY_REFRESH_MS, RANGE_MINUTES } from "./const";
import type { SensorKey } from "./const";
import "./editor";
import type { HomeAssistant } from "./hass";
import { fetchStatistics } from "./history";
import type { StatisticRow } from "./history";
import { browserLanguage, translate } from "./localize/localize";
import { idsInfo, lineRest, markBar, measureLine, nothingToShow, placeDialog, problem } from "./look";
import type { LineFit, LinePart } from "./look";
import {
    curvePoints,
    feederRows,
    feederState,
    formatNumber,
    lastHeard,
    linePath,
    meter,
    meterPlace,
    peakOf,
    receiverDevices,
    receiverName,
    receiverSensors,
    receiverStatus,
    valueOf,
} from "./receiver";
import type { NumberFormat, Point, Status } from "./receiver";
import { TABS, gapOf, hasList, hasTitle, heightPx, listHeight, removedOptions, rowsOf, tabbed, validHeight, validRows } from "./size";
import { styles } from "./styles";
import { CHART_ROWS, LAYOUTS, LIST_ROWS, shows } from "./types";
import type { AdsbReceiverCardConfig, FeederConfig } from "./types";

type Sensors = Partial<Record<SensorKey, string>>;
type Pane = "aircraft" | "feeders";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/** The curve's box in SVG units, stretched to the plot, with a grid line every six hours. */
const CURVE = { width: 360, height: 40 };
const CURVE_GRID = [0.25, 0.5, 0.75];
/** A sky of one aircraft at most shouldn't look as full as a busy one, so the curve's top is never below this. */
const LEAST_TOP = 4;

const TAB_ICONS: Record<Pane, string> = { aircraft: "mdi:airplane", feeders: "mdi:upload-network-outline" };
/** A tab's padding on both sides, its icon, and the gap between the parts of a tab, as the styles have them. */
const TAB_PAD_PX = 20;
const TAB_ICON_PX = 18;
const TAB_PART_GAP_PX = 6;
const TAB_GAP_PX = 4;
/** How much wider the chosen tab's bolder name is at most. */
const BOLD_ROOM = 1.06;
/** Room for a width measured in fractions of a pixel. */
const SLACK_PX = 0.01;

/** How far a row's popup keeps from its row and from the card's edges. */
const TIP_EDGE_PX = 4;

/** The options that are the line's own, not the whole card's that it opens. */
const LINE_OPTIONS = ["layout", "grid_options", "layout_options", "visibility"];

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

/** The curve as it is drawn now. */
interface Curve {
    path: string;
    peak: number;
    lone: boolean;
    /** The points inside the window, the ones that can be pointed at. */
    points: Point[];
    max: number;
    start: number;
    now: number;
}

export class AdsbReceiverCard extends LitElement {
    static styles = styles;

    @property({ attribute: false }) public hass?: HomeAssistant;
    /** "grid" in a sections view, as Home Assistant sets it. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: AdsbReceiverCardConfig;
    @state() private history: StatisticRow[] = [];
    /** Whether the recorder has answered for the curve's sensor, so a lone present value means it has no hour yet. */
    @state() private historyLoaded = false;
    /** The pane picked from its tab, until the page is loaded again. Until then the card picks, see `shownPane`. */
    @state() private picked?: Pane;
    /** The receiver's aircraft from the last answer for `aircraftOf`, kept when a later reading fails. */
    @state() private aircraft?: ReceiverAircraft;
    /** Whether reading failed before any answer came. */
    @state() private aircraftFailed = false;
    /** The time of the curve's point that is pointed at. */
    @state() private hover?: number;
    /** The list's row that is pointed at, by its place, as its content changes under the pointer, and where in the card it is. */
    @state() private row?: { index: number; x: number; top: number; bottom: number };
    @state() private lineFit: LineFit = { rest: "words", label: true };
    /** What the tabs show: their icons and names, their names alone when that is too wide, and their icons alone after that. */
    @state() private tabsShow: "both" | "names" | "icons" = "both";

    private historyOf?: string;
    private historyTimer?: ReturnType<typeof setInterval>;
    private aircraftOf?: string;
    private aircraftReading = false;
    private listTimer?: ReturnType<typeof setInterval>;
    private feederCache?: {
        config: AdsbReceiverCardConfig;
        entities: HomeAssistant["entities"];
        devices: HomeAssistant["devices"];
        rows: FeederConfig[];
    };
    /** The whole card in the line's dialog, while it is open. */
    private inner?: AdsbReceiverCard;
    /** Kept, as making one takes longer than drawing the popup it is for. */
    private clockFormat?: { language: string; format: Intl.DateTimeFormat };
    private observed?: Element;
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measure());

    public static getConfigElement(): HTMLElement {
        return document.createElement("adsb-receiver-card-editor");
    }

    /** Offers the first receiver there is when the card is added from the picker. */
    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        return { device: hass ? (receiverDevices(hass)[0] ?? "") : "", icon: "mdi:radar" };
    }

    public setConfig(config: AdsbReceiverCardConfig): void {
        const fail = (key: string, values: Record<string, string> = {}) => {
            throw new Error(fill(translate(browserLanguage(), `common.${key}`), values));
        };
        if (!config) {
            fail("invalid_configuration");
        }
        const removed = removedOptions(config);
        if (removed.length) {
            fail("removed_options", { options: removed.join(", ") });
        }
        if (
            (config.device != null && typeof config.device !== "string") ||
            (config.icon != null && typeof config.icon !== "string") ||
            (config.icon_color != null && typeof config.icon_color !== "boolean")
        ) {
            fail("invalid_configuration");
        }
        if (!LAYOUTS.includes(config.layout ?? "full")) {
            fail("invalid_layout");
        }
        for (const [option, range] of [
            ["chart_rows", CHART_ROWS],
            ["list_rows", LIST_ROWS],
        ] as const) {
            if (!validRows(config[option], range)) {
                fail("invalid_rows", { option, least: String(range.least), most: String(range.most) });
            }
        }
        if (!validHeight(config.height)) {
            fail("invalid_height");
        }
        if (this.config && this.config.device !== config.device) {
            // Another receiver's aircraft are none of this one's, even while its own are on the way.
            this.aircraft = undefined;
            this.aircraftFailed = false;
            this.aircraftOf = config.device;
            this.stopList();
        }
        this.config = {
            ...config,
            device: config.device ?? "",
            icon: config.icon?.trim() || undefined,
            // YAML reads a title such as 1090 as a number.
            title: config.title === undefined || config.title === null ? undefined : String(config.title),
            feeders: Array.isArray(config.feeders) ? config.feeders.filter((feeder) => !!feeder?.entity) : [],
        };
    }

    // ---- The height ----

    /** In units of 50 px, for a masonry view. */
    public getCardSize(): number {
        return Math.ceil(heightPx(this.config ?? {}, false) / 50);
    }

    /** The rows follow from the configuration, and a card wider than one section would only have more air in it. */
    public getGridOptions(): Record<string, unknown> {
        const rows = rowsOf(this.config ?? {});
        return { columns: 12, min_columns: this.isLine() ? 6 : 9, max_columns: 12, rows, min_rows: rows, max_rows: rows };
    }

    private isLine(): boolean {
        return this.config?.layout === "line";
    }

    // ---- The card's life ----

    /** The curve is read when the card comes on the page and every few minutes while it stays there. */
    public connectedCallback(): void {
        super.connectedCallback();
        this.historyTimer = setInterval(() => void this.loadHistory(true), HISTORY_REFRESH_MS);
        void this.loadHistory(true);
        // Back on the page, what is measured is watched again, and the texts that tell a time are drawn as they are now.
        this.requestUpdate();
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        clearInterval(this.historyTimer);
        this.stopList();
        this.resizes?.disconnect();
        this.observed = undefined;
        // An element taken off the page gets no pointerleave.
        this.hover = undefined;
        this.leaveRow();
        this.stopFollowing();
        // Off the page a dialog keeps its open attribute, and would come back open but no longer placed over the card.
        this.renderRoot.querySelector<HTMLDialogElement>("dialog[open]")?.close();
    }

    /** Home Assistant hands over a new `hass` at every change of any state, and few of them are the card's. */
    protected shouldUpdate(changed: PropertyValues): boolean {
        const previous = changed.get("hass") as HomeAssistant | undefined;
        const hass = this.hass;
        if (!this.config || !hass || !previous || [...changed.keys()].some((key) => key !== "hass")) {
            return true;
        }
        return (
            previous.entities !== hass.entities ||
            previous.devices !== hass.devices ||
            previous.locale !== hass.locale ||
            previous.language !== hass.language ||
            previous.services !== hass.services ||
            previous.formatEntityState !== hass.formatEntityState ||
            this.watched().some((id) => previous.states[id] !== hass.states[id])
        );
    }

    private watched(): string[] {
        const feeders = this.feederList().flatMap((feeder) => [feeder.entity, feeder.detail]);
        return [...Object.values(this.sensors()), ...feeders].filter((id): id is string => !!id);
    }

    protected updated(changed: PropertyValues): void {
        if (this.inner && changed.has("hass")) {
            this.inner.hass = this.hass;
        }
        // The first hass, or a receiver picked in the editor, has a curve to read.
        void this.loadHistory(false);
        this.followPane();
        const card = this.renderRoot.querySelector("ha-card") ?? undefined;
        if (this.isConnected && card !== this.observed) {
            this.resizes?.disconnect();
            if (card) {
                this.resizes?.observe(card);
            }
            this.observed = card;
        }
        this.measure();
    }

    private measure(): void {
        if (this.isLine()) {
            const fit = measureLine(this.renderRoot, this.lineFit);
            if (fit.rest !== this.lineFit.rest) {
                this.lineFit = fit;
            }
            return;
        }
        markBar(this, this.renderRoot.querySelector<HTMLElement>(".pane"));
        this.measureTabs();
        this.placeRowTip();
    }

    /**
     * Picks what the tabs show, from widths measured whatever they show now: a name stays measurable while hidden, and the
     * chosen tab's bolder name is counted for every tab, so choosing one never changes what they show.
     */
    private measureTabs(): void {
        const tabs = this.renderRoot.querySelector<HTMLElement>(".tabs");
        if (!tabs) {
            return;
        }
        const buttons = [...tabs.querySelectorAll<HTMLElement>("button")].map((button) => {
            const others = [...button.querySelectorAll<HTMLElement>(".count, .dot")];
            return {
                name: button.querySelector<HTMLElement>(".tab-name")!.getBoundingClientRect().width * BOLD_ROOM,
                rest: TAB_PAD_PX + others.reduce((sum, part) => sum + TAB_PART_GAP_PX + part.getBoundingClientRect().width, 0),
            };
        });
        const names = buttons.reduce((sum, { name, rest }) => sum + name + rest, (buttons.length - 1) * TAB_GAP_PX);
        const room = tabs.clientWidth + SLACK_PX;
        const show = names + buttons.length * (TAB_ICON_PX + TAB_PART_GAP_PX) <= room ? "both" : names <= room ? "names" : "icons";
        if (show !== this.tabsShow) {
            this.tabsShow = show;
        }
    }

    // ---- The data ----

    private sensors(): Sensors {
        return this.hass && this.config ? receiverSensors(this.hass, this.config.device) : {};
    }

    /**
     * The feeders' rows: those added in the integration, then the card's own. Kept until the registries or the
     * configuration change, as finding them reads every entity, and shouldUpdate asks on every state change in the house.
     */
    private feederList(): FeederConfig[] {
        if (!this.config) {
            return [];
        }
        const cached = this.feederCache;
        if (cached?.config === this.config && cached.entities === this.hass?.entities && cached.devices === this.hass?.devices) {
            return cached.rows;
        }
        const rows = feederRows(this.hass, this.config);
        this.feederCache = { config: this.config, entities: this.hass?.entities, devices: this.hass?.devices, rows };
        return rows;
    }

    /** The feeders that are down, unavailable or missing. */
    private feedersDown(): FeederConfig[] {
        return this.feederList().filter((feeder) => feederState(this.hass?.states[feeder.entity]) === "error");
    }

    /** Reads the curve again when `again`, otherwise only when its sensor has changed since the last read. */
    private async loadHistory(again: boolean): Promise<void> {
        const hass = this.hass;
        const id = this.sensors().aircraft_tracked;
        if (!hass || !id || (!again && this.historyOf === id)) {
            return;
        }
        if (this.historyOf !== id) {
            // Another receiver's curve is no curve of this one, even while its own is on the way.
            this.history = [];
            this.historyLoaded = false;
            this.historyOf = id;
        }
        const now = Date.now();
        try {
            // From two hours before the curve's start, for the hour whose mean the line comes in from at its left edge.
            const rows = await fetchStatistics(hass, id, now - (HISTORY_HOURS + 2) * HOUR, now);
            if (this.historyOf === id) {
                this.history = rows;
                this.historyLoaded = true;
            }
        } catch (error) {
            // The card still shows the present values; only the curve is left without its past.
            console.warn("adsb-receiver-card: could not read the history of", id, error);
        }
    }

    /**
     * Whether the card has the aircraft and they can be read, with ADS-B Live's action, of a receiver that answers. Behind the
     * feeders' tab they are read too, for their own tab's count.
     */
    private aircraftRead(): boolean {
        const hass = this.hass;
        return (
            !!hass &&
            this.isConnected &&
            !this.isLine() &&
            this.panes().includes("aircraft") &&
            hasReceiverAircraft(hass) &&
            receiverStatus(hass, this.sensors()) !== "unavailable"
        );
    }

    /** Reads the aircraft now and every AIRCRAFT_REFRESH_MS while they can be, and stops when they can't. */
    private followPane(): void {
        if (!this.aircraftRead()) {
            this.stopList();
        } else if (!this.listTimer) {
            void this.loadAircraft();
            this.listTimer = setInterval(() => void this.loadAircraft(), AIRCRAFT_REFRESH_MS);
        }
    }

    private stopList(): void {
        clearInterval(this.listTimer);
        this.listTimer = undefined;
    }

    private async loadAircraft(): Promise<void> {
        const hass = this.hass;
        const device = this.config?.device;
        if (!hass || !device || this.aircraftReading) {
            return;
        }
        this.aircraftOf = device;
        this.aircraftReading = true;
        try {
            const answer = await fetchReceiverAircraft(hass, device);
            if (this.aircraftOf === device) {
                this.aircraft = answer;
                this.aircraftFailed = false;
            }
        } catch (error) {
            // A reading that fails after an answer keeps that answer.
            console.warn("adsb-receiver-card: could not read the aircraft of", device, error);
            if (this.aircraftOf === device && !this.aircraft) {
                this.aircraftFailed = true;
            }
        } finally {
            this.aircraftReading = false;
        }
        // The receiver was changed while the last one's answer was on the way, which kept this one's from being asked for.
        if (this.aircraftOf !== device && this.aircraftRead()) {
            void this.loadAircraft();
        }
    }

    // ---- Drawing ----

    protected render(): TemplateResult | typeof nothing {
        const { config, hass } = this;
        if (!hass || !config) {
            return nothing;
        }
        const sensors = this.sensors();
        const status = receiverStatus(hass, sensors);
        const height = heightPx(config, this.layout === "grid");
        const card = (content: TemplateResult, classes = `${status} ${config.icon_color === false ? "" : "tinted"}`) =>
            html`<ha-card class=${classes} style="height: ${height}px">${content}</ha-card>`;
        if (!hass.devices?.[config.device] || !Object.keys(sensors).length) {
            return card(this.trouble(), "");
        }
        if (this.isLine()) {
            return html`${card(this.line(sensors, status))}
                <dialog
                    class="look-dialog"
                    aria-label=${receiverName(hass, config)}
                    @close=${this.wholeClosed}
                    @click=${this.wholeClicked}
                ></dialog>`;
        }
        const gap = gapOf(config, height);
        return card(
            html`<div class="card" style="--gap: ${gap}px; gap: ${gap}px">
                ${this.header(sensors, status)} ${shows(config, "show_figures") ? this.figures(sensors) : nothing}
                ${shows(config, "show_curve") ? this.curve(sensors) : nothing}
                ${shows(config, "show_meter") ? this.meter(sensors) : nothing} ${hasList(config) ? this.list(sensors) : nothing}
                ${this.rowTip()}
            </div>`,
        );
    }

    /** The card when no receiver is chosen or the one chosen isn't there, with only its own icon and title over it. */
    private trouble(): TemplateResult {
        const { device, icon, title } = this.config!;
        const beside = this.isLine();
        const message = device
            ? problem("missing", this.text("common.no_receiver"), { beside })
            : problem("setup", this.text("common.choose_receiver"), { beside });
        if (beside) {
            return message;
        }
        const header =
            icon || title?.trim()
                ? html`<div class="look-header">
                      ${this.disc()} ${title?.trim() ? html`<span class="look-title" title=${title}>${title}</span>` : nothing}
                  </div>`
                : nothing;
        return html`<div class="card">${header} ${message}</div>`;
    }

    private disc(): TemplateResult | typeof nothing {
        const icon = this.config?.icon;
        return icon ? html`<div class="look-disc"><ha-icon .icon=${icon}></ha-icon></div>` : nothing;
    }

    private header(sensors: Sensors, status: Status): TemplateResult {
        const { config, hass } = this;
        const title = receiverName(hass!, config!);
        const news = this.news(sensors, status);
        const sub = html`<div class="look-sub cut" title=${news}>${news}</div>`;
        const titled = hasTitle(config!);
        return html`<div>
            <div class="look-header">
                ${this.disc()} ${titled ? html`<span class="look-title" title=${title}>${title}</span>` : sub}
                <span class="pill">${this.text(`status.${status}`)}</span>
                ${
                    this.hasAttribute("in-dialog")
                        ? html`<button
                              class="close"
                              title=${this.text("common.close")}
                              aria-label=${this.text("common.close")}
                              @click=${() => this.closest("dialog")?.close()}
                          >
                              <ha-icon icon="mdi:close"></ha-icon>
                          </button>`
                        : nothing
                }
            </div>
            ${titled ? sub : nothing}
        </div>`;
    }

    /** What comes in from the receiver, or when it last heard an aircraft while it tracks none. */
    private news(sensors: Sensors, status: Status): string {
        if (status === "unavailable") {
            return this.text("unavailable");
        }
        const silence = this.silence(sensors);
        if (silence) {
            return silence;
        }
        const positions = valueOf(this.hass!, sensors.positions_per_minute);
        return [
            this.text("rates.messages", { value: this.number(sensors.messages_per_second) }),
            this.text(positions === 1 ? "rates.positions_one" : "rates.positions", { value: this.number(sensors.positions_per_minute) }),
        ].join(" · ");
    }

    /** When an aircraft was last heard, once the recorder has answered, or nothing while one is tracked. */
    private silence(sensors: Sensors): string | undefined {
        const id = sensors.aircraft_tracked;
        if (!id || valueOf(this.hass!, id) !== 0 || !this.historyLoaded) {
            return undefined;
        }
        const heard = lastHeard(this.history, Date.parse(this.hass!.states[id]!.last_changed));
        if (heard === null) {
            return this.text("quiet.nothing", { hours: this.whole(HISTORY_HOURS) });
        }
        const ago = Math.max(Date.now() - heard, MINUTE);
        return ago < HOUR
            ? this.text("quiet.minutes", { value: this.whole(Math.floor(ago / MINUTE)) })
            : this.text("quiet.hours", { value: this.whole(Math.floor(ago / HOUR)) });
    }

    private figures(sensors: Sensors): TemplateResult {
        const tile = (entityId: string | undefined, name: string, unit = "", minutes = "") => {
            const label = this.text(`figures.${name}`);
            const shown = this.number(entityId);
            return html`<button
                class="tile"
                title=${[label, minutes].filter(Boolean).join(" ")}
                ?disabled=${!entityId}
                @click=${() => this.moreInfo(entityId)}
            >
                <span class="cut tile-name">${label}${minutes ? html`<span class="range-window"> ${minutes}</span>` : nothing}</span>
                <span class="cut tile-value">${shown}${unit && shown !== "–" ? html`<span class="unit"> ${unit}</span>` : nothing}</span>
            </button>`;
        };
        const range = sensors.max_range;
        return html`<div class="figures">
            ${tile(sensors.aircraft_tracked, "tracked")} ${tile(sensors.aircraft_with_position, "with_position")}
            ${tile(
                range,
                "range",
                String((range && this.hass!.states[range]?.attributes.unit_of_measurement) ?? ""),
                this.text("figures.range_window", { minutes: this.whole(RANGE_MINUTES) }),
            )}
        </div>`;
    }

    // ---- The curve ----

    private curveOf(entityId: string | undefined): Curve {
        const now = Date.now();
        const start = now - HISTORY_HOURS * HOUR;
        // Until the recorder answers, the present value alone would look like a receiver without an hour of statistics.
        if (!this.historyLoaded || !entityId) {
            return { path: "", peak: 0, lone: false, points: [], max: LEAST_TOP, start, now };
        }
        const current = valueOf(this.hass!, entityId);
        const points = curvePoints(this.history, start, now, current);
        const peak = peakOf(this.history, start, current);
        const max = Math.max(peak, LEAST_TOP);
        return {
            path: linePath(points, start, now, CURVE.width, CURVE.height, max),
            peak,
            lone: points.length === 1,
            // The point before the start is only where the line comes from, never one to point at.
            points: points.filter((point) => point.time >= start),
            max,
            start,
            now,
        };
    }

    private curve(sensors: Sensors): TemplateResult {
        const curve = this.curveOf(sensors.aircraft_tracked);
        const { path, peak, lone, max } = curve;
        const hovered = this.hover === undefined ? undefined : nearest(curve.points, this.hover);
        const x = hovered ? ((hovered.time - curve.start) / (curve.now - curve.start)) * 100 : 0;
        // As linePath draws it, a unit off the box's edges.
        const y = hovered ? ((1 + (1 - Math.min(hovered.value, max) / max) * (CURVE.height - 2)) / CURVE.height) * 100 : 0;
        return html`<div class="curve" style="--chart-rows: ${this.config?.chart_rows ?? CHART_ROWS.preferred}">
            <div
                class="plot look-plot"
                tabindex="0"
                role="img"
                aria-label=${this.text("curve.label")}
                @pointerdown=${(event: PointerEvent) => this.pointAt(event, curve)}
                @pointermove=${(event: PointerEvent) => this.pointAt(event, curve)}
                @pointerleave=${(event: PointerEvent) => {
                    // A touch ends with the finger leaving, so the hour it showed stays until the next touch.
                    if (event.pointerType !== "touch") {
                        this.hover = undefined;
                    }
                }}
                @keydown=${(event: KeyboardEvent) => this.moveAlong(event, curve.points)}
                @blur=${() => (this.hover = undefined)}
            >
                <svg viewBox="0 0 ${CURVE.width} ${CURVE.height}" preserveAspectRatio="none" aria-hidden="true">
                    ${CURVE_GRID.map(
                        (at) => svg`<line class="grid" x1=${CURVE.width * at} x2=${CURVE.width * at} y1="0" y2=${CURVE.height}></line>`,
                    )}
                    <line class="grid" x1="0" x2=${CURVE.width} y1=${CURVE.height / 2} y2=${CURVE.height / 2}></line>
                    <path class="series ${lone ? "lone" : ""}" d=${path}></path>
                </svg>
                ${
                    peak > 0
                        ? html`<div class="look-plate look-legend">${this.text("curve.peak")} <b>${this.whole(peak)}</b></div>`
                        : nothing
                }
                ${
                    hovered
                        ? html`<i class="cursor" style="left: ${x.toFixed(2)}%"></i
                              ><i class="point" style="left: ${x.toFixed(2)}%; top: ${y.toFixed(2)}%"></i>`
                        : nothing
                }
            </div>
            <div class="axis">
                <span>${this.text("curve.past", { hours: this.whole(HISTORY_HOURS) })}</span>
                <span class="middle">${this.text("curve.middle", { hours: this.whole(HISTORY_HOURS / 2) })}</span>
                <span>${this.text("curve.now")}</span>
            </div>
            ${hovered ? this.tip(hovered, x) : nothing}
        </div>`;
    }

    /** The hour pointed at with its mean and maximum, or the present value. */
    private tip(point: Point, x: number): TemplateResult {
        const place = x < 50 ? `left: calc(${x.toFixed(2)}% + 12px)` : `right: calc(${(100 - x).toFixed(2)}% + 12px)`;
        const line = (key: string, value: number) =>
            html`<span><span>${this.text(`curve.${key}`)}</span><span>${this.oneDecimal(value)}</span></span>`;
        const { hour } = point;
        return html`<div class="look-tip" style="${place}; top: 0" aria-hidden="true">
            <b>${hour === undefined ? this.text("curve.present") : `${this.clock(hour)}–${this.clock(hour + HOUR)}`}</b>
            ${
                hour === undefined
                    ? line("tracked", point.value)
                    : html`${line("mean", point.value)} ${point.max === undefined ? nothing : line("most", point.max)}`
            }
        </div>`;
    }

    private pointAt(event: PointerEvent, curve: Curve): void {
        const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
        if (box.width && curve.points.length) {
            const share = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1);
            this.hover = nearest(curve.points, curve.start + share * (curve.now - curve.start))?.time;
        }
    }

    /** The arrow keys move along the curve's points, Home and End to their ends. */
    private moveAlong(event: KeyboardEvent, points: Point[]): void {
        const last = points.length - 1;
        const at = this.hover === undefined ? -1 : points.indexOf(nearest(points, this.hover)!);
        const next = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: last }[event.key];
        if (next !== undefined && last >= 0) {
            event.preventDefault();
            this.hover = points[Math.min(Math.max(next, 0), last)]!.time;
        }
    }

    // ---- Signal and noise ----

    private meter(sensors: Sensors): TemplateResult {
        const places = meter(valueOf(this.hass!, sensors.signal), valueOf(this.hass!, sensors.noise));
        const level = (key: "noise" | "signal") =>
            html`<button class="cut" ?disabled=${!sensors[key]} @click=${() => this.moreInfo(sensors[key])}>
                ${this.text(`meter.${key}`)} <b>${this.withUnit(sensors[key])}</b>
            </button>`;
        const mark = (at: number) => html`<i class="mark" style="left: ${at.toFixed(1)}%"></i>`;
        return html`<div>
            <div class="levels">${level("noise")} ${level("signal")}</div>
            <div class="bar">
                ${
                    places && places.signal !== null
                        ? html`<i
                                  class="gap"
                                  style="left: ${Math.min(places.noise, places.signal).toFixed(1)}%; width: ${Math.abs(
                                      places.signal - places.noise,
                                  ).toFixed(1)}%"
                              ></i
                              >${mark(places.signal)}`
                        : nothing
                }
                ${places ? mark(places.noise) : nothing}
            </div>
        </div>`;
    }

    // ---- The aircraft and the feeders ----

    /** The panes there are. The tabs go when the receiver has no feeders, unless the feeders are all the list has. */
    private panes(): Pane[] {
        const aircraft = shows(this.config, "show_aircraft");
        const feeders = shows(this.config, "show_feeders") && (!aircraft || this.feederList().length > 0);
        return [...(aircraft ? (["aircraft"] as const) : []), ...(feeders ? (["feeders"] as const) : [])];
    }

    /** The pane picked from its tab, or else the feeders while one of them has a problem, and the aircraft otherwise. */
    private shownPane(): Pane | undefined {
        const panes = this.panes();
        if (this.picked && panes.includes(this.picked)) {
            return this.picked;
        }
        return panes.includes("feeders") && this.feedersDown().length ? "feeders" : panes[0];
    }

    private list(sensors: Sensors): TemplateResult {
        const tabs = this.panes().length > 1;
        // Without tabs, the list has the room the card's height keeps for them.
        const height = listHeight(this.config!) + (tabbed(this.config!) && !tabs ? TABS : 0);
        const grows = shows(this.config, "show_curve") ? 0 : 1;
        return html`${tabs ? this.tabs(sensors) : nothing}
            <div
                class="pane look-scroll"
                style="flex: ${grows} 0 ${height}px"
                @pointerdown=${this.pointAtRow}
                @pointermove=${this.pointAtRow}
                @pointerleave=${(event: PointerEvent) => event.pointerType !== "touch" && this.leaveRow()}
                @scroll=${this.leaveRow}
            >
                ${this.shownPane() === "aircraft" ? this.planes() : this.feeders()}
            </div>`;
    }

    private tabs(sensors: Sensors): TemplateResult {
        const shown = this.shownPane();
        // The rows of the list, shown or not, as the sensor is up to a minute or two behind them. The sensor stands in until
        // the first answer, and while the aircraft can't be read.
        const counts: Record<Pane, string> = {
            aircraft:
                this.aircraft && this.aircraftRead() ? this.whole(this.aircraft.aircraft.length) : this.number(sensors.aircraft_tracked),
            feeders: this.whole(this.feederList().length),
        };
        const problem = this.text("feeders.problem");
        return html`<div class="tabs show-${this.tabsShow}" role="tablist">
            ${this.panes().map((pane) => {
                const name = this.text(pane === "aircraft" ? "list.title" : "feeders.title");
                return html`<button
                    class=${shown === pane ? "on" : ""}
                    role="tab"
                    aria-selected=${shown === pane ? "true" : "false"}
                    aria-label="${name} ${counts[pane]}"
                    title=${this.tabsShow === "icons" ? name : nothing}
                    @click=${() => {
                        this.picked = pane;
                        this.leaveRow();
                    }}
                >
                    ${this.tabsShow === "names" ? nothing : html`<ha-icon .icon=${TAB_ICONS[pane]}></ha-icon>`}
                    <span class="tab-name">${name}</span><span class="count">${counts[pane]}</span>
                    ${
                        pane === "feeders" && this.feedersDown().length
                            ? html`<span class="dot error" role="img" aria-label=${problem} title=${problem}></span>`
                            : nothing
                    }
                </button>`;
            })}
        </div>`;
    }

    private planes(): TemplateResult | TemplateResult[] | typeof nothing {
        const failed = () => nothingToShow("mdi:cloud-off-outline", this.text("list.failed"));
        if (receiverStatus(this.hass!, this.sensors()) === "unavailable" || !hasReceiverAircraft(this.hass!)) {
            return failed();
        }
        if (!this.aircraft) {
            return this.aircraftFailed ? failed() : nothing;
        }
        const { aircraft, altitude_unit } = this.aircraft;
        return aircraft.length
            ? byHeard(aircraft).map((plane) => this.plane(plane, altitude_unit))
            : nothingToShow("mdi:airplane-off", this.text("list.empty"));
    }

    private plane(plane: HeardAircraft, unit: string): TemplateResult {
        const altitude = plane.on_ground
            ? this.text("list.ground")
            : plane.altitude === undefined
              ? "–"
              : `${this.whole(plane.altitude)} ${unit}`;
        const nowhere = this.text("list.not_located");
        return html`<div class="plane ${plane.position ? "" : "nopos"}">
            <span class="ident"
                ><span class="cut"
                    ><span class="callsign">${plane.name}</span>${
                        plane.type ? html` <span class="type">${plane.type}</span>` : nothing
                    }</span
                >${
                    plane.position
                        ? nothing
                        : html`<ha-icon class="position" icon="mdi:crosshairs-question" role="img" aria-label=${nowhere}></ha-icon>`
                }</span
            >
            <span class="altitude">${altitude}</span>
            <span class="signal"
                >${plane.rssi === undefined ? nothing : html`<i style="width: ${meterPlace(plane.rssi).toFixed(1)}%"></i>`}</span
            >
        </div>`;
    }

    private feeders(): TemplateResult | TemplateResult[] {
        const feeders = this.feederList();
        return feeders.length
            ? feeders.map((feeder) => this.feeder(feeder))
            : nothingToShow("mdi:upload-off-outline", this.text("feeders.none"));
    }

    private feeder(feeder: FeederConfig): TemplateResult {
        const { states } = this.hass!;
        const ids = [feeder.entity, feeder.detail].filter((id): id is string => !!id);
        const missing = ids.filter((id) => !states[id]);
        // Its name may already say that something is missing, and then its value has only what is there.
        const values = (this.nameless(feeder) ? ids.filter((id) => states[id]) : ids).map((id) => this.stateText(id));
        const content = html`<span class="dot ${feederState(states[feeder.entity])}"></span>
            <span class="feeder-name cut">${this.feederName(feeder)}</span>
            <span class="feeder-value cut">${[...new Set(values)].join(", ")}</span>`;
        const open = () => this.moreInfo(feeder.entity);
        if (!missing.length) {
            return html`<button class="feeder" @click=${open}>${content}</button>`;
        }
        // The button of the missing entities' IDs can't be inside the row's own.
        return html`<div class="feeder">
            ${
                states[feeder.entity]
                    ? html`<button class="feeder-main" @click=${open}>${content}</button>`
                    : html`<div class="feeder-main">${content}</div>`
            }
            ${idsInfo(missing)}
        </div>`;
    }

    /** Whether the feeder's entity is missing and the card has no name for it either. */
    private nameless(feeder: FeederConfig): boolean {
        return !feeder.name && !this.hass?.states[feeder.entity];
    }

    private stateText(entityId: string): string {
        const entity = this.hass!.states[entityId];
        return entity ? (this.hass!.formatEntityState?.(entity) ?? entity.state) : this.text("common.no_entity");
    }

    private feederName(feeder: FeederConfig): string {
        const entity = this.hass?.states[feeder.entity];
        return (
            feeder.name ||
            (entity && this.hass?.formatEntityName?.(entity, [{ type: "device" }, { type: "entity" }])) ||
            (entity?.attributes.friendly_name as string | undefined) ||
            (entity ? feeder.entity : this.text("common.no_entity"))
        );
    }

    // ---- The popup over a row ----

    /** A mouse shows the popup of the row under it. A touch shows an aircraft's until the next touch, and opens a feeder. */
    private readonly pointAtRow = (event: PointerEvent): void => {
        const touch = event.pointerType === "touch";
        if (touch && event.type !== "pointerdown") {
            return;
        }
        const pane = event.currentTarget as HTMLElement;
        const target = event.target as Element;
        const row = target.closest<HTMLElement>(touch ? ".plane" : ".plane, .feeder");
        // The button of a missing entity's ID has a popup of its own.
        if (!row || target.closest(".look-ids-button, .look-ids")) {
            this.leaveRow();
            return;
        }
        const card = pane.parentElement!.getBoundingClientRect();
        const box = row.getBoundingClientRect();
        const index = [...pane.children].indexOf(row);
        const at = { x: event.clientX - card.left, top: box.top - card.top, bottom: box.bottom - card.top };
        if (this.row?.index === index) {
            // Along the same row only the popup moves, which needs no redraw.
            Object.assign(this.row, at);
            this.placeRowTip();
        } else {
            this.row = { index, ...at };
        }
        if (touch) {
            window.addEventListener("pointerdown", this.touchElsewhere, true);
        }
    };

    private readonly leaveRow = (): void => {
        this.row = undefined;
        window.removeEventListener("pointerdown", this.touchElsewhere, true);
    };

    private readonly touchElsewhere = (event: PointerEvent): void => {
        if (!event.composedPath().includes(this.renderRoot.querySelector(".pane")!)) {
            this.leaveRow();
        }
    };

    private rowTip(): TemplateResult | typeof nothing {
        const index = this.row?.index;
        if (index === undefined) {
            return nothing;
        }
        const aircraft = this.shownPane() === "aircraft";
        const plane = aircraft && this.aircraft ? byHeard(this.aircraft.aircraft)[index] : undefined;
        const feeder = aircraft ? undefined : this.feederList()[index];
        if (!plane && (!feeder || this.nameless(feeder))) {
            return nothing;
        }
        const lines = plane ? this.planeLines(plane) : this.feederLines(feeder!);
        return html`<div class="look-tip row-tip" aria-hidden="true">
            <b>${plane ? plane.name : this.feederName(feeder!)}</b>
            ${lines.map(([name, value]) => html`<span><span>${name}</span><span>${value}</span></span>`)}
        </div>`;
    }

    /** What is known of an aircraft besides its altitude, which its row always shows whole. */
    private planeLines(plane: HeardAircraft): [string, string][] {
        const ago = heardAgo(plane.heard, Date.now());
        const lines: [string, string | undefined][] = [
            ["type", plane.type],
            ["registration", plane.registration === plane.name ? undefined : plane.registration],
            ["speed", plane.speed_kmh === undefined ? undefined : `${this.whole(plane.speed_kmh)} km/h`],
            ["signal", plane.rssi === undefined ? undefined : `${this.oneDecimal(plane.rssi)} dBFS`],
            ["position", plane.position ? undefined : this.text("list.unknown")],
            ["heard", ago ? this.text(`list.${ago.unit}`, { value: this.whole(ago.value) }) : undefined],
        ];
        return lines.flatMap(([key, value]) => (value ? [[this.text(`list.${key}`), value]] : []));
    }

    private feederLines(feeder: FeederConfig): [string, string][] {
        const detail = feeder.detail ? this.hass!.states[feeder.detail] : undefined;
        const name = detail && this.hass!.formatEntityName?.(detail, [{ type: "entity" }]);
        return [
            [this.text("feeders.status"), this.stateText(feeder.entity)],
            ...(feeder.detail ? [[name || this.text("feeders.detail"), this.stateText(feeder.detail)] as [string, string]] : []),
        ];
    }

    /** Above the row, or under it where there is no room above, and whole inside the card. */
    private placeRowTip(): void {
        const tip = this.renderRoot.querySelector<HTMLElement>(".row-tip");
        const card = tip?.parentElement;
        if (!tip || !card || !this.row) {
            return;
        }
        const { x, top, bottom } = this.row;
        const within = (at: number, size: number, room: number) => Math.max(TIP_EDGE_PX, Math.min(at, room - size - TIP_EDGE_PX));
        const above = top - tip.offsetHeight - TIP_EDGE_PX;
        tip.style.left = `${within(x - tip.offsetWidth / 2, tip.offsetWidth, card.clientWidth)}px`;
        tip.style.top = `${above >= TIP_EDGE_PX ? above : within(bottom + TIP_EDGE_PX, tip.offsetHeight, card.clientHeight)}px`;
    }

    // ---- The line ----

    /** The receiver's status on one row with its figures, or what is wrong in their place, which opens the whole card. */
    private line(sensors: Sensors, status: Status): TemplateResult {
        const text = this.text(`status.${status}`);
        const rest = this.lineParts(sensors, status);
        const label = [text, ...rest.map((part) => part.long)].join(", ");
        return html`<div
            class="look-line look-line-inset look-fit-${this.lineFit.rest}"
            role="button"
            tabindex="0"
            aria-haspopup="dialog"
            aria-label=${label}
            title=${label}
            @click=${this.openWhole}
            @keydown=${(event: KeyboardEvent) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    this.openWhole();
                }
            }}
        >
            ${this.disc()}
            <span class="look-line-main">${text}</span>
            ${lineRest(rest, this.lineFit)}
        </div>`;
    }

    private lineParts(sensors: Sensors, status: Status): LinePart[] {
        const down = shows(this.config, "show_feeders") ? this.feedersDown() : [];
        if (down.length) {
            const long =
                down.length === 1
                    ? this.nameless(down[0]!)
                        ? this.feederName(down[0]!)
                        : this.text("feeders.down", { name: this.feederName(down[0]!) })
                    : this.text("feeders.several_down", { count: this.whole(down.length) });
            // The icon is a part of its own, so it stands before the words too.
            return [
                { short: this.whole(down.length), icon: "mdi:alert-circle", tone: "error", title: long },
                { long, tone: "error" },
            ];
        }
        if (status === "unavailable") {
            return [];
        }
        const silence = this.silence(sensors);
        if (silence) {
            return [{ long: silence }];
        }
        const part = (id: string | undefined, key: string, icon: string): LinePart => ({
            long: `${this.number(id)} ${this.text(`figures.${key}`).toLocaleLowerCase(this.language())}`,
            short: this.number(id),
            icon,
        });
        return [
            part(sensors.aircraft_tracked, "tracked", "mdi:airplane"),
            part(sensors.aircraft_with_position, "with_position", "mdi:crosshairs-gps"),
        ];
    }

    private readonly openWhole = (): void => {
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>(".look-dialog");
        if (!dialog || dialog.open || !this.config) {
            return;
        }
        const inner = document.createElement("adsb-receiver-card");
        inner.toggleAttribute("in-dialog", true);
        inner.setConfig(
            Object.fromEntries(Object.entries(this.config).filter(([key]) => !LINE_OPTIONS.includes(key))) as AdsbReceiverCardConfig,
        );
        inner.hass = this.hass;
        this.inner = inner;
        dialog.replaceChildren(inner);
        dialog.showModal();
        this.place();
        this.dialogResizes?.observe(dialog);
        window.addEventListener("resize", this.place);
        window.addEventListener("scroll", this.place, true);
        void inner.updateComplete.then(this.place);
    };

    /** Over the card, where it stays through scrolls and resizes. */
    private readonly place = (): void => {
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>("dialog[open]");
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (dialog && card) {
            placeDialog(dialog, card);
        }
    };

    private readonly dialogResizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(this.place);

    private stopFollowing(): void {
        this.dialogResizes?.disconnect();
        window.removeEventListener("resize", this.place);
        window.removeEventListener("scroll", this.place, true);
    }

    private readonly wholeClosed = (): void => {
        this.stopFollowing();
        this.renderRoot.querySelector(".look-dialog")?.replaceChildren();
        this.inner = undefined;
        this.renderRoot.querySelector<HTMLElement>(".look-line")?.focus();
    };

    /** A tap on the backdrop, outside the dialog's box, closes it. */
    private readonly wholeClicked = (event: MouseEvent): void => {
        const dialog = event.currentTarget as HTMLDialogElement;
        const box = dialog.getBoundingClientRect();
        const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
        if (event.target === dialog && outside) {
            dialog.close();
        }
    };

    // ---- Texts ----

    private moreInfo(entityId: string | undefined): void {
        if (entityId) {
            this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
        }
    }

    /** The sensor's number in the viewer's format, or a dash when it has none. */
    private number(entityId: string | undefined): string {
        const value = valueOf(this.hass!, entityId);
        return value === null
            ? "–"
            : formatNumber(value, this.numberFormat(), entityId ? this.hass?.entities?.[entityId]?.display_precision : undefined);
    }

    private withUnit(entityId: string | undefined): string {
        const shown = this.number(entityId);
        const unit = entityId ? this.hass?.states[entityId]?.attributes.unit_of_measurement : undefined;
        return unit && shown !== "–" ? `${shown} ${unit}` : shown;
    }

    private whole(value: number): string {
        return formatNumber(value, this.numberFormat(), 0);
    }

    /** With a decimal only when the number isn't whole. */
    private oneDecimal(value: number): string {
        return formatNumber(value, this.numberFormat(), Number.isInteger(value) ? 0 : 1);
    }

    private clock(time: number): string {
        const language = this.language();
        if (this.clockFormat?.language !== language) {
            this.clockFormat = { language, format: new Intl.DateTimeFormat(language, { hour: "numeric", minute: "2-digit" }) };
        }
        return this.clockFormat.format.format(time);
    }

    private numberFormat(): NumberFormat {
        return { language: this.language(), number_format: this.hass?.locale?.number_format };
    }

    private text(key: string, values: Record<string, string> = {}): string {
        return fill(translate(this.language(), key), values);
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }
}

/** A text with each `{name}` in it replaced, so a translation can put the value where it reads right. */
function fill(text: string, values: Record<string, string>): string {
    return text.replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
}

function nearest(points: Point[], time: number): Point | undefined {
    return points.length
        ? points.reduce((best, point) => (Math.abs(point.time - time) < Math.abs(best.time - time) ? point : best))
        : undefined;
}

// Anyone who installed the card on its own before it came with the integration may still load that copy too, as a
// dashboard resource of its own. Whichever loads first is the card, and the other stays out of the way.
if (!customElements.get("adsb-receiver-card")) {
    console.info(
        `%c  ADSB-RECEIVER-CARD \n%c  ${CARD_VERSION}    `,
        "color: orange; font-weight: bold; background: black",
        "color: white; font-weight: bold; background: dimgray",
    );

    const registry = window as unknown as { customCards?: CardRegistration[] };
    registry.customCards = registry.customCards ?? [];
    registry.customCards.push({
        type: "adsb-receiver-card",
        name: translate(browserLanguage(), "common.name"),
        description: translate(browserLanguage(), "common.description"),
        documentationURL: "https://github.com/jesmak/adsb_live#receiver-card",
        preview: true,
    });
    customElements.define("adsb-receiver-card", AdsbReceiverCard);
}

declare global {
    interface HTMLElementTagNameMap {
        "adsb-receiver-card": AdsbReceiverCard;
    }
}
