import { html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { BaseEditor } from '../baseEditor.js';
import ManagerModel from '../../models/managerModel.js';

export class AssetsEditor extends BaseEditor {
	constructor() {
		super();
		this.model = ManagerModel.getModel('config', this);
	}

	render() {
		if (!this.model.isActive) {
			return '';
		}
		return html`
			<div class="tower-editor">
				<div>
					<ui-button @click="${() => this.model.enableSubByName('blocks')}">Blocks</ui-button>
				</div>

				<app-config-blocks ?hidden="${!this.model.isSelected('blocks')}"></app-config-blocks>
			</div>
		`;
	}
}

// Register the custom HTML tag <tile-picker></tile-picker>
customElements.define('app-config', AssetsEditor);
