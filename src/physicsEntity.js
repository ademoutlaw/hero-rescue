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
		this._vx = 0; // Horizontal velocity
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
	// get vx() {
	// 	return this._vx;
	// }
	// set vx(value) {
	// 	// console.error('vx', value);
	// 	this._vx = value / 10;
	// }
	/**
	 *
	 * @param {{x:number,y:number,w:number,h:number, rotation?:number, cx:number|null, cy:number|null}} data
	 */
	init({ x, y, w, h, rotation = 0, cx = null, cy = null }) {
		const halfW = w / 2;
		const halfH = h / 2;

		const _cx = cx ?? x + halfW;
		const _cy = cy ?? y + halfH;

		const _x = cx === null ? -halfW : x;
		const _y = cy === null ? -halfH : y;

		const _w = cx === null ? halfW : w;
		const _h = cy === null ? halfH : h;
		this.occupiedIndices = [];
		super.init({ x: _x, y: _y, w: _w, h: _h, rotation, cx: _cx, cy: _cy });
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
			this.vy += 0.1; // Gravity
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
	/**
	 *
	 * @param {Entity} obstacle
	 */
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

	/**
	 *
	 * @param {number} timestamp
	 */
	update(timestamp) {
		if (this.isStatic) return;

		// 1. Apply Gravity and other stuffs to the velocity
		this.updateVelocity(timestamp);
		// there is no change will happen
		if (this.vx === 0 && this.vy === 0 && this.angularVelocity === 0) {
			return;
		}
		this.checkAndResolveCollisions();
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

	getSweepBox() {
		// 1. Get corners for both positions
		const corners1 = this.getVertices(); // The 4 rotated {x, y} points
		const corners2 = this.getFutureVertices(); // The 4 rotated {x, y} points

		return corners1.concat(corners2);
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
		/**
		 * @type {CollisionData[]}
		 */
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
			this.applyVelocity(0);
			this.applyMove();
		}
	}
	getEntitiesInSweptBox() {
		// 1. Calculate the massive bounding area covering the entity's start to finish path
		const corners = this.getSweepBox();
		// 2. Advance the frame ID tracker for this specific search query
		this.currentFrameId++;

		// Create an array to hold all unique obstacles found
		/**
		 * @type {Entity[]}
		 */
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

	/**
	 *
	 * @param {PhysicsEntity} entity
	 * @param {Entity} obstacle
	 * @returns {CollisionData}
	 */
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
	/**
	 *
	 * @param {PhysicsEntity} entity
	 * @param {Entity} obstacle
	 * @returns
	 */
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
	/**
	 *
	 * @param {CollisionData} collision
	 * @returns
	 */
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
