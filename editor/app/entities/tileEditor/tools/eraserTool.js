import BaseTool from './baseTool.js';

export default class EraserTool extends BaseTool {
	constructor(toolbar, key) {
		super(toolbar, key);
		this.icon = '🧽';
		this.size = 2;
	}

	// changeSize(amount, toolbarComponent) {
	// 	this.size = Math.max(1, Math.min(9, this.size + amount));

	// 	// Tell the toolbar component to request an update pass
	// 	// so the text indicator changes immediately on screen
	// 	toolbarComponent.requestUpdate();
	// }

	// // The tool dictates exactly what buttons it needs below the separator
	// renderOptions(toolbarComponent) {
	// 	return html`
	// 		<div class="size-control-container" style="display: flex; flex-direction: column; align-items: center; gap: 4px;">
	// 			<button class="step-btn" @click="${() => this.changeSize(1, toolbarComponent)}">+</button>
	// 			<button class="step-btn" @click="${() => this.changeSize(-1, toolbarComponent)}">-</button>
	// 			<div class="size-indicator" style="font-size: 11px; color: #0098ff; font-family: monospace;">${this.size}x${this.size}</div>
	// 		</div>
	// 	`;
	// }

	// onMouseDown(x, y) {
	// 	/* Erase logic */
	// }
	// onMouseMove(x, y) {
	// 	/* Erase drag logic */
	// }
	/**
	 *
	 * @param {CanvasRenderingContext2D} ctx
	 */
	draw(ctx) {
		if (!this.isActive) return;
		if (!this.currentHover) return;
		const { snappedX, snappedY } = this.currentHover;
		const size = this.size * 16;
		const center = Math.floor(this.size / 2) * 16;
		const x = snappedX - center;
		const y = snappedY - center;
		ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
		ctx.fillStyle = 'rgba(255, 0, 0, 0.1)';

		ctx.fillRect(x, y, size, size);
		ctx.strokeRect(x, y, size, size);
	}
	onCanvasClick(payload) {
		if (!this.isActive) return;
		const { snappedX, snappedY } = payload;
		const start = -Math.floor(this.size / 2);

		for (let row = start; row < this.size + start; row++) {
			for (let col = start; col < this.size + start; col++) {
				const x = snappedX + col * 16;
				const y = snappedY + row * 16;
				this.layerPanel.removeTile(x, y);
			}
		}
	}
}
