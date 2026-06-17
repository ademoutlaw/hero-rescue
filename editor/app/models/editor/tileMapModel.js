import LayerPanel from '../../entities/tileEditor/layerPanel.js';
import TilePalette from '../../entities/tileEditor/palette.js';
import EditorToolbar from '../../entities/tileEditor/toolbar.js';
import { imageStore } from '../../store/imageStore.js';
import { boxContains } from '../../utils/utils.js';
import BaseModel from '../baseModel.js';

export default class TileMapModel extends BaseModel {
	constructor(editor, assets) {
		super(editor, assets.manager);
		this.assets = assets;
		this.width = this.manager.width;
		this.height = this.manager.height;

		this.showBlocksOverlay = false;
		this.blocks = [];
		this.layerPanel = new LayerPanel(this);
		this.toolbar = new EditorToolbar(this);
		this.palette = new TilePalette(this);

		this.manager.addStorageModel('TileMapModel', this);
	}
	get globalOptions() {
		return {
			checkboxes: { show: this.showBlocksOverlay },
			labels: { show: 'show blocks' },
			disabled: [],
		};
	}
	get activeOptions() {
		const checkboxes = this.layerPanel.getActiveLayerOptions();
		if (!checkboxes?.stick) {
			this.layerPanel.setActiveLayerOptions({ stick: false });
			return {
				checkboxes: { stick: false },
				labels: { stick: 'sticks on blocks' },
				disabled: this.showBlocksOverlay ? [] : ['stick'],
			};
		}
		return { checkboxes, labels: { stick: 'sticks on blocks' }, disabled: this.showBlocksOverlay ? [] : ['stick'] };
	}
	getDataToStorage() {
		const layers = this.layerPanel.toJSON();
		console.error({ layers });
		return {
			layers,
			showBlocksOverlay: this.showBlocksOverlay,
		};
	}
	setDataFromStorage(store) {
		console.log(store);
		this.layerPanel.restore(store.layers);
		this.showBlocksOverlay = store.showBlocksOverlay || false;
		if (this.showBlocksOverlay) {
			this.blocks = this.manager.getConfig('blocks').blocks;
		}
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

	onGlobalOptionsChange() {
		this.showBlocksOverlay = !this.showBlocksOverlay;
		this.blocks = this.manager.getConfig('blocks').blocks;
		// this.updateUI();
	}
	onActiveOptionsChange() {
		const options = this.layerPanel.getActiveLayerOptions() || { stick: false };

		this.layerPanel.setActiveLayerOptions({ stick: !options.stick });
		// this.updateUI();
	}
	draw(ctx) {
		ctx.strokeStyle = 'red';
		ctx.strokeRect(-50, -0, 226, 344);
		ctx.strokeRect(-50 + 226 - 1, -0 + 344, 226, 344);
		ctx.strokeRect(0, -0, 352, 688);
		this.layerPanel.draw(ctx);
		this.drawBlocks(ctx);
		this.toolbar.draw(ctx);
	}
	drawLayers(ctx) {
		this.layerPanel.draw(ctx);
	}
	drawBlocks(ctx) {
		if (!this.showBlocksOverlay) return;
		ctx.save();
		ctx.globalAlpha = 0.4;
		for (const block of this.blocks) {
			block.draw(ctx);
		}
		ctx.restore();
	}

	onMainCanvasClick(payload) {
		this.toolbar.onCanvasClick(payload);
	}
	onMainCanvasMouseMove(payload) {
		this.currentHover = payload;
	}
	onCanavsMouseEnter(payload) {}
	contains(x, y, options = null) {
		const { stick } = options || this.layerPanel.getActiveLayerOptions() || { stick: false };
		if (stick) {
			for (const block of this.blocks) {
				if (block.contains(x, y)) return true;
			}
			return false;
		}
		return boxContains({ width: this.width, height: this.height, x: -1, y: -1 }, x, y);
	}
}
