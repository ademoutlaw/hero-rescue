import { LitElement, html, css } from 'https://esm.sh/lit';
import { repeat } from 'https://esm.sh/lit/directives/repeat.js';

export class LayerPanel extends LitElement {
	static styles = css`
		:host {
			display: flex;
			flex-direction: column;
			width: 100%;
			height: 100%;
			background-color: #252526;
			color: #cccccc;
			font-family: sans-serif;
			font-size: 13px;
			box-sizing: border-box;
		}

		.panel-header {
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding: 10px 12px;
			background-color: #1e1e1e;
			border-bottom: 1px solid #3c3c3c;
		}

		.panel-title {
			font-weight: bold;
			text-transform: uppercase;
			font-size: 11px;
			letter-spacing: 0.5px;
			color: #aaaaaa;
		}
		.panel-actions {
			display: flex;
		}

		.add-btn {
			background: transparent;
			border: none;
			color: #0098ff;
			font-size: 16px;
			cursor: pointer;
			padding: 2px 6px;
			border-radius: 4px;
		}

		.add-btn:hover {
			background-color: #333333;
		}
		.separator {
			width: 1px;
			// height: 1px;
			background-color: #444;
			margin: 0 14px;
		}
		.layer-list {
			display: flex;
			flex-direction: column;
			gap: 2px;
			padding: 6px;
			overflow-y: auto;
			flex-grow: 1;
			min-height: 0;
		}

		.layer-item {
			display: flex;
			align-items: center;
			padding: 4px 6px;
			background-color: #2d2d2d;
			border: 1px solid transparent;
			border-radius: 4px;
			gap: 4px;
			cursor: pointer;
		}

		.layer-item:hover {
			background-color: #37373d;
		}

		.layer-item[active] {
			background-color: #37373d;
			border-color: #007acc;
		}

		/* Small modifier controls layout group on the left side */
		.order-controls {
			display: flex;
			flex-direction: column;
			gap: 1px;
		}

		/* Smaller mini actions group on the right side */
		.right-actions {
			display: flex;
			gap: 2px;
			margin-left: auto; /* Pushes the entire block cleanly to the right boundary */
		}

		.action-btn {
			background: transparent;
			border: none;
			color: #aaaaaa;
			cursor: pointer;
			display: flex;
			align-items: center;
			justify-content: center;
			border-radius: 3px;
			transition: all 0.1s ease-in-out;
		}

		.action-btn:hover {
			background-color: #444444;
			color: #ffffff;
		}

		/* Specific micro sizing for sort arrow keys */
		.sort-btn {
			font-size: 8px;
			padding: 1px 3px;
			line-height: 1;
		}

		/* Specific mini sizing for show/lock utilities on the right side */
		.state-btn {
			font-size: 11px;
			width: 20px;
			height: 20px;
		}

		.state-btn[active] {
			color: #0098ff;
		}

		.layer-name-input {
			flex-grow: 1;
			background: transparent;
			border: 1px solid transparent;
			color: #ffffff;
			font-size: 13px;
			padding: 2px 4px;
			border-radius: 3px;
			outline: none;
			width: 10px; /* Allows layout engine room to squish fluidly */
			max-width: 100px;
		}

		.layer-name-input:focus {
			background-color: #1e1e1e;
			border-color: #555555;
		}
	`;
	static properties = {
		controller: { type: Object },
	};

	constructor() {
		super();
		this.keyId = 0;
	}
	connectedCallback() {
		super.connectedCallback();
		this.controller.setComponent(this);
	}

	_dispatchInteraction(action, layerId, value) {
		// 			action: 'add', 'select', 'move', 'toggle-visibility', 'toggle-lock', 'rename'
		this.controller.interaction({ action, layerId, value });
	}
	updated(changedProperties) {
		const newOne = this.controlle?.layers.find((l) => l.isNew);
		if (!newOne) return;
		const input = this.shadowRoot.querySelector(`#name-input-${newOne.id}`);
		if (!input) return;
		input.focus();
		input.select();
	}

	render() {
		const activeIndex = this.controller.activeLayerIndex;
		return html`
			<div class="panel-header">
				<span class="panel-title">Layers ${this.controller.showBlocks}</span>

				<div class="panel-actions">
					<ui-checkbox
						.checked="${this.controller.showBlocks}"
						@checkbox-changed="${this.controller.toggleShowBlocks}"
						label="Show Blocks"></ui-checkbox>
					<!-- <div class="separator"></div> -->

					<button class="add-btn" title="Add New Layer" @click="${() => this._dispatchInteraction('remove', null)}">🗑️</button>
					<button
						class="add-btn"
						title="Move Layer Up"
						?disabled="${activeIndex === 0}"
						style="opacity: ${activeIndex === 0 ? '0.2' : '1'};"
						@click="${() => this._dispatchInteraction('move', null, -1)}">
						⬆️
					</button>
					<button
						class="add-btn"
						title="Move Layer Down"
						?disabled="${activeIndex === this.controller.layers.length - 1}"
						style="opacity: ${activeIndex === this.controller.layers.length - 1 ? '0.2' : '1'};"
						@click="${() => this._dispatchInteraction('move', null, 1)}">
						⬇️
					</button>
					<div class="separator"></div>
					<button class="add-btn" title="Add New Layer" @click="${() => this._dispatchInteraction('add', null)}">➕</button>
				</div>
			</div>

			<div class="layer-list">
				${repeat(
					this.controller.layers,
					({ id }) => id + this.keyId++, // Key tracking function
					(layer, index) => html`
						<div
							class="layer-item"
							?active="${layer.active}"
							@click="${() => this._dispatchInteraction('select', null, index)}">
							<!-- <div class="order-controls">
								<button
									class="action-btn sort-btn"
									title="Move Layer Up"
									?disabled="${index === 0}"
									style="opacity: ${index === 0 ? '0.2' : '1'};"
									@click="${(e) => {
								e.stopPropagation();
								this._dispatchInteraction('move', layer.id, -1);
							}}">
									🔼
								</button>
								<button
									class="action-btn sort-btn"
									title="Move Layer Down"
									?disabled="${index === this.controller.layers.length - 1}"
									style="opacity: ${index === this.controller.layers.length - 1 ? '0.2' : '1'};"
									@click="${(e) => {
								e.stopPropagation();
								this._dispatchInteraction('move', layer.id, 1);
							}}">
									🔽
								</button>
							</div> -->

							<input
								class="layer-name-input"
								.value="${layer.name}"
								id="name-input-${layer.id}"
								@click="${(e) => e.stopPropagation()}"
								@focus="${(e) => e.target.select()}"
								@change="${(e) => this._dispatchInteraction('rename', layer.id, e.target.value)}"
								@blur="${(e) => this._dispatchInteraction('rename', layer.id, e.target.value)}" />

							<div class="right-actions">
								<button
									class="action-btn state-btn"
									?active="${!layer.visible}"
									title="${layer.visible ? 'Hide Layer' : 'Show Layer'}"
									@click="${(e) => {
										e.stopPropagation();
										this._dispatchInteraction('toggle-visibility', layer.id);
									}}">
									${layer.visible ? '👁️' : '🙈'}
								</button>

								<button
									class="action-btn state-btn"
									?active="${layer.locked}"
									title="${layer.locked ? 'Unlock Layer' : 'Lock Layer'}"
									@click="${(e) => {
										e.stopPropagation();
										this._dispatchInteraction('toggle-lock', layer.id);
									}}">
									${layer.locked ? '🔒' : '🔓'}
								</button>
							</div>
						</div>
					`,
				)}
			</div>
		`;
	}
}

customElements.define('app-config-layer-panel', LayerPanel);
