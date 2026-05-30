// src/components/SchemaModal.js
import { LitElement, html, css } from 'https://esm.sh/lit';

export class Modal2 extends LitElement {
	static properties = {
		editingKey: { type: String },
		currentOptions: { type: Array },
		schemaMap: { type: Object }, // <-- Add this property
	};

	static styles = css`
		dialog {
			border: none;
			border-radius: 8px;
			padding: 24px;
			box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
			width: 360px;
		}
		dialog::backdrop {
			background: rgba(0, 0, 0, 0.4);
			backdrop-filter: blur(2px);
		}
		.field {
			display: flex;
			flex-direction: column;
			gap: 6px;
			margin-bottom: 14px;
		}
		input {
			padding: 8px;
			border: 1px solid #ccc;
			border-radius: 4px;
		}

		/* Option Tag Row Styles */
		.option-input-group {
			display: flex;
			gap: 6px;
		}
		.option-input-group input {
			flex: 1;
		}
		.tags-container {
			display: flex;
			flex-wrap: wrap;
			gap: 6px;
			margin-top: 8px;
			max-height: 100px;
			overflow-y: auto;
		}
		.tag {
			display: inline-flex;
			align-items: center;
			background: #e2e8f0;
			color: #334155;
			padding: 4px 8px;
			border-radius: 12px;
			font-size: 0.85rem;
			gap: 4px;
		}
		.tag button {
			background: none;
			border: none;
			color: #ef4444;
			cursor: pointer;
			font-weight: bold;
			padding: 0 2px;
		}
		.actions {
			display: flex;
			justify-content: flex-end;
			gap: 8px;
			margin-top: 16px;
		}
		button {
			padding: 8px 12px;
			border-radius: 4px;
			border: none;
			cursor: pointer;
		}
		.primary {
			background: #0088cc;
			color: white;
		}
		.add-btn {
			background: #10b981;
			color: white;
		}
		.prefill-section {
			display: flex;
			flex-wrap: wrap;
			gap: 6px;
			margin-bottom: 16px;
			padding-bottom: 12px;
			border-bottom: 1px solid #e2e8f0;
		}
		.prefill-btn {
			background: #f1f5f9;
			border: 1px solid #cbd5e1;
			padding: 4px 8px;
			border-radius: 4px;
			font-size: 0.8rem;
			cursor: pointer;
		}
		.prefill-btn:hover {
			background: #e2e8f0;
		}
	`;

	constructor() {
		super();
		this.editingKey = '';
		this.currentOptions = [];
	}

	showModal() {
		this.shadowRoot.querySelector('dialog').showModal();
	}
	closeModal() {
		this.shadowRoot.querySelector('dialog').close();
	}

	_addOptionTag() {
		const input = this.shadowRoot.querySelector('#newOptionInput');
		const value = input.value.trim().toLowerCase();

		if (value && !this.currentOptions.includes(value)) {
			this.currentOptions = [...this.currentOptions, value];
			input.value = ''; // Clear input box
		}
	}

	_removeOptionTag(indexToRemove) {
		this.currentOptions = this.currentOptions.filter((_, index) => index !== indexToRemove);
		this.requestUpdate();
	}

	_handleSave(e) {
		e.preventDefault();
		const keyInput = this.shadowRoot.querySelector('#propertyKeyInput');
		const key = keyInput.value.trim().toLowerCase();

		if (!key || this.currentOptions.length === 0) {
			alert('Please provide a property key and at least one option tag.');
			return;
		}

		this.dispatchEvent(
			new CustomEvent('schema-submitted', {
				detail: { key, options: this.currentOptions },
				bubbles: true,
				composed: true,
			}),
		);

		this.closeModal();
	}
	_loadExistingField(key) {
		this.editingKey = key;
		// Clone the options array so mutations don't alter the live schema early
		this.currentOptions = [...this.schemaMap[key]];
	}

	render() {
		const existingKeys = this.schemaMap ? Object.keys(this.schemaMap) : [];

		return html`
			<dialog>
				<form @submit="${this._handleSave}">
					<h3>${this.editingKey ? `Modify Property: ${this.editingKey}` : 'Create New Property'}</h3>

					${existingKeys.length > 0
						? html`
								<div class="prefill-section">
									<span style="font-size: 0.8rem; color: #64748b; width: 100%;">Quick Load Existing:</span>
									${existingKeys.map(
										(key) => html`
											<button type="button" class="prefill-btn" @click="${() => this._loadExistingField(key)}">
												${key}
											</button>
										`,
									)}
								</div>
							`
						: ''}
					<div class="field">
						<label>Property Name (Key)</label>
						<input
							id="propertyKeyInput"
							type="text"
							placeholder="e.g., material"
							.value="${this.editingKey}"
							?disabled="${this.editingKey !== ''}"
							required />
					</div>

					<div class="field">
						<label>Options List</label>
						<div class="option-input-group">
							<input
								id="newOptionInput"
								type="text"
								placeholder="Add an option..."
								@keydown="${(e) => e.key === 'Enter' && (e.preventDefault(), this._addOptionTag())}" />
							<button type="button" class="add-btn" @click="${this._addOptionTag}">Add</button>
						</div>

						<div class="tags-container">
							${this.currentOptions.map(
								(option, index) => html`
									<span class="tag">
										${option}
										<button type="button" @click="${() => this._removeOptionTag(index)}">×</button>
									</span>
								`,
							)}
						</div>
					</div>

					<div class="actions">
						<button type="button" @click="${this.closeModal}">Cancel</button>
						<button type="submit" class="primary">Save Schema</button>
					</div>
				</form>
			</dialog>
		`;
	}
}
customElements.define('ui-modal2', Modal2);
