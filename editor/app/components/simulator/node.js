import { html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { Base } from '../base.js';

export class SimulatorNode extends Base {
	// 1. Define component styles (Lit uses Shadow DOM, so these styles won't leak out!)
	static styles = [
		...super.styles,
		css`
			:host {
				height: auto;
				--color: white;
			}
			.tower-block {
				border: 5px solid var(--color);
			}
		`,
	];

	// 2. Define reactive properties
	static properties = {
		node: { type: Object },
		label: { type: String },
		activeAction: { type: String },
	};

	constructor() {
		super();
	}

	changeHandler(id, e) {
		this.dispatchEvent(
			new CustomEvent('change-node', {
				detail: { ...e.detail, id },
				bubbles: true,
				composed: true,
			}),
		);
	}

	handleAction(action) {
		this.dispatchEvent(
			new CustomEvent(`${action}-node`, {
				detail: { value: this.node },
				bubbles: true,
				composed: true,
			}),
		);
	}

	render() {
		console.log(this.label, this.node, this.node.state);
		if (!this.node.id)
			return html` <div class="tower-block">
				<h4>
					<span>${this.label}</span>
					<span>ID: </span>
					<ui-button ?active="${this.activeAction === 'select'}" @click="${() => this.handleAction('select')}">Select</ui-button>
				</h4>
				<div class="crawler-node-options">Select Node</div>
			</div>`;
		return html`
			<div class="tower-block" key="${this.node.id ?? ''}">
				<h4>
					<span>${this.label}</span>
					<span>ID: </span>
					<span style="--color:${this.node?.color}" class="color-style">${this.node.id ?? ''}</span>
				</h4>
				<div class="crawler-node-options">
					<ui-group-checkboxes
						@checkbox-changed="${(e) => this.changeHandler(this.node.id, e)}"
						.checkboxes="${this.node.state}"></ui-group-checkboxes>
				</div>
			</div>
		`;
	}
}

// Register the custom HTML tag <tile-picker></tile-picker>
customElements.define('app-simulator-crawler-node', SimulatorNode);
