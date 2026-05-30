export default class ManagerEngine {
	// constructor(editor){
	//   this.editor = editor;
	// }
	static instance = null;
	static getInstancde() {
		if (this.instance) return this.instance;
		this.instance = new ManagerEngine();
		return this.instance;
	}
	// static addModel(model) {
	// 	const instance = this.getInstance();
	// 	instance.#addModel(model);
	// }
	#models = [];
	#oldX = 0;
	#oldY = 0;
	constructor() {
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
	}

	getManagerModel() {
		return this.managerModel;
	}
	setManagerModel(model) {
		this.managerModel = model;
		// for (const _model of this.#models) {
		// 	this.managerModel.addModel(_model);
		// }
		// this.#models.push(model);
	}
	// #addModel(model) {
	// 	this.managerModel?.addModel(model);
	// 	this.#models.push(model);
	// }
	#draw() {
		this.managerModel.draw(this.ctx);
		// for (const model of this.#models) {
		// 	model.draw(this.ctx);
		// }
	}
	#update(timestamp) {
		this.managerModel.draw(this.ctx);
		// for (const model of this.#models) {
		// 	model.update(timestamp);
		// }
	}

	#onMainMouseMove(e) {
		for (const model of this.#models) {
			model.onMainCanvasMouseMove(e.offsetX, e.offsetY);
		}
		const x = Math.floor(e.offsetX / 16) * 16;
		const y = Math.floor(e.offsetY / 16) * 16;
		if (this.oldX !== x || this.oldY !== y) {
			this.oldX = x;
			this.oldY = y;
			for (const model of this.#models) {
				model.onMainCanvasMouseStep(x, y);
			}
		}
	}
	#onMainClick(e) {
		for (const model of this.#models) {
			model.onMainCanvasClick(e.offsetX, e.offsetY);
		}
	}
}
