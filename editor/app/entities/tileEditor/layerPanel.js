import { imageStore } from '../../store/imageStore.js';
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
		this.model.sync();
	}
	updateUI() {
		this.component?.requestUpdate();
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
		console.log('call');
		this.model.toggleShowBlocksOverlay();
		this.updateUI();
	}
	getVisibleLayers() {
		return this.layers.filter((l) => l.visible);
	}
	addTile(x, y, tile) {
		const key = `${x},${y}`;
		const { dx, dy } = tile;
		console.log(key);
		if (boxContains({ ...this.area, x: -1, y: -1 }, dx, dy)) {
			this.layers[this.activeLayerIndex].tiles.set(key, { ...tile, key, layer: this.activeLayerIndex });
			this.model.sync();
		}
	}
	removeTile(x, y) {
		const key = `${x},${y}`;
		this.layers[this.activeLayerIndex].tiles.delete(key);
	}
	getVisibleTiles() {
		const tiles = [];
		const area = { ...this.area, x: -1, y: -1 };
		for (const layer of this.getVisibleLayers()) {
			for (const tile of layer.tiles.values()) {
				if (boxContains(area, tile.dx, tile.dy)) {
					tiles.push(tile);
				}
			}
		}
		return tiles;
	}
	drawGrid(ctx) {
		const zone = this.area;
		// const width = this.area.width;
		// const height = this.area.height;
		// const offsetX = this.area.x;
		// const offsetY = this.area.y;
		ctx.strokeStyle = 'green';
		ctx.strokeRect(zone.x, zone.y, zone.width, zone.height);
		ctx.strokeStyle = '#444444';
		ctx.lineWidth = 1;
		ctx.setLineDash([4, 4]);
		// ctx.beginPath();
		// ctx.moveTo(zone.x + 0.5, zone.y);
		// ctx.lineTo(zone.x + 0.5, zone.y + zone.height);
		// ctx.stroke();
		const endX = zone.width;
		const endY = zone.height;
		for (let x = zone.x; x <= endX; x += 16) {
			ctx.beginPath();
			ctx.moveTo(x + 0.5, zone.y);
			ctx.lineTo(x + 0.5, endY);
			ctx.stroke();
		}
		for (let y = zone.y; y <= endY; y += 16) {
			ctx.beginPath();
			ctx.moveTo(zone.x, y + 0.5);
			ctx.lineTo(endX, y + 0.5);
			ctx.stroke();
		}
		ctx.setLineDash([]);
	}

	draw(ctx, noGrid = false) {
		if (!noGrid) {
			const grids = {};
			// draw grid
			for (const { row, col, mx, my } of this.getVisibleLayers()) {
				const x = col * 16 + mx;
				const y = row * 16 + my;
				const key = `${x},${y}`;
				if (grids[key]) continue;
				grids[key] = true;
				this.drawGrid(ctx);
			}
		}

		for (const tile of this.getVisibleTiles()) {
			const { img, sx, sy, dx, dy } = tile;
			try {
				ctx.drawImage(img, sx, sy, 16, 16, dx, dy, 16, 16);
			} catch (error) {
				console.log(img);
				console.log(tile);
				throw error;
			}
		}
	}
	clear() {
		for (const layer of this.layers) {
			layer.tiles.clear();
		}
	}
	set(tiles) {
		for (const tile of tiles) {
			this.layers[tile.layer].tiles.set(tile.key, tile);
		}
	}
	toJSON() {
		return this.layers.map((layer) => {
			return {
				...layer,
				tiles: [...layer.tiles.values()].map((tile) => ({ ...tile, img: null })),
			};
		});
	}
	async restore(layers) {
		await imageStore.init();
		this.layers = await Promise.all(
			layers.map(async (layer) => {
				const tiles = await Promise.all(
					layer.tiles.map(async (tile) => {
						const asset = await imageStore.load(tile.imgId);
						console.log({ asset });
						return [
							tile.key,
							{
								...tile,
								img: asset.img,
							},
						];
					}),
				);
				return {
					...layer,
					tiles: new Map(tiles),
				};
			}),
		);
		if (this.layers.length === 0) {
			this.addLayer();
		}
		this.updateUI();
	}
}
