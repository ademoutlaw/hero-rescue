import GameEntity from './gameEntity.js';
/**
 * @typedef {import('./world.js').default} World
 */

let test = 0;
export default class Player extends GameEntity {
	/**
	 *
	 * @param {World} world
	 */
	constructor(world) {
		super(world);
		this.type = 'Player';
		// this.game = game;
		// this.x = 166;
		// this.y = 163;
		// // this.w = 48;
		// this.w = 32;
		// // this.h = 60;
		// this.h = 48;
		// this.image = new Image();
		// this.image.src = './help-the-hero/img/captin.png';
		// this.spriteWidth = 64;
		// this.spriteHeight = 48;
		// this.spriteIndex = 5;
		// this.frame = 0;
		// this.frameStartAt = null;
		// this.frameDuration = 96;
		// this.frameRate = 5;

		// this.velocity = {
		// 	x: 0,
		// 	y: 0,
		// };
		// this.steer = {
		// 	x: 0,
		// 	y: 0,
		// };
		// this.down = false;
		// this.dir = 'right';
		// this.ax = 0;
		// this.ay = 0;
	}
	/**
	 *
	 * @param {{x:number, y:null}} param0
	 */
	init({ x, y }) {
		super.init({ x, y, name: 'player' });
		// this.isStatic = true;
		// super.init(x, y, 32, 48, 0, 0, 0);
		// this.sprite.init('player');
		// this.occupiedIndices = [];
		// this.registerGridPresence();
	}
	draw(ctx) {
		super.draw(ctx);
		ctx.fillStyle = 'rgba(0,255,255,0.5)';
		ctx.fillRect(this.x, this.y, this.w, this.h);
	}
	// update() {
	// 	console.log(this.isStatic);
	// }
	// /**
	//  *
	//  * @param {CanvasRenderingContext2D} ctx
	//  */
	// draw(ctx) {
	// 	// ctx.fillStyle = 'rgba(0,255,255,0.5)';
	// 	// ctx.fillRect(this.x, this.y, this.w, this.h);
	// 	if (!this.image) return;
	// 	const cropBox = {
	// 		x: this.frame * this.spriteWidth,
	// 		y: this.spriteIndex * this.spriteHeight,
	// 		w: this.spriteWidth,
	// 		h: this.spriteHeight,
	// 	};
	// 	const drawBox = {
	// 		x: this.x + this.margin.x,
	// 		y: this.y + this.margin.y,
	// 		w: this.w + this.margin.w,
	// 		h: this.h + this.margin.h,
	// 	};
	// 	ctx.drawImage(this.image, cropBox.x, cropBox.y, cropBox.w, cropBox.h, drawBox.x, drawBox.y, drawBox.w, drawBox.h);
	// }
	// update(timestamp) {
	// 	if (!this.frameStartAt) {
	// 		this.frameStartAt = timestamp;
	// 	}
	// 	this.followPath();
	// 	// this.checkObstacles();

	// 	// this.constrainVelocity();
	// 	this.checkCollision();
	// 	this.applyVelocity();
	// 	this.updateAnimation(timestamp);
	// }
	// followPath() {
	// 	// this.steer = this.game.path.steer(this);

	// 	this.velocity.y += 0.5;
	// 	// console.log('h');
	// 	// this.velocity.y = 0;
	// 	// if (this.down) {
	// 	// 	console.log(this.y);
	// 	// 	this.down = false;
	// 	// }
	// 	// if (test++ < 15) {
	// 	// 	console.log(this.velocity, this.x, this.y);
	// 	// }
	// 	// this.velocity.y = 5;
	// }
	// constrainVelocity() {
	// 	return;
	// 	const { x: vx, y: vy } = this.steer;
	// 	if (vx === 0) {
	// 		this.ax = 0;
	// 	} else if (vx < 0) {
	// 		if (this.velocity.x < 0) {
	// 			this.ax += 0.2;
	// 		} else {
	// 			this.ax = 1;
	// 		}
	// 	} else {
	// 		if (this.velocity.x > 0) {
	// 			this.ax += 0.2;
	// 		} else {
	// 			this.ax = 1;
	// 		}
	// 	}
	// 	if (vy === 0) {
	// 		this.ay = 0;
	// 	} else if (vy < 0) {
	// 		if (this.velocity.y < 0) {
	// 			this.ay += 0.2;
	// 		} else {
	// 			this.ay = 1;
	// 		}
	// 	} else {
	// 		if (this.velocity.y > 0) {
	// 			this.ay += 0.2;
	// 		} else {
	// 			this.ay = 1;
	// 		}
	// 	}
	// 	const ax = Math.min(3, this.ax);
	// 	const ay = Math.min(30, this.ay);
	// 	this.velocity.x = Math.min(ax, Math.max(-ax, vx));
	// 	this.velocity.y = Math.min(ay, Math.max(-ay, vy));
	// }
	// applyVelocity() {
	// 	this.x += this.velocity.x;
	// 	this.y += this.velocity.y;
	// }
	// updateAnimation(timestamp) {
	// 	const lastIndex = this.spriteIndex;
	// 	this.dir = this.velocity.x === 0 ? this.dir : this.velocity.x < 0 ? 'left' : 'right';
	// 	const offsetIndex = this.dir === 'right' ? 0 : 4;
	// 	if (this.velocity.y < 0) {
	// 		//jump left
	// 		this.spriteIndex = offsetIndex + 2; //6
	// 		this.frameRate = 3;
	// 	} else if (this.velocity.y > 0) {
	// 		//fall left
	// 		this.spriteIndex = offsetIndex + 3; //7
	// 		this.frameRate = 1;
	// 	} else {
	// 		// run left

	// 		this.spriteIndex = this.velocity.x === 0 ? offsetIndex : offsetIndex + 1; //5
	// 		this.frameRate = this.velocity.x === 0 ? 5 : 6;
	// 	}

	// 	if (lastIndex !== this.spriteIndex) {
	// 		this.frame = 0;
	// 	}

	// 	this.updateFrame(timestamp);
	// }
	// updateFrame(timestamp) {
	// 	let elapsedTime = timestamp - this.frameStartAt;
	// 	while (elapsedTime >= this.frameDuration) {
	// 		this.frame = (this.frame + 1) % this.frameRate;
	// 		elapsedTime -= this.frameDuration;
	// 		this.frameStartAt = timestamp;
	// 	}
	// }
	// checkObstacles() {
	// 	if (this.steer.x === 0 && this.steer.y === 0) {
	// 		return this.game.nextLevel();
	// 	}
	// }
	// checkCollision() {
	// 	const blockY = this.game.colideY(this);
	// 	if (blockY) {
	// 		this.velocity.y = 0;
	// 	}
	// 	const blockX = this.game.colideX(this);
	// 	if (blockX) {
	// 		this.velocity.x = 0;
	// 	}

	// 	// for (const block of this.game.collisionBlocks) {
	// 	// 	if (block.colideY(this)) {
	// 	// 		// this.y += Math.sign(this.velocity.y) * 0.1;
	// 	// 		this.velocity.y = 0;
	// 	// 		block.color = 'green';
	// 	// 		break;
	// 	// 	}
	// 	// 	// else if (vertical) {
	// 	// 	// 	if (this.velocity.x < 0) {
	// 	// 	// 		this.spriteIndex = 1;
	// 	// 	// 		this.velocity.x = 1;
	// 	// 	// 	} else if (this.velocity.x > 0) {
	// 	// 	// 		this.spriteIndex = 5;
	// 	// 	// 		this.velocity.x = -1;
	// 	// 	// 	}
	// 	// 	// 	break;
	// 	// 	// }
	// 	// }
	// 	// for (const block of this.game.collisionBlocks) {
	// 	// 	if (block.colideX(this)) {
	// 	// 		// this.y += Math.sign(this.velocity.y) * 0.1;
	// 	// 		this.velocity.x = 0;
	// 	// 		block.color = 'orange';
	// 	// 		break;
	// 	// 	}
	// 	// 	// else if (vertical) {
	// 	// 	// 	if (this.velocity.x < 0) {
	// 	// 	// 		this.spriteIndex = 1;
	// 	// 	// 		this.velocity.x = 1;
	// 	// 	// 	} else if (this.velocity.x > 0) {
	// 	// 	// 		this.spriteIndex = 5;
	// 	// 	// 		this.velocity.x = -1;
	// 	// 	// 	}
	// 	// 	// 	break;
	// 	// 	// }
	// 	// }
	// }
}
