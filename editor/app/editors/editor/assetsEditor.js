import { html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { BaseEditor } from '../baseEditor.js';
import ManagerModel from '../../models/managerModel.js';

export class AssetsEditor extends BaseEditor {
	constructor() {
		super();
		this.model = ManagerModel.getModel('editor', this);
	}

	render() {
		if (!this.model.isActive) {
			return '';
		}
		return html`
			<div class="tower-editor">
				<ui-tabs .model="${this.model}">
					<app-editor-tile-map ?hidden="${!this.model.isSelected('tileMap')}"></app-editor-tile-map>
					<app-editor-sprites ?hidden="${!this.model.isSelected('sprites')}"></app-editor-sprites>
				</ui-tabs>
			</div>
		`;
	}
}

customElements.define('app-editor', AssetsEditor);
