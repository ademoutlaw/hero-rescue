/**
 *
 * @typedef {import("./gameEntity").default} GameEntity
 */

export default class Sprite {
	// constructor(config) {
	// 	this.sheet = config.sheet; // The Image object
	// 	this.frameW = config.frameW; // e.g., 32
	// 	this.frameH = config.frameH; // e.g., 32
	// 	this.animations = config.animations; // { idle: {row: 0, frames: 4}, ... }

	// 	this.currentFrame = 0;
	// 	this.tick = 0;
	// 	this.speed = config.speed || 6; // Ticks per frame
	// 	this.margin = {
	// 		x: -46,
	// 		y: -32,
	// 		w: 92,
	// 		h: 52,
	// 	};
	// }
	/**
	 *
	 * @param {GameEntity} entity
	 */
	constructor(entity) {
		this.entity = entity; // Can be null for shared/static master sprites
		this.inisialized = false;
		this.tick = 0;
		this.lastAnimName = 'idle';

		console.log(this);
	}
	/**
	 *
	 * @param {string} name
	 * @returns
	 */
	init(name) {
		const asset = this.entity.world?.assets?.[name];
		if (!asset) return;
		this.bl = 'dd';
		this.sheet = asset.img;
		this.config = asset.config;
		this.frameW = this.config.frameW;
		this.frameH = this.config.frameH;
		this.animations = this.config.animations;
		this.speed = this.config.speed || 6;
		this.margin = this.config.margin || {
			x: -46,
			y: -32,
			w: 92,
			h: 52,
		};
		this.tick = 0;
		this.inisialized = true;
		this.lastAnimName = 'idle';
	}
	isLeft() {
		return this.lastAnimName.includes('Left');
	}
	/**
	 *
	 * @param {GameEntity} ent
	 * @returns
	 */

	getAnimationName(ent) {
		this.tick++;
		if (ent.type === 'rock') return 'spinning';
		if (ent.vy < 0) return !this.isLeft() ? 'jump' : 'jumpLeft';
		if (ent.vy > 0) return !this.isLeft() ? 'fall' : 'fallLeft';
		if (Math.abs(ent.vx) > 0.1) return ent.vx > 0.1 ? 'run' : 'runLeft';
		return this.isLeft() ? 'idleLeft' : 'idle';
	}

	/**
	 * @param {CanvasRenderingContext2D} ctx
	 * @param {number} offset - Optional animation frame offset
	 */
	draw(ctx, offset = 0) {
		if (!this.inisialized) return;
		// console.log(1);

		// @ts-ignore
		if (this.entity.facing === -1) {
			this.flippedDraw(ctx, offset);
		} else {
			this.unflippedDraw(ctx, offset);
		}
	}
	/**
	 *
	 * @param {*} ctx
	 * @param {*} offset
	 */
	flippedDraw(ctx, offset) {
		// ctx.save();
		// ctx.translate(ent.x + this.frameW / 2, ent.y + this.frameH / 2);
		// ctx.scale(-1, 1);
		// ctx.drawImage(
		// 	this.sheet,
		// 	frameIndex * this.frameW,
		// 	anim.row * this.frameH,
		// 	this.frameW,
		// 	this.frameH,
		// 	-this.frameW / 2,
		// 	-this.frameH / 2,
		// 	this.frameW,
		// 	this.frameH,
		// );
		// ctx.restore();
	}
	/**
	 *
	 * @param {CanvasRenderingContext2D} ctx
	 * @param {*} offset
	 */
	unflippedDraw(ctx, offset) {
		const ent = this.entity;
		const animName = this.getAnimationName(ent);

		this.lastAnimName = animName;
		// console.log(animName);
		const anim = this.animations[animName];

		// Use the explicit offset argument passed into the function
		const tick = this.tick + offset;
		const frameIndex = Math.floor(tick / this.speed) % anim.frames;
		const cropBox = {
			x: frameIndex * this.frameW,
			y: anim.row * this.frameH,
			w: this.frameW,
			h: this.frameH,
		};
		const drawBox = {
			x: this.entity.x + this.margin.x,
			y: this.entity.y + this.margin.y,
			w: this.entity.w + this.margin.w,
			h: this.entity.h + this.margin.h,
		};
		//   ctx.drawImage(
		// 	this.sheet,
		// 	frameIndex * this.frameW,
		// 	anim.row * this.frameH,
		// 	this.frameW,
		// 	this.frameH,
		// 	ent.x,
		// 	ent.y,
		// 	this.frameW,
		// 	this.frameH,
		// );
		ctx.drawImage(this.sheet, cropBox.x, cropBox.y, cropBox.w, cropBox.h, drawBox.x, drawBox.y, drawBox.w, drawBox.h);
	}

	/**
	 *
	 * @param {CanvasRenderingContext2D} ctx
	 * @param {number} x
	 * @param {number} y
	 * @param {string} animationName
	 * @param {number} customTick
	 */
	drawAt(ctx, x, y, animationName, customTick) {
		const anim = this.animations[animationName];
		const frameIndex = Math.floor(customTick / this.speed) % anim.frames;

		ctx.drawImage(
			this.sheet,
			frameIndex * this.frameW,
			anim.row * this.frameH,
			this.frameW,
			this.frameH,
			x,
			y,
			this.frameW,
			this.frameH,
		);
	}
}
