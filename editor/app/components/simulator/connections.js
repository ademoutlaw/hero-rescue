import { html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { Base } from '../base.js';

export class Connections extends Base {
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
				padding: 2px 5px;
				margin: 2px;
				border-radius: 8px;
				border: #ddd 1px solid;
				background-color: #333333;
				display: flex;
				justify-content: space-between;
				align-items: center;
			}
			.color-style {
				color: var(--color);
			}
			.config {
				display: flex;
				align-items: center;
				justify-content: space-between;
				background: #808080;
				padding: 0 3px;
				border-radius: 4px;
				margin-bottom: 2px;
			}
		`,
	];

	// 2. Define reactive properties
	static properties = {
		connections: { type: Object },
	};

	constructor() {
		super();
	}
	changeHandler(id, e) {
		console.log(id, e.detail);
		this.dispatchEvent(
			new CustomEvent('change-selected-connection', {
				detail: { id, value: e.detail.value },
				bubbles: true,
				composed: true,
			}),
		);
	}
	activationChangeHandler(id, e) {
		console.log(id, e.detail);
		this.dispatchEvent(
			new CustomEvent('change-activation-connection', {
				detail: { id, ...e.detail },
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
					.checkboxes="${{ selected: connection.isSelected }}"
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

	renderActivation() {
		const { current, config, others } = this.connections;

		const { state, disabled, labels } = config;

		return html`<div class="config">
			<ui-group-checkboxes
				.checkboxes="${state}"
				.disabled="${disabled}"
				.labels="${labels}"
				@checkbox-changed="${(e) => this.activationChangeHandler(current, e)}"></ui-group-checkboxes>
		</div>`;
	}

	render() {
		console.log(this.connections);
		const { current, config, others } = this.connections;
		const activeConnection = current ? `Active Connection ID ${current}` : 'No active connection';
		return html`
			<div class="connection-container">
				<div>
					<div><span>Connections: ${others.length}</span><span> - </span><span>${activeConnection}</span></div>
					<div>${this.renderActivation()}</div>
				</div>
				${this.renderConnections(this.connections.others)}
			</div>
		`;
	}
}

// Register the custom HTML tag <tile-picker></tile-picker>
customElements.define('app-simulator-crawler-connections', Connections);
