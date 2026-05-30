import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';

export class TilePicker extends LitElement {
	// 1. Define component styles (Lit uses Shadow DOM, so these styles won't leak out!)
	static styles = css`
		:host {
			display: block;
			background: #f4f4f4;
			padding: 15px;
			border-radius: 8px;
			margin-bottom: 10px;
		}
		h3 {
			margin-top: 0;
			color: #333;
		}
		.grid {
			display: flex;
			gap: 8px;
		}
		button {
			padding: 8px 12px;
			cursor: pointer;
			border: 1px solid #ccc;
			background: #fff;
		}
		button.active {
			background: #007acc;
			color: #fff;
			border-color: #005999;
		}
	`;

	// 2. Define reactive properties
	static properties = {
		selectedTile: { type: String },
	};

	constructor() {
		super();
		this.tiles = ['Grass', 'Water', 'Wall', 'Enemy'];
		this.selectedTile = 'Grass'; // Default selection
	}

	// 3. Handle selection and dispatch a custom browser event
	_selectTile(tile) {
		this.selectedTile = tile;

		// Notify the main application using a standard DOM event
		this.dispatchEvent(
			new CustomEvent('tile-changed', {
				detail: { tile: tile },
				bubbles: true,
				composed: true, // Allows the event to cross the Shadow DOM boundary
			}),
		);
	}

	// 4. Render the template
	render() {
		return html`
			<h3>Tileset</h3>
			<div class="grid">
				${this.tiles.map(
					(tile) => html`
						<button class="${this.selectedTile === tile ? 'active' : ''}" @click="${() => this._selectTile(tile)}">
							${tile}
						</button>
					`,
				)}
			</div>
		`;
	}
}

// Register the custom HTML tag <tile-picker></tile-picker>
customElements.define('tile-picker', TilePicker);
