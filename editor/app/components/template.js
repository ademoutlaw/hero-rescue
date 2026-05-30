import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';

export class TilePicker extends LitElement {
	// 1. Define component styles (Lit uses Shadow DOM, so these styles won't leak out!)
	static styles = css``;

	// 2. Define reactive properties
	static properties = {
		// selectedTile: { type: String },
	};

	constructor() {
		super();
	}

	render() {
		return html` <div></div> `;
	}
}

// Register the custom HTML tag <tile-picker></tile-picker>
customElements.define('app-picker', TilePicker);
