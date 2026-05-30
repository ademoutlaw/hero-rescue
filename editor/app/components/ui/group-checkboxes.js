import { LitElement, html, css } from 'https://esm.sh/lit';
import { repeat } from 'https://esm.sh/lit/directives/repeat.js';
import { live } from 'https://esm.sh/lit/directives/live.js';

export class GroupCheckboxes extends LitElement {
	static properties = {
		// Structure: { color: ["red", "green"], shape: ["square", "circle"] }
		checkboxes: { type: Object },
		// Structure: { color: "red", shape: "square" }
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

	render() {
		if (!this.checkboxes) return html``;

		// Convert the keys of the map into an iterable array (e.g., ["color", "shape"])
		const optionKeys = Object.keys(this.checkboxes);

		return html`
			<div class="inspector-group">
				${repeat(
					optionKeys,
					(key) => key + this.checkboxes[key], // Key tracking function
					(key) => {
						const value = this.checkboxes[key] || false;
						// const currentValue = this.checkboxesValues[key];
						return html`
							<div class="select-field">
								<input type="checkbox" id="${key}" ?checked="${value}" @change="${(e) => this._handleChange(key, e)}" />
								<label for="${key}">${key}</label>
							</div>
						`;
					},
				)}
			</div>
		`;
	}
}
customElements.define('ui-group-checkboxes', GroupCheckboxes);
