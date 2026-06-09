import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { BaseEditor } from '../../baseEditor.js';
import ManagerModel from '../../../models/managerModel.js';

export class AnimatedPropsEditor extends BaseEditor {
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
			.top-panel {
				height: 50%;
				flex-shrink: 0;
				display: flex;
				flex-direction: column;
			}
		`,
	];
	constructor() {
		super();
		this.model = ManagerModel.getModel('config.tower.props', this);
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
						<!-- @layer-interaction="${this.model.interaction}"
						.layers="${this.model.layers}" -->
						<div class="top-panel">
							<!-- <animation-manager></animation-manager> -->
							<app-config-animation-panel .controller="${this.model.animationPanel}"></app-config-animation-panel>
							<app-config-layer-panel .controller="${this.model.layerPanel}"></app-config-layer-panel>
						</div>

						<app-config-palette .controller="${this.model.palette}"></app-config-palette>
					</div>
				</div>
			</div>
		`;
	}
}

customElements.define('app-config-tower-props-editor', AnimatedPropsEditor);
