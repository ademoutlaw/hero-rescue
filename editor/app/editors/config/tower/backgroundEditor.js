import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { BaseEditor } from '../../baseEditor.js';
import ManagerModel from '../../../models/managerModel.js';

export class BackgroundEditor extends BaseEditor {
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
	static properties = {
		selected: { type: Object },
	};
	constructor() {
		super();
		this.model = ManagerModel.getModel('config.tower.background', this);
	}

	requestUpdate() {
		super.requestUpdate();
		console.log('request update');
		this.shadowRoot?.querySelector('app-config-layer-panel')?.requestUpdate();
	}

	render() {
		if (!this.model.isActive) {
			return '';
		}
		const { state: dmState, disabled: dmDisabled, labels: dmLabels } = this.model.drawingMode;
		return html`
			<div class="tower-editor">
				<ui-group-checkboxes
					.checkboxes="${dmState}"
					.disabled="${dmDisabled}"
					.labels="${dmLabels}"
					@checkbox-changed="${this.model.changeDrawingModeHandler}"></ui-group-checkboxes>
				<div class="editor-container">
					<app-editor-toolbar .controller="${this.model.toolbar}"></app-editor-toolbar>
					<div class="right-side">
						<!-- @layer-interaction="${this.model.interaction}"
						.layers="${this.model.layers}" -->
						<app-config-layer-panel .controller="${this.model.layerPanel}"></app-config-layer-panel>

						<app-config-palette .controller="${this.model.palette}"></app-config-palette>
					</div>
				</div>
			</div>
		`;
	}
}

customElements.define('app-config-tower-background-editor', BackgroundEditor);
