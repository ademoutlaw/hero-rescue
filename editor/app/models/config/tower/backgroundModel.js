import LayerPanel from '../../../entities/tileEditor/layerPanel.js';
import TilePalette from '../../../entities/tileEditor/palette.js';
import EditorToolbar from '../../../entities/tileEditor/toolbar.js';
import { imageStore } from '../../../store/imageStore.js';
import BaseModel from '../../baseModel.js';

export default class TowerBackgroundModel extends BaseModel {
	#drawingMode = {
		targetBackground: true,
		showBlocksOverlay: false,
		stickToBlocks: false,
	};
	constructor(editor, tower) {
		super(editor, tower);
		this.manager = tower.manager;
		this.tower = tower;
		this.width = this.manager.width;
		this.height = this.manager.height;
		this.bakedImage = document.createElement('canvas');
		this.bakedImage.width = this.width;
		this.bakedImage.height = this.height;
		this.manager.bakedImage = this.bakedImage;
		this.ctx = this.bakedImage.getContext('2d');
		// this.backgroundImage = document.createElement('canvas');
		// this.backgroundImage.width = this.width;
		// this.backgroundImage.height = this.height;
		// this.bctx = this.backgroundImage.getContext('2d');
		// this.foregroundImage = document.createElement('canvas');
		// this.foregroundImage.width = this.width;
		// this.foregroundImage.height = this.height;
		// this.fctx = this.foregroundImage.getContext('2d');
		this.x = 0;
		// this.tilesets = [
		// 	{ label: 'Tileset1', srcURL: '/img/tilesets/tileset.png' },
		// 	{ label: 'Tileset2', srcURL: '/img/tilesets/tileset2.png' },
		// 	{ label: 'test', srcURL: '/img/tilesets/test.png' },
		// ];

		this.backgroundTiles = new Map();
		this.foregroundTiles = new Map();
		this.activeBrush = null;
		this.showBlocksOverlay = false;
		this.layerPanel = new LayerPanel(this);
		this.toolbar = new EditorToolbar(this);
		this.palette = new TilePalette(this);
		this.changeDrawingModeHandler = this.changeDrawingModeHandler.bind(this);

		this.manager.addStorageModel('ConfigTowerBackgroundModel', this);
	}
	getDataToStorage() {
		const cleanBackground = {};
		const cleanForeground = {};

		// Extract only the serializable numbers and file strings
		this.backgroundTiles.forEach((tile, key) => {
			cleanBackground[key] = {
				...tile,
				img: tile.img.src,
			};
		});

		this.foregroundTiles.forEach((tile, key) => {
			cleanForeground[key] = {
				...tile,
				img: tile.img.src,
			};
		});

		return JSON.stringify(
			{
				background: cleanBackground,
				foreground: cleanForeground,
			},
			null,
			2,
		);
	}
	setDataFromStorage(store) {
		console.log(store);
	}

	getDrawingZone() {
		return {
			x: 0,
			y: 0,
			width: this.width,
			height: this.height,
		};
	}

	get drawingMode() {
		const { stickToBlocks, targetBackground, showBlocksOverlay } = this.#getDrawingMode();
		const disabled = [];
		if (targetBackground) {
			disabled.push('showBlocksOverlay', 'stickToBlocks');
		} else if (!showBlocksOverlay) {
			disabled.push('stickToBlocks');
		}
		return {
			state: {
				targetBackground,
				showBlocksOverlay,
				stickToBlocks,
			},
			labels: {
				targetBackground: 'Background',
				showBlocksOverlay: 'Show Blocks',
				stickToBlocks: 'Stick to Blocks',
			},
			disabled,
		};
	}
	#getDrawingMode() {
		const targetBackground = this.#drawingMode.targetBackground;
		const showBlocksOverlay = !targetBackground && this.#drawingMode.showBlocksOverlay;
		const stickToBlocks = showBlocksOverlay && this.#drawingMode.stickToBlocks;
		return {
			showBlocksOverlay,
			targetBackground,
			stickToBlocks,
		};
	}
	changeDrawingModeHandler(e) {
		console.log(e.detail);
		const { property, value } = e.detail;
		this.#drawingMode[property] = value;
		this.updateUI();
	}
	toggleShowBlocksOverlay() {
		this.showBlocksOverlay = !this.showBlocksOverlay;
		// this.updateUI();
	}
	// selectedTileHandler(e) {
	// 	this.activeBrush = { ...e.detail, img: imageStore.get(e.detail.srcURL) };
	// }
	draw(ctx) {
		// this.manager.drawBackground();
		// this.drawBackedImage();
		// this.#drawBrush();
		ctx.strokeStyle = 'red';
		ctx.strokeRect(-50, -0, 226, 344);
		ctx.strokeRect(-50 + 226 - 1, -0 + 344, 226, 344);
		ctx.strokeRect(0, -0, 352, 688);
		this.layerPanel.draw(ctx);
		this.toolbar.draw(ctx);
	}
	drawBackedImage() {
		this.ctx.clearRect(0, 0, this.width, this.height);
		for (const layer of this.layerPanel.getVisibleLayers()) {
			for (const { img, sx, sy, dx, dy } of layer.tiles.values()) {
				this.ctx.drawImage(img, sx, sy, 16, 16, dx, dy, 16, 16);
			}
		}
		// this.#drawBackground(this.ctx);
		// this.#drawforeground(this.ctx);
		// this.ctx.fillStyle = 'red';
		// this.ctx.fillRect(this.x, 80, 80, 80);
		// if (this.x++ > 200) {
		// 	this.x = 0;
		// }
	}

	#drawBackground(ctx) {
		for (const { img, sx, sy, dx, dy } of this.backgroundTiles.values()) {
			ctx.drawImage(img, sx, sy, 16, 16, dx, dy, 16, 16);
		}
	}
	#drawforeground(ctx) {
		for (const { img, sx, sy, dx, dy } of this.foregroundTiles.values()) {
			ctx.drawImage(img, sx, sy, 16, 16, dx, dy, 16, 16);
		}
	}
	#drawBrush(ctx) {
		// Guard: Nothing to draw if there's no active hover or brush stamp selected
		if (!this.currentHover || !this.activeBrushe?.tiles || this.activeBrushe.tiles.size === 0) return;

		const payload = this.currentHover;

		// Isolate the transparency context modifications safely

		const { snappedX, snappedy } = this.currentHover;
		const img = this.activeBrush.img;
		ctx.save();
		ctx.globalAlpha = 0.4;
		this.activeBrush?.tiles.forEach((brush) => {
			const tileDestX = snappedX + brush.offsetX;
			const tileDestY = snappedy + brush.offsetY;

			ctx.drawImage(img, brush.sx, brush.sy, 16, 16, tileDestX, tileDestY, 16, 16);
		});

		ctx.restore(); // Instantly clears out the globalAlpha change
	}
	onMainCanvasClick(payload) {
		this.toolbar.onCanvasClick(payload);
		// const dx = Math.floor(x / 16) * 16;
		// const dy = Math.floor(y / 16) * 16;
		// console.log(dx, dy, this.activeBrush);
		// const targetMap = this.#drawingMode.targetBackground ? this.backgroundTiles : this.foregroundTiles;
		// Loop through every single tile in our active selection bundle pack
		// this.activeBrush?.tiles.forEach((brush) => {
		// 	// Apply the offset coordinates relative to the user's primary click placement
		// 	const tileDestX = dx + brush.offsetX;
		// 	const tileDestY = dy + brush.offsetY;
		// 	const mapSlotKey = `${tileDestX},${tileDestY}`;

		// 	// if (this.stickToBlocks && !this.collisionBlocks[mapSlotKey]) return;

		// 	const tileData = {
		// 		img: this.activeBrush.img,
		// 		sx: brush.sx,
		// 		sy: brush.sy,
		// 		dx: tileDestX,
		// 		dy: tileDestY,
		// 	};

		// 	// Fast direct mutation on your Map store layout
		// 	this.layerPanel.addTile(mapSlotKey, tileData);
		// });
	}
	onMainCanvasMouseMove(payload) {
		this.currentHover = payload;
		// console.log(payload);
	}
	onCanavsMouseEnter(payload) {}
}
