import { boxContains } from '../../utils/utils.js';

export default class LayerPanel {
	constructor(model) {
		this.model = model;
		this.layers = [
			{
				tiles: new Map(),
				name: 'new layer',
				id: '1',
				isNew: true,
				visible: true,
				locked: false,
				active: true,
				row: 0,
				col: 0,
				mx: 0,
				my: 0,
			},
		];
		this.lastLayerId = 1;
		this.activeLayerIndex = 0;

		this.toggleShowBlocks = this.toggleShowBlocks.bind(this);
	}
	get showBlocks() {
		return this.model.showBlocksOverlay;
	}
	get area() {
		return this.model.getDrawingZone();
	}
	setComponent(component) {
		this.component = component;
	}
	interaction({ action, layerId, value }) {
		this.layers[this.activeLayerIndex].active = false;
		if (action === 'select') {
			this.activeLayerIndex = value;
		} else if (action === 'move') {
			this.moveLayer(value);
		} else if (action === 'rename') {
			this.renameLayer(layerId, value);
		} else if (action === 'add') {
			this.addLayer();
		} else if (action === 'toggle-visibility') {
			this.toggleVisibility(layerId);
		} else if (action === 'toggle-lock') {
			this.toggleLock(layerId);
		}
		this.layers[this.activeLayerIndex].active = true;
		this.updateUI();
	}
	updateUI() {
		this.component.requestUpdate();
	}
	#findLayer(layerId) {
		const index = this.layers.findIndex((l) => l.id === layerId);
		console.log(this.layers, index);
		if (index === -1) {
			return { index, layer: null };
		}
		this.activeLayerIndex = index;
		return { index, layer: this.layers[index] };
	}
	toggleVisibility(layerId) {
		const { layer } = this.#findLayer(layerId);
		if (!layer) return;
		layer.visible = !layer.visible;
	}
	toggleLock(layerId) {
		const { layer } = this.#findLayer(layerId);
		if (!layer) return;
		layer.locked = !layer.locked;
	}
	renameLayer(layerId, newName) {
		if (!newName) {
			return;
		}
		console.log(layerId, newName);
		const { layer } = this.#findLayer(layerId);
		if (!layer) {
			return;
		}
		layer.isNew = false;
		const exist = this.layers.find((l) => l.name === newName);
		if (!exist) {
			layer.name = newName;
		}
	}
	moveLayer(direction) {
		const index = this.activeLayerIndex;

		const targetIndex = index + direction;
		console.log(index, targetIndex);

		// Guard the array boundaries safely
		if (targetIndex < 0 || targetIndex >= this.layers.length) return;
		// Modern 1-line index swap!
		[this.layers[index], this.layers[targetIndex]] = [this.layers[targetIndex], this.layers[index]];
		this.activeLayerIndex = targetIndex;
	}
	addLayer() {
		let name = 'new layer';
		let attempt = 1;
		do {
			name = attempt === 1 ? 'new layer' : `new layer (${attempt})`;
			const exist = this.layers.find((l) => l.name === name);
			if (!exist) {
				break;
			}
			attempt++;
		} while (true);
		this.layers.splice(this.activeLayerIndex, 0, {
			tiles: new Map(),
			isNew: true,
			name,
			id: String(++this.lastLayerId),
			visible: true,
			locked: false,
			active: true,
			row: 0,
			col: 0,
			mx: 0,
			my: 0,
		});
	}
	toggleShowBlocks() {
		this.model.toggleShowBlocksOverlay();
		this.updateUI();
	}
	getVisibleLayers() {
		return this.layers.filter((l) => l.visible);
	}
	addTile(x, y, tile) {
		const key = `${x},${y}`;
		const { dx, dy } = tile;
		if (boxContains({ ...this.area, x: -1, y: -1 }, dx, dy)) {
			this.layers[this.activeLayerIndex].tiles.set(key, tile);
		}
	}
	removeTile(x, y) {
		const key = `${x},${y}`;
		this.layers[this.activeLayerIndex].tiles.delete(key);
	}
	drawGrid(ctx, offsetX, offsetY) {
		ctx.strokeStyle = '#444444';
		ctx.lineWidth = 1;
		ctx.setLineDash([4, 4]);
		const width = this.area.width - offsetX;
		const height = this.area.height - offsetY;
		for (let x = offsetX; x <= width; x += 16) {
			ctx.beginPath();
			ctx.moveTo(x + 0.5, offsetY);
			ctx.lineTo(x + 0.5, height);
			ctx.stroke();
		}
		for (let y = offsetY; y <= height; y += 16) {
			ctx.beginPath();
			ctx.moveTo(offsetX, y + 0.5);
			ctx.lineTo(width, y + 0.5);
			ctx.stroke();
		}
		ctx.setLineDash([]);
	}
	draw(ctx) {
		const grids = {};
		// draw grid
		for (const { row, col, mx, my } of this.getVisibleLayers()) {
			const x = col * 16 + mx;
			const y = row * 16 + my;
			const key = `${x},${y}`;
			if (grids[key]) continue;
			grids[key] = true;
			this.drawGrid(ctx, x, y);
			// for (const { img, sx, sy, dx, dy } of layer.tiles.values()) {
			// 	ctx.drawImage(img, sx, sy, 16, 16, dx, dy, 16, 16);
			// }
		}
		for (const layer of this.getVisibleLayers()) {
			for (const { img, sx, sy, dx, dy } of layer.tiles.values()) {
				ctx.drawImage(img, sx, sy, 16, 16, dx, dy, 16, 16);
			}
		}
	}
}
