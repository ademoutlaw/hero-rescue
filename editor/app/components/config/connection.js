import { html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
import { Base } from '../base.js';

export class CrawlerConnection extends Base {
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
			.color-style {
				color: var(--color);
			}
		`,
	];

	// 2. Define reactive properties
	static properties = {
		connection: { type: Object },
		activeAction: { type: String },
	};

	constructor() {
		super();
		this.blockSchema = {
			color: ['red', 'green', 'blue', 'purple'],
			shape: ['square', 'circle', 'triangle'],
			texture: ['solid', 'dashed', 'dotted'],
		};

		// Active state model mockup
		this.activeBlockValues = {
			color: 'green',
			shape: 'circle',
			texture: 'dashed',
		};
	}
	changeHandler(prop, value) {
		console.log(prop, value);
		this.connection[prop] = value;
		console.log(this.connection);
		this.dispatchEvent(
			new CustomEvent('change-connection', {
				detail: { value: this.connection },
				bubbles: true,
				composed: true,
			}),
		);
	}
	selectHandler(action) {
		this.dispatchEvent(
			new CustomEvent('select-connection', {
				detail: { value: this.connection },
				bubbles: true,
				composed: true,
			}),
		);
	}
	addHandler() {
		this.dispatchEvent(
			new CustomEvent('add-connection', {
				detail: { value: this.connection },
				bubbles: true,
				composed: true,
			}),
		);
	}

	render() {
		return html`<div class="container">
			<h3>
				<span>Connection </span>
				<span> ID: </span>
				<span class="color-style" style="--color:${this.connection.color}">${this.connection.id}</span>
			</h3>
			<div class="connection-content">
				<div class="connection-content-body">
					<div class="connection-labels">
						<div class="intest">
							<div class="crawler-node-options" data-editor-name="connection-options">
								<div class="custom-select">
									<h3>cmd</h3>
									<select class="styled-select" data-editor-name="connection-cmd">
										<option value="null" disabled="">select...</option>
										<option value="start">start</option>
										<option value="standard">standard</option>
										<option value="goal">goal</option>
									</select>
									<ui-group-select-options
										.selectOptions="${this.connection.getPropOptions()}"
										@option-changed="${this._onPropertyMutation}">
									</ui-group-select-options>
								</div>
							</div>
						</div>
					</div>
				</div>
				<div class="buttons-group">
					<ui-button @click="${this.addHandler}">Add</ui-button>
					<ui-button ?active="${this.activeAction === 'connection-select'}" @click="${this.selectHandler}">Select</ui-button>
					<ui-button @click="${this.removeHandler}">Remove</ui-button>
				</div>
			</div>
		</div>`;
	}
}
customElements.define('app-config-crawler-connection', CrawlerConnection);
