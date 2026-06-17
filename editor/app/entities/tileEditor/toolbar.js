import EraserTool from './tools/eraserTool.js';
import StampTool from './tools/stampTool.js';

export default class EditorToolbar {
	constructor(model) {
		this.model = model;
		this.tools = {
			stamp: new StampTool(this, 'stamp'),
			eraser: new EraserTool(this, 'eraser'),
		};
		this.activeToolKey = null;
		this.activeTool = null;
		this.#setActiveTool('eraser');
	}
	#setActiveTool(key) {
		this.activeToolKey = key;
		this.activeTool = this.tools[key];
		for (const tool of Object.values(this.tools)) {
			tool.setIsActiveByKey(key);
		}
		console.log(key);
	}
	#setActiveToolOption(key, value) {}
	getContextualOptions() {
		return this.tools[this.activeToolKey].getContextualOptions();
	}
	updateUI() {
		this.component.requestUpdate();
	}
	setComponent(component) {
		this.component = component;
	}
	draw(ctx) {
		for (const tool of Object.values(this.tools)) {
			tool.draw(ctx);
		}
	}
	get selectedPaletteTiles() {
		return this.model.palette.selectedTiles;
	}
	get currentHover() {
		return this.model.currentHover;
	}
	get drawingZone() {
		return this.model.getDrawingZone();
	}
	get layerPanel() {
		return this.model.layerPanel;
	}
	onCanvasClick(payload) {
		for (const tool of Object.values(this.tools)) {
			tool.onCanvasClick(payload);
		}
	}
	interaction({ action, key, value }) {
		if (action === 'tool-change') {
			this.#setActiveTool(key);
		} else if (action === 'option-change') {
			this.moveLayer(value);
		}
		this.updateUI();
	}
	contains(x, y) {
		return this.model.contains(x, y);
	}
}
