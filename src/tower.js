import Block from './block.js';
import CollisionBlock from './block.js';
import Platform from './platform.js';
import World from './world.js';

const floor = [];
export default class Tower {
	/**
	 *
	 * @param {World} world
	 */
	constructor(world) {
		this.world = world;
		// this.x = 0;
		this.x = 144;
		this.y = 16;
		this.w = 352;
		this.h = 688;
		this.imageIsLoaded = false;
		this.image = new Image();
	}
	initBoundaries() {
		const floor = {
			x: this.x / 16,
			y: this.y / 16 + this.h / 16 - 2,
			w: this.w / 16,
		};
		const leftEdge = {
			x: this.x / 16,
			y: this.y / 16,
			h: this.h / 16,
		};
		const rightEdge = {
			x: this.x / 16 + this.w / 16 - 1,
			y: this.y / 16,
			h: this.h / 16,
		};
		return [new Block(floor), new Block(leftEdge), new Block(rightEdge)];
	}
	// initPlatforms() {
	// 	const { platforms } = this.game.getLevel();
	// 	this.platforms = platforms.map((p) => new Platform(p));
	// }

	/**
	 *
	 * @param {*} level
	 */
	init(level) {
		const { platforms, bricks } = level; //this.world.getLevel();

		this.bakedImage = document.createElement('canvas');
		this.bakedImage.width = this.world.w;
		this.bakedImage.height = this.world.h;
		const ctx = this.bakedImage.getContext('2d');
		if (!ctx) {
			console.error('Unable to get 2D context for bakedImage');
			return;
		}
		const { tower, platform, brick } = this.world.assets;
		console.log(tower, platform, this.world);
		const blocks = this.initBoundaries();
		// draw background
		ctx.drawImage(tower.img, this.x, this.y);
		// draw platforms
		for (const p of platforms) {
			for (let i = 0; i < p.w * 16; i += 16) {
				ctx.drawImage(platform.img, p.x * 16 + i, p.y * 16, 16, 16);
			}
			blocks.push(new Block(p));
		}
		// draw bricks
		for (const b of bricks) {
			for (let i = 0; i < b.w; i += 16) {
				ctx.drawImage(brick.img, b.x + i, b.y, 16, 16);
			}
			blocks.push(new Block(b));
		}
		this.world.initGrid(blocks);
	}

	/**
	 *
	 * @param {CanvasRenderingContext2D} ctx
	 */
	draw(ctx) {
		if (!this.bakedImage) {
			return;
		}
		// ctx.fillStyle = 'rgba(255, 225, 0, 0.5)';
		ctx.drawImage(this.bakedImage, 0, 0);
		// ctx.fillRect(this.x, this.y, this.w, this.h);
		// this.edges.forEach((e) => e.drawForDebug(ctx));
		// this.platforms.forEach((p) => p.draw(ctx));
	}
	// colideY(player) {
	// 	for (const block of [...this.platforms, ...this.edges]) {
	// 		if (block.colideY(player)) return block;
	// 	}
	// 	return null;
	// }
	// colideX(player) {
	// 	for (const block of [...this.platforms, ...this.edges]) {
	// 		if (block.colideX(player)) return block;
	// 	}
	// 	return null;
	// }
}
