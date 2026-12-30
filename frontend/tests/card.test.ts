import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import "../src/adsb-receiver-card";
import type { AdsbReceiverCard } from "../src/adsb-receiver-card";
import type { HomeAssistant } from "../src/hass";
import type { AdsbReceiverCardConfig } from "../src/types";
import { RECEIVER, SENSOR_IDS, addFeeder, entity, hass } from "./fixtures";

const NOW = Date.parse("2026-10-14T07:40:00Z");
const HOUR = 3_600_000;

type Config = Partial<AdsbReceiverCardConfig>;
/** An answer to the aircraft's action, a failure, or one that never comes. */
type Answer = Record<string, unknown> | "failed" | "pending" | Promise<Record<string, unknown>>;

const heard = (seconds: number) => new Date(NOW - seconds * 1000).toISOString();
const PLANE = {
    hex: "46a1b2",
    name: "EXA123",
    type: "A320",
    altitude: 3658,
    speed_kmh: 556,
    rssi: -8.4,
    position: true,
    heard: heard(1),
};
const LIST = { aircraft: [PLANE], altitude_unit: "m" };
const EMPTY = { aircraft: [], altitude_unit: "m" };

/** The receiver's websocket: the statistics, and the action's answers in turn, the last one again after the others. */
function answering(state: HomeAssistant, answers: Answer[] = [LIST], statistics: unknown[] | "failed" | "pending" = []) {
    const calls: Array<Record<string, unknown>> = [];
    state.callWS = (async (message: Record<string, unknown>) => {
        if (message.type !== "call_service") {
            if (statistics === "failed") {
                throw new Error("the websocket closed");
            }
            return statistics === "pending" ? new Promise(() => undefined) : { [(message.statistic_ids as string[])[0]!]: statistics };
        }
        calls.push(message);
        const answer = answers[Math.min(calls.length, answers.length) - 1]!;
        if (answer === "failed") {
            throw new Error("the action failed");
        }
        return answer === "pending" ? new Promise(() => undefined) : { response: await answer };
    }) as HomeAssistant["callWS"];
    return calls;
}

async function settle(element: AdsbReceiverCard): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 0));
    await element.updateComplete;
}

async function card(state: HomeAssistant, config: Config = {}): Promise<AdsbReceiverCard> {
    if (!state.callWS) {
        answering(state);
    }
    const element = document.createElement("adsb-receiver-card");
    element.setConfig({ type: "custom:adsb-receiver-card", device: RECEIVER, ...config } as AdsbReceiverCardConfig);
    element.hass = state;
    document.body.append(element);
    await settle(element);
    return element;
}

const all = (element: AdsbReceiverCard, selector: string) => [...element.shadowRoot!.querySelectorAll<HTMLElement>(selector)];
const one = (element: AdsbReceiverCard, selector: string) => element.shadowRoot!.querySelector<HTMLElement>(selector);
const text = (element: Element | null | undefined) => (element?.textContent ?? "").replace(/\s+/g, " ").trim();
const tab = (element: AdsbReceiverCard, name: string) => all(element, "[role=tab]").find((button) => text(button).startsWith(name));
const shownTab = (element: AdsbReceiverCard) => text(one(element, "[role=tab].on .tab-name"));

function withState(state: HomeAssistant, id: string, value: string, attributes: Record<string, unknown> = {}): HomeAssistant {
    return { ...state, states: { ...state.states, [id]: entity(id, value, attributes) } };
}

/** A receiver with one feeder, connected or not. */
function fed(connected = "on", values: Parameters<typeof hass>[0] = {}): HomeAssistant {
    const state = hass(values);
    addFeeder(state, "fr24", "Flightradar24", connected, { key: "reported_aircraft", state: "5", unit: "lentoalusta" });
    return state;
}

const UNAVAILABLE = Object.fromEntries(Object.keys(SENSOR_IDS).map((key) => [key, "unavailable"]));

describe("adsb-receiver-card", () => {
    beforeEach(() => {
        vi.useFakeTimers({ now: NOW, toFake: ["Date", "setInterval", "clearInterval"] });
        vi.spyOn(console, "warn").mockImplementation(() => undefined);
    });

    afterEach(() => {
        document.body.innerHTML = "";
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it("shows the receiver's state, its figures, the meter, its aircraft and its feeders", async () => {
        const element = await card(fed());
        expect(text(one(element, ".look-title"))).toBe("ADS-B");
        expect(text(one(element, ".pill"))).toBe("Kuulee");
        expect(text(one(element, ".look-sub"))).toBe("184,6 viestiä/s · 142 sijaintia/min");
        expect(all(element, ".tile").map(text)).toEqual(["Seurannassa 7", "Sijainnilla 5", "Kantama 15 min 138 km"]);
        expect(text(one(element, ".levels"))).toBe("Kohina −39,6 dBFS Signaali −18,2 dBFS");
        expect(all(element, ".mark")).toHaveLength(2);
        expect(all(element, "[role=tab]").map(text)).toEqual(["Koneet1", "Syötteet1"]);
        expect(text(one(element, ".plane"))).toBe("EXA123 A320 3 658 m");
        tab(element, "Syötteet")!.click();
        await settle(element);
        expect(text(one(element, ".feeder"))).toBe("Flightradar24 Yhdistetty, 5 lentoalusta");
    });

    it("keeps every part, with dashes, while the receiver is unavailable", async () => {
        const state = fed("on", UNAVAILABLE);
        const calls = answering(state);
        const element = await card(state);
        expect(text(one(element, ".pill"))).toBe("Ei saatavilla");
        expect(text(one(element, ".look-sub"))).toBe("Vastaanottimelta ei saada tietoja");
        expect(all(element, ".tile-value").map(text)).toEqual(["–", "–", "–"]);
        expect(text(one(element, ".levels"))).toBe("Kohina – Signaali –");
        expect(all(element, ".mark")).toHaveLength(0);
        expect(one(element, ".plot")).not.toBeNull();
        expect(text(one(element, ".pane"))).toBe("Koneita ei saatu luettua");
        expect(calls).toHaveLength(0);
    });

    it.each([
        ["show_figures", ".figures"],
        ["show_curve", ".curve"],
        ["show_meter", ".levels"],
    ] as const)("leaves out what %s turns off", async (part, selector) => {
        const element = await card(hass(), { [part]: false });
        expect(one(element, selector)).toBeNull();
        expect(one(element, ".pane")).not.toBeNull();
    });

    it("has no list without the aircraft and the feeders, and no tabs with only one of them", async () => {
        expect(one(await card(fed(), { show_aircraft: false, show_feeders: false }), ".pane")).toBeNull();
        const feeders = await card(fed(), { show_aircraft: false });
        expect(one(feeders, ".tabs")).toBeNull();
        expect(one(feeders, ".feeder")).not.toBeNull();
        const none = await card(hass(), { show_aircraft: false });
        expect(text(one(none, ".pane"))).toBe("Vastaanottimella ei ole syötteitä");
    });

    it("gives the list the tabs' room when the receiver has no feeders, so the height stays", async () => {
        const without = await card(hass());
        expect(one(without, ".tabs")).toBeNull();
        expect(one(without, ".pane")!.getAttribute("style")).toContain("166px");
        const style = one(without, "ha-card")!.getAttribute("style");
        expect(style).toBe("height: 440px");
        expect(one(await card(fed()), "ha-card")!.getAttribute("style")).toBe(style);
    });

    it("is whole rows in a sections view, and its own height in pixels elsewhere", async () => {
        const element = await card(hass(), { height: 600 });
        const height = () => one(element, "ha-card")!.getAttribute("style");
        expect(height()).toBe("height: 600px");
        element.layout = "grid";
        await element.updateComplete;
        expect(height()).toBe("height: 632px");
        expect(element.getGridOptions()).toEqual({ columns: 12, min_columns: 9, max_columns: 12, rows: 10, min_rows: 10, max_rows: 10 });
    });

    it("has the title it is given, or none for a space or an empty one, when the rates take its place", async () => {
        expect(text(one(await card(hass(), { title: "Katto" }), ".look-title"))).toBe("Katto");
        expect(one(await card(hass(), { title: "" }), ".look-title")).toBeNull();
        const none = await card(hass(), { title: " " });
        expect(one(none, ".look-title")).toBeNull();
        expect(text(one(none, ".look-header > .look-sub"))).toContain("viestiä/s");
    });

    it("asks for a receiver, or says that the one chosen isn't there, under its own icon and title alone", async () => {
        const said = async (config: Config) => {
            const element = await card(hass(), config);
            expect(one(element, ".look-beside") !== null).toBe(config.layout === "line");
            expect(one(element, ".tinted")).toBeNull();
            return text(one(element, "ha-card"));
        };
        expect(await said({ device: undefined })).toBe("Valitse vastaanotin kortin asetuksista");
        expect(await said({ device: "", layout: "line" })).toBe("Valitse vastaanotin kortin asetuksista");
        expect(await said({ device: "nothing0001" })).toBe("Vastaanotinta ei löydy");
        expect(await said({ device: "nothing0001", layout: "line" })).toBe("Vastaanotinta ei löydy");
        expect(await said({ device: "nothing0001", title: "Katto" })).toBe("Katto Vastaanotinta ei löydy");
        expect(one(await card(hass(), { device: "nothing0001", icon: "mdi:radar" }), ".look-header .look-disc")).not.toBeNull();
    });

    it("has an icon only when it is given one, in the status's colour unless that is off", async () => {
        for (const layout of ["full", "line"] as const) {
            expect(one(await card(hass(), { layout, icon: " " }), ".look-disc")).toBeNull();
            expect(one(await card(hass(), { layout, icon: "mdi:radar" }), ".tinted .look-disc")).not.toBeNull();
            const plain = await card(hass(), { layout, icon: "mdi:radar", icon_color: false });
            expect(one(plain, ".look-disc")).not.toBeNull();
            expect(one(plain, ".tinted")).toBeNull();
        }
    });

    it("opens what is clicked", async () => {
        const element = await card(fed());
        const opened: string[] = [];
        element.addEventListener("hass-more-info", (event) => opened.push((event as CustomEvent<{ entityId: string }>).detail.entityId));
        one(element, ".tile")!.click();
        one(element, ".levels button")!.click();
        tab(element, "Syötteet")!.click();
        await settle(element);
        one(element, ".feeder")!.click();
        expect(opened).toEqual([SENSOR_IDS.aircraft_tracked, SENSOR_IDS.noise, "binary_sensor.fr24_connection"]);
    });

    it("draws itself again for its own states and not for others", async () => {
        const state = fed();
        const element = await card(state);
        const draws = (next: HomeAssistant) => {
            element.hass = next;
            return (element as unknown as { shouldUpdate(changed: Map<string, unknown>): boolean }).shouldUpdate(
                new Map([["hass", state]]),
            );
        };
        expect(draws(withState(state, "light.kitchen", "on"))).toBe(false);
        expect(draws(withState(state, SENSOR_IDS.signal, "-20"))).toBe(true);
        expect(draws(withState(state, "binary_sensor.fr24_connection", "off"))).toBe(true);
        expect(draws({ ...state, locale: { language: "en" } })).toBe(true);
    });

    describe("a receiver that tracks nothing", () => {
        const quiet = (changed: string) => {
            const state = hass({ aircraft_tracked: "0", aircraft_with_position: "0", positions_per_minute: "0" });
            state.states[SENSOR_IDS.aircraft_tracked]!.last_changed = changed;
            return state;
        };
        const hourAgo = (hours: number, max: number) => ({ start: NOW - 40 * 60_000 - hours * HOUR, mean: max / 2, max });

        it.each([
            { changed: "2026-10-14T07:15:00Z", rows: [hourAgo(1, 3)], says: "Viimeksi kuultu 25 min sitten" },
            { changed: "2026-10-14T04:30:00Z", rows: [hourAgo(3, 2), hourAgo(2, 0)], says: "Viimeksi kuultu 3 h sitten" },
            // Changed by a restart in a silent hour: the last hour with an aircraft ended at 4.
            { changed: "2026-10-14T06:30:00Z", rows: [hourAgo(4, 2), hourAgo(1, 0)], says: "Viimeksi kuultu 3 h sitten" },
            { changed: "2026-10-14T06:30:00Z", rows: [hourAgo(1, 0)], says: "Mitään ei ole kuultu 24 tuntiin" },
        ])("says '$says'", async ({ changed, rows, says }) => {
            const state = quiet(changed);
            answering(state, [EMPTY], rows);
            expect(text(one(await card(state), ".look-sub"))).toBe(says);
        });

        it("shows the rates until the recorder answers, and while something is heard without a position", async () => {
            const waiting = quiet("2026-10-14T04:30:00Z");
            answering(waiting, [EMPTY], "pending");
            expect(text(one(await card(waiting), ".look-sub"))).toContain("viestiä/s");
            const unlocated = hass({ aircraft_tracked: "1", aircraft_with_position: "0", positions_per_minute: "0" });
            const element = await card(unlocated);
            expect(text(one(element, ".pill"))).toBe("Hiljaista");
            expect(text(one(element, ".look-sub"))).toBe("184,6 viestiä/s · 0 sijaintia/min");
        });
    });

    describe("the curve", () => {
        const ROWS = [
            { start: Date.parse("2026-10-13T08:00:00Z"), mean: 1, max: 1 },
            { start: Date.parse("2026-10-13T19:00:00Z"), mean: 4.5, max: 6 },
        ];
        async function drawn(statistics: Parameters<typeof answering>[2] = ROWS): Promise<AdsbReceiverCard> {
            const state = hass({ aircraft_tracked: "2" });
            answering(state, [EMPTY], statistics);
            const element = await card(state);
            one(element, ".plot")!.getBoundingClientRect = () => ({ left: 0, top: 0, width: 360, height: 40 }) as DOMRect;
            return element;
        }
        const path = (element: AdsbReceiverCard) => one(element, ".series")!.getAttribute("d");

        it("is drawn from the hourly statistics, with its peak", async () => {
            const element = await drawn();
            expect(path(element)).toMatch(/^M12\.5,.*L177\.5,.*L360\.0,/);
            expect(text(one(element, ".look-legend"))).toBe("Huippu 6");
        });

        it("is empty until the recorder answers, and a dot when it has no hour yet", async () => {
            expect(path(await drawn("pending"))).toBe("");
            expect(path(await drawn("failed"))).toBe("");
            const lone = await drawn([]);
            expect(one(lone, ".series")!.classList.contains("lone")).toBe(true);
        });

        it("shows the hour pointed at, and nothing once the pointer leaves or the card is taken off the page", async () => {
            const element = await drawn();
            const point = async (type: string, clientX = 0) => {
                one(element, ".plot")!.dispatchEvent(new MouseEvent(type, { clientX }));
                await element.updateComplete;
            };
            await point("pointermove", 180);
            expect(text(one(element, ".look-tip"))).toBe("19.00–20.00 Keskimäärin4,5 Enintään6");
            await point("pointermove", 358);
            expect(text(one(element, ".look-tip"))).toBe("Nyt Seurannassa2");
            await point("pointerleave");
            expect(one(element, ".look-tip")).toBeNull();
            await point("pointermove", 180);
            element.remove();
            document.body.append(element);
            await element.updateComplete;
            expect(one(element, ".look-tip")).toBeNull();
        });

        it("is walked with the arrow keys", async () => {
            const element = await drawn();
            const press = async (key: string) => {
                one(element, ".plot")!.dispatchEvent(new KeyboardEvent("keydown", { key }));
                await element.updateComplete;
                return text(one(element, ".look-tip b"));
            };
            expect(await press("ArrowRight")).toBe("8.00–9.00");
            expect(await press("ArrowRight")).toBe("19.00–20.00");
            expect(await press("End")).toBe("Nyt");
            expect(await press("ArrowRight")).toBe("Nyt");
        });
    });

    describe("the aircraft", () => {
        it("are read every 10 seconds, behind the other tab too, and not off the page", async () => {
            const state = fed();
            const calls = answering(state);
            const element = await card(state);
            expect(calls).toEqual([
                {
                    type: "call_service",
                    domain: "adsb_live",
                    service: "get_receiver_aircraft",
                    service_data: { device: RECEIVER },
                    return_response: true,
                },
            ]);
            await vi.advanceTimersByTimeAsync(10_000);
            expect(calls).toHaveLength(2);
            tab(element, "Syötteet")!.click();
            await settle(element);
            await vi.advanceTimersByTimeAsync(10_000);
            expect(calls).toHaveLength(3);
            element.remove();
            await vi.advanceTimersByTimeAsync(30_000);
            expect(calls).toHaveLength(3);
            document.body.append(element);
            await settle(element);
            expect(calls).toHaveLength(4);
        });

        it("are counted the same on their tab whichever tab is shown, though the sensor is behind", async () => {
            const state = fed("on", { aircraft_tracked: "3" });
            answering(state, [LIST, EMPTY]);
            const element = await card(state);
            const count = () => text(tab(element, "Koneet")!.querySelector(".count"));
            expect(count()).toBe("1");
            tab(element, "Syötteet")!.click();
            await settle(element);
            expect(count()).toBe("1");
            await vi.advanceTimersByTimeAsync(10_000);
            await settle(element);
            expect(count()).toBe("0");
            tab(element, "Koneet")!.click();
            await settle(element);
            expect(count()).toBe("0");
        });

        it("are not read by a card with only the feeders", async () => {
            const state = fed();
            const calls = answering(state);
            await card(state, { show_aircraft: false });
            expect(calls).toHaveLength(0);
        });

        it("are never read twice at a time, nor without ADS-B Live's action", async () => {
            const slow = hass();
            const calls = answering(slow, ["pending"]);
            await card(slow);
            await vi.advanceTimersByTimeAsync(30_000);
            expect(calls).toHaveLength(1);

            const old = hass();
            old.services = { adsb_live: {} };
            const none = answering(old);
            expect(text(one(await card(old), ".pane"))).toBe("Koneita ei saatu luettua");
            expect(none).toHaveLength(0);
        });

        it.each([
            { answers: ["pending"], says: "" },
            { answers: ["failed"], says: "Koneita ei saatu luettua" },
            { answers: [EMPTY], says: "Viimeisen minuutin aikana ei ole kuultu koneita" },
            { answers: ["failed", LIST], says: "EXA123 A320 3 658 m" },
            // An answer is kept when a later reading fails, an empty one too.
            { answers: [LIST, "failed"], says: "EXA123 A320 3 658 m" },
            { answers: [EMPTY, "failed"], says: "Viimeisen minuutin aikana ei ole kuultu koneita" },
        ] as Array<{ answers: Answer[]; says: string }>)("say '$says' after $answers", async ({ answers, says }) => {
            const state = hass();
            answering(state, answers);
            const element = await card(state);
            for (let reading = 1; reading < answers.length; reading++) {
                await vi.advanceTimersByTimeAsync(10_000);
            }
            await settle(element);
            expect(text(one(element, ".pane"))).toBe(says);
        });

        it.each([
            { plane: {}, row: "EXA123 A320 3 658 m" },
            { plane: { altitude: undefined, on_ground: true }, row: "EXA123 A320 maassa" },
            { plane: { altitude: undefined, type: undefined }, row: "EXA123 –" },
        ])("write $plane as '$row'", async ({ plane, row }) => {
            const state = hass();
            answering(state, [{ ...LIST, aircraft: [{ ...PLANE, ...plane }] }]);
            expect(text(one(await card(state), ".plane"))).toBe(row);
        });

        it("are marked when they have no position, and put the last heard first", async () => {
            const state = hass();
            answering(state, [
                {
                    ...LIST,
                    aircraft: [
                        { ...PLANE, hex: "1", name: "OLD", heard: heard(30) },
                        { ...PLANE, hex: "2", name: "NEW", position: false },
                    ],
                },
            ]);
            const planes = all(await card(state), ".plane");
            expect(planes.map((plane) => text(plane.querySelector(".callsign")))).toEqual(["NEW", "OLD"]);
            expect(planes.map((plane) => !!plane.querySelector("ha-icon"))).toEqual([true, false]);
        });

        it("of one receiver are dropped when another is picked, a late answer with them", async () => {
            const state = hass();
            for (const [key, value] of [
                ["positions_per_minute", "9"],
                ["aircraft_tracked", "1"],
            ] as const) {
                const id = `sensor.second_${key}`;
                state.entities![id] = { entity_id: id, device_id: "receiver0002", platform: "adsb_live", translation_key: key };
                state.states[id] = entity(id, value);
            }
            state.devices!.receiver0002 = { id: "receiver0002", name: "Toinen", manufacturer: "readsb" };
            let late: (answer: Record<string, unknown>) => void = () => undefined;
            const calls = answering(state, [
                LIST,
                new Promise((resolve) => (late = resolve)),
                { ...LIST, aircraft: [{ ...PLANE, name: "BRAVO" }] },
            ]);
            const element = await card(state);
            await vi.advanceTimersByTimeAsync(10_000);
            element.setConfig({ type: "custom:adsb-receiver-card", device: "receiver0002" } as AdsbReceiverCardConfig);
            await settle(element);
            expect(all(element, ".plane")).toHaveLength(0);
            late({ ...LIST, aircraft: [{ ...PLANE, name: "LATE" }] });
            await settle(element);
            await settle(element);
            expect(calls.at(-1)).toMatchObject({ service_data: { device: "receiver0002" } });
            expect(all(element, ".callsign").map(text)).toEqual(["BRAVO"]);
        });
    });

    describe("a row's popup", () => {
        const point = async (element: AdsbReceiverCard, selector: string, type = "pointermove", pointerType = "mouse") => {
            one(element, selector)!.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, pointerType }));
            await element.updateComplete;
        };
        const lines = (element: AdsbReceiverCard) =>
            all(element, ".row-tip > *").map((line) => (line.children.length ? [...line.children].map(text).join(": ") : text(line)));

        it.each([
            { plane: {}, says: ["Tyyppi: A320", "Nopeus: 556 km/h", "Signaali: −8,4 dBFS", "Kuultu: juuri nyt"] },
            {
                plane: { registration: "OH-ZZA", heard: heard(59), speed_kmh: undefined, position: false },
                says: ["Tyyppi: A320", "Rekisteritunnus: OH-ZZA", "Signaali: −8,4 dBFS", "Sijainti: ei tiedossa", "Kuultu: 59 s sitten"],
            },
            // Named by its registration, it isn't told twice.
            {
                plane: { type: undefined, rssi: undefined, registration: "EXA123", heard: heard(125) },
                says: ["Nopeus: 556 km/h", "Kuultu: 2 min sitten"],
            },
        ])("tells what is known of an aircraft: $says", async ({ plane, says }) => {
            const state = hass();
            answering(state, [{ ...LIST, aircraft: [{ ...PLANE, ...plane }] }]);
            const element = await card(state);
            await point(element, ".plane");
            expect(lines(element)).toEqual(["EXA123", ...says]);
            await point(element, ".pane", "pointerleave");
            expect(one(element, ".row-tip")).toBeNull();
        });

        it("moves along a row without the card being drawn again", async () => {
            const element = await card(hass());
            await point(element, ".plane");
            const drawn = vi.spyOn(element as unknown as { render: () => unknown }, "render");
            await point(element, ".plane");
            expect(drawn).not.toHaveBeenCalled();
            expect(one(element, ".row-tip")).not.toBeNull();
        });

        it("tells a feeder's status and detail to a mouse, but not to a touch", async () => {
            const element = await card(fed(), { show_aircraft: false });
            await point(element, ".feeder", "pointerdown", "touch");
            expect(one(element, ".row-tip")).toBeNull();
            await point(element, ".feeder");
            expect(lines(element)).toEqual(["Flightradar24", "Tila: Yhdistetty", "Lisätieto: 5 lentoalusta"]);
        });

        it("leaves a missing feeder's info button to its own, and one without a name out", async () => {
            const named = await card(hass(), { show_aircraft: false, feeders: [{ entity: "binary_sensor.missing", name: "Oma" }] });
            await point(named, ".feeder-name");
            expect(lines(named)).toEqual(["Oma", "Tila: Entiteettiä ei löydy"]);
            await point(named, ".look-ids-button");
            expect(one(named, ".row-tip")).toBeNull();

            const nameless = await card(hass(), { show_aircraft: false, feeders: [{ entity: "binary_sensor.missing" }] });
            await point(nameless, ".feeder-name");
            expect(one(nameless, ".row-tip")).toBeNull();
        });

        it("stays after a touch until the next one elsewhere, and goes when the list scrolls", async () => {
            const element = await card(hass());
            await point(element, ".plane", "pointerdown", "touch");
            await point(element, ".pane", "pointerleave", "touch");
            expect(one(element, ".row-tip")).not.toBeNull();
            await point(element, ".tile", "pointerdown", "touch");
            expect(one(element, ".row-tip")).toBeNull();
            await point(element, ".plane");
            one(element, ".pane")!.dispatchEvent(new Event("scroll"));
            await element.updateComplete;
            expect(one(element, ".row-tip")).toBeNull();
        });
    });

    describe("the feeders", () => {
        it("open first while one of them has a problem, until a tab is picked", async () => {
            const state = fed();
            const element = await card(state);
            const link = async (value: string) => {
                element.hass = withState(state, "binary_sensor.fr24_connection", value);
                await settle(element);
            };
            expect(shownTab(element)).toBe("Koneet");
            for (const problem of ["off", "unavailable"]) {
                await link(problem);
                expect(shownTab(element)).toBe("Syötteet");
                expect(one(element, ".tabs .dot")?.title).toBe("Syötteessä on ongelma");
                expect(one(element, ".feeder .dot")!.classList.contains("error")).toBe(true);
                await link("on");
                expect(shownTab(element)).toBe("Koneet");
            }
            // Home Assistant's unknown says neither up nor down.
            await link("unknown");
            expect(one(element, ".tabs .dot")).toBeNull();
            tab(element, "Koneet")!.click();
            await link("off");
            expect(shownTab(element)).toBe("Koneet");
        });

        it("of the card's own come after the integration's, and say which entity isn't there", async () => {
            const element = await card(fed(), { show_aircraft: false, feeders: [{ entity: "binary_sensor.missing", name: "Oma" }] });
            expect(all(element, ".feeder").map(text)).toEqual([
                "Flightradar24 Yhdistetty, 5 lentoalusta",
                "Oma Entiteettiä ei löydy binary_sensor.missing",
            ]);
            // The ID is only behind the info button.
            expect(text(one(element, ".feeder .look-ids"))).toBe("binary_sensor.missing");
        });

        it("open what is there of a feeder, and say once what isn't", async () => {
            const gone = "sensor.missing";
            const state = withState(hass(), "binary_sensor.own", "on");
            const element = await card(state, {
                show_aircraft: false,
                feeders: [
                    { entity: "binary_sensor.own", name: "Oma", detail: gone },
                    { entity: "binary_sensor.missing", detail: gone },
                ],
            });
            expect(all(element, ".feeder-main").map(text)).toEqual(["Oma Yhdistetty, Entiteettiä ei löydy", "Entiteettiä ei löydy"]);
            const opened: string[] = [];
            element.addEventListener("hass-more-info", (event) => opened.push((event as CustomEvent).detail.entityId));
            all(element, ".feeder-main").forEach((row) => row.click());
            expect(opened).toEqual(["binary_sensor.own"]);
        });
    });

    describe("the line", () => {
        const says = async (state: HomeAssistant, config: Config = {}) => {
            const element = await card(state, { layout: "line", ...config });
            return [text(one(element, ".look-line-main")), text(one(element, ".look-rest-long"))];
        };

        it("has the status and its figures, or what is wrong in their place", async () => {
            expect(await says(fed())).toEqual(["Kuulee", "7 seurannassa · 5 sijainnilla"]);
            expect(await says(fed("off"))).toEqual(["Kuulee", "Flightradar24 poikki"]);
            expect(await says(fed("off"), { show_feeders: false })).toEqual(["Kuulee", "7 seurannassa · 5 sijainnilla"]);
            expect(await says(hass(UNAVAILABLE))).toEqual(["Ei saatavilla", ""]);
            const two = fed("off");
            addFeeder(two, "afi", "adsb.fi", "off", { key: "mlat_peers", state: "0" });
            expect(await says(two)).toEqual(["Kuulee", "2 syötettä poikki"]);
            expect(await says(hass(), { feeders: [{ entity: "binary_sensor.missing" }] })).toEqual(["Kuulee", "Entiteettiä ei löydy"]);
            expect(await says(hass(), { feeders: [{ entity: "binary_sensor.missing", name: "Oma" }] })).toEqual(["Kuulee", "Oma poikki"]);
        });

        it("reads no aircraft, and opens the whole card without its own options", async () => {
            const state = fed();
            const calls = answering(state);
            const element = await card(state, { layout: "line", list_rows: 3 });
            expect(calls).toHaveLength(0);
            expect(element.getGridOptions()).toMatchObject({ rows: 1, min_rows: 1, max_rows: 1 });
            one(element, ".look-line")!.click();
            await settle(element);
            const whole = element.shadowRoot!.querySelector<AdsbReceiverCard>("dialog adsb-receiver-card")!;
            await settle(whole);
            expect(whole.getGridOptions()).toMatchObject({ rows: 8 });
            one(whole, ".close")!.click();
            await settle(element);
            expect(element.shadowRoot!.querySelector("dialog adsb-receiver-card")).toBeNull();
        });
    });

    describe("the whole card opened from the line", () => {
        async function opened() {
            const state = fed();
            const element = await card(state, { layout: "line" });
            one(element, ".look-line")!.click();
            await settle(element);
            const dialog = element.shadowRoot!.querySelector("dialog")!;
            return { state, element, dialog, whole: dialog.querySelector<AdsbReceiverCard>("adsb-receiver-card")! };
        }

        it("follows the states the line gets", async () => {
            const { state, element, whole } = await opened();
            element.hass = withState(state, SENSOR_IDS.aircraft_tracked, "31");
            await settle(element);
            await settle(whole);
            expect(text(one(whole, ".tile-value"))).toBe("31");
        });

        it("closes with a click outside it, but not inside", async () => {
            const { dialog } = await opened();
            dialog.getBoundingClientRect = () => ({ left: 10, top: 10, right: 100, bottom: 100 }) as DOMRect;
            const click = (clientX: number) =>
                ["pointerdown", "click"].forEach((type) => dialog.dispatchEvent(new MouseEvent(type, { clientX, clientY: 50 })));
            click(50);
            expect(dialog.open).toBe(true);
            click(5);
            expect(dialog.open).toBe(false);
        });

        it("closes when the line is taken off the page, and stops following the window", async () => {
            const removed = vi.spyOn(window, "removeEventListener");
            const { element, dialog } = await opened();
            element.remove();
            expect(dialog.open).toBe(false);
            expect(removed.mock.calls.map(([type]) => type)).toEqual(expect.arrayContaining(["resize", "scroll"]));
        });
    });

    describe("a configuration", () => {
        const set = (config: object) => () =>
            document
                .createElement("adsb-receiver-card")
                .setConfig({ type: "custom:adsb-receiver-card", ...config } as AdsbReceiverCardConfig);

        it("is refused when it can't be shown, naming what 2.0 removed", () => {
            expect(set({ device: 5 })).toThrow("Invalid configuration");
            expect(set({ device: RECEIVER, icon: 5 })).toThrow("Invalid configuration");
            expect(set({ device: RECEIVER, icon_color: "no" })).toThrow("Invalid configuration");
            expect(set({ device: RECEIVER, layout: "compact" })).toThrow(/^Invalid layout/);
            expect(set({ device: RECEIVER, list_rows: 0 })).toThrow(/list_rows must be a whole number from 1 to 20/);
            expect(set({ device: RECEIVER, height: "tall" })).toThrow(/^Invalid height/);
            expect(set({ device: RECEIVER, name: "Roof", row_step: "half" })).toThrow(/name, row_step/);
        });

        it("takes options left empty in YAML as unset", () => {
            expect(set({ device: RECEIVER, height: null, list_rows: null, chart_rows: null, title: null, feeders: null })).not.toThrow();
        });
    });
});

describe("the editor", () => {
    const base = { type: "custom:adsb-receiver-card", device: RECEIVER };
    const PARTS = ["show_figures", "show_curve", "show_meter", "show_aircraft", "show_feeders"];

    async function saved(config: object, form: object): Promise<unknown> {
        const editor = document.createElement("adsb-receiver-card-editor");
        let last: unknown;
        editor.addEventListener("config-changed", (event) => (last = (event as CustomEvent<{ config: unknown }>).detail.config));
        editor.setConfig(config as AdsbReceiverCardConfig);
        editor.hass = hass();
        document.body.append(editor);
        await editor.updateComplete;
        editor
            .shadowRoot!.querySelector("ha-form")!
            .dispatchEvent(new CustomEvent("value-changed", { detail: { value: { ...config, shown: PARTS, ...form } } }));
        // A typed change waits for the typing to pause, or for the field to be left.
        editor.dispatchEvent(new Event("focusout"));
        return last;
    }

    it("saves only what differs from the defaults", async () => {
        expect(await saved(base, { layout: "full", list_rows: 2, chart_rows: 1, title: "", icon: "mdi:radar" })).toEqual({
            ...base,
            icon: "mdi:radar",
        });
        expect(await saved({ ...base, show_meter: false }, { shown: PARTS.slice(1), list_rows: 4 })).toEqual({
            ...base,
            show_figures: false,
            list_rows: 4,
        });
    });

    it("asks for the icon's colour only with an icon, and saves it only when off", async () => {
        const names = async (config: object) => {
            const editor = document.createElement("adsb-receiver-card-editor");
            editor.setConfig({ ...base, ...config });
            editor.hass = hass();
            document.body.append(editor);
            await editor.updateComplete;
            return (editor.shadowRoot!.querySelector("ha-form") as unknown as { schema: Array<{ name: string }> }).schema.map(
                (field) => field.name,
            );
        };
        expect(await names({})).not.toContain("icon_color");
        expect(await names({ icon: "mdi:radar" })).toContain("icon_color");
        const icon = { ...base, icon: "mdi:radar" };
        expect(await saved(icon, { icon_color: true })).toEqual(icon);
        expect(await saved(icon, { icon_color: false })).toEqual({ ...icon, icon_color: false });
    });

    it("keeps the same feeder open when the list changes around it", async () => {
        const editor = document.createElement("adsb-receiver-card-editor");
        editor.setConfig({
            ...base,
            feeders: ["a", "b", "c"].map((name) => ({ entity: `binary_sensor.${name}` })),
        } as AdsbReceiverCardConfig);
        editor.hass = hass();
        document.body.append(editor);
        await editor.updateComplete;
        const inner = editor as unknown as {
            open?: number;
            config: AdsbReceiverCardConfig;
            move(i: number, by: number): void;
            removeFeeder(i: number): void;
        };
        const open = () => (inner.open === undefined ? undefined : inner.config.feeders![inner.open]!.entity);
        inner.open = 1;
        inner.move(1, 1);
        expect(open()).toBe("binary_sensor.b");
        inner.move(1, 1);
        expect(open()).toBe("binary_sensor.b");
        inner.removeFeeder(0);
        expect(open()).toBe("binary_sensor.b");
        inner.removeFeeder(inner.open);
        expect(open()).toBeUndefined();
        expect(inner.config.feeders!.map((feeder) => feeder.entity)).toEqual(["binary_sensor.c"]);
    });

    it("keeps a title of a space, and what only YAML has", async () => {
        expect(await saved({ ...base, height: 500 }, { title: " " })).toEqual({ ...base, height: 500, title: " " });
        expect(await saved({ ...base, title: "" }, { icon: "mdi:radar" })).toEqual({ ...base, title: "", icon: "mdi:radar" });
    });
});
