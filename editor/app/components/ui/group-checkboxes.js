import { LitElement, html, css } from 'https://esm.sh/lit';
import { repeat } from 'https://esm.sh/lit/directives/repeat.js';
import { live } from 'https://esm.sh/lit/directives/live.js';

export class GroupCheckboxes extends LitElement {
	static properties = {
		checkboxes: { type: Object },
		labels: { type: Object },
		disabled: { type: Array },
	};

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
	constructor() {
		super();
		this.disabled = [];
		this.labels = {};
	}

	_handleChange(key, e) {
		const newValue = e.target.checked;
		// Fire a custom event upwards telling the parent exactly what changed
		this.dispatchEvent(
			new CustomEvent('checkbox-changed', {
				detail: {
					property: key, // e.g., "color"
					value: newValue, // e.g., "green"
				},
				bubbles: true,
				composed: true,
			}),
		);
	}
	formatAttributes() {
		const keys = Object.keys(this.checkboxes);
		const checkboxes = {};
		const disabledSet = new Set([...this.disabled]);
		for (const key of keys) {
			const value = this.checkboxes[key];
			const disabled = disabledSet.has(key);
			checkboxes[key] = { value, disabled, label: this.labels[key] || key, key: key + value + disabled };
		}
		return { keys, checkboxes };
	}

	render() {
		if (!this.checkboxes) return html``;

		const { keys, checkboxes } = this.formatAttributes();

		return html`
			<div class="inspector-group">
				${repeat(
					keys,
					(key) => checkboxes[key].key, // Key tracking function
					(key) => {
						const { value, disabled, label } = checkboxes[key];
						// const currentValue = this.checkboxesValues[key];
						return html`
							<div class="select-field">
								<input
									type="checkbox"
									id="${key}"
									?disabled="${disabled}"
									?checked="${value}"
									@change="${(e) => this._handleChange(key, e)}" />
								<label for="${key}">${label}</label>
							</div>
						`;
					},
				)}
			</div>
		`;
	}
}
customElements.define('ui-group-checkboxes', GroupCheckboxes);
