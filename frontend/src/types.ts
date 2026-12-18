import type { LovelaceCardConfig } from "./hass";

/** `full` is the whole card, `line` the receiver's status on one row that opens the whole card. */
export type Layout = "full" | "line";
export const LAYOUTS: Layout[] = ["full", "line"];

/** The parts that can be left out, in the order the card has them. Each shows unless set to false. */
export const PARTS = ["show_figures", "show_curve", "show_meter", "show_aircraft", "show_feeders"] as const;
export type Part = (typeof PARTS)[number];

/** The heights given in a sections view's rows. */
export const CHART_ROWS = { least: 1, most: 8, preferred: 1 };
export const LIST_ROWS = { least: 1, most: 20, preferred: 2 };

/** Another feeder's status as a row under the receiver, such as Flightradar24's fr24feed. */
export interface FeederConfig {
    /** Whether the feeder is up: its dot is green when it is on or connected, red when it is off or disconnected, the other way round for a problem sensor. */
    entity: string;
    /** Replaces the entity's own name. */
    name?: string;
    /** A second entity whose state is shown after the first, such as the aircraft the feeder reports. */
    detail?: string;
}

export interface AdsbReceiverCardConfig extends LovelaceCardConfig, Partial<Record<Part, boolean>> {
    /** The receiver's device, from the ADS-B Live integration. */
    device: string;
    layout?: Layout;
    /** Left out, the receiver's name. Empty or only spaces is no title. */
    title?: string;
    icon?: string;
    /** Whether the icon has the status's colour. On by default. */
    icon_color?: boolean;
    chart_rows?: number;
    /** The height of the aircraft's and the feeders' list, which is the same on both tabs and scrolls past it. */
    list_rows?: number;
    /** The card's height in pixels, for a dashboard fitted by the pixel. Set in YAML only. */
    height?: number;
    feeders?: FeederConfig[];
}

export function shows(config: Partial<AdsbReceiverCardConfig> | undefined, part: Part): boolean {
    return config?.[part] !== false;
}
