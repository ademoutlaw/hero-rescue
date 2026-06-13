import { imageStore } from '../../store/imageStore.js';
import { getNewName } from '../../utils/utils.js';
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
export default class TilePalette {
	#selectedTiles = new Map();
	constructor(model) {
		this.model = model;
		this.tilesets = [];
		this.activeTileset = {
			id: null,
			src: null,
			img: null,
			width: 0,
			height: 0,
			isLoaded: false,
			cols: 0,
			rows: 0,
			totalTiles: 0,
			tileSize: 0,
			transparentCells: new Set(),
		};
		this.selectedTiles = [];
		this.scale = 1;
		this.tileSize = 16;
		this.toggleScale = this.toggleScale.bind(this);
	}
	get allSelectedTiles() {
		return this.#selectedTiles;
	}
	async loadFirstTileset() {
		this.activeTileset.isLoaded = false;
		this.updateUI();
		await imageStore.init();

		this.tilesets = imageStore.getTilesets();
		console.log(this.tilesets);
		await this.#loadTileset(this.tilesets[0].id);
		this.updateUI();
	}

	async #loadTileset(id) {
		this.activeTileset.id = id;
		try {
			// Fetch from the shared registry
			const { img, transparentCells } = await imageStore.load(id);

			// If the user hasn't switched dropdowns while this was loading
			if (this.activeTileset.id === id) {
				this.#setActiveTileset(img, transparentCells);
			}
		} catch (err) {
			console.error('Failed to load tileset asset:', err);
		}
	}
	async loadTileset(id) {
		this.activeTileset.id = id;
		this.activeTileset.isLoaded = false;
		this.updateUI();
		await this.#loadTileset(id);
		this.updateUI();
	}
	async upload(files) {
		this.activeTileset.isLoaded = false;
		this.updateUI();
		const id = await imageStore.upload(
			Array.from(files),
			getNewName(
				'asset',
				this.tilesets.map((t) => t.label),
			),
		);
		this.tilesets = imageStore.getTilesets();
		await this.#loadTileset(id);
		this.updateUI();
	}
	#setActiveTileset(img, transparentCells) {
		this.activeTileset.img = img;
		this.activeTileset.transparentCells = transparentCells;
		const { naturalWidth: width, naturalHeight: height } = this.activeTileset.img;
		const cols = Math.ceil(width / this.tileSize);
		const rows = Math.ceil(height / this.tileSize);
		const totalTiles = cols * rows;
		const tileSize = this.tileSize * this.scale;
		const gridWidth = width * this.scale;
		const gridHeight = height * this.scale;
		this.activeTileset.width = gridWidth;
		this.activeTileset.height = gridHeight;
		this.activeTileset.cols = cols;
		this.activeTileset.rows = rows;
		this.activeTileset.tileSize = tileSize;
		this.activeTileset.totalTiles = totalTiles;
		this.activeTileset.isLoaded = true;
	}
	toggleScale() {
		// Simple conditional switch statement
		this.scale = this.scale === 1 ? 2 : 1;
		this.#setActiveTileset(this.activeTileset.img, this.activeTileset.transparentCells);
		this.updateUI();
	}

	selectTile(row, col, isMultiSelect) {
		if (!this.activeTileset.img) {
			return;
		}
		if (!isMultiSelect) {
			this.#selectedTiles.clear();
		}
		const key = `${row},${col}`;
		// 2. Toggle selection items quietly in the Map cache
		if (isMultiSelect && this.#selectedTiles.has(key)) {
			this.#selectedTiles.delete(key);
		} else {
			// Add raw tile payload without calculating offsets yet
			this.#selectedTiles.set(key, {
				key,
				img: this.activeTileset.img,
				sx: col * this.tileSize,
				sy: row * this.tileSize,
				col,
				row,
				offsetX: 0, // Default zero layouts while user is picking
				offsetY: 0,
				imgId: this.activeTileset.id,
			});
			if (!isMultiSelect) {
				this.updateSelectedTiles();
			}
		}
		this.updateUI();

		// this.activeBrush = { ...e.detail, img: imageStore.get(e.detail.srcURL) };
	}
	onControlUp() {
		if (this.#selectedTiles.size > 0) {
			this.#calculateAllOffsets();
		}
		this.updateSelectedTiles();
	}
	updateSelectedTiles() {
		this.selectedTiles = [...this.#selectedTiles.values()].filter(({ key }) => !this.activeTileset.transparentCells.has(key));
	}

	// Quietly runs through the Map array data once processing math calculations
	#calculateAllOffsets() {
		let minRow = Number.MAX_VALUE,
			minCol = Number.MAX_VALUE;

		this.#selectedTiles.forEach((tile) => {
			minRow = Math.min(minRow, tile.row);
			minCol = Math.min(minCol, tile.col);
		});
		this.#selectedTiles.forEach((tile) => {
			tile.offsetX = (tile.col - minCol) * this.tileSize;
			tile.offsetY = (tile.row - minRow) * this.tileSize;
		});
	}

	updateUI() {
		this.component.requestUpdate();
	}
	setComponent(component) {
		this.component = component;
	}
}
