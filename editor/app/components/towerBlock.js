import { html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { Base } from './base.js';

export class TowerBlock extends Base {
	// 1. Define component styles (Lit uses Shadow DOM, so these styles won't leak out!)
	static styles = [
		...super.styles,
		css`
			:host {
				height: auto;
			}
			.tower-block.selected {
				border: 3px solid #b0ff47;
			}
		`,
	];

	// 2. Define reactive properties
	static properties = {
		block: { type: Object },
		isSelected: { type: Boolean },
	};

	constructor() {
		super();
	}
	changeHandler(prop, value) {
		console.log(prop, value);
		this.block[prop] = value;
		console.log(this.block);
		this.dispatchEvent(
			new CustomEvent('change-block', {
				detail: { value: this.block },
				bubbles: true,
				composed: true,
			}),
		);
	}
	removeHandler() {
		this.changeHandler('removed', true);
	}

	render() {
		return html`
			<div class="tower-block ${this.block.isValid ? '' : 'invalid'} ${this.isSelected ? 'selected' : ''}">
				<div class="tower-block-actions" data-editor-name="block.block-actions">
					<button
						class="block-action active"
						data-label="Show"
						data-id="vd0penbzr"
						data-editor-name="block-actions.show-block-btn"></button
					><button
						class="block-action"
						data-label="Lock"
						data-id="vd0penbzr"
						data-editor-name="block-actions.lock-block-btn"></button
					><button
						@click="${this.removeHandler}"
						class="block-action"
						data-label="Remove"
						data-id="vd0penbzr"
						data-editor-name="block-actions.remove-block-btn"></button>
				</div>
				<div class="tower-block-options" data-editor-name="block.block-options">
					<ui-number-input
						label="X"
						step="${16}"
						max="${600}"
						.value="${this.block.x}"
						@change="${(e) => this.changeHandler('x', e.detail.value)}"></ui-number-input>
					<ui-number-input
						label="Y"
						step="${16}"
						max="${600}"
						.value="${this.block.y}"
						@change="${(e) => this.changeHandler('y', e.detail.value)}"></ui-number-input>
					<ui-number-input
						label="Width"
						step="${16}"
						max="${600}"
						.value="${this.block.width}"
						@change="${(e) => this.changeHandler('width', e.detail.value)}"></ui-number-input>
					<ui-number-input
						label="Height"
						step="${16}"
						max="${600}"
						.value="${this.block.height}"
						@change="${(e) => this.changeHandler('height', e.detail.value)}"></ui-number-input>
				</div>
			</div>
		`;
	}
}

// Register the custom HTML tag <tile-picker></tile-picker>
customElements.define('app-tower-block', TowerBlock);
