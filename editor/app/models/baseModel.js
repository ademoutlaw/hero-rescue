import ManagerEngine from '../managerEngine.js';
import { editorStore } from '../store/editorStore.js';
import ProtectedObject from './protectedObject.js';

export default class BaseModel extends ProtectedObject {
	#models = {};
	static protectedMethods = new Set(['enableByName', 'enableSubByName', 'isSelected', 'updateUI']);
	constructor(editor, manager) {
		super();
		this.editor = editor;
		this.manager = manager;
		this.isActive = false;
		// this.store = editorStore;
		// this.action = {
		// 	type: 'type',
		// 	name: 'name',
		// };
	}

	get activeModels() {
		return Object.values(this.#models).filter((m) => m.isActive);
	}
	_getAllActiveModels() {
		const filtred = Object.values(this.#models).filter((m) => m.isActive);
		const actives = filtred.flatMap((m) => m._getAllActiveModels());
		return [...filtred, ...actives];
	}

	_addModel(name, model) {
		this.#models[name] = model;
	}
	/**
	 *
	 * @param {string} name
	 * @returns
	 */
	_getModel(name) {
		const [type, ...rest] = name.split('.');
		const _name = rest.join('.');
		return _name ? this.#models[type]._getModel(_name) : this.#models[type];
	}
	enableByName(modelName) {
		this.manager.#disable();
		this.manager.#enable(modelName);
	}
	enableSubByName(modelName) {
		this.#disable();
		this.#enable(modelName);
		this.editor.requestUpdate();
	}

	isSelected(modelName) {
		if (!this.isActive) return false;
		const [type, ...rest] = modelName.split('.');
		if (!type) {
			return true;
		}
		const name = rest.join('.');
		return this.#models[type].isSelected(name);
	}

	_setEditor(editor) {
		this.editor = editor;
	}
	updateUI() {
		this.editor.requestUpdate();
	}
	#enable(editor) {
		if (!this.isActive) {
			this.isActive = true;
			this.enable();
			this.editor.requestUpdate();
		}
		const [type, ...rest] = editor.split('.');

		if (type) {
			const name = rest.join('.');
			this.#models[type].#enable(name);
		}
	}

	#disable() {
		if (this.isActive) {
			this.isActive = false;
			this.disable();
			this.editor.requestUpdate();
		}
		Object.values(this.#models).forEach((model) => {
			model.#disable();
		});
	}
	// // never override it
	// onStateChange(e) {
	// 	if (e.detail.property === 'editor-action') {
	// 		return {
	// 			toUpdate: false,
	// 			toForceUpdate: true,
	// 			state: null,
	// 		};
	// 	}
	// 	return this.onUpdateChange(e);
	// }
	// // to override in each child
	// onUpdateChange(e) {
	// 	return {
	// 		toUpdate: false,
	// 		toForceUpdate: false,
	// 		state: null,
	// 	};
	// }
	// setAction(prop, value) {
	// 	this.action[prop] = value;
	// 	// this.store.updateAction();
	// }
	// isAction(...args) {
	// 	const actions = Object.values(this.action);
	// 	for (let index = 0; index < args.length; index++) {
	// 		if (actions[index] !== args[index]) return false;
	// 	}
	// 	return true;
	// }

	// _manager_mainCanvasMouseMove(payload) {
	// 	for (const model of this.#getAllActiveModels()) {
	// 		model.onMainCanvasMouseMove(payload);
	// 	}
	// }
	// _manager_mainCanvasClick(payload) {
	// 	for (const model of this.#getAllActiveModels()) {
	// 		model.onMainCanvasClick(payload);
	// 	}
	// }
	// _manager

	// drawModel(ctx) {
	// 	if (!this.isActive) return;
	// 	this.draw(ctx);
	// 	Object.values(this.#models).forEach((model) => {
	// 		model.drawModel(ctx);
	// 	});
	// }
	// updateModel(timestamp) {
	// 	if (!this.isActive) return;
	// 	this.update(timestamp);
	// 	Object.values(this.#models).forEach((model) => {
	// 		model.updateModel(timestamp);
	// 	});
	// }

	draw(ctx) {}
	update(timestamp) {}
	setDataFromStorage(store) {}
	getDataToStorage() {
		return {};
	}
	enable() {}
	disable() {}
	onMainCanvasMouseMove(payload) {}
	// onMainCanvasMouseStep(payload) {}
	onMainCanvasClick(payload) {}
}
