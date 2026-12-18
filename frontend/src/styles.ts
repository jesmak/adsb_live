import { css } from "lit";

import { lookDialog, lookHeader, lookLine, lookMessage, lookPlot, lookScroll, lookTip } from "./look";

export const styles = [
    lookHeader,
    lookScroll,
    lookPlot,
    lookTip,
    lookLine,
    lookDialog,
    lookMessage,
    css`
        :host {
            display: block;
        }

        ha-card {
            --tone: var(--secondary-text-color);
            /* ha-card's own transition covers every property, so a change in the card's height would slide. */
            transition: none;
            box-sizing: border-box;
            overflow: hidden;
            container: adsb-receiver / inline-size;
            font-variant-numeric: tabular-nums;
        }
        ha-card.tinted {
            --look-state: var(--tone);
        }
        ha-card.receiving {
            --tone: var(--success-color, #43a047);
        }
        ha-card.unavailable {
            --tone: var(--error-color, #db4437);
        }

        /* The parts' heights and gaps are what size.ts adds up. What the rows leave over goes to the curve or the list, and
           with neither of them evenly above and below the parts. */
        .card {
            --pad: 16px;
            --look-pad: var(--pad);
            position: relative;
            box-sizing: border-box;
            height: 100%;
            padding: var(--pad);
            display: flex;
            flex-direction: column;
            justify-content: center;
        }
        .card > * {
            flex: none;
            min-width: 0;
        }

        .cut {
            min-width: 0;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
        }

        button {
            font: inherit;
            color: inherit;
            background: none;
            border: 0;
            padding: 0;
            margin: 0;
            text-align: inherit;
            cursor: pointer;
        }
        button:focus-visible,
        .plot:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
        }

        /* ---- The header ---- */

        .pill {
            flex: none;
            padding: 0 8px;
            border-radius: 999px;
            font-size: 12px;
            line-height: 18px;
            white-space: nowrap;
            color: var(--tone);
            background: color-mix(in srgb, var(--tone) 15%, transparent);
        }
        .quiet .pill {
            background: color-mix(in srgb, var(--tone) 12%, transparent);
        }
        /* In the place of a title that is hidden. */
        .look-header > .look-sub {
            flex: 1 1 auto;
            margin: 0;
            font-size: 13px;
        }
        .close {
            flex: none;
            display: grid;
            place-items: center;
            width: 40px;
            height: 40px;
            margin: -4px -8px -4px 0;
            border-radius: 50%;
            color: var(--secondary-text-color);
            --mdc-icon-size: 20px;
            line-height: 0;
        }

        /* ---- The figures ---- */

        .figures {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 8px;
        }
        .tile {
            box-sizing: border-box;
            height: 62px;
            padding: 8px 10px;
            border-radius: 12px;
            background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
            display: flex;
            flex-direction: column;
        }
        .tile-name {
            max-width: 100%;
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .tile-value {
            max-width: 100%;
            font-size: 24px;
            line-height: 30px;
        }
        .unit {
            font-size: 13px;
            /* A smaller font on the line would otherwise make the line taller. */
            line-height: 0;
            color: var(--secondary-text-color);
        }

        /* ---- The curve ---- */

        .card > .curve {
            position: relative;
            flex: 1 0 calc(var(--chart-rows) * 64px - 8px);
            display: flex;
            flex-direction: column;
        }
        .plot {
            flex: 1 1 0;
            min-height: 0;
            cursor: crosshair;
            /* A finger drawn sideways moves along the curve, up and down it still scrolls the page. */
            touch-action: pan-y;
        }
        .plot svg {
            position: absolute;
            inset: 0;
            display: block;
            width: 100%;
            height: 100%;
        }
        .grid {
            stroke: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
            vector-effect: non-scaling-stroke;
        }
        .series {
            fill: none;
            stroke: var(--primary-color);
            stroke-width: 2;
            stroke-linejoin: round;
            stroke-linecap: round;
            vector-effect: non-scaling-stroke;
        }
        /* Only the present value, before the recorder has an hour: a dot that shows. */
        .series.lone {
            stroke-width: 6;
        }
        .plot .look-legend {
            top: 3px;
            left: 3px;
            gap: 4px;
        }
        .look-legend b {
            font-weight: 500;
            color: var(--primary-text-color);
        }
        .cursor {
            position: absolute;
            top: 0;
            bottom: 0;
            width: 1px;
            margin-left: -0.5px;
            background: var(--secondary-text-color);
            opacity: 0.6;
            pointer-events: none;
        }
        .point {
            position: absolute;
            box-sizing: border-box;
            width: 10px;
            height: 10px;
            margin: -5px 0 0 -5px;
            border: 2px solid var(--card-background-color, #fff);
            border-radius: 50%;
            background: var(--primary-color);
            pointer-events: none;
        }
        .axis {
            flex: none;
            position: relative;
            display: flex;
            justify-content: space-between;
            height: 18px;
            font-size: 10.5px;
            line-height: 18px;
            white-space: nowrap;
            color: var(--secondary-text-color);
        }
        .axis .middle {
            position: absolute;
            left: 50%;
            transform: translateX(-50%);
        }
        .look-tip b {
            font-weight: 600;
        }
        .look-tip > span {
            display: flex;
            justify-content: space-between;
            gap: 12px;
        }

        /* Over a row of the list, as wide as its texts, which wrap when the card isn't. */
        .row-tip {
            width: max-content;
            max-width: calc(100% - 8px);
            white-space: normal;
            overflow-wrap: anywhere;
        }
        .look-tip > span > :first-child {
            flex: none;
            color: var(--secondary-text-color);
        }
        .row-tip > span > :last-child {
            text-align: end;
        }

        /* ---- Signal and noise ---- */

        .levels {
            display: flex;
            justify-content: space-between;
            gap: 12px;
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .levels button {
            border-radius: 4px;
        }
        .levels b {
            font-weight: 400;
            color: var(--primary-text-color);
        }
        .bar {
            position: relative;
            height: 8px;
            margin-top: 4px;
            border-radius: 4px;
            background: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
        }
        /* From the noise to the signal, square at both ends, as each has a mark of its own there. */
        .gap {
            position: absolute;
            inset-block: 0;
            background: var(--primary-color);
            transition:
                left 0.6s ease-out,
                width 0.6s ease-out;
        }
        .mark {
            position: absolute;
            top: -2px;
            width: 2px;
            height: 12px;
            margin-left: -1px;
            border-radius: 1px;
            background: var(--primary-text-color);
            transition: left 0.6s ease-out;
        }

        /* ---- The tabs ---- */

        .tabs {
            display: flex;
            gap: 4px;
            box-shadow: inset 0 -1px var(--divider-color);
        }
        .tabs button {
            flex: 1 1 auto;
            position: relative;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            min-width: 0;
            padding: 6px 10px;
            border-bottom: 2px solid transparent;
            font-size: 13px;
            line-height: 20px;
            white-space: nowrap;
            color: var(--secondary-text-color);
        }
        .tabs button.on {
            color: var(--primary-color);
            border-color: var(--primary-color);
            font-weight: 500;
        }
        .tabs button:focus-visible {
            outline-offset: -2px;
        }
        .tabs ha-icon {
            flex: none;
            display: flex;
            --mdc-icon-size: 18px;
        }
        /* Hidden, the name keeps its width to be measured by. The button's label names the tab. */
        .tabs.show-icons .tab-name {
            position: absolute;
            visibility: hidden;
            pointer-events: none;
        }

        .dot {
            flex: none;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--disabled-text-color, #9e9e9e);
        }
        .dot.ok {
            background: var(--success-color, #43a047);
        }
        .dot.error {
            background: var(--error-color, #db4437);
        }

        /* ---- The list ---- */

        /* It reaches past the rows' start too, where a row's lit area and focus ring are drawn. */
        .card > .pane {
            min-height: 0;
            margin-inline-start: -6px;
            padding-inline-start: 6px;
        }
        /* Level with the rows' texts at both ends of the list. */
        .pane::-webkit-scrollbar-track {
            margin-block: 6px;
        }
        .tabs + .pane {
            margin-top: calc(4px - var(--gap));
        }
        .plane,
        .feeder {
            position: relative;
            box-sizing: border-box;
            width: 100%;
            height: 32px;
            font-size: 14px;
            line-height: 20px;
            white-space: nowrap;
        }
        .plane + .plane,
        .feeder + .feeder {
            border-top: 1px solid var(--divider-color);
        }
        .plane {
            display: grid;
            grid-template-columns: minmax(0, 1fr) auto 56px;
            align-items: center;
            gap: 12px;
        }
        .ident {
            display: flex;
            align-items: center;
            gap: 6px;
            min-width: 0;
        }
        .type {
            font-size: 13px;
            color: var(--secondary-text-color);
        }
        .position {
            flex: none;
            display: flex;
            --mdc-icon-size: 14px;
        }
        .altitude {
            font-size: 13px;
        }
        /* Heard without a position, as the card's figures count it apart. */
        .nopos {
            color: var(--secondary-text-color);
        }
        .signal {
            height: 4px;
            border-radius: 2px;
            overflow: hidden;
            background: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
        }
        .signal i {
            display: block;
            height: 100%;
            background: var(--primary-color);
            transition: width 0.6s ease-out;
        }
        .feeder {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .feeder-name {
            flex: none;
            max-width: 55%;
        }
        .feeder-value {
            flex: 1 1 0;
            text-align: end;
            font-size: 13px;
            color: var(--secondary-text-color);
        }
        /* A row with the info button of a missing entity after it. */
        .feeder-main {
            flex: 1 1 0;
            min-width: 0;
            height: 100%;
            display: flex;
            align-items: center;
            gap: 10px;
            position: relative;
        }
        /* The lit area, 4 px past the row's texts and 2 px off the rules. */
        button.feeder::after,
        button.feeder-main::after {
            content: "";
            position: absolute;
            inset: 2px -4px;
            border-radius: 8px;
            pointer-events: none;
        }
        button.feeder:focus-visible,
        button.feeder-main:focus-visible {
            outline: none;
        }
        button.feeder:focus-visible::after,
        button.feeder-main:focus-visible::after {
            outline: 2px solid var(--primary-color);
        }

        .pane > .look-message {
            padding: 6px 0;
        }
        /* A problem on the line. */
        ha-card > .look-message {
            height: 100%;
            padding: 0 12px;
        }

        /* ---- The line and the whole card over it ---- */

        .look-line {
            cursor: pointer;
        }
        .look-line:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: -2px;
            border-radius: var(--ha-card-border-radius, 12px);
        }
        .look-line-rest .error {
            color: var(--primary-text-color);
        }
        .look-line-rest .error ha-icon,
        .look-line-rest ha-icon.error {
            color: var(--error-color, #db4437);
        }

        /* As wide as the card and as high as the window lets it be. */
        .look-dialog {
            padding: 0;
            max-width: none;
            max-height: calc(100dvh - 16px);
            overflow: auto;
        }
        .look-dialog > * {
            flex: none;
            width: 100%;
        }
        /* The dialog is its card's frame. Set on the card, as the dialog's own background reads the same variable. */
        :host([in-dialog]) ha-card {
            --ha-card-border-width: 0;
            --ha-card-box-shadow: none;
            --ha-card-background: transparent;
        }

        /* ---- Narrower cards. A container query measures the card inside its border. ---- */

        /* Under 400 px. */
        @container adsb-receiver (max-width: 397px) {
            .card {
                --pad: 12px;
            }
            /* The narrower padding leaves 4 px before the bar, so a row's lit area and focus ring reach 2 px less. */
            button.feeder::after,
            button.feeder-main::after {
                inset: 2px -2px;
            }
        }
        /* Under 370 px the range's tile has no room for its minutes, which its tooltip keeps. */
        @container adsb-receiver (max-width: 367px) {
            .range-window {
                display: none;
            }
        }
        /* Under 310 px. */
        @container adsb-receiver (max-width: 307px) {
            .tile {
                padding: 8px 6px;
            }
            .tile-value {
                font-size: 18px;
            }
            .plane {
                grid-template-columns: minmax(0, 1fr) auto 32px;
            }
        }

        @media (hover: hover) {
            .close:hover {
                color: var(--primary-text-color);
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
            .tile:hover,
            button.feeder-main:hover::after,
            button.feeder:hover::after,
            .look-line:hover {
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
            .levels button:hover,
            .tabs button:not(.on):hover {
                color: var(--primary-text-color);
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .gap,
            .mark,
            .signal i {
                transition: none;
            }
        }
    `,
];
