// @ts-nocheck
import Container from './container';

// https://leothelegion.net/2023/10/22/creating-a-falling-sand-simulator/
export default class Element {
	constructor(game, initArea) {
		this.game = game;
		this.container = new Container(this, initArea);
		this.particles = this.container.getParticles();

		this.platforms = [
			{ x: 50, y: 220, w: 10, h: 270 },
			{ x: 200, y: 220, w: 10, h: 270 },
			{ x: 0, y: 0, w: 10, h: 500 },
			{ x: 490, y: 0, w: 10, h: 500 },
			{ x: 0, y: 490, w: 500, h: 10 },
			{ x: 60, y: 460, w: 140, h: 30 },
			{ x: 120, y: 410, w: 80, h: 50 },
			{ x: 200, y: 430, w: 290, h: 60 },
		];
		this.obstacles = [{ x: 260, y: 360, w: 80, h: 60 }];
		this.area = {
			x: 0,
			y: 0,
			w: 0,
			h: 0,
			rows: 0,
			cols: 0,
		};
		this.particleSize = 5;
		this.allParticles = [];
		this.particles = [];
		this.nextParticles = [];
		this.particleInstances = [];
		this.grid = [];
		this.initialized = false;
		this.startSimulation = false;
		this.show = true;
		this.showd = 0;
		this.cachedParticlesArea = null;
		this.dispersionRate = 1000;
	}

	drawBlocks() {
		P5.fill(255, 255, 0);
		this.platforms.forEach((p) => {
			const { x, y, w, h } = p;
			P5.rect(x, y, w, h);
		});
		P5.fill(0, 255, 0);
		this.obstacles.forEach((p) => {
			const { x, y, w, h } = p;
			P5.rect(x, y, w, h);
		});
	}
	drawParticles() {
		P5.fill(0, 0, 255);
		this.particles.forEach((p) => {
			const { x, y } = p;
			P5.square(x, y, this.particleSize);
		});
	}
	drawArea() {
		P5.fill(255, 0, 0, 0.2);
		const { x, y, w, h } = this.area;
		P5.rect(x, y, w, h);
	}

	draw() {
		P5.background(0);
		this.drawBlocks();
		this.drawArea();
		this.drawParticles();
		this.render();
	}

	render(scale = this.particleSize) {
		if (!this.initialized) return;
		// scale = size of each particle pixel
		// Clear the visible screen canvas before drawing
		// ctx.clearRect(0, 0, this.width * scale, this.height * scale);
		P5.ctx.save();
		P5.ctx.translate(this.area.x, this.area.y);
		// Loop through the 1D grid
		const cols = Math.floor(this.area.w / this.particleSize);
		for (let index = 0; index < this.grid.length; index++) {
			const p = this.grid[index];
			// Reverse the 1D formula to get 2D drawing coordinates
			const x = index % cols;
			const y = Math.floor(index / cols);
			// If there's a particle in this cell, draw it
			if (p && p !== 1) {
				// Set the color (e.g., '#00f' for water, '#f00' for lava)
				// ctx.fillStyle = p.color || 'rgb(224, 176, 52)';
				// P5.fill(224, 176, 52);
				p.draw(P5);
				P5.fill(0, 0, 0);

				// // Draw the particle
				P5.square(x * scale, y * scale, scale);
				// P5.square(x * scale, y * scale, scale);
				// } else {
				// 	P5.fill(250, 250, 250);

				// 	// Draw the particle
				// 	// P5.square(x * scale, y * scale, scale);
				// 	P5.square(x * scale, y * scale, scale);
			}
		}
		P5.ctx.restore();
		this.show = false;
	}

	update(timestamp) {
		if (!this.initialized) return;
		this.fillGrid();
		this.simulateFrame();
	}
	getParticlesArea() {
		if (this.cachedParticlesArea) return this.cachedParticlesArea;
		let top = 500;
		let right = 0;
		let bottom = 0;
		let left = 500;
		this.particles.forEach((p) => {
			top = Math.min(top, p.y);
			right = Math.max(right, p.x);
			left = Math.min(left, p.x);
		});
		this.cachedParticlesArea = { top, right, bottom, left };
		return this.cachedParticlesArea;
	}
	setArea() {
		let { top, right, bottom, left } = this.getParticlesArea();
		right += this.particleSize;
		const e1 = this.getBottomEdges(left, top);
		const e2 = this.getBottomEdges(right, top);
		bottom = Math.max(e1.b, e2.b);
		right = Math.max(e1.r, e2.r);
		left = Math.min(e1.l, e2.l);
		this.area.x = Math.max(0, left - 1);
		this.area.y = Math.max(0, top - 1);
		this.area.w = Math.min(500, right + 1 - left);
		this.area.h = Math.min(500, bottom + 1 - top);
		const rows = Math.floor(this.area.h / this.particleSize) + 1;
		const cols = Math.floor(this.area.w / this.particleSize) + 1;
		this.area.w = cols * this.particleSize;
		this.area.h = rows * this.particleSize;
		this.area.rows = rows;
		this.area.cols = cols;
	}
	resetGrid() {
		this.setArea();
		this.grid = [];

		const { rows, cols } = this.area;
		for (let i = 0; i < rows; i++) {
			for (let j = 0; j < cols; j++) {
				const x = this.area.x + j * this.particleSize;
				const y = this.area.y + i * this.particleSize;
				if (this.colide(x, y)) {
					this.grid.push(0);
				} else {
					this.grid.push(1);
				}
			}
		}
		// console.log(this.grid);
		// console.log(this.particleInstances);
	}

	initGrid() {
		this.resetGrid();

		this.initialized = true;
		console.log(this.grid);
	}
	fillGrid() {
		if (this.startSimulation) return;
		this.particles.push(...this.nextParticles);
		// console.log(this.particles.length);
		this.nextParticles = [];
		for (const p of this.particles) {
			// console.log('yes!!!');
			this.addParticleToGrid(p);
		}
		this.particles = [];
	}
	addParticle() {}

	addParticleToGrid(p) {
		const targetX = Math.floor((p.x - this.area.x) / 5);
		const targetY = Math.floor((p.y - this.area.y) / 5);

		// 1. If the primary spot is free, take it
		const index = targetY * this.area.cols + targetX;
		if (this.grid[index] === 1) {
			this.grid[index] = new Particle(this, index);
			this.particleInstances.push(this.grid[index]);
			return;
		}

		// 2. If blocked, search nearby (Stacking/Displacement using Jiggle/Settle Strategy)
		// Randomize horizontal search order to avoid stacking bias
		const coinFlip = Math.random() > 0.5;
		const side1 = coinFlip ? -1 : 1;
		const side2 = coinFlip ? 1 : -1;

		const jiggleOffsets = [
			{ dx: side1, dy: 0 },
			{ dx: side2, dy: 0 }, // Check sides first (slide off)
			{ dx: side1, dy: -1 },
			{ dx: side2, dy: -1 }, // Diagonal upper pockets
			{ dx: 0, dy: -1 }, // Directly above (last resort)
		];

		for (let offset of jiggleOffsets) {
			let checkX = targetX + offset.dx;
			let checkY = targetY + offset.dy;

			// Bounds Check
			if (checkX >= 0 && checkX < this.area.cols && checkY >= 0 && checkY < this.area.rows) {
				const checkIndex = checkY * this.area.cols + checkX;
				if (this.grid[checkIndex] === 1) {
					this.grid[checkIndex] = new Particle(this, checkIndex);
					this.particleInstances.push(this.grid[checkIndex]);
					return;
				}
			}
		}
		if (this.showd++ < 5) {
			console.log(index);

			console.log(p);
		}
		// 3. If still blocked, the particle is "lost" or you can delete it
		// to prevent memory leaks/overflow.
		this.nextParticles.push(p);
	}

	add(x, y) {
		if (this.startSimulation) return;
		console.log('add', x, y);
		console.time('MyMethod');

		this.allParticles.push({ x, y });
		this.particles = [...this.allParticles];
		this.initGrid();
		console.timeEnd('MyMethod');
	}
	getBottomEdges(x, y) {
		let x1 = x + this.particleSize * 2;
		let x2 = x - this.particleSize * 2;
		let y1 = y;
		let y2 = y;

		({ x: x1, y: y1 } = walk.call(this, x1, y1, 1));
		({ x: x2, y: y2 } = walk.call(this, x2, y2, -1));
		// ({ x2, y2 } = walk(x2, y2, -1));

		function walk(x, y, dir) {
			let s = 0;
			while (++s < 10000) {
				// console.log(s + ' while', x, y);
				if (this.colide(x, y + 1)) {
					if (this.colide(x + dir, y)) {
						return { x, y };
					} else {
						x += dir;
					}
				} else {
					++y;
				}
			}
		}

		return {
			b: Math.max(y1, y2),
			r: Math.max(x1, x2),
			l: Math.min(x1, x2),
		};
	}
	colide(x1, y1) {
		if (x1 < 0 || y1 < 0 || x1 > 500 || y1 > 500) return true;
		for (const block of this.platforms) {
			const { x, y, w, h } = block;
			if (x <= x1 && x + w >= x1 && y <= y1 && y + h >= y1) return true;
		}
		return false;
	}
	simulateFrame() {
		if (!this.startSimulation) return;
		// === STEP 1: Copy this.particles to activeParticles ===
		// We sort bottom-up during the copy phase to preserve correct falling physics
		const activeParticles = [...this.particleInstances].sort((a, b) => b.y - a.y);
		// console.log(activeParticles);

		// Clear your master tracking list so we can rebuild it with fresh positions in Step 4
		this.particleInstances = [];

		// // === STEP 2: Reset this.grid to all empty spaces ===
		// this.grid.fill(1);

		// // === STEP 3: Get updated obstacles and fill the grid with nulls ===
		// // Assuming 'this.getObstacles()' returns an array of coordinates: [{x: 0, y: 10}, ...]
		// const currentObstacles = this.getObstacles();
		// for (let i = 0; i < currentObstacles.length; i++) {
		// 	const obs = currentObstacles[i];
		// 	if (obs.x >= 0 && obs.x < this.width && obs.y >= 0 && obs.y < this.height) {
		// 		const index = obs.y * this.width + obs.x;
		// 		this.grid[index] = null; // Mark cell as a solid obstacle
		// 	}
		// }
		this.resetGrid();

		// === STEP 4: Loop through activeParticles, run physics, and save ===
		for (let i = 0; i < activeParticles.length; i++) {
			const p = activeParticles[i];

			// Run physics (this function mutates p.x and p.y if it finds an empty '1' spot)
			this.updateParticlePhysics(p, p.j, p.i);

			// Save the particle back to your primary tracked list
			this.particleInstances.push(p);
		}
	}

	updateParticlePhysics(p, x, y) {
		const belowY = y + 1;

		// 1. Bucket/Floor boundary check
		if (belowY >= this.area.rows) {
			this.lockParticle(p); // Re-occupy its current spot
			return;
		}

		// 2. Try falling straight down (Must be an empty spot, which is 1)
		const downIndex = belowY * this.area.cols + x;
		if (this.grid[downIndex] === 1) {
			this.moveParticle(p, downIndex);
			return;
		}

		// 3. Diagonal Stacking Strategy (Slide off blocks or other particles)
		const coinFlip = Math.random() > 0.5;
		const side1 = coinFlip ? -1 : 1;
		const side2 = coinFlip ? 1 : -1;

		if (this.tryMoveTo(p, x + side1, belowY)) return;
		if (this.tryMoveTo(p, x + side2, belowY)) return;

		// 4. Liquid Horizontal Spreading
		// If it cannot fall or slide down, it attempts to spread sideways
		// If it's a liquid with a dispersion rate, execute fast flow
		if (this.dispersionRate > 0) {
			const coinFlip = Math.random() > 0.5;
			const dir1 = coinFlip ? -1 : 1; // Left or Right
			const dir2 = coinFlip ? 1 : -1; // Opposite direction

			// Try spreading out in both directions sequentially
			if (this.tryLiquidSpread(p, x, y, dir1)) return;
			if (this.tryLiquidSpread(p, x, y, dir2)) return;
		}

		// 5. Nowhere to go, stay in its current spot
		this.lockParticle(p, x, y);
	}

	// Helper to validate and execute diagonal sliding steps into empty cells
	tryMoveTo(p, targetX, targetY) {
		// Horizontal bounds checking
		if (targetX >= 0 && targetX < this.area.cols) {
			const targetIndex = targetY * this.area.cols + targetX;

			// Target cell must be an empty spot (1)
			if (this.grid[targetIndex] === 1) {
				this.moveParticle(p, targetIndex);
				return true;
			}
		}
		return false;
	}

	tryLiquidSpread(p, startX, currentY, direction) {
		let furthestValidX = startX;

		const startIndex = currentY * this.area.cols + startX;
		let dx = 0;
		// Scan outward up to the liquid's dispersion rate limit
		for (let i = 0; i < this.dispersionRate; i++) {
			dx += direction;
			const checkX = startX + dx;
			// Wall check
			if (checkX < 0 || checkX >= this.area.cols) break;
			const index = startIndex + dx;

			// Path check: must be open air (1) to keep moving forward
			if (this.grid[index] === 1) {
				furthestValidX = checkX;
			} else {
				// Hit a particle, wall, or platform (null) -> stop scanning outward
				break;
			}
		}

		// If we found an open space further along the line, slide into it
		if (furthestValidX !== startX) {
			p.x = furthestValidX;
			p.y = currentY;

			const finalIndex = currentY * this.area.cols + furthestValidX;

			this.moveParticle(p, finalIndex);
			return true;
		}

		return false;
	}

	moveParticle(p, nextIndex) {
		p.index = nextIndex;
		this.grid[nextIndex] = p; // Place particle in its new home
	}

	lockParticle(p) {
		this.grid[p.index] = p; // Keep particle in its old home
	}
}
