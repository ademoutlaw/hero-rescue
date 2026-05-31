import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { BaseEditor } from '../baseEditor.js';
import ManagerModel from '../../models/managerModel.js';

export class CrawlerEditor extends BaseEditor {
	static styles = [
		...super.styles,
		css`
			.node {
				border: 5px solid green;
				padding: 10px 0px 8px 5px;
				margin: 2px;
				border-radius: 8px;
				background-color: #333333;
			}
			.node.next {
				border: 5px solid red;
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
			.actions {
				border: 1px solid white;
				padding: 5px 5px;
				margin: 0px 2px 4px;
				border-radius: 8px;
				background-color: #333333;
			}
			.actions-btn {
				margin: 3px;
			}
		`,
	];
	constructor() {
		super();
		this.model = ManagerModel.getModel('world.crawler', this);
		console.log(this.model, this.model.isActive);
	}
	switchEditor() {
		// this.dispatchEvent(
		// 	new CustomEvent('switch-editor', {
		// 		detail: { value: 'crawler' },
		// 		bubbles: true,
		// 		composed: true,
		// 	}),
		// );
		// Notify the main application using a standard DOM event
		// this.dispatchEvent(
		// 	new CustomEvent('change-editor', {
		// 		detail: { editor: 'config.crawler' },
		// 		bubbles: true,
		// 		composed: true, // Allows the event to cross the Shadow DOM boundary
		// 	}),
		// );
		this.model.enableByName('config.crawler');
	}
	changeHandler(id, e) {}
	renderConfig(configState, prop, label, action) {
		const {
			[prop]: { state, disabled, labels },
			actions: { [prop]: btnEnabled },
		} = configState;
		return html`<div class="config">
			<span>${label}: </span>
			<ui-group-checkboxes
				.checkboxes="${state}"
				.disabled="${disabled}"
				.labels="${labels}"
				@checkbox-changed="${this.model.changeConfigHandler}"></ui-group-checkboxes>
			<ui-button ?disabled="${!btnEnabled}" @click="${() => this.model.clickConfigHandler(prop)}">${action}</ui-button>
		</div>`;
	}

	render() {
		console.log(this.model, this.model.isActive);
		if (!this.model.isActive) {
			return '';
		}
		const configState = this.model.configState;
		const startNode = this.model.startNodeState;
		let nextNode = this.model.nextNodeState;
		if (!nextNode.id) {
			nextNode = { color: '#504242', id: 'Unknown' };
		}
		return html`<div>
			<div class="container">
				<div class="actions">
					<div class="actions-btn">
						<ui-button @click="${this.model.moveNodeHandler}">Reset</ui-button>
						<ui-button @click="${this.model.removeNodeHandler}">Back</ui-button>
						<ui-button @click="${this.model.nextHandler}">Next</ui-button>
						<ui-button @click="${this.switchEditor}">Config</ui-button>
					</div>
					<div class="actions-config">${this.renderConfig(configState, 'cmd', 'CMD', 'Execute')}</div>
					<div class="actions-config">${this.renderConfig(configState, 'arrival', 'Arrival', 'Execute')}</div>
					<div class="actions-config">${this.renderConfig(configState, 'arrivalEffect', 'Arrival Effects', 'Apply')}</div>
				</div>
				<h4 class="node">
					<span>Start Node ID: </span>
					<span style="--color:${startNode.color}" class="color-style">${startNode.id ?? ''}</span>
				</h4>
				<app-simulator-crawler-connections
					style="--color:green"
					label="Start Node"
					@change-activation-connection="${this.model.changeActivationConnectionHandler}"
					@change-selected-connection="${this.model.changeSeletedConnectionHandler}"
					.connections="${this.model.connectionState}"></app-simulator-crawler-connections>
				<h4 class="node next">
					<span>Next Node ID: </span>
					<span style="--color:${nextNode.color}" class="color-style">${nextNode.id}</span>
				</h4>
			</div>
		</div>`;
	}
}
customElements.define('app-simulator-crawler-editor', CrawlerEditor);
