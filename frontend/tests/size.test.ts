import { describe, expect, it } from "vitest";

import { gapOf, heightPx, leastHeight, removedOptions, rowsOf, validHeight, validRows } from "../src/size";
import { LIST_ROWS, PARTS } from "../src/types";

const none = Object.fromEntries(PARTS.map((part) => [part, false]));

describe("the card's rows", () => {
    it("add up from the parts shown", () => {
        expect(rowsOf({})).toBe(7);
        expect(rowsOf(none)).toBe(2);
        expect(rowsOf({ layout: "line" })).toBe(1);
        expect(leastHeight({ ...none, show_meter: true })).toBe(34 + 46 + 12 + 28);
    });

    it("follow the curve's and the list's heights", () => {
        expect(rowsOf({ chart_rows: 3 })).toBe(9);
        expect(rowsOf({ list_rows: 4 })).toBe(9);
    });

    it("count the tabs only when there are both lists", () => {
        expect(leastHeight({}) - leastHeight({ show_feeders: false })).toBe(38);
        expect(leastHeight({ show_aircraft: false })).toBe(leastHeight({ show_feeders: false }));
    });
});

describe("a height in pixels", () => {
    it("is the card's own outside a sections view, and whole rows in one, never less than the parts need", () => {
        expect(heightPx({ height: 600 }, false)).toBe(600);
        expect(heightPx({ height: 600 }, true)).toBe(10 * 64 - 8);
        expect(heightPx({ height: 100 }, false)).toBe(leastHeight({}));
        expect(heightPx({ height: 300, layout: "line" }, false)).toBe(56);
    });
});

describe("the gaps", () => {
    it("widen only when neither the curve nor a list can grow", () => {
        expect(gapOf({}, 700)).toBe(12);
        expect(gapOf({ ...none, show_meter: true }, 120)).toBe(12);
        expect(gapOf({ ...none, show_meter: true }, 127)).toBe(19);
        expect(gapOf({ ...none, show_meter: true }, 400)).toBe(24);
        expect(gapOf(none, 400)).toBe(12);
    });
});

describe("the options", () => {
    it("take whole rows in their range, or none", () => {
        expect([undefined, null, 1, 20].every((rows) => validRows(rows, LIST_ROWS))).toBe(true);
        expect([0, 21, 2.5, "3"].some((rows) => validRows(rows, LIST_ROWS))).toBe(false);
        expect([undefined, null, 300].every(validHeight)).toBe(true);
        expect([0, -5, "300px", NaN].some(validHeight)).toBe(false);
    });

    it("name what 2.0 removed", () => {
        expect(removedOptions({ device: "a", name: "b", row_step: "half", height: 300 })).toEqual(["name", "row_step"]);
    });
});
