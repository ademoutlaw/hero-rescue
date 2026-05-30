import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { BaseEditor } from '../baseEditor.js';
import ManagerModel from '../../models/managerModel.js';

export class CrawlerEditor extends BaseEditor {
	static styles = [
		...super.styles,
		css`
			.start-node {
				border: 5px solid green;
				padding: 10px 0px 8px 5px;
				margin: 2px;
				border-radius: 8px;
				background-color: #333333;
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
	render() {
		console.log(this.model, this.model.isActive);
		if (!this.model.isActive) {
			return '';
		}
		const startNode = this.model.startNodeState;
		const globalState = this.model.globalState;
		return html`<div>
			<div class="container">
				<div class="actions">
					<div class="actions-btn">
						<ui-button @click="${this.model.moveNodeHandler}">Reset</ui-button>
						<ui-button @click="${this.model.removeNodeHandler}">Back</ui-button>
						<ui-button @click="${this.model.nextHandler}">Next</ui-button>
						<ui-button @click="${this.switchEditor}">Config</ui-button>
					</div>
					<div class="actions-config">
						<ui-group-checkboxes
							.checkboxes="${globalState}"
							@checkbox-changed="${(e) => this.changeHandler('connection.id', e)}"></ui-group-checkboxes>
					</div>
				</div>
				<h4 class="start-node">
					<span>Start Node ID: </span>
					<span style="--color:${startNode.color}" class="color-style">${startNode.id ?? ''}</span>
				</h4>
				<app-simulator-connections
					style="--color:green"
					label="Start Node"
					@change-connection="${this.model.changeConnectionHandler}"
					.connections="${this.model.connectionState}"></app-simulator-connections>

				<app-simulator-node
					style="--color:red"
					label="Next Node"
					@change-node="${this.model.changeNodeHandler}"
					.node="${this.model.nextNodeState}"></app-simulator-node>
			</div>
		</div>`;
	}
}
customElements.define('app-simulator-crawler-editor', CrawlerEditor);
