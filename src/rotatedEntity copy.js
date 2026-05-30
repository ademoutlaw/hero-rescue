// @ts-nocheck
// import Entity from './entity.js';

// @ts-ignore
const animations = [5, 6, 3, 1, 5, 6, 3, 1];
// @ts-ignore
let show = false;

/**
 *
 * @param {*} rect1
 * @param {*} rect2
 * @returns
 */
function isColliding(rect1, rect2) {
	const left1 = rect1.x;
	const right1 = rect1.x + rect1.width;
	const top1 = rect1.y;
	const bottom1 = rect1.y + rect1.height;
	const left2 = rect2.x;
	const right2 = rect2.x + rect2.width;
	const top2 = rect2.y;
	const bottom2 = rect2.y + rect2.height;
	return left1 <= right2 && right1 >= left2 && top1 <= bottom2 && bottom1 >= top2;
}

// Example usage:
const player = { x: 50, y: 10, width: 30, height: 40 };
const enemy = { x: 50, y: 51, width: 30, height: 40 };

if (isColliding(player, enemy)) {
	console.log('Collision detected!');
}

// @ts-ignore
const path = [
	{
		x: 166,
		y: 163,
	},
	{
		x: 166,
		y: 195,
	},
	{
		x: 306,
		y: 195,
	},
	{
		x: 306,
		y: 499,
	},
	{
		x: 161,
		y: 499,
	},
];

// @ts-ignore
const collisionBlocks = [
	// paltforms
	{ x: 10, y: 16 },
	{ x: 11, y: 16 },
	{ x: 12, y: 16 },
	{ x: 13, y: 16 },
	{ x: 14, y: 16 },
	{ x: 15, y: 16 },
	{ x: 16, y: 16 },
	{ x: 17, y: 16 },
	{ x: 18, y: 16 },
];
/**
 *
 * @param {*} current
 * @param {*} future
 * @param {*} block
 * @param {*} ctx
 * @returns
 */
// @ts-ignore
function getSafePosition(current, future, block, ctx) {
	// ctx.fillStyle = 'yellow';
	// ctx.fillRect(block.x, block.y, block.w, block.h);
	// ctx.fillStyle = 'rgba(0,255, 0, 0.5)';
	// ctx.fillRect(current.x, current.y, current.w, current.h);
	// ctx.fillStyle = 'rgba(0,0, 255, 0.5)';
	// ctx.fillRect(future.x, future.y, future.w, future.h);

	const dx = future.x - current.x;
	const dy = future.y - current.y;

	// Minkowski Sum: Expand block by current rect's dimensions
	const mLeft = block.x - current.w;
	const mRight = block.x + block.w;
	const mTop = block.y - current.h;
	const mBottom = block.y + block.h;
	// ctx.strokeStyle = 'yellow';
	// ctx.strokeRect(mLeft, mTop, mRight - mLeft, mBottom - mTop);

	// Entry and exit times for each axis
	let tMinX = dx !== 0 ? (mLeft - current.x) / dx : -Infinity;
	let tMaxX = dx !== 0 ? (mRight - current.x) / dx : Infinity;
	let tMinY = dy !== 0 ? (mTop - current.y) / dy : -Infinity;
	let tMaxY = dy !== 0 ? (mBottom - current.y) / dy : Infinity;

	// Ensure tMin is the actual entry time
	if (tMinX > tMaxX) [tMinX, tMaxX] = [tMaxX, tMinX];
	if (tMinY > tMaxY) [tMinY, tMaxY] = [tMaxY, tMinY];

	// Check if intervals overlap
	const tEntry = Math.max(tMinX, tMinY);
	const tExit = Math.min(tMaxX, tMaxY);

	// Collision occurs if entry happens before exit and within the move frame (0 to 1)
	if (tEntry < tExit && tEntry >= 0 && tEntry < 1) {
		const epsilon = 0.01; // Tiny buffer to avoid sticking
		const tStop = Math.max(0, tEntry - epsilon);

		return {
			collided: true,
			x: current.x + dx * tStop,
			y: current.y + dy * tStop,
		};
	}

	// No collision: return future position
	return { collided: false, x: future.x, y: future.y };
}
import Entity from './entity.js';

export default class RotatedEntity extends Entity {
	/**
	 *
	 * @param {World} world
	 */
	constructor(world) {
		super(world);
		this.rotation = 0;
		this.cx = 0;
		this.cy = 0;
		// The center of the rock

		this.type = 'RotatedEntity';
	}
	/**
	 *
	 * @param {number} x
	 * @param {number} y
	 * @param {number} w
	 * @param {number} h
	 * @param {number} rotation
	 * @param {number|null} cx
	 * @param {number|null} cy
	 */
	init(x, y, w, h, rotation = 0, cx = null, cy = null) {
		super.init(x, y, w, h);
		this.cx = cx ?? x;
		this.cy = cy ?? y;
		this.rotation = rotation;
	}

	getVertices() {
		// Check if rotation is effectively zero
		// If the rotation is negligible, treat it as zero
		if (this.rotation <= 0.001) {
			// console.log('here');
			return super.getVertices();
		}
		const halfW = this.w / 2;
		const halfH = this.h / 2;

		// The center of the rock
		const cx = this.x + halfW;
		const cy = this.y + halfH;

		// The 4 untransformed corners relative to the center
		const corners = [
			{ x: this.x - this.cx, y: this.y - this.cy }, // Top Left

			{ x: this.x + this.w - this.cx, y: this.y - this.cy }, // Top Right

			{ x: this.x + this.w - this.cx, y: this.y + this.h - this.cy }, // Bottom Right
			{ x: this.x - this.cx, y: this.y + this.h - this.cy }, // Bottom Left
		];
		console.log(this.type, corners);

		const cos = Math.cos(this.rotation);
		const sin = Math.sin(this.rotation);

		// Rotate and translate each corner back to world space
		return corners.map((p) => {
			return {
				x: this.cx + (p.x * cos - p.y * sin),
				y: this.cy + (p.x * sin + p.y * cos),
			};
		});
	}
	/**
	 *
	 * @param {*} px
	 * @param {*} py
	 * @returns
	 */

	_rotatePoint(px, py) {
		const cos = Math.cos(this.angle);
		const sin = Math.sin(this.angle);
		return {
			x: this.x + ((px - this.x) * cos - (py - this.y) * sin),
			y: this.y + ((px - this.x) * sin + (py - this.y) * cos),
		};
	}

	_getRotatedCorners(localX, localY, width, height) {
		return [
			this._rotatePoint(localX, localY),
			this._rotatePoint(localX + width, localY),
			this._rotatePoint(localX + width, localY + height),
			this._rotatePoint(localX, localY + height),
		];
	}

	_getAxisAlignedCorners(x, y, w, h) {
		return [
			{ x: x, y: y },
			{ x: x + w, y: y },
			{ x: x + w, y: y + h },
			{ x: x, y: y + h },
		];
	}

	/**
	 * Abstract placeholders to be defined by child shapes
	 */
	getAxisAlignedBoxes() {
		return [];
	}

	/**
	 * Unified execution engine that stamps the object's presence onto the grid.
	 */
	registerRotatedInGrid() {
		this.occupiedIndices = [];

		let deg = Math.round((this.angle * 180) / Math.PI) % 360;
		if (deg < 0) deg += 360;

		const isAxisAligned = deg === 0 || deg === 90 || deg === 180 || deg === 270;

		if (isAxisAligned) {
			const shapes = this.getAxisAlignedBoxes();
			for (let i = 0; i < shapes.length; i++) {
				this.world.forEachIndexInBounds(shapes[i], (index) => {
					this.world.grid[index] = this;
					this.occupiedIndices.push(index);
				});
			}
		} else {
			const shapes = this.getVertices();
			for (let i = 0; i < shapes.length; i++) {
				this.world.forEachIndexInRotatedQuad(shapes[i], (index) => {
					this.world.grid[index] = this;
					this.occupiedIndices.push(index);
				});
			}
		}
	}

	// Grid Line-Walk
	registerLineOnGrid(x1, y1, x2, y2) {
		this.clearFromGrid();

		// 1. Convert start pixel points to initial grid coordinates
		let cx = (x1 / this.world.cellSize) | 0;
		let cy = (y1 / this.world.cellSize) | 0;

		// Determine target ending grid coordinates
		const targetX = (x2 / this.world.cellSize) | 0;
		const targetY = (y2 / this.world.cellSize) | 0;

		// 2. Identify the grid cell step direction (+1 or -1)
		const stepX = x1 < x2 ? 1 : -1;
		const stepY = y1 < y2 ? 1 : -1;

		// 3. Keep looping until the tracker enters our destination cell index
		while (true) {
			// Enforce boundary safety safeguards
			if (cx >= 0 && cx < this.world.cols && cy >= 0 && cy < this.world.rows) {
				const index = cy * this.world.cols + cx;

				this.occupiedIndices.push(index);
				this.world.grid[index] = this; // Stamp the diagonal rod here!
			}

			// Break once we have successfully traversed into the target endpoint tile
			if (cx === targetX && cy === targetY) break;

			// For a clean 45-degree line, we can step diagonally or step axis-by-axis
			// To guarantee zero gaps, step across both axes if both need to advance
			if (cx !== targetX) cx += stepX;
			if (cy !== targetY) cy += stepY;
		}
	}
	// Amanatides-Woo line-walk
	registerAnyLineOnGrid(x1, y1, x2, y2) {
		this.clearFromGrid();

		const cellSize = this.world.cellSize;

		// Current starting cell coordinates
		let cx = (x1 / cellSize) | 0;
		let cy = (y1 / cellSize) | 0;

		// Target ending cell coordinates
		const targetX = (x2 / cellSize) | 0;
		const targetY = (y2 / cellSize) | 0;

		// Total displacement vectors
		const dx = x2 - x1;
		const dy = y2 - y1;

		// Step directions (+1 or -1)
		const stepX = dx > 0 ? 1 : dx < 0 ? -1 : 0;
		const stepY = dy > 0 ? 1 : dy < 0 ? -1 : 0;

		// How much 'time' (0.0 to 1.0) it takes to span exactly 1 grid cell width/height
		const tDeltaX = stepX !== 0 ? Math.abs(cellSize / dx) : Infinity;
		const tDeltaY = stepY !== 0 ? Math.abs(cellSize / dy) : Infinity;

		// Initial 'time' to reach the very first grid line interface
		let tMaxX = stepX > 0 ? ((cx + 1) * cellSize - x1) / dx : stepX < 0 ? (cx * cellSize - x1) / dx : Infinity;
		let tMaxY = stepY > 0 ? ((cy + 1) * cellSize - y1) / dy : stepY < 0 ? (cy * cellSize - y1) / dy : Infinity;

		// Loop until we step out of boundaries or reach the target cell destination
		while (true) {
			// Enforce boundary constraints before stamping
			if (cx >= 0 && cx < this.world.cols && cy >= 0 && cy < this.world.rows) {
				const index = cy * this.world.cols + cx;
				this.occupiedIndices.push(index);
				this.world.grid[index] = this;
			}

			// Stop once the crawler matches the final target cell index coordinates
			if (cx === targetX && cy === targetY) break;

			// Traverse to the nearest upcoming boundary interface line
			if (tMaxX < tMaxY) {
				tMaxX += tDeltaX;
				cx += stepX;
			} else {
				tMaxY += tDeltaY;
				cy += stepY;
			}
		}
	}
	/**
	 * Rotates a single point around the entity's (x, y) anchor position
	 */
	_rotatePoint(px, py) {
		const cos = Math.cos(this.angle);
		const sin = Math.sin(this.angle);

		// Translate point relative to origin anchor
		const dx = px - this.x;
		const dy = py - this.y;

		// Rotate and translate back
		return {
			x: this.x + (dx * cos - dy * sin),
			y: this.y + (dx * sin + dy * cos),
		};
	}

	/**
	 * Computes the 4 exact rotated corner vertices for a given unrotated box configuration
	 */
	_getRotatedCorners(localX, localY, width, height) {
		return [
			this._rotatePoint(localX, localY), // Top-Left
			this._rotatePoint(localX + width, localY), // Top-Right
			this._rotatePoint(localX + width, localY + height), // Bottom-Right
			this._rotatePoint(localX, localY + height), // Bottom-Left
		];
	}

	clearFromGrid() {
		this._toggleRotatedGridPresence(0);
	}

	/**
	 * Scans and updates ONLY the exact cells touched by the rotated hitboxes
	 */
	_toggleRotatedGridPresence(value) {
		const cellSize = this.world.cellSize;
		const polygons = this.getVertices(); // Retrieves both fully rotated hitbox vertex sets

		for (let p = 0; p < polygons.length; p++) {
			const corners = polygons[p];

			// 1. Find the absolute tightest bounding cell box wrapper for this polygon
			let minX = Infinity,
				maxX = -Infinity,
				minY = Infinity,
				maxY = -Infinity;
			for (let i = 0; i < 4; i++) {
				const pt = corners[i];
				if (pt.x < minX) minX = pt.x;
				if (pt.x > maxX) maxX = pt.x;
				if (pt.y < minY) minY = pt.y;
				if (pt.y > maxY) maxY = pt.y;
			}

			// Convert to safe clamped grid indices
			const cellLeft = Math.max(0, (minX / cellSize) | 0);
			const cellRight = Math.min(this.world.cols - 1, (maxX / cellSize) | 0);
			const cellTop = Math.max(0, (minY / cellSize) | 0);
			const cellBottom = Math.min(this.world.rows - 1, (maxY / cellSize) | 0);

			// 2. Scan through the cell block and verify exact intersection
			for (let row = cellTop; row <= cellBottom; row++) {
				const rowOffset = row * this.world.cols;

				// Calculate the world-space center point of this specific grid cell
				const cellCenterY = row * cellSize + cellSize / 2;

				for (let col = cellLeft; col <= cellRight; col++) {
					const cellCenterX = col * cellSize + cellSize / 2;

					// 3. Precision Filter: Check if the center of this cell lands inside the rotated hitbox
					if (this._isPointInQuad(cellCenterX, cellCenterY, corners)) {
						this.world.grid[rowOffset + col] = value;
					}
				}
			}
		}
	}
}
