import BaseModel from './baseModel.js';
import ConfigModel from './config/configModel.js';
import WorldModel from './simulator/worldModel.js';

export default class ManagerModel extends BaseModel {
	static #instance = null;
	static getModel(name, editor) {
		if (!ManagerModel.#instance) {
			throw new Error('cannot means cannot');
		}
		const model = ManagerModel.#instance.getModel(name);
		model.setEditor(editor);
		return model;
	}

	constructor(editor) {
		super(editor);
		this.manager = this;
		this.world = new WorldModel(editor, this);
		this.config = new ConfigModel(editor, this);
		this.addModel('world', this.world);
		this.addModel('config', this.config);
		this.isActive = true;
		this.bakedImage = document.getElementById('tower-background-img');
		this.w = 352;
		this.h = 688;
		const canvas = document.getElementById('main-canvas');
		canvas.width = 352;
		canvas.height = 688;
		this.ctx = canvas.getContext('2d');
		const animate = (timestamp) => {
			this.#update(timestamp);
			this.#draw();
			requestAnimationFrame(animate);
		};
		requestAnimationFrame(animate);
		canvas.addEventListener('mousemove', (e) => {
			this.#onMainMouseMove(e);
		});
		canvas.addEventListener('click', (e) => {
			this.#onMainClick(e);
		});
		ManagerModel.#instance = this;
		window.editor = this;
	}
	getConfig(name) {
		return this.config.getConfig(name);
	}

	#draw() {
		for (const model of this.activeModels) {
			model.draw(this.ctx);
		}
	}
	#update(timestamp) {
		for (const model of this.activeModels) {
			model.update(timestamp);
		}
	}
	#onMainMouseMove(e) {
		for (const model of this.activeModels) {
			model.onMainCanvasMouseMove(e.offsetX, e.offsetY);
		}
		const x = Math.floor(e.offsetX / 16) * 16;
		const y = Math.floor(e.offsetY / 16) * 16;
		if (this.oldX !== x || this.oldY !== y) {
			this.oldX = x;
			this.oldY = y;
			for (const model of this.activeModels) {
				model.onMainCanvasMouseStep(x, y);
			}
		}
	}
	#onMainClick(e) {
		for (const model of this.activeModels) {
			model.onMainCanvasClick(e.offsetX, e.offsetY);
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
	drawGrid() {
		const ctx = this.ctx;
		ctx.strokeStyle = 'black';
		ctx.lineWidth = 1;
		for (let x = 0; x <= this.w; x += 16) {
			ctx.beginPath();
			ctx.moveTo(x, 0);
			ctx.lineTo(x, this.h);
			ctx.stroke();
		}
		for (let y = 0; y <= this.h; y += 16) {
			ctx.beginPath();
			ctx.moveTo(0, y);
			ctx.lineTo(this.w, y);
			ctx.stroke();
		}
	}
	drawTowerBlocks() {
		this.config.drawTowerBlocks(this.ctx);
	}
}
