import { LitElement, html, css } from 'https://esm.sh/lit';
import { repeat } from 'https://esm.sh/lit/directives/repeat.js';

export class GroupSelectOptions extends LitElement {
	static properties = {
		// Structure: { color: ["red", "green"], shape: ["square", "circle"] }
		selectOptions: { type: Object },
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
			flex-direction: column;
			gap: 0px;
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

	_handleSelectionChange(key, e) {
		const newValue = e.target.value;

		// Fire a custom event upwards telling the parent exactly what changed
		this.dispatchEvent(
			new CustomEvent('option-changed', {
				detail: {
					property: key, // e.g., "color"
					value: newValue, // e.g., "green"
				},
				bubbles: true,
				composed: true,
			}),
		);
	}
	_openNewSchemaModal() {
		const modal = this.shadowRoot.querySelector('ui-modal2');
		modal.editingKey = ''; // Reset edit pointers
		modal.currentOptions = [];
		modal.showModal();
	}
	render() {
		if (!this.selectOptions) return html``;

		// Convert the keys of the map into an iterable array (e.g., ["color", "shape"])
		const optionKeys = Object.keys(this.selectOptions);

		return html`
			<div class="inspector-group">
				${repeat(
					optionKeys,
					(key) => key, // Key tracking function
					(key) => {
						const { options = [], value = '' } = this.selectOptions[key] || {};
						// const currentValue = this.selectOptionsValues[key];
						return html`
							<div class="select-field">
								<label for="${key}">${key}</label>
								<select id="${key}" .value="${value}" @change="${(e) => this._handleSelectionChange(key, e)}">
									<option value="" selected disabled>Select...</option>
									${options.map(
										(option) => html` <option value="${option}" ?selected="${option === value}">${option}</option> `,
									)}
								</select>
							</div>
						`;
					},
				)}
				<ui-modal2 .schemaMap="${this.selectOptions}"></ui-modal2>
				<button @click="${this._openNewSchemaModal}">+</button>
			</div>
		`;
	}
}
customElements.define('ui-group-select-options', GroupSelectOptions);
