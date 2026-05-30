// @ts-nocheck

import PhysicsEntity from './physicsEntity';

export default class Rock extends PhysicsEntity {
	static sprite = null;
	constructor(world, x, y) {
		super(world, x, y, 16, 16, 0);
		this.world = world;
		// Position
		this.x = x;
		this.y = y;

		// Dimension
		this.w = w; // Width
		this.h = h; // Height

		// Velocity
		this.vx = 0; // Horizontal velocity
		this.vy = 0; // Vertical velocity

		// Settings
		this.radius = 2;
		this.mass = 1.0;
		this.isStatic = false; // Becomes true if it can't move anymore
		if (!Rock.sprite) {
			Rock.sprite = new Sprite(null, world.assets.rock);
		}
		this.sprite = Rock.sprite;
	}

	updateVelocity(timestamp) {
		this.vy += 0.5; // Gravity
	}

	applyVelocity(timestamp) {
		this.x += this.vx;
		this.y += this.vy;
	}
	handleCollision(obstacle) {
		// We haven't moved yet. We are still at (this.x, this.y).
		// The obstacle is at (obstacle.x, obstacle.y).

		// 1. Calculate how much space is BETWEEN us and the obstacle right now
		const gapX = this.vx > 0 ? obstacle.x - (this.x + this.w) : this.x - (obstacle.x + obstacle.w);
		const gapY = this.vy > 0 ? obstacle.y - (this.y + this.h) : this.y - (obstacle.y + obstacle.h);

		// 2. Calculate "Time to Impact" (t = distance / speed) This tells us which hit happens SOONER.
		// We use Infinity if velocity is 0 to avoid division by zero
		const timeToHitX = this.vx !== 0 ? Math.abs(gapX / this.vx) : Infinity;
		const timeToHitY = this.vy !== 0 ? Math.abs(gapY / this.vy) : Infinity;

		// 3. The axis with the SMALLEST time is the one that collided!
		if (timeToHitX < timeToHitY) {
			// --- WE HIT THE SIDE ---
			this.x = this.vx > 0 ? obstacle.x - this.w : obstacle.x + obstacle.w;
			this.vx = 0;
			// We do NOT touch this.y or this.vy, so it keeps falling!
		} else {
			// --- WE HIT THE TOP/BOTTOM ---
			this.y = this.vy > 0 ? obstacle.y - this.h : obstacle.y + obstacle.h;
			this.vy = 0;
			this.attemptSlide();
		}
	}

	attemptSlide() {
		// Check if bottom-left or bottom-right is empty in the World
		const canSlideLeft = !this.world.getCollided(this.x - 1, this.y + 1);
		const canSlideRight = !this.world.getCollided(this.x + 1, this.y + 1);

		if (canSlideLeft && canSlideRight) {
			// Randomly choose a side to prevent "stacking bias"
			this.vx = Math.random() > 0.5 ? -1 : 1;
		} else if (canSlideLeft) {
			this.vx = -1;
		} else if (canSlideRight) {
			this.vx = 1;
		} else {
			this.vx = 0; // Truly stuck
		}
	}
	// attemptSlide() {
	// 	// 1. Check if we are actually 'grounded'
	// 	// We check 1 pixel below us
	// 	const floor = this.world.getCollided(this.x, this.y + 1, this.w, this.h);

	// 	if (!floor) return; // We are in mid-air, no need to slide yet.

	// 	// 2. We are on the floor/rock. Now check the sides for "valleys"
	// 	// We look 45 degrees down to the left and right
	// 	const leftSlope = this.world.getCollided(this.x - this.w, this.y + 1, this.w, this.h);
	// 	const rightSlope = this.world.getCollided(this.x + this.w, this.y + 1, this.w, this.h);

	// 	if (!leftSlope) {
	// 		// The "valley" is on the left.
	// 		this.vx = -2; // Give it a little push
	// 		this.isSliding = true;
	// 	} else if (!rightSlope) {
	// 		// The "valley" is on the right.
	// 		this.vx = 2;
	// 		this.isSliding = true;
	// 	} else {
	// 		// We are in a valley or on flat ground. Stop moving.
	// 		this.vx *= 0.5; // Apply some friction to stop the slide
	// 		if (Math.abs(this.vx) < 0.1) {
	// 			this.vx = 0;
	// 			this.isSliding = false;
	// 		}
	// 	}
	// }

	update(timestamp) {
		if (this.isStatic) return;

		// 1. Apply Gravity and other stuffs to the velocity
		this.updateVelocity(timestamp);

		// 2. We pass "this" (the whole instance) to the world
		const obstacle = this.world.findObstacle(this);

		if (obstacle) {
			this.handleCollision(obstacle);
		} else {
			this.applyVelocity(timestamp);
		}
	}
	getVertices() {
		// Check if rotation is effectively zero
		// If the rotation is negligible, treat it as zero
		if (this.rotation <= 0.001) {
			return [
				{ x: this.x, y: this.y }, // Top Left
				{ x: this.x + this.width, y: this.y }, // Top Right
				{ x: this.x + this.width, y: this.y + this.height }, // Bottom Right
				{ x: this.x, y: this.y + this.height }, // Bottom Left
			];
		}
		const halfW = this.width / 2;
		const halfH = this.height / 2;

		// The center of the rock
		const cx = this.x + halfW;
		const cy = this.y + halfH;

		// The 4 untransformed corners relative to the center
		const corners = [
			{ x: -halfW, y: -halfH }, // Top Left
			{ x: halfW, y: -halfH }, // Top Right
			{ x: halfW, y: halfH }, // Bottom Right
			{ x: -halfW, y: halfH }, // Bottom Left
		];

		const cos = Math.cos(this.rotation);
		const sin = Math.sin(this.rotation);

		// Rotate and translate each corner back to world space
		return corners.map((p) => {
			return {
				x: cx + (p.x * cos - p.y * sin),
				y: cy + (p.x * sin + p.y * cos),
			};
		});
	}
	getFutureVertices() {
		// this.rotation += this.angularVelocity;

		// // If it's barely rotating and barely tilted, just zero it out
		// if (Math.abs(this.angularVelocity) < 0.0001 && Math.abs(this.rotation) < EPSILON) {
		// 	this.rotation = 0;
		// 	this.angularVelocity = 0;
		// }

		const delta = 1;
		// 1. Predict future position and rotation
		const nextX = this.x + this.vx * delta;
		const nextY = this.y + this.vy * delta;
		const nextRotation = this.rotation + this.angularVelocity * delta;

		// 2. If no rotation, use the fast path
		if (Math.abs(nextRotation) < 0.001) {
			return {
				minX: nextX,
				maxX: nextX + this.width,
				minY: nextY,
				maxY: nextY + this.height,
			};
		}

		// 3. Otherwise, calculate rotated corners for the future position
		const halfW = this.width / 2;
		const halfH = this.height / 2;
		const cx = nextX + halfW;
		const cy = nextY + halfH;

		const cos = Math.cos(nextRotation);
		const sin = Math.sin(nextRotation);

		// The 4 untransformed corners relative to the center
		const corners = [
			{ x: -halfW, y: -halfH }, // Top Left
			{ x: halfW, y: -halfH }, // Top Right
			{ x: halfW, y: halfH }, // Bottom Right
			{ x: -halfW, y: halfH }, // Bottom Left
		];

		// Rotate and translate each corner back to world space
		return corners.map((p) => {
			return {
				x: cx + (p.x * cos - p.y * sin),
				y: cy + (p.x * sin + p.y * cos),
			};
		});
	}

	getAABB(corners) {
		let minX = corners[0].x,
			maxX = corners[0].x;
		let minY = corners[0].y,
			maxY = corners[0].y;

		for (let i = 1; i < corners.length; i++) {
			const p = corners[i];
			if (p.x < minX) minX = p.x;
			if (p.x > maxX) maxX = p.x;
			if (p.y < minY) minY = p.y;
			if (p.y > maxY) maxY = p.y;
		}

		return { minX, maxX, minY, maxY };
	}

	getSweptAABB() {
		// 1. Get corners for both positions
		const corners1 = this.getVertices(); // The 4 rotated {x, y} points
		const corners2 = this.getFutureVertices(); // The 4 rotated {x, y} points

		// 2. Get AABBs for both
		const b1 = this.getAABB(corners1);
		const b2 = this.getAABB(corners2);

		// 3. Combine them to get the absolute extremes of the move
		return {
			minX: Math.min(b1.minX, b2.minX),
			minY: Math.min(b1.minY, b2.minY),
			maxX: Math.max(b1.maxX, b2.maxX),
			maxY: Math.max(b1.maxY, b2.maxY),
		};
	}
	getHull() {
		const startVertices = this.getVertices();
		const endVertices = this.getNextVertices();

		// 1. Combine all 8 corners
		const points = [...startVertices, ...endVertices];

		// 2. Sort by X (and Y for ties) for the Monotone Chain algorithm
		points.sort((a, b) => (a.x !== b.x ? a.x - b.x : a.y - b.y));

		// 3. Helper for the cross product (determines turn direction)
		const cross = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

		// 4. Build Upper Hull
		const upper = [];
		for (const p of points) {
			while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
				upper.pop();
			}
			upper.push(p);
		}

		// 5. Build Lower Hull
		const lower = [];
		for (let i = points.length - 1; i >= 0; i--) {
			const p = points[i];
			while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
				lower.pop();
			}
			lower.push(p);
		}

		// 6. Concatenate (removing the duplicate end-points)
		upper.pop();
		lower.pop();
		return upper.concat(lower);
	}

	updateGridPresence() {
		// 1. Clear old cells first!
		this.world.clearCells(this.occupiedIndices);
		this.occupiedIndices = [];

		// 2. Get the new physical limits
		const corners = this.getVertices(); // The 4 rotated {x, y} points
		const aabb = this.getAABB(corners);

		// 3. Convert to Grid coordinates (using world.cellSize)
		const gMinX = Math.floor(aabb.minX / world.cellSize);
		const gMaxX = Math.floor(aabb.maxX / world.cellSize);
		const gMinY = Math.floor(aabb.minY / world.cellSize);
		const gMaxY = Math.floor(aabb.maxY / world.cellSize);

		// 4. Fill the 1D array
		for (let y = gMinY; y <= gMaxY; y++) {
			// Optimization: Calculate row start once per row
			const rowOffset = y * world.gridWidth;

			for (let x = gMinX; x <= gMaxX; x++) {
				const index = rowOffset + x;
				this.world.setCell(index, this) && this.occupiedIndices.push(index); // Save for next frame's clearing;
			}
		}
	}
	fillGridPresence(entity) {
		const bounds = entity.getAABB(); // Or getSweepBox if moving
		const newIndices = this.calculateIndices(bounds);

		for (let i = 0; i < newIndices.length; i++) {
			const gridIdx = newIndices[i];

			// Mark the grid
			this.grid[gridIdx] = entity;

			// Let the entity remember this cell
			entity.occupiedIndices.push(gridIdx);
		}
	}
}
