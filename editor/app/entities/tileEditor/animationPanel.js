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
		this.currentFrameIndex = 0;
		this.dur = 0;
		this.speed = 6;
		this.isAnimated = true;
		const t = document.getElementById('test');
		t.appendChild(this.bakedImage);
		this.#addEntity();
	}
	sync() {
		this.model.sync();
	}

	get entitiesNames() {
		return [...this.entities.keys()];
	}
	get animationsNames() {
		return [...this.selectedEntity.animations.keys()];
	}
	#addEntity() {
		if (this.selectedEntity) {
			this.selectedEntity.isNew = false;
		}
		const entity = {
			name: getNewName('entity', new Set(this.entitiesNames)),
			animations: new Map(),
			isNew: true,
		};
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
		this.#addFrame();
	}
	#addFrame() {
		if (this.selectedFrame) {
			const tiles = this.layerPanel.getVisibleTiles();
			this.selectedFrame.tiles = tiles;
			this.layerPanel.clear();
		}
		const frame = this.#getNewFrame();
		this.selectedFrame = frame;
		this.selectedAnimation.frames.push(frame);
		this.#buildCurrentBakedImage();
	}
	#buildCurrentBakedImage() {
		this.bakedImage.width = (this.selectedAnimation.frames.length + 1) * 160;
		this.bakedImage.height = 160;
		let offsetX = 0;
		for (const frame of this.selectedAnimation.frames) {
			for (const tile of frame.tiles) {
				this.ctx.drawImage(tile.img, tile.sx, tile.sy, 16, 16, tile.dx + offsetX, tile.dy, 16, 16);
			}
			offsetX += 160;
		}
	}

	#getNewFrame() {
		return {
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
		this.component.requestUpdate();
	}
	getDrawingZone() {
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
		ctx.translate(0, -zone.y + zone.height / 2 + 20);
		if (this.selectedFrame.index === this.currentFrameIndex) {
			this.layerPanel.draw(ctx, true);
		} else {
			ctx.drawImage(this.bakedImage, this.currentFrameIndex * 160, 0, 160, 160, 0, 0, 160, 160);
		}
		if (this.isAnimated) {
			if (this.dur++ > this.speed) {
				this.dur = 0;
				this.currentFrameIndex++;
				if (this.currentFrameIndex >= this.selectedAnimation.frames.length) {
					this.currentFrameIndex = 0;
				}
			}
		}
	}
	contains(x, y) {
		return this.model.contains(x, y);
	}
}
