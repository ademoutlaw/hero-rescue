import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { BaseEditor } from '../baseEditor.js';
import TowerModel from '../../models/config/towerModel.js';
import ManagerModel from '../../models/managerModel.js';

export class TowerEditor extends BaseEditor {
	// 1. Define component styles (Lit uses Shadow DOM, so these styles won't leak out!)
	// static styles = css``;

	// 2. Define reactive properties
	static properties = {
		...super.properties,
	};

	constructor() {
		super();
		this.model = ManagerModel.getModel('config.tower', this);
		console.log(this.model);
	}

	render() {
		console.log(this.model, this.model.isActive);
		if (!this.model.isActive) {
			return '';
		}
		return html`
			<div class="tower-editor">
				<div class="blocks-panel">
					${this.model.dataBlocks.map(
						(b) =>
							html`<app-tower-block
								.block="${b}"
								?isSelected="${this.model.block?.id === b.id}"
								@change-block="${this.model.onChangeBlockHandler}"></app-tower-block>`,
					)}
				</div>
				<div data-editor-name="blocks-actions-panel">
					<div>
						<h4>Blocks</h4>
						<div>
							<ui-button @click="${this.model.handleAddBlock}">Add</ui-button>
							<ui-button .active="${this.model.isAction('block', 'select')}" @click="${this.model.handleSelectBlock}">
								Select
							</ui-button>
							<ui-button .active="${this.model.isAction('block', 'move')}" @click="${this.model.handleMoveBlock}">
								Move
							</ui-button>
						</div>
					</div>
					<div>
						<h4>Assetes</h4>
						<div>
							<button class="btn ${this.model.isAction('asset', 'select')}">Add</button>
							<button class="btn ${this.model.isAction('asset', 'select')}">Remove</button>
						</div>
					</div>
				</div>
			</div>
		`;
	}
}

// Register the custom HTML tag <tile-picker></tile-picker>
customElements.define('app-config-tower-editor', TowerEditor);
