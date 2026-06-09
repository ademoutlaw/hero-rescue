import { html, css } from '../../vendor/lit.js';
import ManagerModel from '../models/managerModel.js';
import { BaseEditor } from './baseEditor.js';

export class EditorsManger extends BaseEditor {
	static styles = [
		...super.styles,
		css`
			.manager-container {
				height: 100%;
			}
		`,
	];
	static properties = {
		activeEditorName: { type: String },
	};
	constructor() {
		super();
		this.model = new ManagerModel(this);
		this.model.enableByName('editor.tileMap');
		window.addEventListener('change-editor', (e) => {
			this.model.enableByName(e.detail.editor);
		});
	}

	render() {
		return html`
			<div class="manager-container">
				<app-editor-assets ?hidden="${!this.model.isSelected('editor')}"></app-editor-assets>
				<app-config-crawler-editor ?hidden="${!this.model.isSelected('config.crawler')}"></app-config-crawler-editor>
				<app-config-tower-editor ?hidden="${!this.model.isSelected('config.tower')}"></app-config-tower-editor>
				<app-simulator-world-editor ?hidden="${!this.model.isSelected('world')}"></app-simulator-world-editor>
			</div>
		`;
	}
}
customElements.define('app-editors-manager', EditorsManger);
