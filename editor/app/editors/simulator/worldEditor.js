import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { BaseEditor } from '../baseEditor.js';
import ManagerModel from '../../models/managerModel.js';

export class WorldEditor extends BaseEditor {
	static properties = {
		editor: { type: String },
	};
	constructor() {
		super();
		this.editor = 'crawler';
		this.model = ManagerModel.getModel('world', this);
	}
	render() {
		console.log(this.model, this.model.isActive);
		console.log(this.model?.crawler, this.model?.crawler?.isActive);
		if (!this.model.isActive) {
			return '';
		}
		return html`<div>
			<app-simulator-crawler-editor @switch-editor="${this.model.switchEditor}"></app-simulator-crawler-editor>
		</div>`;
	}
}
customElements.define('app-simulator-world-editor', WorldEditor);
