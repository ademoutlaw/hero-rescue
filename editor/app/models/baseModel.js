import ManagerEngine from '../managerEngine.js';
import { editorStore } from '../store/editorStore.js';
import ProtectedObject from './protectedObject.js';

export default class BaseModel extends ProtectedObject {
	#models = new Map();
	#lastActiveModel = '';
	static protectedMethods = new Set(['enableByName', 'enableSubByName', 'isSelected', 'updateUI']);
	constructor(editor, manager) {
		super();
		this.editor = editor;
		this.manager = manager;
		this.isActive = false;
		this.action = {
			type: 'type',
			name: 'name',
		};
	}

	get activeModels() {
		return [...this.#models.values()].filter((m) => m.isActive);
	}
	_getAllActiveModels() {
		const filtred = [...this.#models.values()].filter((m) => m.isActive);
		const actives = filtred.flatMap((m) => m._getAllActiveModels());
		return [...filtred, ...actives];
	}

	_addModel(name, model) {
		this.#models.set(name, model);
	}
	/**
	 *
	 * @param {string} name
	 * @returns
	 */
	_getModel(name) {
		const [type, ...rest] = name.split('.');
		const _name = rest.join('.');
		return _name ? this.#models.get(type)._getModel(_name) : this.#models.get(type);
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
		if (!modelName) return true;
		const [type, ...rest] = modelName.split('.');
		const name = rest.join('.');
		return this.#models.get(type).isSelected(name);
	}

	_setEditor(editor) {
		this.editor = editor;
	}
	updateUI() {
		this.editor.requestUpdate();
	}
	setAction(prop, value) {
		this.action[prop] = value;
		this.updateUI();
	}
	isAction(...args) {
		const actions = Object.values(this.action);
		for (let index = 0; index < args.length; index++) {
			if (actions[index] !== args[index]) return false;
		}
		return true;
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
			this.#models.get(type).#enable(name);
			this.#lastActiveModel = type;
		} else if (this.#models.size) {
			if (!this.#lastActiveModel) {
				this.#lastActiveModel = this.#models.keys().next().value;
			}
			console.log(this.#lastActiveModel);
			this.#models.get(this.#lastActiveModel).#enable('');
		}
	}

	#disable() {
		if (this.isActive) {
			this.isActive = false;
			this.disable();
			this.editor.requestUpdate();
		}
		[...this.#models.values()].forEach((model) => {
			model.#disable();
		});
	}
	#getInteractionPayload(event) {
		const mouseX = event.offsetX;
		const mouseY = event.offsetY;
		const snappedMouseX = Math.floor(mouseX / 16) * 16;
		const snappedMouseY = Math.floor(mouseY / 16) * 16;
		const x = mouseX - this.offsetX;
		const y = mouseY - this.offsetY;
		const snappedX = Math.floor(x / 16) * 16;
		const snappedY = Math.floor(y / 16) * 16;
		const minX = 0;
		const maxX = this.width;
		const minMouseX = this.offsetX;
		const maxMouseX = this.offsetX + this.width;
		const minY = 0;
		const maxY = this.height;
		const minMouseY = this.offsetY;
		const maxMouseY = this.offsetY + this.height;
		const inZone = x >= 0 && x < this.width && y >= 0 && y < this.height;
		const snapChanged = snappedX !== this.lastSnappedX || snappedY !== this.lastSnappedY;
		this.lastSnappedX = snappedX;
		this.lastSnappedY = snappedY;

		return {
			mouseX,
			mouseY,
			x,
			y,
			snappedX,
			snappedY,
			maxX,
			maxY,
			maxMouseX,
			maxMouseY,
			inZone,
			snapChanged,
		};
	}

	draw(ctx) {}
	update(timestamp) {}
	setDataFromStorage(store) {}
	getDataToStorage() {
		return {};
	}
	enable() {}
	disable() {}
	onMainCanvasMouseMove(payload) {}
	onMainCanvasClick(payload) {}
}
