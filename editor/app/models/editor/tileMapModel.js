// import LayerPanel from '../../../entities/tileEditor/layerPanel.js';
// import TilePalette from '../../../entities/tileEditor/palette.js';
// import EditorToolbar from '../../../entities/tileEditor/toolbar.js';
// import { imageStore } from '../../../store/imageStore.js';
import LayerPanel from '../../entities/tileEditor/layerPanel.js';
import TilePalette from '../../entities/tileEditor/palette.js';
import EditorToolbar from '../../entities/tileEditor/toolbar.js';
import { imageStore } from '../../store/imageStore.js';
import BaseModel from '../baseModel.js';

export default class TileMapModel extends BaseModel {
	constructor(editor, assets) {
		super(editor, assets.manager);
		this.assets = assets;
		this.width = this.manager.width;
		this.height = this.manager.height;
		// this.bakedImage = document.createElement('canvas');
		// this.bakedImage.width = this.width;
		// this.bakedImage.height = this.height;
		// this.manager.bakedImage = this.bakedImage;
		// this.ctx = this.bakedImage.getContext('2d');
		this.x = 0;

		// this.backgroundTiles = new Map();
		// this.foregroundTiles = new Map();
		// this.activeBrush = null;
		this.showBlocksOverlay = false;
		this.layerPanel = new LayerPanel(this);
		this.toolbar = new EditorToolbar(this);
		this.palette = new TilePalette(this);

		this.manager.addStorageModel('TileMapModel', this);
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
	sync() {
		this.manager.syncStorageModel('TileMapModel');
		console.log('TileMapModel sync');
	}

	getDrawingZone() {
		return {
			x: 0,
			y: 0,
			width: this.width,
			height: this.height,
		};
	}

	toggleShowBlocksOverlay() {
		this.showBlocksOverlay = !this.showBlocksOverlay;
		// this.updateUI();
	}
	draw(ctx) {
		ctx.strokeStyle = 'red';
		ctx.strokeRect(-50, -0, 226, 344);
		ctx.strokeRect(-50 + 226 - 1, -0 + 344, 226, 344);
		ctx.strokeRect(0, -0, 352, 688);
		this.layerPanel.draw(ctx);
		this.toolbar.draw(ctx);
	}

	onMainCanvasClick(payload) {
		this.toolbar.onCanvasClick(payload);
	}
	onMainCanvasMouseMove(payload) {
		this.currentHover = payload;
	}
	onCanavsMouseEnter(payload) {}
}
