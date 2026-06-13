import { boxContains } from '../../../utils/utils.js';
import BaseTool from './baseTool.js';

export default class StampTool extends BaseTool {
	constructor(toolbar, key) {
		super(toolbar, key);
		this.icon = '🖌️';
	}
	/**
	 *
	 * @param {CanvasRenderingContext2D} ctx
	 */
	draw(ctx) {
		if (!this.isActive) return;
		if (!this.currentHover) return;
		const { snappedX: x, snappedY: y } = this.currentHover;
		ctx.save();
		ctx.globalAlpha = 0.7;
		for (const tile of this.selectedPaletteTiles) {
			const tileDestX = x + tile.offsetX;
			const tileDestY = y + tile.offsetY;
			ctx.drawImage(tile.img, tile.sx, tile.sy, 16, 16, tileDestX, tileDestY, 16, 16);
			if (!boxContains(this.drawingZone, tileDestX, tileDestY, true)) {
				ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
				ctx.fillRect(tileDestX, tileDestY, 16, 16);
			}
			// 			{
			//     "sx": 32,
			//     "sy": 16,
			//     "col": 2,
			//     "row": 1,
			//     "offsetX": 0,
			//     "offsetY": 0
			// }
		}
		ctx.restore(); // Instantly clears out the globalAlpha change
	}
	onCanvasClick(payload) {
		console.log(payload);
		if (!this.isActive) return;
		const { snappedX: x, snappedY: y } = payload;
		console.error(x, y);
		for (const tile of this.selectedPaletteTiles) {
			const tileDestX = x + tile.offsetX;
			const tileDestY = y + tile.offsetY;

			const tileData = {
				img: tile.img,
				sx: tile.sx,
				sy: tile.sy,
				dx: tileDestX,
				dy: tileDestY,
				imgId: tile.imgId,
			};
			console.log(tileData);
			this.layerPanel.addTile(tileDestX, tileDestY, tileData);
		}
	}
}
