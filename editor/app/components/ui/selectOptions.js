// src/components/CustomSelect.js
import { LitElement, html, css } from '../../../vendor/lit.js';

export class SelectOptions extends LitElement {
	static properties = {
		options: { type: Array },
		value: { type: String, reflect: true },
		label: { type: String },
		placeholder: { type: String },
	};

	static styles = css`
		:host {
			display: inline-flex;
			flex-direction: column;
			font-family: system-ui, sans-serif;
			gap: 4px;
			min-width: 150px;
		}

		.label {
			font-size: 12px;
			font-weight: 600;
			color: #555;
		}

		.select-wrapper {
			position: relative;
			display: flex;
			align-items: center;
		}

		select {
			width: 100%;
			padding: 8px 32px 8px 12px;
			font-size: 14px;
			color: #333;
			background-color: #fff;
			border: 1px solid #ccc;
			border-radius: 6px;
			cursor: pointer;
			appearance: none; /* Hides native browser arrow */
			-webkit-appearance: none;
			outline: none;
			transition:
				border-color 0.1s,
				box-shadow 0.1s;
		}

		select:focus {
			border-color: #007bc0;
			box-shadow: 0 0 0 2px rgba(0, 123, 192, 0.2);
		}

		/* Custom visual arrow dropdown indicator */
		.select-wrapper::after {
			content: '▼';
			font-size: 10px;
			color: #666;
			position: absolute;
			right: 12px;
			pointer-events: none; /* Allows clicks to pass through to the select element */
		}
	`;

	constructor() {
		super();
		this.options = [];
		this.value = '';
		this.label = '';
		this.placeholder = '';
	}

	_handleChange(e) {
		this.value = e.target.value;

		// Dispatch custom selection event up to your layouts or state layer
		this.dispatchEvent(
			new CustomEvent('change', {
				detail: { value: this.value },
				bubbles: true,
				composed: true,
			}),
		);
	}

	render() {
		return html`
			${this.label ? html`<span class="label">${this.label}</span>` : ''}

			<div class="select-wrapper">
				<select .value="${this.value}" @change="${this._handleChange}">
					${this.placeholder ? html`<option value="" disabled ?selected="${!this.value}">${this.placeholder}</option>` : ''}
					${this.options.map((opt) => {
						// Support both an array of strings OR an array of objects [{value, label}]
						const val = typeof opt === 'object' ? opt.value : opt;
						const label = typeof opt === 'object' ? opt.label : opt;

						return html`<option value="${val}">${label}</option>`;
					})}
				</select>
			</div>
		`;
	}
}
customElements.define('ui-select-options', SelectOptions);
