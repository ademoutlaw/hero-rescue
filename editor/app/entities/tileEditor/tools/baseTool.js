export default class BaseTool {
	constructor(toolbar, key) {
		this.toolbar = toolbar; // Reference to backgroundData to access maps/layers
		this.icon = '🖌️';
		this.isActive = false;
		this.key = key;
	}
	get selectedPaletteTiles() {
		return this.toolbar.selectedPaletteTiles;
	}
	get currentHover() {
		return this.toolbar.currentHover;
	}
	get drawingZone() {
		return this.toolbar.drawingZone;
	}
	get layerPanel() {
		return this.toolbar.layerPanel;
	}
	/**
	 *
	 * @param {CanvasRenderingContext2D} ctx
	 */
	draw(ctx) {}
	getContextualOptions() {
		return [];
	} // Stamp has no extra options in V1
	setOption(key, value) {}
	onCanvasClick(payload) {}
	setIsActiveByKey(key) {
		this.isActive = key === this.key;
	}
	contains(x, y) {
		return this.toolbar.contains(x, y);
	}
	// onMouseDown(payload) {
	// 	/* Draw active stamp data */
	// }

	// onMouseDown(x, y, event) {}
	// onMouseMove(x, y, event) {}
	// onMouseUp(x, y, event) {}
}
