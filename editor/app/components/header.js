import { html, css } from '../../vendor/lit.js';
import { Base } from './base.js';

export class AppHeader extends Base {
	// 1. Define component styles (Lit uses Shadow DOM, so these styles won't leak out!)
	static styles = [
		...super.styles,
		css`
			button {
				cursor: pointer;
				background: black;
				color: white;
				border: 1px solid #ffffff70;
				padding: 5px;
				border-radius: 5px;
			}
			button.active {
				background: white;
				color: black;
			}
		`,
	];

	// 2. Define reactive properties
	static properties = {
		selectedEditor: { type: String },
	};

	constructor() {
		super();
		this.editors = [
			['Editor', 'editor'],
			['Config', 'config'],
			['Player', 'config.player'],
			['Crawler', 'config.crawler'],
			['Simulator', 'world.crawler'],
		];
		setTimeout(() => this._selectEditor('editor'), 1000);
	}

	// 3. Handle selection and dispatch a custom browser event
	_selectEditor(editor) {
		this.selectedEditor = editor;

		// Notify the main application using a standard DOM event
		this.dispatchEvent(
			new CustomEvent('change-editor', {
				detail: { editor },
				bubbles: true,
				composed: true, // Allows the event to cross the Shadow DOM boundary
			}),
		);
	}

	// 4. Render the template
	render() {
		return html`
			<div class="header">
				<div class="info">
					<h1>Editor</h1>
				</div>
				<div class="toolbar">
					${this.editors.map(
						([label, editor]) => html`
							<button class="${this.selectedEditor === editor ? 'active' : ''}" @click="${() => this._selectEditor(editor)}">
								${label}
							</button>
						`,
					)}
				</div>
			</div>
		`;
	}
}

customElements.define('app-header', AppHeader);
