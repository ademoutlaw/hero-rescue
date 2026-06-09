import { html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';

import { BaseEditor } from '../baseEditor.js';
import ManagerModel from '../../models/managerModel.js';

export class TileMapEditor extends BaseEditor {
	static styles = [
		...super.styles,
		css`
			.editor-container {
				display: flex;
				height: 100%;
				min-height: 0;
			}
			.right-side {
				display: flex;
				flex-direction: column;
				width: 100%;
				min-width: 0;
			}
		`,
	];

	constructor() {
		super();
		this.model = ManagerModel.getModel('editor.tileMap', this);
	}

	render() {
		if (!this.model.isActive) {
			return '';
		}
		return html`
			<div class="tower-editor">
				<div class="editor-container">
					<app-editor-toolbar .controller="${this.model.toolbar}"></app-editor-toolbar>
					<div class="right-side">
						<app-config-layer-panel .controller="${this.model.layerPanel}"></app-config-layer-panel>
						<app-config-palette .controller="${this.model.palette}"></app-config-palette>
					</div>
				</div>
			</div>
		`;
	}
}

customElements.define('app-editor-tile-map', TileMapEditor);
