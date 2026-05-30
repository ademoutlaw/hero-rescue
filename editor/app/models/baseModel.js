import ManagerEngine from '../managerEngine.js';
import { editorStore } from '../store/editorStore.js';

export default class BaseModel {
	#models = {};
	constructor(editor, manager) {
		this.editor = editor;
		this.manager = manager;
		this.store = editorStore;
		this.action = {
			type: 'type',
			name: 'name',
		};
		this.isActive = false;
	}
	get activeModels() {
		return Object.values(this.#models).filter((m) => m.isActive);
	}
	get allActiveModels() {
		const filtred = Object.values(this.#models).filter((m) => m.isActive);
		const actives = filtred.flatMap((m) => m.allActiveModels);
		return [...filtred, ...actives];
	}
	addModel(name, model) {
		this.#models[name] = model;
	}
	/**
	 *
	 * @param {string} name
	 * @returns
	 */
	getModel(name) {
		console.log(name);
		const [type, ...rest] = name.split('.');
		const _name = rest.join('.');
		console.log(type, rest, _name);
		console.log(this.#models);
		return _name ? this.#models[type].getModel(_name) : this.#models[type];
	}
	enableByName(editor) {
		this.manager._disable();
		this.manager._enable(editor);
	}

	isSelected(editor) {
		if (!this.isActive) return false;
		const [type, ...rest] = editor.split('.');
		if (!type) {
			return true;
		}
		const name = rest.join('.');
		return this.#models[type].isSelected(name);
	}

	setEditor(editor) {
		this.editor = editor;
	}
	_enable(editor) {
		console.log(editor);
		const [type, ...rest] = editor.split('.');
		console.log(type, rest);
		this.isActive = true;
		this.enable();
		if (type) {
			const name = rest.join('.');
			console.log({ name });
			this.#models[type]._enable(name);
		}
		this.editor.requestUpdate();
	}
	enable() {}
	updateUI() {
		this.editor.requestUpdate();
	}

	_disable() {
		this.isActive = false;
		Object.values(this.#models).forEach((model) => {
			model._disable();
		});
	}
	// never override it
	onStateChange(e) {
		if (e.detail.property === 'editor-action') {
			return {
				toUpdate: false,
				toForceUpdate: true,
				state: null,
			};
		}
		return this.onUpdateChange(e);
	}
	// to override in each child
	onUpdateChange(e) {
		return {
			toUpdate: false,
			toForceUpdate: false,
			state: null,
		};
	}
	setAction(prop, value) {
		this.action[prop] = value;
		this.store.updateAction();
	}
	isAction(...args) {
		const actions = Object.values(this.action);
		for (let index = 0; index < args.length; index++) {
			if (actions[index] !== args[index]) return false;
		}
		return true;
	}
	onMainCanvasMouseMove(x, y) {}
	onMainCanvasMouseStep(x, y) {}
	onMainCanvasClick(x, y) {}
	draw(ctx) {}
	update(timestamp) {}
}
