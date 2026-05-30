import { Base } from '../components/base.js';
import BaseModel from '../models/baseModel.js';
import { editorStore } from '../store/editorStore.js';
export class BaseEditor extends Base {
	static properties = {
		state: { type: Object },
	};
	static listenerIsSet = false;
	constructor() {
		super();
		// Expose the store instance directly to all child templates
		this.store = editorStore;
		this.state = {
			value: 5,
		};

		// Default: Listen to ALL store properties if the child doesn't specify any
		// this.watchedProperties = [];

		this._handleStateChange = this._handleStateChange.bind(this);
		// const canvas = document.getElementById('main-canvas');
		// canvas.addEventListener('mousemove', (e) => {
		// 	this._onMainMouseMove(e);
		// });
		// this.oldX = 0;
		// this.oldY = 0;
		// canvas.addEventListener('click', (e) => {
		// 	this._onMainClick(e);
		// });
		this.model = null;
	}
	get isActive() {
		return false;
	}

	// Automate listening when mounting to DOM
	connectedCallback() {
		super.connectedCallback();
		this.store.addEventListener('state-changed', this._handleStateChange);
	}

	// Automate cleanup when removing from DOM
	disconnectedCallback() {
		super.disconnectedCallback();
		this.store.removeEventListener('state-changed', this._handleStateChange);
	}

	// Central system that intercepts the store updates
	_handleStateChange(e) {
		const { toUpdate, toForceUpdate, state } = this.model.onStateChange(e);
		if (toUpdate) {
			this.state = state;
		}
		if (toForceUpdate) {
			this.requestUpdate();
		}
	}

	// isWatchingProperty(property) {
	// 	if (!this.isActive) return false;
	// 	// 1. If watchedProperties is empty, consider it a wildcard (render on everything)
	// 	if (this.watchedProperties.length === 0) return true;
	// 	// 2. If watchedProperties has values, check if the changed proproperty is one of them
	// 	return this.watchedProperties.includes(property);
	// }

	// handleStateChange() {

	// 	console.log('we here on bade est');
	// 	this.state = this.store.getWatchedState(this.watchedProperties);
	// 	// Explicitly notify Lit to run the child's render method
	// 	this.requestUpdate();
	// }
	// onMainCanvasMouseMove(x, y) {}
	// onMainCanvasMouseStep(x, y) {}
	// onMainCanvasClick(x, y) {}
	// _onMainMouseMove(e) {
	// 	this.onMainCanvasMouseMove(e.offsetX, e.offsetY);
	// 	const x = Math.floor(e.offsetX / 16) * 16;
	// 	const y = Math.floor(e.offsetY / 16) * 16;
	// 	if (this.oldX !== x || this.oldY !== y) {
	// 		this.oldX = x;
	// 		this.oldY = y;
	// 		this.onMainCanvasMouseStep(x, y);
	// 	}
	// }
	// _onMainClick(e) {
	// 	this.onMainCanvasClick(e.offsetX, e.offsetY);
	// }
}
