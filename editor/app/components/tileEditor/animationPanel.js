import { LitElement, html, css } from 'https://esm.sh/lit';
import { repeat } from 'https://esm.sh/lit/directives/repeat.js';

export class AnimationPanel extends LitElement {
	static styles = css`
		:host {
			display: flex;
			flex-direction: column;
			width: 100%;
			height: 130px;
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
			gap: 0;
			padding: 0;
			overflow-y: auto;
			flex-grow: 1;
			min-height: 0;
			border-bottom: 3px solid blue;
		}

		.layer-item {
			display: flex;
			align-items: center;
			padding: 4px 6px;
			background-color: #2d2d2d;
			border: 1px solid transparent;
			gap: 4px;
			cursor: pointer;
			border-bottom: 1px solid white;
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

		.frame-nav {
			display: flex;
		}
		/* Specific micro sizing for sort arrow keys */
		.sort-btn {
			font-size: 14px;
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
			opacity: 0;
			pointer-events: none;
		}
		.layer-name-input.show {
			opacity: 1;
			pointer-events: unset;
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
		if (this.controller?.selectedEntity?.isNew) {
			this._startRename('entity');
			return;
		}
		if (this.controller?.selectedAnimation?.isNew) {
			this._startRename('animation');
			return;
		}
	}
	_startRename(type) {
		const input = this.shadowRoot.querySelector(`#name-input-${type}`);
		if (!input) return;
		input.classList.add('show');
		input.focus();
		input.select();
	}
	rename(type) {
		const input = this.shadowRoot.querySelector(`#name-input-${type}`);
		if (!input) return;
		this.controller.rename(type, input.value);
		input.classList.remove('show');
	}
	_handleChange(type, e) {
		this.controller.handleSelectEntityAnimation(type, e.target.value);
	}

	_renderEntity() {
		const selectedEntity = this.controller.selectedEntity;
		const entities = this.controller.entitiesNames;
		return html`
			<div class="layer-item" active>
				<span>Entity : </span>
				<select @change="${(e) => this._handleChange('entity', e)}">
					${entities.map((name) => html`<option value="${name}" ?selected="${selectedEntity.name === name}">${name}</option>`)}
				</select>
				<input
					class="layer-name-input"
					.value="${selectedEntity.name}"
					id="name-input-entity"
					@change="${(e) => this.rename('entity')}"
					@blur="${(e) => this.rename('entity')}" />
				<div class="right-actions">
					<button
						class="action-btn state-btn"
						title="Edit Name"
						@click="${(e) => {
							e.stopPropagation();
							this._startRename('entity');
						}}">
						✏️
					</button>

					<button
						class="action-btn state-btn"
						title="Add New Entity"
						@click="${(e) => {
							e.stopPropagation();
							this.controller.handleAddEntity();
						}}">
						➕
					</button>
				</div>
			</div>
		`;
	}
	_renderAnimation() {
		const layer = {};
		const index = 0;

		const selectedAnimation = this.controller.selectedAnimation;
		const animations = this.controller.animationsNames;
		return html`
			<div class="layer-item">
				<span>Animation : </span>
				<select @change="${(e) => this._handleChange('animation', e)}">
					${animations.map(
						(name) => html`<option value="${name}" ?selected="${selectedAnimation.name === name}">${name}</option>`,
					)}
				</select>
				<input
					class="layer-name-input"
					.value="${selectedAnimation.name}"
					id="name-input-animation"
					@change="${(e) => this.rename('animation')}"
					@blur="${(e) => this.rename('animation')}" />
				<div class="right-actions">
					<button
						class="action-btn state-btn"
						title="Edit Name"
						@click="${(e) => {
							e.stopPropagation();
							this._startRename('animation');
						}}">
						✏️
					</button>

					<button
						class="action-btn state-btn"
						?active="${layer.locked}"
						title="Add New Animation"
						@click="${(e) => {
							e.stopPropagation();
							this.controller.handleAddAnimation();
						}}">
						➕
					</button>
				</div>
			</div>
		`;
	}
	_renderFrame() {
		const selectedFrame = this.controller.selectedFrame;
		const total = this.controller.selectedAnimation.frames.length;
		const index = selectedFrame.index;
		return html`
			<div class="layer-item">
				<div class="frame-nav">
					<button
						class="action-btn sort-btn"
						title="Move Layer Up"
						?disabled="${index === 0}"
						style="opacity: ${index === 0 ? '0.2' : '1'};"
						@click="${(e) => {
							e.stopPropagation();
							this.controller.handleSelectEntityAnimation('frame', index - 1);
						}}">
						🔼
					</button>
					<span> Frame ${index + 1} of ${total} </span>
					<button
						class="action-btn sort-btn"
						title="Move Layer Down"
						?disabled="${index === total - 1}"
						style="opacity: ${index === total - 1 ? '0.2' : '1'};"
						@click="${(e) => {
							e.stopPropagation();
							this.controller.handleSelectEntityAnimation('frame', index + 1);
						}}">
						🔽
					</button>
				</div>

				<div class="right-actions">
					<button
						class="action-btn state-btn"
						title="Add New Frame"
						@click="${(e) => {
							e.stopPropagation();
							this.controller.handleAddFrame();
						}}">
						➕
					</button>
				</div>
			</div>
		`;
	}

	render() {
		const activeIndex = this.controller.activeLayerIndex;
		const layer = {};
		const index = 0;
		return html`
			<div class="panel-header">
				<span class="panel-title">Animations</span>
			</div>

			<div class="layer-list">${this._renderEntity()} ${this._renderAnimation()}${this._renderFrame()}</div>
		`;
	}
}

customElements.define('app-config-animation-panel', AnimationPanel);
