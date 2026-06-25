import { LitElement, html, css } from 'https://esm.sh/lit';

export class EditorToolbar extends LitElement {
	static properties = {
		// activeTool: { type: String },
		// // Array of core tools: [{ id: 'stamp', icon: '🖌️' }, ...]
		// tools: { type: Array },
		// // Array of active tool modifiers: [{ key: 'eraserSize', type: 'stepper', value: 1 }]
		// contextualOptions: { type: Array },

		controller: { type: Object },
	};

	static styles = css`
		:host {
			display: flex;
			flex-direction: column;
			align-items: center;
			width: 40px;
			height: 100%;
			background-color: #2c2c2c;
			border-right: 1px solid #1a1a1a;
			box-sizing: border-box;
			padding: 8px 0 !important;
			flex-shrink: 0;
		}

		.tool-group {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 6px;
			width: 100%;
		}

		.tool-btn {
			display: flex;
			align-items: center;
			justify-content: center;
			width: 30px;
			height: 30px;
			background-color: transparent;
			color: white;
			border: 1px solid transparent;
			border-radius: 6px;
			cursor: pointer;
			font-size: 20px;
			transition: all 0.15s ease-in-out;
		}

		.tool-btn:hover {
			background-color: #3a3a3a;
			border-color: #444;
		}

		.tool-btn[active] {
			background-color: #007acc;
			border-color: #0098ff;
		}

		.separator {
			width: 24px;
			height: 1px;
			background-color: #444;
			margin: 10px 0;
		}

		.options-group {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 12px;
			width: 100%;
		}

		.stepper-container {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 4px;
		}

		.step-btn {
			width: 32px;
			height: 26px;
			background-color: #1a1a1a;
			color: #fff;
			border: 1px solid #444;
			border-radius: 4px;
			cursor: pointer;
			font-weight: bold;
		}

		.step-btn:hover {
			background-color: #333;
		}

		.size-indicator {
			font-size: 11px;
			color: #0098ff;
			font-family: monospace;
		}
	`;

	constructor() {
		super();
		// this.tools = [
		// 	{ id: 'test', icon: '⚙️' },
		// 	{ id: 'test2', icon: '⚙️' },
		// 	{ id: 'test23', icon: '⚙️' },
		// 	{ id: 'test3', icon: '⚙️' },
		// ];
		// this.contextualOptions = [];
		// this.activeTool = 'test23';
	}
	connectedCallback() {
		super.connectedCallback();
		this.controller.setComponent(this);
	}
	/**
	 * One unified dispatch pipeline for both tool changes and modifier shifts
	 */
	_dispatchInteraction(action, key, value) {
		// this.dispatchEvent(
		// 	new CustomEvent('tool-interaction', {
		// 		detail: {
		// 			type: interactionType, // 'tool-change' or 'option-change'
		// 			key: key, // e.g., 'eraser' or 'eraserSize'
		// 			value: value, // e.g., null or 3
		// 		},
		// 		bubbles: true,
		// 		composed: true,
		// 	}),
		// );
		this.controller.interaction({ action, key, value });
	}

	render() {
		return html`
			<div class="tool-group">
				${Object.entries(this.controller.tools).map(
					([key, tool]) => html`
						<button
							class="tool-btn"
							?active="${tool.isActive}"
							title="${tool.id}"
							@click="${() => this._dispatchInteraction('tool-change', key, null)}">
							${tool.icon}
						</button>
					`,
				)}
			</div>

			<div class="separator"></div>

			<div class="options-group">${this.controller.getContextualOptions().map((option) => this._renderOptionFactory(option))}</div>
		`;
	}

	_renderOptionFactory(option) {
		if (option.type === 'stepper') {
			return html`
				<div class="stepper-container">
					<button class="step-btn" @click="${() => this._dispatchInteraction('option-change', option.key, option.value + 1)}">
						+
					</button>
					<button
						class="step-btn"
						@click="${() => this._dispatchInteraction('option-change', option.key, Math.max(1, option.value - 1))}">
						-
					</button>
					<div class="size-indicator">${option.value}x${option.value}</div>
				</div>
			`;
		}

		if (option.type === 'toggle') {
			return html`
				<button
					class="tool-btn"
					?active="${option.value}"
					style="font-size: 14px; width: 32px; height: 32px; background: #1a1a1a; border-color: #444;"
					title="${option.key}"
					@click="${() => this._dispatchInteraction('option-change', option.key, !option.value)}">
					${option.icon || '⚙️'}
				</button>
			`;
		}

		return html``;
	}
}

customElements.define('app-editor-toolbar', EditorToolbar);
