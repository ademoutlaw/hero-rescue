import AnimationPanel from '../../entities/tileEditor/animationPanel.js';
import TilePalette from '../../entities/tileEditor/palette.js';
import EditorToolbar from '../../entities/tileEditor/toolbar.js';
import BaseModel from '../baseModel.js';

export default class SpritesModel extends BaseModel {
	constructor(editor, tower) {
		super(editor, tower);
		this.manager = tower.manager;
		this.tower = tower;
		this.width = 160;
		this.height = 160;
		this.offsetX = Math.floor(this.manager.canvasWidth / 2) - this.manager.offsetX;
		this.offsetY = Math.floor(this.manager.canvasHeight / 2) - this.manager.offsetY;
		this.animationPanel = new AnimationPanel(this);
		this.layerPanel = this.animationPanel.layerPanel;
		this.palette = new TilePalette(this);
		this.toolbar = new EditorToolbar(this);
	}
	getDrawingZone() {
		return {
			x: this.offsetX,
			y: this.offsetY,
			width: this.width,
			height: this.height,
		};
	}
	draw(ctx) {
		ctx.strokeStyle = 'red';
		ctx.strokeRect(-50, -0, 226, 344);
		ctx.strokeRect(-50 + 226 - 1, -0 + 344, 226, 344);
		ctx.save();
		ctx.translate(this.offsetX - 80, this.offsetY - 80);

		this.toolbar.draw(ctx);
		this.animationPanel.draw(ctx);
		ctx.restore();
	}
	#getOffsetedPayload(payload) {
		return {
			...payload,
			snappedX: payload.snappedX - this.offsetX + 80,
			snappedY: payload.snappedY - this.offsetY + 80,
		};
	}
	onMainCanvasClick(payload) {
		this.toolbar.onCanvasClick(this.#getOffsetedPayload(payload));
	}
	onMainCanvasMouseMove(payload) {
		this.currentHover = this.#getOffsetedPayload(payload);
	}
}
