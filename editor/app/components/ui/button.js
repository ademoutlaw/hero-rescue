// src/components/CustomButton.js
import { LitElement, html, css } from '../../../vendor/lit.js';

export class CustomButton extends LitElement {
	static styles = css`
		button {
			padding: 0;
			margin: 0;
			border: none;
			cursor: pointer;
			background-color: rgba(0, 0, 0, 1);
			color: #fff;
			padding: 2px 6px;
			border-radius: 4px;
			white-space: nowrap;
			opacity: 1;
			transition: opacity 0.3s ease;
		}

		button:hover {
			opacity: 0.6;
		}

		button.active {
			cursor: default;
			background-color: rgba(255, 255, 255, 1);
			color: #333;
		}
		button.active:hover {
			opacity: 1;
		}
	`;
	static properties = {
		active: { type: Boolean },
	};

	render() {
		return html`
			<button class="${this.active ? 'active' : ''}">
				<slot></slot>
			</button>
		`;
	}
}
customElements.define('ui-button', CustomButton);
