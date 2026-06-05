import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { BaseEditor } from '../../baseEditor.js';
import ManagerModel from '../../../models/managerModel.js';

export class AnimatedPropsEditor extends BaseEditor {
	constructor() {
		super();
		this.model = ManagerModel.getModel('config.tower.props', this);
	}

	render() {
		if (!this.model.isActive) {
			return '';
		}
		return html` <div class="tower-editor">Tower Animated props Editor</div> `;
	}
}

customElements.define('app-config-tower-props-editor', AnimatedPropsEditor);
