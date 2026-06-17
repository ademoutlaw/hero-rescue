import AnimationPanel from '../../entities/tileEditor/animationPanel.js';
import TilePalette from '../../entities/tileEditor/palette.js';
import EditorToolbar from '../../entities/tileEditor/toolbar.js';
import { boxContains, snapTo16 } from '../../utils/utils.js';
import BaseModel from '../baseModel.js';

export default class SpritesModel extends BaseModel {
	constructor(editor, assets) {
		super(editor, assets.manager);
		this.assets = assets;
		this.width = 160;
		this.height = 160;
		this.offsetX = snapTo16((this.manager.canvasWidth - this.width) / 2 - this.manager.offsetX);
		this.offsetY = snapTo16((this.manager.canvasHeight - this.height) / 2 - this.manager.offsetY);
		this.animationPanel = new AnimationPanel(this);
		this.layerPanel = this.animationPanel.layerPanel;
		this.palette = new TilePalette(this);
		this.toolbar = new EditorToolbar(this);
		this.manager.addStorageModel('SpritesModel', this);
	}
	sync() {
		this.manager.syncStorageModel('SpritesModel');
	}
	getDataToStorage() {
		const layers = this.layerPanel.toJSON();
		console.error({ layers });
		return {
			layers,
		};
	}
	setDataFromStorage(store) {
		console.log(store);
		this.layerPanel.restore(store.layers);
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
		ctx.translate(this.offsetX, this.offsetY);

		this.toolbar.draw(ctx);
		this.animationPanel.draw(ctx);
		ctx.restore();
	}
	#getOffsetedPayload(payload) {
		return {
			...payload,
			snappedX: payload.snappedX - this.offsetX,
			snappedY: payload.snappedY - this.offsetY,
		};
	}
	onMainCanvasClick(payload) {
		this.toolbar.onCanvasClick(this.#getOffsetedPayload(payload));
	}
	onMainCanvasMouseMove(payload) {
		this.currentHover = this.#getOffsetedPayload(payload);
	}
	contains(x, y) {
		return boxContains({ width: this.width, height: this.height, x: -1, y: -1 }, x, y);
	}
}
