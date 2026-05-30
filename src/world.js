import Tower from './tower.js';

import Player from './player.js';
import Pin from './pin.js';
import PhysicsEntity from './physicsEntity.js';
import Crawler from './crawler/crawler.js';
import Princess from './princess.js';

const p = [];
let t = false;
let t2 = true;
const keys = {};
export default class World {
	constructor(width = 640, height = 720, cellSize = 1) {
		this.width = width;
		this.height = height;
		this.cellSize = cellSize;
		this.cols = (width / cellSize) | 0;
		this.rows = (height / cellSize) | 0;

		this.w = width;
		this.h = height;
		/**
		 * @type {Map<string,Entity>}
		 */
		this.entities = new Map();
		/**
		 * @type {(null|Entity)[]}
		 */
		this.grid = [];
		/**
		 * @type {(Entity)[]}
		 */
		this.obstacles = [];
		this.inisialized = false;
		this.tower = new Tower(this);
		this.player = new Player(this);
		/**
		 * @type {(GameEntity)[]}
		 */
		this.goals = [];
		this.cellSize = 1;
		// this.collisionBlocks = collisionBlocks.map((c) => new CollisionBlock(c));
		// this.pins = [new Pin(this, 19, 14, 24, 0)];
		this.crawler = new Crawler(this);

		window.addEventListener('keyup', (e) => {
			if (e.key == 'ArrowUp') {
				// this.player.alterAnimation(-1);
				// show = true;
				// current.y--;
				// this.player.y--;
				// this.player.vy = -20;
			} else if (e.key == 'ArrowDown') {
				// @ts-ignore
				keys.down = false;
				// show = false;
				// current.y++;
				// this.player.y += 5;
				// this.player.alterAnimation(1);
				// this.player.down = true;
			} else if (e.key == 'ArrowLeft') {
				// @ts-ignore
				keys.left = false;
				// show = false;
				// current.y++;
				// this.player.y += 5;
				// this.player.alterAnimation(1);
				// this.player.down = true;
			} else if (e.key == 'ArrowRight') {
				// @ts-ignore
				keys.right = false;
				// show = false;
				// current.y++;
				// this.player.y += 5;
				// this.player.alterAnimation(1);
				// this.player.down = true;
			} else if (e.key === 's') {
				// p.push({ x: this.player.x, y: this.player.y });
				// console.log(p);
				// t = false;
			}
		});
		window.addEventListener('keydown', (e) => {
			if (e.key == 'ArrowUp') {
				// this.player.alterAnimation(-1);
				// show = true;
				// current.y--;
				// this.player.y--;
				// @ts-ignore
				if (!keys.up) {
					this.player.vy = -10;
					// @ts-ignore
					keys.up = true;
				}
			} else if (e.key == 'ArrowDown') {
				// @ts-ignore
				keys.down = true;
				t = false;
				// show = false;
				// current.y++;
				// this.player.y += 5;
				// this.player.alterAnimation(1);
				// this.player.down = true;
			} else if (e.key == 'ArrowLeft') {
				// @ts-ignore
				keys.left = true;
				// show = false;
				// current.y++;
				// this.player.y += 5;
				// this.player.alterAnimation(1);
				// this.player.down = true;
			} else if (e.key == 'ArrowRight') {
				// @ts-ignore
				keys.right = true;
				// show = false;
				// current.y++;
				// this.player.y += 5;
				// this.player.alterAnimation(1);
				// this.player.down = true;
			} else if (e.key === 's') {
				// p.push({ x: this.player.x, y: this.player.y });
				// console.log(p);
				// @ts-ignore
				keys.up = false;
				// @ts-ignore
				keys.down = false;
				// @ts-ignore
				keys.left = false;
				// @ts-ignore
				keys.right = false;
				this.player.vy = 0;
				this.player.vx = 0;
				t = true;
			}
		});
		// this.pins = [];
	}
	/**
	 *
	 * @param {string} id
	 */
	getEntityById(id) {
		return this.entities.get(id);
	}
	/**
	 *
	 * @param {Entity} entity
	 */
	registerEntity(entity) {
		console.log(entity);
		this.entities.set(entity.id, entity);
	}
	/**
	 *
	 * @param {*} assets
	 * @param {*} level
	 */
	init(assets, level) {
		this.grid = [];
		this.assets = assets;
		this.tower.init(level);
		this.pins = [new Pin(this, 'pin1', 19, 14, 24, 0)];
		this.goals = [new Princess(this)];
		this.goals[0].init(level.princess);
		this.player.init(level.player);
		this.crawler.init(level.path);
		this.inisialized = true;
	}
	getStaticObstacles() {
		return this.obstacles;
	}
	/**
	 *
	 * @param {*} blocks
	 */
	initGrid(blocks) {
		this.grid = new Array(this.cols * this.rows).fill(null);
		this.obstacles = [];
		for (const block of blocks) {
			console.log(block);
			this.obstacles.push(block);
			const vertices = [
				{ x: block.x, y: block.y }, // Top Left
				{ x: block.x + block.w, y: block.y }, // Top Right
				{ x: block.x + block.w, y: block.y + block.h }, // Bottom Right
				{ x: block.x, y: block.y + block.h }, // Bottom Left
			];

			// @ts-ignore
			this.forEachIndexInBounds(vertices, (index) => {
				this.grid[index] = block;
			});
		}
	}

	/**
	 *
	 * @param {CanvasRenderingContext2D} ctx
	 */
	draw(ctx) {
		if (!this.inisialized) return;
		ctx.clearRect(0, 0, this.w, this.h);
		this.tower.draw(ctx);
		// this.collisionBlocks.forEach((c) => c.draw(ctx));
		this.player.draw(ctx);
		this.goals.forEach((g) => g.draw(ctx));
		// @ts-ignore
		this.pins.forEach((p) => p.draw(ctx));
		this.crawler.drawDebugNetwork(ctx);
	}
	/**
	 *
	 * @param {number} timestamp
	 * @returns
	 */
	update(timestamp) {
		if (!this.inisialized) return;
		// if (!t) {
		// 	this.player.vy += 0.5;
		// }
		this.player.update(timestamp);
		// @ts-ignore
		this.pins.forEach((p) => p.update(timestamp));
		this.goals.forEach((g) => g.update(timestamp));
		this.crawler.update();

		// @ts-ignore
		if (keys.up) {
			if (this.player.vy < 0) {
			} else {
				// @ts-ignore
				keys.up = false;
			}
			// this.player.vy = -20;
		}
		// @ts-ignore
		if (keys.left) {
			this.player.vx = -1;
		}
		// @ts-ignore
		if (keys.right) {
			this.player.vx = 1;
		}
	}
	bug() {
		// 448.5 528.65 32 48 0.5 0.5
		// 480 16 16 688
		// 320 576 160 16
		// {hasCollided: true, time: 0, normalX: -1, normalY: -1}

		this.player.vy = 0;
		this.player.isGrounded = true;
	}
	nextLevel() {
		this.stop = true;
	}
	getLevel() {
		return {
			platforms: [
				{ x: 10, y: 16, w: 8 },
				{ x: 20, y: 22, w: 8 },
			],
		};
	}
	/**
	 *
	 * @param {*} obj
	 */
	// @ts-ignore
	colideY(obj) {
		// let box = this.tower.colideY(obj);
		// if (box) {
		// 	return box;
		// }
	}
	/**
	 *
	 * @param {*} obj
	 */
	// @ts-ignore
	colideX(obj) {
		// let box = this.tower.colideX(obj);
		// if (box) {
		// 	return box;
		// }
	}
	/**
	 *
	 * @param {number} x
	 * @param {number} y
	 */
	click(x, y) {
		// this.crawler.click();
		// this.isStart = true;
		// return;
		console.log(x, y);
		const index = y * this.w + x;
		console.log(index);
		const entity = this.grid[index];
		console.log(entity);
		if (entity && entity.type === 'Pin') {
			// @ts-ignore
			entity.remove();
		}
		// this.pin.click(x, y);
	}
	ungroundedAll() {
		this.player.isGrounded = false;
		// @ts-ignore
		this.goals.forEach((g) => (g.isGrounded = false));
	}

	/**
	 * FAST PATH: Regular Axis-Aligned Registration
	 * Takes: (vertices, callback)
	 */
	/**
	 *
	 * @param {*} vertices
	 * @param {(index:number)=>void} callback
	 */
	forEachIndexInBounds(vertices, callback) {
		const { startX, startY, endX, endY } = this._getBounds(vertices);

		for (let iy = startY; iy <= endY; iy++) {
			const rowOffset = iy * this.cols;
			for (let ix = startX; ix <= endX; ix++) {
				const index = rowOffset + ix;
				if (index >= 0 && index < this.grid.length) {
					callback(index);
				}
			}
		}
	}

	/**
	 * ACCURATE PATH: Rotated Rasterization Registration
	 * Takes: (vertices, callback)
	 */
	// @ts-ignore
	forEachIndexInRotatedQuad(vertices, callback) {
		const { startX, startY, endX, endY } = this._getBounds(vertices);

		for (let iy = startY; iy <= endY; iy++) {
			const rowOffset = iy * this.cols;
			const cellCenterY = iy * this.cellSize + this.cellSize / 2;

			for (let ix = startX; ix <= endX; ix++) {
				const index = rowOffset + ix;

				if (index >= 0 && index < this.grid.length) {
					const cellCenterX = ix * this.cellSize + this.cellSize / 2;

					if (this._isPointInQuad(cellCenterX, cellCenterY, vertices)) {
						callback(index);
					}
				}
			}
		}
	}

	// @ts-ignore
	setGridCell(index, entity, force = false) {
		const old = this.grid[index];
		if (old) {
			if (force) {
				this.grid[index] = entity;
				return old;
			}
			// const col = index % this.w;
			// const row = (index / this.w) | 0;
			// console.log(entity.type, old.type, col, row);
			return old;
			// console.warn(
			// 	`[Grid Collision Alert]: Entity placement overlap detected!\n` +
			// 		`New Entity (${entity.type || 'unknown'}) trying to claim cell [Col: ${col}, Row: ${row}].\n` +
			// 		`But it is ALREADY occupied by Entity (${old.type || 'unknown'}).\n` +
			// 		`Check your spawning or placement coordinate logic.`,
			// );
			// return old;
		}
		this.grid[index] = entity;
		return null;
	}

	// @ts-ignore
	clearCells(occupiedIndices, entity) {
		for (const index of occupiedIndices) {
			if (index >= 0 && index < this.grid.length) {
				const old = this.grid[index];
				if (old !== entity) {
					// console.log(old, entity);
					return;
				}
				this.grid[index] = null;
			}
		}
	}
	/**
	 *
	 * @param {PhysicsEntity} entity
	 * @returns
	 */
	findObstacles(entity) {
		// 1. Get the footprint of the entire move
		const sweep = entity.getSweepBox();

		// 2. Convert to grid indices (flooring/capping to world bounds)
		let { startX, startY, endX, endY } = this._getBounds(sweep);

		// A unique ID for this specific check to avoid duplicate SAT tests
		// @ts-ignore
		const testId = ++this.collisionCounter;

		// 3. The Scan Loop
		const obstacles = [];
		for (let y = startY - 0; y <= endY + 0; y++) {
			const rowOffset = y * this.w;
			for (let x = startX - 0; x <= endX + 0; x++) {
				const obstacle = this.grid[rowOffset + x];
				// If the cell isn't empty and isn't the rock itself
				// if (obstacle ) {
				// && obstacle !== entity
				// Only test this obstacle if we haven't already during this sweep
				// if (obstacle.lastTestId !== testId) {
				// 	obstacle.lastTestId = testId;

				// --- NARROW PHASE The Precise Check is Delegated to Entity ---
				// Now that the grid says "Maybe," we ask entity for the truth
				// @ts-ignore
				if (entity.checkCollision(obstacle, testId)) {
					obstacles.push(obstacle);
					if (x === startX) {
						endY = y + 1;
					} else {
						endX = x;
					}
					// return obstacle; // Direct hit detected!
				}
				// }
				// }
			}
		}

		return obstacles; // The path is clear!
	}

	/**
	 * Helper to extract min/max bounds from any array of points
	 */
	// @ts-ignore
	_getBounds(vertices) {
		let minX = Infinity,
			maxX = -Infinity,
			minY = Infinity,
			maxY = -Infinity;
		for (let i = 0; i < vertices.length; i++) {
			const pt = vertices[i];
			if (pt.x < minX) minX = pt.x;
			if (pt.x > maxX) maxX = pt.x;
			if (pt.y < minY) minY = pt.y;
			if (pt.y > maxY) maxY = pt.y;
		}
		return {
			//+0.5-0.5
			startX: Math.max(0, (minX / this.cellSize) | 0),
			startY: Math.max(0, (minY / this.cellSize) | 0),
			endX: Math.min(this.cols - 1, ((maxX - 1) / this.cellSize) | 0),
			endY: Math.min(this.rows - 1, ((maxY - 1) / this.cellSize) | 0),
		};
	}

	/**
	 * High-performance Point-in-Polygon check for a convex 4-sided shape (Quad)
	 * Internal utility for the cross-product rasterization test
	 * Uses cross-product sign checks to ensure the point sits on the same side of all 4 edges
	 */
	// @ts-ignore
	_isPointInQuad(px, py, corners) {
		for (let i = 0; i < 4; i++) {
			const p1 = corners[i];
			const p2 = corners[(i + 1) % 4];

			// Cross product vector calculation between edge line and point vector
			const edgeX = p2.x - p1.x;
			const edgeY = p2.y - p1.y;
			const pointX = px - p1.x;
			const pointY = py - p1.y;

			// let crossProduct = (cellX - lineStartX) * (lineEndY - lineStartY) - (cellY - lineStartY) * (lineEndX - lineStartX);
			const crossProduct = edgeX * pointY - edgeY * pointX;

			// If it falls outside any edge line vector path, the cell center is skipped
			if (crossProduct < 0) {
				return false;
			}
		}
		return true;
	}
}
