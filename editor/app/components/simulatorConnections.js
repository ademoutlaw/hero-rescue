import { html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { Base } from './base.js';

export class SimulatorConnections extends Base {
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
			.connection-container {
				padding: 10px 5px;
				margin: 2px;
				border-radius: 8px;
				border: #ddd 1px solid;
				background-color: #333333;
			}
			.connections {
				padding: 6px;
				border-radius: 8px;
				background-color: #1c1c1c;
			}
			.connection {
				position: relative;
				padding: 10px 0px 8px 5px;
				margin: 2px;
				border-radius: 8px;
				border: #ddd 1px solid;
				background-color: #333333;
			}
			.color-style {
				color: var(--color);
			}
		`,
	];

	// 2. Define reactive properties
	static properties = {
		connections: { type: Object },
		label: { type: String },
		activeAction: { type: String },
	};

	constructor() {
		super();
	}
	changeHandler(id, e) {
		this.dispatchEvent(
			new CustomEvent('change-connection', {
				detail: { ...e.detail, id },
				bubbles: true,
				composed: true,
			}),
		);
	}

	renderConnection(connection) {
		return html` <div class="connection">
			<h5>
				<span>Connection ID: </span>
				<span>${connection.id}</span>
			</h5>
			<div class="crawler-connections-options">
				<ui-group-checkboxes
					.checkboxes="${connection.state}"
					@checkbox-changed="${(e) => this.changeHandler(connection.id, e)}"></ui-group-checkboxes>
			</div>
		</div>`;
	}
	renderConnections(connections) {
		return html` <div class="connections">
			${connections.map((conn) => {
				return this.renderConnection(conn);
			})}
		</div>`;
	}
	renderCurrentConnection(connections) {
		const { current, others } = connections;
		const activeConnection = current.id ? `Active Connection ID ${current.id}` : 'No active connection';
		return html`<div><span>Connections: ${others.length}</span><span> - </span><span>${activeConnection}</span></div>`;
	}

	render() {
		console.log(this.label, this.connections);
		if (!this.connections)
			return html` <div class="connection-container">
				<h4>
					<span>${this.label}</span>
					<span>ID: </span>
					<ui-button ?active="${this.activeAction === 'select'}" @click="${() => this.handleAction('select')}">Select</ui-button>
				</h4>
				<div class="crawler-connections-options">Select connections</div>
			</div>`;
		return html`
			<div class="connection-container">
				${this.renderCurrentConnection(this.connections)} ${this.renderConnections(this.connections.others)}
			</div>
		`;
	}
}

// Register the custom HTML tag <tile-picker></tile-picker>
customElements.define('app-simulator-connections', SimulatorConnections);
