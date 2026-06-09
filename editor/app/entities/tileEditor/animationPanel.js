import { boxContains, getNewName } from '../../utils/utils.js';
import LayerPanel from './layerPanel.js';

export default class AnimationPanel {
	constructor(model) {
		this.model = model;

		this.entities = new Map();
		this.animations = new Map();
		this.layerPanel = new LayerPanel(this);
		this.bakedImage = document.createElement('canvas');
		this.width = 768;
		this.height = 768;
		this.bakedImage.width = this.width;
		this.bakedImage.height = this.height;
		this.ctx = this.bakedImage.getContext('2d');
		this.lastRight = 0;
		this.lastBottom = 0;
		this.currentFrameIndex = 0;
		this.dur = 0;
		this.isAnimated = true;
		const t = document.getElementById('test');
		t.appendChild(this.bakedImage);
		this.#addEntity();
	}

	get entitiesNames() {
		return [...this.entities.keys()];
	}
	get animationsNames() {
		return [...this.selectedEntity.animations.keys()];
	}
	#addEntity() {
		console.error('add');
		if (this.selectedEntity) {
			this.selectedEntity.isNew = false;
		}
		const entity = {
			name: getNewName('entity', new Set(this.entitiesNames)),
			animations: new Map(),
			isNew: true,
		};
		console.log(entity);
		this.selectedEntity = entity;
		this.entities.set(entity.name, entity);
		this.#addAnimation();
	}
	#addAnimation() {
		if (this.selectedAnimation) {
			this.selectedAnimation.isNew = false;
		}
		const animation = {
			name: getNewName('animation', new Set(this.animationsNames)),
			frames: [],
			isNew: true,
		};
		this.selectedAnimation = animation;
		this.selectedEntity.animations.set(animation.name, animation);
		this.currentFrameIndex = 0;
		this.lastRight = 0;
		this.#addFrame();
	}
	#addFrame() {
		const frame = this.#getNewFrame();
		this.selectedFrame = frame;
		this.selectedAnimation.frames.push(frame);
		this.#buildCurrentBakedImage();
	}
	#buildCurrentBakedImage() {
		this.bakedImage.width = this.lastRight;
		this.bakedImage.height = 160;
		for (const frame of this.selectedAnimation.frames) {
			for (const tile of frame.tiles) {
				this.ctx.drawImage(tile.img, tile.sx, tile.sy, 16, 16, tile.dx + frame.sx, tile.dy + frame.sy, 16, 16);
			}
		}
	}

	#getNewFrame() {
		if (this.selectedFrame) {
			const tiles = this.layerPanel.getVisibleTiles();
			this.selectedFrame.tiles = tiles;
			this.layerPanel.clear();
		}
		// let minX = tiles.length ? Number.MAX_VALUE : 0;
		// let minY = tiles.length ? Number.MAX_VALUE : 0;
		// let maxX = 0;
		// let maxY = 0;
		// tiles.forEach((tile) => {
		// 	minX = Math.min(minX, tile.dx);
		// 	minY = Math.min(minY, tile.dy);
		// 	maxX = Math.max(maxX, tile.dx + 16);
		// 	maxY = Math.max(maxY, tile.dy + 16);
		// });
		// const width = maxX - minX;
		// const height = maxY - minY;

		const sx = this.lastRight;
		this.lastRight += 160;

		return {
			sx,
			sy: this.lastBottom,
			dx: 0,
			dy: 0,
			width: 160,
			height: 160,
			tiles: [],
			index: this.selectedAnimation.frames.length,
		};
	}
	handleAddEntity() {
		this.#addEntity();
		this.updateUI();
	}
	handleAddAnimation() {
		this.#addAnimation();
		this.updateUI();
	}
	handleAddFrame() {
		this.#addFrame();
		this.updateUI();
	}
	#formatName(value) {
		return value;
	}
	rename(type, value) {
		console.error(type);
		let name = this.#formatName(value);
		if (type === 'entity') {
			this.selectedEntity.isNew = false;
			if (name !== this.selectedEntity.name) {
				name = getNewName(name, new Set(this.entitiesNames));
				const oldName = this.selectedEntity.name;
				this.selectedEntity.name = name;
				this.entities.delete(oldName);
				this.entities.set(name, this.selectedEntity);
			}
		}
		if (type === 'animation') {
			this.selectedAnimation.isNew = false;
			if (name !== this.selectedAnimation.name) {
				name = getNewName(name, new Set(this.animationsNames));
				const oldName = this.selectedAnimation.name;
				this.selectedAnimation.name = name;
				this.selectedEntity.animations.delete(oldName);
				this.selectedEntity.animations.set(name, this.selectedAnimation);
			}
		}
		this.updateUI();
	}
	handleSelectEntityAnimation(type, value) {
		if (type === 'entity') {
			if (!this.entities.has(value)) return;
			this.#saveCurrentFrame();
			this.selectedEntity = this.entities.get(value);
			this.selectedAnimation = this.selectedEntity.animations.values().next().value;
			this.selectedFrame = this.selectedAnimation.frames[0];
		} else if (type === 'animation') {
			if (!this.selectedEntity.animations.has(value)) return;
			this.#saveCurrentFrame();
			this.selectedAnimation = this.selectedEntity.animations.get(value);
			this.selectedFrame = this.selectedAnimation.frames[0];
		} else if (type === 'frame') {
			if (value < 0 || value >= this.selectedAnimation.frames.length) return;
			this.#saveCurrentFrame();

			this.selectedFrame = this.selectedAnimation.frames[value];
		} else {
			return;
		}
		this.layerPanel.clear();
		this.layerPanel.set(this.selectedFrame.tiles);
		this.lastRight = 0;
		this.currentFrameIndex = 0;
		this.updateUI();
	}
	#saveCurrentFrame() {
		if (this.selectedFrame) {
			const tiles = this.layerPanel.getVisibleTiles();
			this.selectedFrame.tiles = tiles;
			this.#buildCurrentBakedImage();
		}
	}

	setComponent(component) {
		this.component = component;
	}
	// interaction({ action, layerId, value }) {}
	updateUI() {
		console.log('is to update');
		this.component.requestUpdate();
	}
	getDrawingZone() {
		//160

		// console.log(cx, cy);
		// const center = this.model.getCanvasCenter();
		const zone = this.model.getDrawingZone();
		return {
			x: 0,
			y: 0,
			width: zone.width,
			height: zone.height,
		};
	}
	/**
	 *
	 * @param {CanvasRenderingContext2D} ctx
	 */
	draw(ctx) {
		this.layerPanel.draw(ctx);
		const zone = this.model.getDrawingZone();
		// const center = this.model.getCanvasCenter();
		// ctx.save();
		if (this.selectedFrame.index === this.currentFrameIndex) {
			ctx.translate(0, -zone.y + zone.height / 2 + 20);
			this.layerPanel.draw(ctx, true);
		} else {
			ctx.translate(0, -zone.y + zone.height / 2 + 20);
			const frame = this.selectedAnimation.frames[this.currentFrameIndex];
			ctx.drawImage(this.bakedImage, frame.sx, 0, 160, 160, 0, 0, 160, 160);
		}
		// // if()

		// ctx.translate(0, zone.y - 50);
		// ctx.restore();
		// ctx.drawImage(this.bakedImage, this.width-zone.width, zone.height )
		if (this.isAnimated) {
			if (this.dur++ > 6) {
				this.dur = 0;
				this.currentFrameIndex++;
				if (this.currentFrameIndex >= this.selectedAnimation.frames.length) {
					this.currentFrameIndex = 0;
				}
			}
		}
	}
}
