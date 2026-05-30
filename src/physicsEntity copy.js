//@ts-nocheck
/**
 *
 * @typedef {import("./world.js").default} World
 */

import RotatedEntity from './rotatedEntity.js';
let t = true;

export default class PhysicsEntity extends RotatedEntity {
	/**
	 *
	 * @param {World} world
	 */
	constructor(world) {
		super(world);
		/**
		 * @type {number[]}
		 */
		this.occupiedIndices = [];
		// // Position
		// this.x = x;
		// this.y = y;

		// // Dimension
		// this.w = w; // w
		// this.h = h; // Height

		// // Velocity
		this.vx = 0; // Horizontal velocity
		this.vy = 0; // Vertical velocity
		this.angularVelocity = 0;

		// // Settings
		// this.radius = 2;
		// this.mass = 1.0;
		this.isGrounded = false; // Becomes true if it can't move anymore
		this.isStatic = false; // Becomes true if it can't move anymore
		this.type = 'PhysicsEntity';
		this.currentFrameId = 555;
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
		const halfW = w / 2;
		const halfH = h / 2;

		const _cx = cx ?? x + halfW;
		const _cy = cy ?? y + halfH;

		const _x = cx === null ? -halfW : x;
		const _y = cy === null ? -halfH : y;

		const _w = cx === null ? halfW : w;
		const _h = cy === null ? halfH : h;
		super.init(_x, _y, _w, _h, rotation, _cx, _cy);
	}

	/**
	 *
	 * @param {number} timestamp
	 */
	updateVelocity(timestamp) {
		if (this.vx !== 0 || this.vy != 0) {
			this.isGrounded = false;
		}
		if (!this.isGrounded) {
			this.vy += 0.5; // Gravity
		}
		// console.log('object');
	}
	/**
	 *
	 * @param {number} timestamp
	 */
	applyVelocity(timestamp) {
		this.x += this.vx;
		this.y += this.vy;
	}
	applyMove() {
		this.updateAnimationSate();
		this.updateGridPresence();
	}
	updateAnimationSate() {}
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
			if (this.vy > 0) {
				this.y = obstacle.y - this.h;
				this.vy = 0;
				// this.attemptSlide();
			} else {
				this.y = obstacle.y + obstacle.h;
				this.vy = 0;
			}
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
	/**
	 *
	 * @param {number} timestamp
	 */
	update(timestamp) {
		// console.log('before beofre update', this.vy);
		if (this.isStatic) return;
		// console.log('before update', this.vy);

		// 1. Apply Gravity and other stuffs to the velocity
		this.updateVelocity(timestamp);
		// console.log('after update', this.vy, this.y);
		if (this.vx === 0 && this.vy === 0 && this.angularVelocity === 0) {
			return;
		}
		this.checkAndResolveCollisions();

		// // 2. We pass "this" (the whole instance) to the world
		// const obstacle = this.world.findObstacle(this);
		// if (obstacle) {
		// 	console.log(obstacle);
		// }
		// // if (this.x > 290 && obstacle && t) {
		// // 	console.log(obstacle);
		// // 	t = false;
		// // }

		// if (obstacle) {
		// 	this.handleCollision(obstacle);
		// } else {
		// }
		// this.applyVelocity(timestamp);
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
			return [
				{ x: nextX, y: nextY }, // Top Left
				{ x: nextX + this.w, y: nextY }, // Top Right
				{ x: nextX + this.w, y: nextY + this.h }, // Bottom Right
				{ x: nextX, y: nextY + this.h }, // Bottom Left
			];
		}

		// 3. Otherwise, calculate rotated corners for the future position
		const halfW = this.w / 2;
		const halfH = this.h / 2;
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

	// getAABB(corners) {
	// 	let minX = corners[0].x,
	// 		maxX = corners[0].x;
	// 	let minY = corners[0].y,
	// 		maxY = corners[0].y;

	// 	for (let i = 1; i < corners.length; i++) {
	// 		const p = corners[i];
	// 		if (p.x < minX) minX = p.x;
	// 		if (p.x > maxX) maxX = p.x;
	// 		if (p.y < minY) minY = p.y;
	// 		if (p.y > maxY) maxY = p.y;
	// 	}

	// 	return { minX, maxX, minY, maxY };
	// }

	getSweepBox() {
		// 1. Get corners for both positions
		const corners1 = this.getVertices(); // The 4 rotated {x, y} points
		const corners2 = this.getFutureVertices(); // The 4 rotated {x, y} points

		return corners1.concat(corners2);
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
		this.world.clearCells(this.occupiedIndices, this);
		this.occupiedIndices = [];
		this.registerGridPresence();
	}
	/**
	 *
	 * @param {number} index
	 */
	setWorldCell(index) {
		const current = this.world.setGridCell(index, this);
		if (!current) {
			this.occupiedIndices.push(index);
		}

		return t;
	}

	// x:160, y:368.55 w:32 h:48 -0.5 0.5
	// x:144, y:0 w:16 h:688
	// x:160, y:416 w:128 h:16

	checkAndResolveCollisions() {
		// 1. Broad-phase
		// Gather ALL obstacles hidden inside the swept box zone
		const obstacles = this.getEntitiesInSweptBox();
		let g = false;
		for (const o of obstacles) {
			g = o.type === 'Pin';
			// obstacles.reverse();
			if (g) {
				console.log(obstacles);
				console.log(this.x, this.y, this.w, this.h, this.vx, this.vy);
				console.log(obstacles[0].x, obstacles[0].y, obstacles[0].w, obstacles[0].h);
				// console.log(obstacles[1].x, obstacles[1].y, obstacles[1].w, obstacles[1].h);
			}
		}
		if (g) {
			console.log('check');
		}

		let earliestCollision = null;
		let simultaneousCollisions = [];

		// 2. Narrow-phase verification loop over the gathered obstacles
		// Loop through all gathered obstacles to find the true first impact
		for (let i = 0; i < obstacles.length; i++) {
			const obstacle = obstacles[i];
			// Run your precise check (e.g., Swept AABB or SAT)
			const hitData = this.preciseSweptCheck(this, obstacle);

			if (hitData.hasCollided) {
				// Absolute value adjustment to treat -0 and 0 as identical
				const hitTime = Math.abs(hitData.time);
				hitData.time = hitTime;

				if (!earliestCollision || hitTime < earliestCollision.time) {
					earliestCollision = hitData;
					simultaneousCollisions = [hitData]; // Reset list with the new earliest
				} else if (earliestCollision && Math.abs(hitTime - earliestCollision.time) < 0.0001) {
					// If another hit happens at the EXACT same time, save it too!
					simultaneousCollisions.push(hitData);
				}
			}
		}

		// 3. Resolve position
		// --- RESOLUTION PHASE ---
		if (earliestCollision) {
			// If we have multiple hits at the exact same time, merge their axes!
			if (simultaneousCollisions.length > 1) {
				for (let j = 1; j < simultaneousCollisions.length; j++) {
					if (simultaneousCollisions[j].normalX !== 0) earliestCollision.normalX = simultaneousCollisions[j].normalX;
					if (simultaneousCollisions[j].normalY !== 0) earliestCollision.normalY = simultaneousCollisions[j].normalY;
				}
			}
			if (g) {
				console.log(earliestCollision);
			}
			// Now resolve using the combined wall + floor signals
			this.resolveCollision(earliestCollision);

			// // Resolve only the true earliest collision (snapping, sliding, etc.)
			// this.resolveCollision(earliestCollision);
			// this.vx = 0;
			// this.vy = 0;
			// this.isStatic = true;
		} else {
			// Safe! No precise collisions found across any grid spots
			this.applyVelocity();
			this.applyMove();
		}
	}
	getEntitiesInSweptBox() {
		// 1. Calculate the massive bounding area covering the entity's start to finish path
		const corners = this.getSweepBox();
		// 2. Advance the frame ID tracker for this specific search query
		this.currentFrameId++;

		// Create an array to hold all unique obstacles found
		const discoveredObstacles = [];

		// 3. Scan the grid using our uniform API method
		this.world.forEachIndexInBounds(corners, (index) => {
			const entity = this.world.grid[index];

			// Ensure it's a valid obstacle and not the current entity
			if (entity && entity !== this) {
				// O(1) Check: Have we seen this entity during THIS specific query?
				if (entity._lastSearchId !== this.currentFrameId) {
					// Stamp it with the current frame ID so we don't count it again
					entity._lastSearchId = this.currentFrameId;

					discoveredObstacles.push(entity); // Collect it!
				}
			}
		});

		// Return the complete list of unique obstacles for verification
		return discoveredObstacles;
	}

	overlap(entity, obstacle) {
		// Objects to store the results
		const result = {
			hasCollided: false,
			time: 1.0, // Default to 1.0 (no collision, full movement allowed)
			normalX: 0, // Direction of the hit on X axis (-1 = Left, 1 = Right)
			normalY: 0, // Direction of the hit on Y axis (-1 = Top, 1 = Bottom)
		};
		// If the entity isn't moving, they can't collide mid-frame via swept check
		if (entity.vx === 0 && entity.vy === 0) {
			return result;
		}

		// --- ADD THIS CRITICAL OVERLAP CHECK FIRST ---
		const isOverlapping =
			entity.x < obstacle.x + obstacle.w &&
			entity.x + entity.w > obstacle.x &&
			entity.y < obstacle.y + obstacle.h &&
			entity.y + entity.h > obstacle.y;

		if (isOverlapping) {
			// console.log('yes');
			// Find which axis has the shallowest penetration to determine the normal
			const overlapX = Math.min(entity.x + entity.w - obstacle.x, obstacle.x + obstacle.w - entity.x);
			const overlapY = Math.min(entity.y + entity.h - obstacle.y, obstacle.y + obstacle.h - entity.y);

			result.hasCollided = true;
			result.time = 0.0; // Hit happened immediately at the start of the frame!

			if (overlapX < overlapY) {
				result.normalX = entity.x + entity.w / 2 < obstacle.x + obstacle.w / 2 ? -1 : 1;
			} else {
				result.normalY = entity.y + entity.h / 2 < obstacle.y + obstacle.h / 2 ? -1 : 1;
			}
		}
		return result;
	}

	preciseSweptCheck(entity, obstacle) {
		const result = this.overlap(entity, obstacle);

		// --- 1. CALCULATE DISTANCES TO INGRESS & EGRESS EDGES ---
		let xInvEntry, yInvEntry;
		let xInvExit, yInvExit;

		// X Axis Distance
		if (entity.vx > 0) {
			xInvEntry = obstacle.x - (entity.x + entity.w);
			xInvExit = obstacle.x + obstacle.w - entity.x;
		} else {
			xInvEntry = obstacle.x + obstacle.w - entity.x;
			xInvExit = obstacle.x - (entity.x + entity.w);
		}

		// Y Axis Distance
		if (entity.vy > 0) {
			yInvEntry = obstacle.y - (entity.y + entity.h);
			yInvExit = obstacle.y + obstacle.h - entity.y;
		} else {
			yInvEntry = obstacle.y + obstacle.h - entity.y;
			yInvExit = obstacle.y - (entity.y + entity.h);
		}

		// --- 2. CALCULATE TIME OF IMPACT FOR EACH AXIS ---
		let xEntry, yEntry;
		let xExit, yExit;

		// X Time
		if (entity.vx === 0) {
			xEntry = -Infinity;
			xExit = Infinity;
		} else {
			xEntry = xInvEntry / entity.vx;
			xExit = xInvExit / entity.vx;
		}

		// Y Time
		if (entity.vy === 0) {
			yEntry = -Infinity;
			yExit = Infinity;
		} else {
			yEntry = yInvEntry / entity.vy;
			yExit = yInvExit / entity.vy;
			if (isNaN(yEntry)) {
				console.log(yEntry, yInvEntry, entity.vy);
				throw new Error('yEntry isNaN');
			}
		}

		// --- 3. FIND THE OVERALL ENTRY AND EXIT TIMES ---
		// The true entry time is the LATEST of the individual axis entry times
		const entryTime = Math.max(xEntry, yEntry);
		if (isNaN(entryTime)) {
			console.log(entryTime, xEntry, yEntry);
			throw new Error('entryTime isNaN');
		}
		// The true exit time is the EARLIEST of the individual axis exit times
		const exitTime = Math.min(xExit, yExit);

		// --- 4. DETERMINE IF A COLLISION ACTUALLY HAPPEND ---
		// A collision only happens if:
		// 1. Entry happened before Exit (the paths overlapped)
		// 2. Both entry axes are greater than 0 (hit happens in the future)
		// 3. Entry time is less than 1.0 (hit happens during THIS frame)
		if (entryTime > exitTime || (xEntry < 0 && yEntry < 0) || xEntry > 1.0 || yEntry > 1.0) {
			return result; // No collision
		}

		// --- 5. CALCULATE SURFACE NORMALS ---
		// If xEntry happened after yEntry, the collision occurred horizontally (hit a wall)
		if (xEntry > yEntry) {
			if (xInvEntry < 0) {
				result.normalX = 1.0; // Hit left side of entity (obstacle is on left)
				result.normalY = 0.0;
			} else {
				result.normalX = -1.0; // Hit right side of entity (obstacle is on right)
				result.normalY = 0.0;
			}
		} else {
			// Otherwise, the collision occurred vertically (hit floor/ceiling)
			if (yInvEntry < 0) {
				result.normalX = 0.0;
				result.normalY = 1.0; // Hit top of entity (obstacle is above)
			} else {
				result.normalX = 0.0;
				result.normalY = -1.0; // Hit bottom of entity (obstacle is below / floor)
			}
		}

		result.hasCollided = true;
		result.time = entryTime;
		return result;
	}
	resolveCollision(collision) {
		// 1. Advance the entity's position to the exact pixel where the hit happens
		// We subtract a microscopic fraction (e.g., 0.01) to keep them from perfectly nesting inside the tile boundary
		const safetyBuffer = 0.1;
		const timeToImpact = Math.max(0, collision.time - safetyBuffer);

		this.x += this.vx * timeToImpact;
		this.y += this.vy * timeToImpact;
		// return;
		// 2. Calculate how much time is left in this frame tick
		let remainingTime = 1.0 - collision.time;
		if (remainingTime <= 0) {
			this.applyMove();

			return;
		}
		// console.log(remainingTime);

		// 3. DEFLECT VELOCITY: Zero out the axis that hit the wall/floor
		if (collision.normalX !== 0) {
			this.vx = 0; // Crashed horizontally into a wall -> stop X velocity
		}

		if (collision.normalY !== 0) {
			this.vy = 0; // Crashed vertically into floor/ceiling -> stop Y velocity

			// If the normal is pointing UP (-1), it means the ground pushed up against the entity
			if (collision.normalY === -1) {
				this.isGrounded = true;
			}
		}

		// 4. Slide the entity along the unobstructed axis for the remainder of the frame
		this.x += this.vx * remainingTime;
		this.y += this.vy * remainingTime;
		this.applyMove();
	}
}
