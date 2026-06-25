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
		window.addEventListener('change-editor', (e) => {
			this.model.enableByName(e.detail.editor);
		});
	}

	render() {
		return html`
			<div class="manager-container">
				<app-editor ?hidden="${!this.model.isSelected('editor')}"></app-editor>
				<app-config ?hidden="${!this.model.isSelected('config')}"></app-config>
				<app-config-crawler-editor ?hidden="${!this.model.isSelected('config.crawler')}"></app-config-crawler-editor>
				<app-simulator-world-editor ?hidden="${!this.model.isSelected('world')}"></app-simulator-world-editor>
			</div>
		`;
	}
}
customElements.define('app-editors-manager', EditorsManger);
