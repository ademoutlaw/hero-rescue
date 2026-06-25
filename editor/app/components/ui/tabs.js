import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';

export class Tabs extends LitElement {
	static styles = css`
		:host {
			height: 100%;
			min-height: 0;
		}
		.tabs {
			min-height: 0;
			height: 100%;
			display: flex;
			flex-direction: column;
			background-color: #1e293b;
		}
		.tabs-header {
			display: flex;
			gap: 2px;
			padding-left: 12px;
		}
		.tabs-header button {
			background: #334155;
			border: 1px solid black;
			border-radius: 5px 5px 0px 0px;
			box-sizing: border-box;
			border-bottom: 0;
			color: white;
			cursor: pointer;
		}
		.tabs-header button[active] {
			background: #000000;
			color: #ffffff;
			cursor: default;
		}
		.tabs-content {
			min-height: 0;
			border-left: 8px solid black;
			border-top: 8px solid black;
			border-radius: 8px 0 0 0;
		}
	`;
	static properties = {
		model: { type: Object },
	};
	constructor() {
		super();
	}
	onClickHandler(key) {
		this.model.enableSubByName(key);
		this.requestUpdate();
	}

	render() {
		if (!this.model?.isActive) {
			return '';
		}
		return html`
			<div class="tabs">
				<div class="tabs-header">
					${this.model.tabs.map(
						({ key, name }) => html`
							<button @click="${() => this.onClickHandler(key)}" ?active="${this.model.isSelected(key)}">${name}</button>
						`,
					)}
				</div>
				<div class="tabs-content">
					<slot> </slot>
				</div>
			</div>
		`;
	}
}

customElements.define('ui-tabs', Tabs);
