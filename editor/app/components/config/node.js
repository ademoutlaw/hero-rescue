import { html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { Base } from '../base.js';

export class CrawlerNode extends Base {
	// 1. Define component styles (Lit uses Shadow DOM, so these styles won't leak out!)
	static styles = [
		...super.styles,
		css`
			:host {
				height: auto;
				--color: white;
			}
			.tower-block {
				border: 5px solid var(--color);
			}
			.color-style {
				color: var(--color);
			}
		`,
	];

	// 2. Define reactive properties
	static properties = {
		node: { type: Object },
		label: { type: String },
		activeAction: { type: String },
	};

	constructor() {
		super();
	}
	changeHandler(prop, value) {
		console.log(prop, value);
		this.node[prop] = value;
		console.log(this.node);
		this.dispatchEvent(
			new CustomEvent('change-node', {
				detail: { value: this.node },
				bubbles: true,
				composed: true,
			}),
		);
	}

	handleAction(action) {
		this.dispatchEvent(
			new CustomEvent(`${action}-node`, {
				detail: { value: this.node },
				bubbles: true,
				composed: true,
			}),
		);
	}

	render() {
		console.log(this.label, this.node, this.node.x);
		if (!this.node.x)
			return html` <div class="tower-block">
				<h4>
					<span>${this.label}</span>
					<span>ID: </span>
					<ui-button ?active="${this.activeAction === 'select'}" @click="${() => this.handleAction('select')}">Select</ui-button>
				</h4>
				<div class="crawler-node-options">Select Node</div>
			</div>`;
		return html`
			<div class="tower-block" key="${this.node.id ?? ''}">
				<h4>
					<span>${this.label}</span>
					<span>ID: </span>
					<span>${this.activeAction}: </span>
					<span style="--color:${this.node?.color}" class="color-style">${this.node.id ?? ''}</span>
					<ui-button ?active="${this.activeAction === 'select'}" @click="${() => this.handleAction('select')}">Select</ui-button>
				</h4>
				<div class="crawler-node-options">
					<ui-number-input
						label="X"
						.value="${this.node.x}"
						max="${this.node.maxX}"
						@change="${(e) => this.changeHandler('x', e.detail.value)}"></ui-number-input>
					<ui-number-input
						label="Y"
						max="${this.node?.maxY}"
						.value="${this.node?.y}"
						@change="${(e) => this.changeHandler('y', e.detail.value)}"></ui-number-input>
					<ui-number-input
						label="Radius"
						max="${this.node?.maxRadius}"
						.value="${this.node?.radius}"
						@change="${(e) => this.changeHandler('radius', e.detail.value)}"></ui-number-input>
				</div>
				<div class="crawler-node-options">
					<div class="custom-select">
						<h3>type</h3>
						<select class="styled-select">
							<option value="null" disabled="">select...</option>
							<option value="start">start</option>
							<option value="standard">standard</option>
							<option value="goal">goal</option>
						</select>
					</div>
					<div class="custom-select">
						<h3>arrivalEffects&gt;action</h3>
						<select class="styled-select">
							<option value="null" disabled="">select...</option>
							<option value="UNFREEZE">UNFREEZE</option>
						</select>
					</div>
				</div>
			</div>
		`;
	}
}

// Register the custom HTML tag <tile-picker></tile-picker>
customElements.define('app-config-crawler-node', CrawlerNode);
