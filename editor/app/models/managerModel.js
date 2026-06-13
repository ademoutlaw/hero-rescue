import { modelStore } from '../store/modelStore.js';
import BaseModel from './baseModel.js';
import ConfigModel from './config/configModel.js';
import AssetsModel from './editor/assetsModel.js';
import WorldModel from './simulator/worldModel.js';
const resizeCanvas = (canvas, ctx, desiredWidth, desiredHeight) => {
	// Get the pixel ratio of the screen (e.g., 2 for Retina/4K displays, 1 for standard)
	const dpr = window.devicePixelRatio || 1;

	// 1. Set the display size (CSS sizing)
	canvas.style.width = `${desiredWidth}px`;
	canvas.style.height = `${desiredHeight}px`;

	// 2. Set the actual internal buffer size scaled by the device pixel ratio
	canvas.width = desiredWidth * dpr;
	canvas.height = desiredHeight * dpr;

	// 3. Scale the canvas rendering context context so your drawing math remains normal
	ctx.scale(dpr, dpr);
};
export default class ManagerModel extends BaseModel {
	static #instance = null;

	static getModel(name, editor) {
		if (!ManagerModel.#instance) {
			throw new Error('cannot means cannot');
		}
		const model = ManagerModel.#instance._getModel(name);
		model._setEditor(editor);
		return model;
	}
	constructor(editor) {
		super(editor);
		this.manager = this;

		this.isActive = true;
		this.bakedImage = null;
		this.width = 352;
		this.height = 688;
		this.offsetX = 50;
		this.offsetY = 0;
		this.lastSnappedX = null;
		this.lastSnappedY = null;
		this.canvasWidth = this.width + this.offsetX * 2;
		this.canvasHeight = this.height + this.offsetY * 2 + 1;
		this.store = modelStore;
		const canvas = document.getElementById('main-canvas');
		// canvas.width = this.canvasWidth;
		// canvas.height = this.canvasHeight;
		this.ctx = canvas.getContext('2d');
		resizeCanvas(canvas, this.ctx, this.canvasWidth, this.canvasHeight);
		canvas.addEventListener('mousemove', (e) => {
			this.#onMainMouseMove(e);
		});
		canvas.addEventListener('click', (e) => {
			this.#onMainClick(e);
		});
		const animate = (timestamp) => {
			// try {
			this.#update(timestamp);
			this.#draw();
			// } catch (error) {
			// 	console.error(error);
			// }
			requestAnimationFrame(animate);
		};
		this.world = new WorldModel(editor, this);
		this.config = new ConfigModel(editor, this);
		this.assetsEditor = new AssetsModel(editor, this);
		this._addModel('world', this.world);
		this._addModel('config', this.config);
		this._addModel('editor', this.assetsEditor);
		ManagerModel.#instance = this;
		window.editor = this;
		requestAnimationFrame(animate);
	}
	getConfig(name) {
		return this.config.getConfig(name);
	}

	#draw() {
		this.clearCanvas();
		this.ctx.save();
		this.ctx.translate(this.offsetX, 0);
		for (const model of this._getAllActiveModels()) {
			model.draw(this.ctx);
		}
		this.ctx.restore();
	}
	#update(timestamp) {
		// for (const model of this._getAllActiveModels()) {
		// 	model.draw(timestamp);
		// }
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

	#onMainMouseMove(e) {
		const payload = this.#getInteractionPayload(e);
		for (const model of this._getAllActiveModels()) {
			model.onMainCanvasMouseMove(payload);
		}
	}
	#onMainClick(event) {
		const payload = this.#getInteractionPayload(event);
		for (const model of this._getAllActiveModels()) {
			model.onMainCanvasClick(payload);
		}
	}
	drawBackground(grid = true) {
		if (this.bakedImage) {
			this.ctx.drawImage(this.bakedImage, 0, 0);
		}
		if (grid) {
			this.drawGrid();
		}
	}
	clearCanvas() {
		this.ctx.clearRect(0, 0, this.width + this.offsetX * 2, this.height);
	}
	drawGrid() {
		const ctx = this.ctx;
		ctx.strokeStyle = 'black';
		ctx.lineWidth = 1;
		for (let x = 0; x <= this.width; x += 16) {
			ctx.beginPath();
			ctx.moveTo(x, 0);
			ctx.lineTo(x, this.height);
			ctx.stroke();
		}
		for (let y = 0; y <= this.height; y += 16) {
			ctx.beginPath();
			ctx.moveTo(0, y);
			ctx.lineTo(this.width, y);
			ctx.stroke();
		}
	}
	drawTowerBlocks() {
		this.config.drawTowerBlocks(this.ctx);
	}
	addStorageModel(modelName, model) {
		this.store.register(modelName, model);
	}
	syncStorageModel(modelName) {
		console.log('manager sync', modelName);
		this.store.sync(modelName);
	}
}
