// src/components/CustomNumberInput.js
import { LitElement, html, css } from '../../../vendor/lit.js';

export class NumberInput extends LitElement {
	static properties = {
		value: { type: Number },
		min: { type: Number },
		max: { type: Number },
		step: { type: Number },
		label: { type: String },
	};

	static styles = css`
		:host {
			display: inline-flex;
			flex-direction: column;
			font-family: system-ui, sans-serif;
			gap: 0px;
		}

		.label {
			font-size: 11px;
			font-weight: 900;
			color: #ffffff;
			padding-left: 6px;
		}

		.input-group {
			display: flex;
			height: 20px;
			align-items: center;
			border: 1px solid #ccc;
			border-radius: 4px;
			overflow: hidden;
			background: #fff;
		}

		.input-group:focus-within {
			border-color: #007bc0;
			box-shadow: 0 0 0 2px rgba(0, 123, 192, 0.2);
		}

		input {
			border: none;
			outline: none;
			text-align: center;
			font-size: 12px;
			padding: 0px;
			width: 30px;
			-moz-appearance: textfield; /* Hides native Firefox spinner */
		}

		/* Hides native Chrome/Safari spinners */
		input::-webkit-outer-spin-button,
		input::-webkit-inner-spin-button {
			-webkit-appearance: none;
			margin: 0;
		}

		button {
			background: #f5f5f5;
			border: none;
			color: #333;
			cursor: pointer;
			font-size: 16px;
			font-weight: bold;
			height: 100%;
			padding: 3px 6px;
			user-select: none;
			transition: background 0.1s;
		}

		button:hover {
			background: #e0e0e0;
		}

		button:active {
			background: #d0d0d0;
		}

		button:disabled {
			color: #ccc;
			cursor: not-allowed;
			background: #f9f9f9;
		}
	`;

	constructor() {
		super();
		this.value = 0;
		this.min = 0;
		this.max = 100;
		this.step = 1;
		this.label = '';
	}

	// Helper to handle step modifications cleanly
	_modifyValue(direction) {
		const change = direction * this.step;
		this._clampAndSet(this.value + change);
	}

	// Handle manual typing validation
	_handleInput(e) {
		const rawValue = parseFloat(e.target.value);
		if (isNaN(rawValue)) return; // Allow user to clear input temporarily while typing
		this._clampAndSet(rawValue);
	}

	// Ensure value stays strictly within min and max boundaries
	_clampAndSet(newValue) {
		let clamped = Math.max(this.min, Math.min(this.max, newValue));

		// Fix floating point math issues (e.g., 0.1 + 0.2 = 0.300000000004)
		const decimalPlaces = (this.step.toString().split('.')[1] || '').length;
		if (decimalPlaces > 0) {
			clamped = parseFloat(clamped.toFixed(decimalPlaces));
		}

		this.value = clamped;

		// Dispatch a custom change event so parent components can listen to it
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
			<span class="label">${this.label}</span>
			<div class="input-group">
				<button ?disabled="${this.value <= this.min}" @click="${() => this._modifyValue(-1)}">−</button>

				<input
					type="number"
					.value="${this.value}"
					min="${this.min}"
					max="${this.max}"
					step="${this.step}"
					@input="${this._handleInput}" />

				<button ?disabled="${this.value >= this.max}" @click="${() => this._modifyValue(1)}">+</button>
			</div>
		`;
	}
}
customElements.define('ui-number-input', NumberInput);
