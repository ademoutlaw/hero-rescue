import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { BaseEditor } from '../baseEditor.js';
import ManagerModel from '../../models/managerModel.js';

export class BlocksEditor extends BaseEditor {
	constructor() {
		super();
		this.model = ManagerModel.getModel('config.blocks', this);
	}

	render() {
		if (!this.model.isActive) {
			return '';
		}
		return html`
			<div class="tower-editor">
				<div class="blocks-panel">
					${this.model.dataBlocks.map(
						(block) =>
							html`<app-config-blocks-item
								.block="${block}"
								?isSelected="${this.model.block?.id === block.id}"
								@change-block="${this.model.onChangeBlockHandler}"></app-config-blocks-item>`,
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
				</div>
			</div>
		`;
	}
}

customElements.define('app-config-blocks', BlocksEditor);
