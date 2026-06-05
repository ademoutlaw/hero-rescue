import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { BaseEditor } from '../../baseEditor.js';
import ManagerModel from '../../../models/managerModel.js';

export class BlocksEditor extends BaseEditor {
	constructor() {
		super();
		this.model = ManagerModel.getModel('config.tower.blocks', this);
	}

	render() {
		if (!this.model.isActive) {
			return '';
		}
		return html` <div class="tower-editor">Tower Blocks Editor</div> `;
	}
}

customElements.define('app-config-tower-blocks-editor', BlocksEditor);
