import { LitElement, html, css } from 'https://esm.sh/lit';
import { repeat } from 'https://esm.sh/lit/directives/repeat.js';
import { live } from 'https://esm.sh/lit/directives/live.js';

export class Checkboxes extends LitElement {
	static styles = css`
		.inspector-group {
			display: flex;
			gap: 4px;
			padding: 0;
			margin: 3px 0;
		}
		.select-field {
			display: flex;
			gap: 0px;
			background: #000000;
			padding: 0px 4px 0 0;
			border-radius: 6px;
		}
		label {
			font-size: 11px;
			font-weight: 900;
		}
		select {
			border: 1px solid #000000;
			border-radius: 4px;
			background: #000000;
			color: white;
		}
	`;
	static properties = {
		label: { type: String },
		checked: { type: Boolean, reflect: true },
		disabled: { type: Boolean },
	};
	constructor() {
		super();
		this.disabled = false;
		this.label = 'checkbox';
		this.checked = true;
		this._id = 0;
	}

	_handleChange(e) {
		const newValue = e.target.checked;
		// Fire a custom event upwards telling the parent exactly what changed
		this.dispatchEvent(
			new CustomEvent('checkbox-changed', {
				detail: {
					value: newValue, // e.g., "green"
				},
				bubbles: true,
				composed: true,
			}),
		);
	}
	_renderCheckboxFalse() {
		return html`
			<div class="select-field">
				<input type="checkbox" id="${this._id}" ?disabled="${this.disabled}" @change="${(e) => this._handleChange(e)}" />
				<label for="${this._id}">${this.label}</label>
			</div>
		`;
	}
	_renderCheckboxTrue() {
		return html`
			<div class="select-field">
				<input type="checkbox" id="${this._id}" ?disabled="${this.disabled}" checked @change="${(e) => this._handleChange(e)}" />
				<label for="${this._id}">${this.label}</label>
			</div>
		`;
	}

	render() {
		return !this.checked ? this._renderCheckboxFalse() : this._renderCheckboxTrue();
	}
}
customElements.define('ui-checkbox', Checkboxes);
