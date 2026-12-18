/**
 * The card's visual editor, in the order the card is read: the layout, the header, the receiver, the parts shown with
 * their heights, and the feeders of other sources. Home Assistant provides ha-form and the selectors.
 */
import { LitElement, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { PLATFORM, RECEIVER_MANUFACTURER } from "./const";
import {
    Typing,
    editorHelperStyle,
    editorList,
    editorListStyle,
    editorTools,
    helperOf,
    layoutField,
    shownField,
    typedOnly,
} from "./editor-parts";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { hasList } from "./size";
import { CHART_ROWS, LAYOUTS, LIST_ROWS, PARTS, shows } from "./types";
import type { AdsbReceiverCardConfig, FeederConfig, Part } from "./types";

type FormData = Record<string, unknown>;

/** Shown in the form but left out of the configuration. */
const DEFAULTS: FormData = { layout: "full", icon_color: true, chart_rows: CHART_ROWS.preferred, list_rows: LIST_ROWS.preferred };

function rowsField(name: string, range: { least: number; most: number }) {
    return { name, selector: { number: { min: range.least, max: range.most, step: 1, mode: "box" } } };
}

const FEEDER_SCHEMA = [
    { name: "entity", required: true, selector: { entity: {} } },
    { name: "name", selector: { text: {} } },
    { name: "detail", selector: { entity: {} } },
];

/** A feeder keeps only what is filled in, so the configuration stays short. */
function compactFeeder(feeder: FeederConfig): FeederConfig {
    return {
        entity: feeder.entity ?? "",
        ...(feeder.name ? { name: feeder.name } : {}),
        ...(feeder.detail ? { detail: feeder.detail } : {}),
    };
}

export class AdsbReceiverCardEditor extends LitElement {
    static styles = [editorListStyle, editorHelperStyle];

    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config?: AdsbReceiverCardConfig;
    /** The feeder whose settings are open. */
    @state() private open?: number;
    private readonly typing = new Typing(this, () => this.send());

    public setConfig(config: AdsbReceiverCardConfig): void {
        this.config = { ...config };
    }

    protected render(): TemplateResult | typeof nothing {
        const { config, hass } = this;
        if (!hass || !config) {
            return nothing;
        }
        const text = (key: string) => this.text(key);
        const schema = [
            layoutField(LAYOUTS, text),
            { name: "title", selector: { text: {} } },
            { name: "icon", selector: { icon: {} } },
            ...(config.icon?.trim() ? [{ name: "icon_color", selector: { boolean: {} } }] : []),
            {
                name: "device",
                required: true,
                selector: { device: { filter: { integration: PLATFORM, manufacturer: RECEIVER_MANUFACTURER } } },
            },
            shownField(PARTS, (part) => text(`editor.${part}`)),
            ...(shows(config, "show_curve") ? [rowsField("chart_rows", CHART_ROWS)] : []),
            ...(hasList(config) ? [rowsField("list_rows", LIST_ROWS)] : []),
        ];
        return html`<ha-form
                .hass=${hass}
                .data=${{ ...DEFAULTS, ...config, shown: PARTS.filter((part) => shows(config, part)) }}
                .schema=${schema}
                .computeLabel=${(entry: { name: string }) => text(`editor.${entry.name}`)}
                .computeHelper=${(entry: { name: string }) => helperOf(text, entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>
            ${shows(config, "show_feeders") ? this.feeders(hass, text) : nothing}`;
    }

    private feeders(hass: HomeAssistant, text: (key: string) => string): TemplateResult {
        const feeders = this.config?.feeders ?? [];
        const tools = { up: text("editor.up"), down: text("editor.down"), remove: text("editor.remove") };
        return html`${editorList(
                feeders.map((feeder, index) => {
                    const entity = hass.states[feeder.entity];
                    const title = feeder.name || (entity?.attributes.friendly_name as string | undefined) || feeder.entity;
                    return {
                        icon: "mdi:upload-network-outline",
                        title: title || text("editor.feeders_new"),
                        sub: title && title !== feeder.entity ? feeder.entity : undefined,
                        open: this.open === index,
                        toggle: () => (this.open = this.open === index ? undefined : index),
                        tools: editorTools(
                            index,
                            feeders.length,
                            tools,
                            (by) => this.move(index, by),
                            () => this.removeFeeder(index),
                        ),
                        form: () =>
                            html`<ha-form
                                .hass=${hass}
                                .data=${feeder}
                                .schema=${FEEDER_SCHEMA}
                                .computeLabel=${(entry: { name: string }) => text(`editor.feeder_${entry.name}`)}
                                .computeHelper=${(entry: { name: string }) => helperOf(text, `feeder_${entry.name}`)}
                                @value-changed=${(event: CustomEvent<{ value: FeederConfig }>) => this.feederChanged(event, index)}
                            ></ha-form>`,
                    };
                }),
                { heading: text("editor.feeders"), none: text("editor.feeders_none"), add: text("editor.feeders_add") },
                () => {
                    this.open = feeders.length;
                    this.setFeeders([...feeders, { entity: "" }], false);
                },
            )}
            <div class="editor-helper">${text("editor.feeders_helper")}</div>`;
    }

    private move(index: number, by: number): void {
        const feeders = [...(this.config?.feeders ?? [])];
        const [moved] = feeders.splice(index, 1);
        feeders.splice(index + by, 0, moved!);
        if (this.open === index) {
            this.open = index + by;
        } else if (this.open === index + by) {
            this.open = index;
        }
        this.setFeeders(feeders, false);
    }

    private removeFeeder(index: number): void {
        if (this.open !== undefined && this.open >= index) {
            this.open = this.open === index ? undefined : this.open - 1;
        }
        this.setFeeders(
            (this.config?.feeders ?? []).filter((_, at) => at !== index),
            false,
        );
    }

    private feederChanged(event: CustomEvent<{ value: FeederConfig }>, index: number): void {
        event.stopPropagation();
        const feeders = this.config?.feeders ?? [];
        const changed = compactFeeder(event.detail.value);
        this.setFeeders(
            feeders.map((feeder, at) => (at === index ? changed : feeder)),
            typedOnly(changed, feeders[index], ["name"]),
        );
    }

    private setFeeders(feeders: FeederConfig[], typed: boolean): void {
        const config = { ...this.config!, feeders };
        if (!feeders.length) {
            delete (config as Partial<AdsbReceiverCardConfig>).feeders;
        }
        this.config = config;
        this.typing.changed(typed);
    }

    private valueChanged(event: CustomEvent<{ value: FormData }>): void {
        event.stopPropagation();
        const { shown, ...value } = event.detail.value as FormData & { shown?: Part[] };
        // The form's values with the configuration's keys in their order, so the YAML doesn't reshuffle at every change.
        const before = this.config!;
        const order = [...Object.keys(before).filter((key) => key in value), ...Object.keys(value)];
        const config = Object.fromEntries(order.map((key) => [key, value[key]])) as AdsbReceiverCardConfig;
        for (const part of PARTS) {
            if ((shown ?? []).includes(part)) {
                delete config[part];
            } else {
                config[part] = false;
            }
        }
        for (const [key, set] of Object.entries(config)) {
            if (set === undefined || set === null || set === "" || set === DEFAULTS[key]) {
                delete config[key];
            }
        }
        // An empty title set in YAML means none. One cleared in the form is unset, and the receiver's name comes back.
        if (before.title === "" && value.title === "") {
            config.title = "";
        }
        const waits = typedOnly(config, before, ["title", "chart_rows", "list_rows"]);
        this.config = config;
        this.typing.changed(waits);
    }

    private send(): void {
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage(), key);
    }
}

if (!customElements.get("adsb-receiver-card-editor")) {
    customElements.define("adsb-receiver-card-editor", AdsbReceiverCardEditor);
}

declare global {
    interface HTMLElementTagNameMap {
        "adsb-receiver-card-editor": AdsbReceiverCardEditor;
    }
}
