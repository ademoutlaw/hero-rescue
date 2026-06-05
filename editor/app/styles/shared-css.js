// src/styles/shared-css.js

// 1. Import the 'css' helper from your local vendor file
import { css } from '../../vendor/lit.js';

/**
 * Global Design Tokens / Variables
 * These define your editor's theme colors and sizing variables.
 */
export const themeStyles = css`
	:host {
		/* Color Palette */
		--bg-dark: #1e1e1e;
		--bg-light: #2d2d2d;
		--accent-blue: #007acc;
		--text-main: #ffffff;
		--text-muted: #aaaaaa;
		--border-color: #3e3e3e;

		/* Layout Spacing */
		--panel-padding: 12px;
		--border-radius: 4px;
	}
	:host {
		height: 100%;
		display: block;
		width: 100%;
		min-height: 0;
	}
`;

/**
 * Global Utility Classes
 * Reusable classes you can drop on elements across any component.
 */
export const utilityStyles = css`
	.flex-row {
		display: flex;
		flex-direction: row;
		gap: 8px;
		align-items: center;
	}

	.flex-col {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.text-muted {
		color: var(--text-muted);
		font-size: 0.85rem;
	}

	/* Utility to hide inactive views without destroying them from the DOM */
	[hidden] {
		display: none !important;
	}
`;

/**
 * Reusable UI Element Styles
 * Common styles for things like custom editor scrollbars or base inputs.
 */

export const mainStyles = css`
	* {
		margin: 0;
		padding: 0;
		box-sizing: border-box;
		scrollbar-width: thin;
		scrollbar-color: hsla(55 6% 63% / 35%) transparent;
	}
	/* Custom scrollbar styles for editor panels */
	::-webkit-scrollbar {
		width: 6px;
		height: 6px;
	}
	::-webkit-scrollbar-track {
		background: var(--bg-dark);
	}
	::-webkit-scrollbar-thumb {
		background: var(--border-color);
		border-radius: var(--border-radius);
	}
	::-webkit-scrollbar-thumb:hover {
		background: var(--accent-blue);
	}
	.header {
		background-color: #1c1c1c;
		display: flex;
		justify-content: space-between;
		justify-content: flex-start;
		gap: 40px;
		/* padding: 20px;
	text-align: center; */
		border-bottom: #efefef 1px solid;
	}
	.toolbar {
		display: flex;
		align-items: center;

		gap: 10px;
		padding: 1px;
	}

	.toolbar label span {
		background-color: #333;
		color: #efefef;
		padding: 2px;
		border-radius: 4px;
	}
	.toolbar input {
		position: absolute;
		opacity: 0;
		width: 0;
		height: 0;
	}
	.toolbar input:checked + span {
		background-color: #efefef;
		color: #333;
	}
	.info {
		padding: 4px;
		text-align: center;
	}

	.hidden {
		display: none;
	}
	.control-panel {
		background-color: #1c1c1c;
		padding: 0 4px;
		width: 500px;
		height: 100%;
		border-left: #efefef 1px solid;
		flex-shrink: 0;
		flex-grow: 0;
		display: flex;
		flex-direction: column;
	}
	.control-panel-container {
		height: 100%;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
	}
	.options {
		height: 100%;
	}

	[data-label] {
		position: relative;
	}
	[data-label]::before {
		content: attr(data-label);
		display: block;

		pointer-events: none;
	}
	button[data-label]:hover::before {
		opacity: 0.6;
	}
	.add {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
	}
	button[data-label] {
		padding: 0;
		margin: 0;
		border: none;
		background-color: transparent;
		cursor: pointer;
	}
	button[data-label]::before {
		background-color: rgba(0, 0, 0, 1);
		color: #fff;
		padding: 2px 6px;
		border-radius: 4px;
		white-space: nowrap;
		opacity: 1;
		transition: opacity 0.3s ease;
	}
	button.active[data-label]::before {
		background-color: rgba(255, 255, 255, 1);
		color: #333;
	}
	button.active {
		cursor: default;
	}
	button.active[data-label]:hover::before {
		opacity: 1;
	}
	button.ignore-active[data-label]::before,
	button.ignore-active.active[data-label]::before {
		background-color: rgba(0, 0, 0, 1);
		color: #fff;
	}

	.input-number {
		display: inline-flex;
		border: 2px solid #ccc;
		border-radius: 4px;
		overflow: hidden;
	}

	.input-number span {
		background-color: #f0f0f0;
		border: none;
		width: 20px;
		height: 20px;
		font-size: 20px;
		cursor: pointer;
		transition: background 0.2s;
		text-align: center;
		color: black;
	}

	.input-number span:hover {
		background-color: #ddd;
	}

	.input-number input[type='number'] {
		width: 30px;
		height: 20px;
		text-align: center;
		border: none;
		font-size: 12px;
	}

	/* Hide default browser spinners */
	.input-number input::-webkit-outer-spin-button,
	.input-number input::-webkit-inner-spin-button {
		-webkit-appearance: none;
		margin: 0;
	}

	.input-number input[type='number'] {
		-moz-appearance: textfield; /* Firefox */
	}
	.tower-block {
		position: relative;
		padding: 10px 0px 8px 5px;
		margin: 2px;
		border-radius: 8px;
		border: #ddd 1px solid;
		background-color: #333333;
	}
	.tower-block-actions {
		position: absolute;
		right: 3px;
		top: 4px;
		padding: 2px;
		display: flex;
		gap: 3px;
		font-size: 2px;
	}
	.crawler-node-options,
	.tower-block-options {
		display: flex;
		gap: 2px;
		font-size: 10px;
	}
	.tab {
		display: none;
	}
	.tab.active {
		display: block;
	}
	.container {
		background: gray;
		border: 1px solid white;
		border-radius: 4px;
		margin: 2px;
		padding: 4px;
	}
	.connection-labels {
		display: flex;
		gap: 20px;
	}
	.buttons-group,
	.top-buttons-group {
		display: flex;
		gap: 4px;
	}
	.top-buttons-group {
		margin-bottom: 6px;
		padding: 6px;
		border-bottom: 1px solid white;
	}
	.border-bottom {
		padding-bottom: 10px;
		border-bottom: 1px solid white;
		margin: 0 10px 30px;
	}
	/* .border-bottom:last-child {
	padding-bottom: 0;
} */

	[data-style='true'] {
		color: var(--color);
	}
	.hide-children > * {
		display: none;
	}
	.hide-children > .is-visible {
		display: block;
	}
	.blocks-panel {
		display: flex;
		flex-direction: column;
		gap: 2px;
		background: #747474;
		padding: 4px;
		border: white 1px solid;
		border-radius: 8px;
		height: 400px;
		overflow: auto;
	}
	.tower-editor {
		height: 100%;
		display: flex;
		flex-direction: column;
	}
	.color-style {
		color: var(--color);
	}
`;
