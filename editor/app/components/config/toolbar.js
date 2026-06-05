import { LitElement, html, css } from 'lit';

export class EditorToolbar extends LitElement {
	static properties = {
		activeTool: { type: String },
	};

	static styles = css`
		:host {
			display: flex;
			flex-direction: column;
			align-items: center;
			width: 50px; /* Thin, compact profile */
			height: 100%;
			background-color: #2c2c2c;
			border-right: 1px solid #1a1a1a;
			box-sizing: border-box;
			padding: 10px 0;
			gap: 12px; /* Uniform spacing between items */
		}

		.tool-btn {
			display: flex;
			align-items: center;
			justify-content: center;
			width: 36px;
			height: 36px;
			background-color: transparent;
			color: white;
			border: 1px solid transparent;
			border-radius: 6px;
			cursor: pointer;
			font-size: 18px;
			transition: all 0.15s ease-in-out;
		}

		.tool-btn:hover {
			background-color: #3a3a3a;
			border-color: #444;
		}

		/* Active styling state when clicked */
		.tool-btn[active] {
			background-color: #007acc;
			border-color: #0098ff;
			box-shadow: 0 0 4px rgba(0, 122, 204, 0.5);
		}

		.separator {
			width: 24px;
			height: 1px;
			background-color: #444;
			margin: 4px 0;
		}
	`;

	constructor() {
		super();
		this.activeTool = 'stamp'; // Default tool on load
	}

	selectTool(toolName) {
		this.activeTool = toolName;
		// Notify your parent app state that the user swapped tools
		this.dispatchEvent(
			new CustomEvent('tool-changed', {
				detail: { tool: toolName },
				bubbles: true,
				composed: true,
			}),
		);
	}

	render() {
		return html`
			<button class="tool-btn" ?active="${this.activeTool === 'stamp'}" @click="${() => this.selectTool('stamp')}">🖌️</button>
			<button class="tool-btn" ?active="${this.activeTool === 'eraser'}" @click="${() => this.selectTool('eraser')}">🧽</button>
			<button class="tool-btn" ?active="${this.activeTool === 'bucket'}" @click="${() => this.selectTool('bucket')}">🪣</button>
			<button class="tool-btn" ?active="${this.activeTool === 'select'}" @click="${() => this.selectTool('select')}">📐</button>

			<div class="separator"></div>
		`;
	}
}

customElements.define('app-config-editor-toolbar', EditorToolbar);
