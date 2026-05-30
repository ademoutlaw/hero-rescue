// src/components/SchemaModal.js
import { LitElement, html, css } from 'https://esm.sh/lit';

export class Modal extends LitElement {
	static properties = {
		// If editing, pass the key we are modifying (optional)
		editingKey: { type: String },
		currentOptions: { type: Array },
	};

	static styles = css`
		dialog {
			border: none;
			border-radius: 8px;
			padding: 24px;
			box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
			width: 320px;
		}
		dialog::backdrop {
			background: rgba(0, 0, 0, 0.4);
			backdrop-filter: blur(2px);
		}
		form {
			display: flex;
			flex-direction: column;
			gap: 14px;
		}
		.field {
			display: flex;
			flex-direction: column;
			gap: 4px;
		}
		input {
			padding: 8px;
			border: 1px solid #ccc;
			border-radius: 4px;
		}
		.actions {
			display: flex;
			justify-content: flex-end;
			gap: 8px;
			margin-top: 10px;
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
	`;

	// Public methods that the parent can trigger directly via references
	showModal() {
		this.shadowRoot.querySelector('dialog').showModal();
	}

	closeModal() {
		this.shadowRoot.querySelector('dialog').close();
	}

	_handleSubmit(e) {
		e.preventDefault();
		const formData = new FormData(e.target);
		const key = formData.get('propertyKey').trim().toLowerCase();
		const optionsRaw = formData.get('propertyOptions');

		if (!key || !optionsRaw) return;

		// Convert comma-separated string into a clean array: "square, circle" -> ["square", "circle"]
		const options = optionsRaw
			.split(',')
			.map((opt) => opt.trim())
			.filter(Boolean);

		this.dispatchEvent(
			new CustomEvent('schema-submitted', {
				detail: { key, options },
				bubbles: true,
				composed: true,
			}),
		);

		e.target.reset();
		this.closeModal();
	}

	render() {
		return html`
			<dialog>
				<form @submit="${this._handleSubmit}">
					<h3>${this.editingKey ? 'Update Property' : 'Add New Property'}</h3>

					<div class="field">
						<label>Property Name (Key)</label>
						<input
							name="propertyKey"
							type="text"
							placeholder="e.g., material"
							.value="${this.editingKey || ''}"
							?disabled="${this.editingKey}"
							required />
					</div>

					<div class="field">
						<label>Options (Comma separated)</label>
						<input
							name="propertyOptions"
							type="text"
							placeholder="wood, steel, glass"
							.value="${this.currentOptions ? this.currentOptions.join(', ') : ''}"
							required />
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
customElements.define('ui-modal', Modal);
