/**
 * The card's height, from its configuration alone, never from its width or its data. It is whole rows of a sections view
 * unless `height` sets it in pixels. What the rows leave over goes to the curve, or without it to the list.
 */
import { CHART_ROWS, LIST_ROWS, shows } from "./types";
import type { AdsbReceiverCardConfig } from "./types";

type Config = Partial<AdsbReceiverCardConfig>;

/** A sections view's row and the gap between two, in pixels. */
const ROW = 56;
const ROW_GAP = 8;

/**
 * The parts' heights in pixels, as the styles have them. The sides are the padding of a wide card and its border, so a
 * narrow card has 8 px more to give to its parts and its rows are the same.
 */
const SIDES = 34;
const HEADER = 32;
/** The line under the title, which starts 2 px above the header row's end. */
const SUB = 14;
const FIGURES = 62;
const METER = 28;
/** The tabs and the room under them. */
export const TABS = 38;
const GAP = 12;
const WIDEST_GAP = 24;

/** Whether the aircraft and the feeders are behind tabs. */
export function tabbed(config: Config): boolean {
    return shows(config, "show_aircraft") && shows(config, "show_feeders");
}

export function hasList(config: Config): boolean {
    return shows(config, "show_aircraft") || shows(config, "show_feeders");
}

/** Without a title the line under it takes its place in the header row. */
export function hasTitle(config: Config): boolean {
    return config.title?.trim() !== "";
}

export function listHeight(config: Config): number {
    return (config.list_rows ?? LIST_ROWS.preferred) * (ROW + ROW_GAP);
}

function partHeights(config: Config): number[] {
    return [
        HEADER + (hasTitle(config) ? SUB : 0),
        ...(shows(config, "show_figures") ? [FIGURES] : []),
        ...(shows(config, "show_curve") ? [heightOf(config.chart_rows ?? CHART_ROWS.preferred)] : []),
        ...(shows(config, "show_meter") ? [METER] : []),
        ...(hasList(config) ? [listHeight(config) + (tabbed(config) ? TABS : 0)] : []),
    ];
}

/** The least height the card's parts take. */
export function leastHeight(config: Config): number {
    const parts = partHeights(config);
    return SIDES + parts.reduce((sum, height) => sum + height, 0) + GAP * (parts.length - 1);
}

/** The card's rows in a sections view. */
export function rowsOf(config: Config): number {
    if (config.layout === "line") {
        return 1;
    }
    return Math.ceil((Math.max(config.height ?? 0, leastHeight(config)) + ROW_GAP) / (ROW + ROW_GAP));
}

/** The height of that many rows in pixels, the gaps between them included. */
function heightOf(rows: number): number {
    return rows * (ROW + ROW_GAP) - ROW_GAP;
}

/** The card's height in pixels: its rows', or outside a sections view its own `height` where that is enough. */
export function heightPx(config: Config, inSections: boolean): number {
    return config.height && !inSections && config.layout !== "line"
        ? Math.max(config.height, leastHeight(config))
        : heightOf(rowsOf(config));
}

/** The gap between the parts, wider when none of them can grow into what the rows leave over. */
export function gapOf(config: Config, height: number): number {
    const gaps = partHeights(config).length - 1;
    const grows = shows(config, "show_curve") || hasList(config);
    return grows || gaps < 1 ? GAP : Math.min(WIDEST_GAP, GAP + Math.floor((height - leastHeight(config)) / gaps));
}

/** Left out, or left empty in YAML, a number of rows is its default. */
export function validRows(rows: unknown, range: { least: number; most: number }): boolean {
    return rows === undefined || rows === null || (Number.isInteger(rows) && Number(rows) >= range.least && Number(rows) <= range.most);
}

export function validHeight(height: unknown): boolean {
    return height === undefined || height === null || (typeof height === "number" && Number.isFinite(height) && height > 0);
}

/** The options the card had before 2.0. */
const REMOVED_OPTIONS = ["name", "height_mode", "max_height", "row_step", "scroll_indicator"];

/** The removed options a configuration still has. */
export function removedOptions(config: object): string[] {
    return REMOVED_OPTIONS.filter((name) => name in config);
}
