import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { BaseEditor } from '../baseEditor.js';
import ManagerModel from '../../models/managerModel.js';

export class CrawlerEditor extends BaseEditor {
	static styles = [...super.styles, css``];
	constructor() {
		super();
		this.model = ManagerModel.getModel('config.crawler', this);
	}
	switchEditor() {
		this.dispatchEvent(
			new CustomEvent('switch-editor', {
				detail: { value: 'simulator' },
				bubbles: true,
				composed: true,
			}),
		);
	}
	renderActionBtns() {
		if (this.model.activeAction === 'node-confirmRemove') {
			return html`<div class="flex-between" data-auto-ctrl="false">
				<ui-button @click="${this.model.cancelRemoveNodeHandler}">Cancel</ui-button>
				<ui-button @click="${this.model.confirmRemoveNodeHandler}">Confirm</ui-button>
			</div>`;
		}
		const activeAction = this.model.activeAction;
		return html`<div class="flex-between" data-auto-ctrl="false">
			<ui-button @click="${this.model.addNodeHandler}">Add</ui-button>
			<ui-button ?active="${activeAction === 'node-move'}" @click="${this.model.moveNodeHandler}">Move</ui-button>
			<ui-button ?active="${activeAction === 'node-remove'}" @click="${this.model.removeNodeHandler}">Remove</ui-button>
			<ui-button @click="${this.switchEditor}">Simulate</ui-button>
		</div>`;
	}
	render() {
		if (!this.model.isActive) {
			return '';
		}
		return html`
			<div>
				<div class="container">
					<app-crawler-node
						style="--color:green"
						label="Start Node"
						@select-node="${this.model.selectNodeHandler}"
						@change-node="${this.model.changeNodeHandler}"
						.activeAction="${this.model.nodeActiveAction}"
						.node="${this.model.nodeData}"></app-crawler-node>
					<app-crawler-connection
						@add-connection="${this.model.addConnectionHandler}"
						@select-connection="${this.model.selectConnectionHandler}"
						@change-connection="${this.model.changeConnectionHandler}"
						.activeAction="${this.model.activeAction}"
						.connection="${this.model.connection}"></app-crawler-connection>
					<app-crawler-node
						style="--color:red"
						label="Next Node"
						@select-node="${this.model.selectNextNodeHandler}"
						@change-node="${this.model.changeNodeHandler}"
						.activeAction="${this.model.nextNodeActiveAction}"
						.node="${this.model.nextNodeData}"></app-crawler-node>
					<div class="actions">
							${this.renderActionBtns()}
					</div>
					
					</div>
				</div>
			</div>
		`;
	}
}
customElements.define('app-config-crawler-editor', CrawlerEditor);
