import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { BaseEditor } from '../../baseEditor.js';
import ManagerModel from '../../../models/managerModel.js';

export class TowerEditor extends BaseEditor {
	constructor() {
		super();
		this.model = ManagerModel.getModel('config.tower', this);
	}

	render() {
		if (!this.model.isActive) {
			return '';
		}
		return html`
			<div class="tower-editor">
				<div>
					<ui-button @click="${() => this.model.enableSubByName('background')}">Background & Props</ui-button>
					<ui-button @click="${() => this.model.enableSubByName('blocks')}">Blocks</ui-button>
					<ui-button @click="${() => this.model.enableSubByName('props')}">Animated Props</ui-button>
				</div>

				<app-config-tower-background-editor ?hidden="${!this.model.isSelected('background')}"></app-config-tower-background-editor>
				<app-config-tower-blocks-editor ?hidden="${!this.model.isSelected('blocks')}"></app-config-tower-blocks-editor>
				<app-config-tower-props-editor ?hidden="${!this.model.isSelected('props')}"></app-config-tower-props-editor>
			</div>
		`;
	}
}

// Register the custom HTML tag <tile-picker></tile-picker>
customElements.define('app-config-tower-editor', TowerEditor);
