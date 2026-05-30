import RotatedEntity from './rotatedEntity.js';

export default class Pin extends RotatedEntity {
	/**
	 *
	 * @param {World} world
	 * @param {string} id
	 * @param {number} x
	 * @param {number} y
	 * @param {number} tall
	 * @param {number} rotation
	 */
	constructor(world, id, x, y, tall, rotation) {
		super(world);
		this.id = id;
		// super(world, x * 16 - 48, y * 16 + 4, Math.max(48, tall * 16) + 32, 8, true);

		const _x = x * 16;
		const _y = y * 16;
		const _w = tall * 16 + 32;
		const _h = 8;
		console.log(x, y, tall);
		console.log(_x, _y, _w, _h);

		this.holderX = -8;
		this.holderY = -8;
		this.holderW = 16;
		this.holderH = 16;

		this.handX = -48;
		this.handY = -16;
		this.handW = 32;
		this.handH = 32;

		this.bodyX = -16;
		this.bodyY = -4;
		this.bodyW = _w - 32;
		this.bodyH = _h;

		this.x = _x - 48;
		this.y = _y + 4;
		this.w = _w;
		this.h = _h;

		this.cx = _x + 8;
		this.cy = _y + 8;

		this.dx = 0;

		// this.px = x * 16;
		// this.py = y * 16;

		// this.tall = Math.max(3, tall);
		// this.dy = 0;
		this.rotation = Math.PI * 0.75;
		this.rotation = rotation;
		this.image = world.assets.pin.img;
		this.duration = 1000;
		this.isOut = false;
		this.isEnd = false;
		this.isFadeOut = false;
		this.startTime = null;
		this.isAxisAligned = true;
		this.type = 'Pin';
		console.log('hello');
		/**
		 * @type {Array<number>}
		 * An array of grid cell indices that this pin currently occupies. Used for efficient cleanup.
		 */
		this.occupiedIndices = [];
		this.initRod({ id: 'pin1' });
	}
	/**
	 *
	 * @param {{id:string}} data
	 */
	initRod({ id }) {
		this.id = id;
		this.init({ x: this.x, y: this.y, w: this.w, h: this.h, rotation: this.rotation, cx: this.cx, cy: this.cy });
		this.count = 0;
		this.occupiedIndices = [];
		this.isAxisAligned = this._checkIsAxisAligned();
		if (this.isAxisAligned) {
			this.registerGridPresence();
		} else {
			this.registerRotatedGridPresence();
		}
	}
	remove() {
		this.isFadeOut = true;
		// this.world.clearCells(this.occupiedIndices, this);
	}

	registerRotatedGridPresence() {
		const corners = this.getVertices(); // The 4 rotated {x, y} points

		if (this.type === 'Pin') {
			console.log(corners);
		}
		// const { minX, minY, maxX, maxY } = this.getAABB(corners);
		this.world.forEachIndexInRotatedQuad(corners, (/** @type {number} */ index) => {
			const t = this.setWorldCell(index);
			// if (t) {
			// 	if (t2) {
			// 		t2 = false;
			// 		console.log('yesss');
			// 		// console.log({ minX, minY, maxX, maxY });
			// 	}
			// }
		});
		// const shapes = this.getVertices(); // The 4 rotated {x, y} points
		// for (const corners of shapes) {
		// 	console.log(corners);
		// 	this.world.forEachIndexInBounds(corners, (index) => {
		// 		const t = this.setWorldCell(index);
		// 		if (t) {
		// 			if (t2) {
		// 				t2 = false;
		// 				console.log('yesss');
		// 				console.log({ minX, minY, maxX, maxY });
		// 			}
		// 		}
		// 	});
		// }
		// // const { minX, minY, maxX, maxY } = this.getAABB(corners);
	}
	/**
	 * Returns the geometric vertex arrays for both separate parts of the compound rod.
	 * @returns {Array<Array<{x: number, y: number}>>} An array containing two sub-arrays of 4 points each.
	 */
	// getVertices() {
	// 	return [
	// 		// Shape 1: The 4 rotated corners of the 32x32 Square Foundation
	// 		this._getRotatedCorners(this.x - 64, this.y - 8, this.squareSize, this.squareSize),

	// 		// Shape 2: The 4 rotated corners of the w x 8 Rectangle Rod Extension
	// 		this._getRotatedCorners(this.x - 32, this.y + 4, this.w, this.rectH),
	// 	];
	// }
	// getVertices() {
	// 	if (this.isAxisAligned) {
	// 		return super.getVertices();
	// 	}
	// 	return [
	// 		this._getRotatedCorners(this.x - 64, this.y - 8, this.squareSize, this.squareSize), // Rotated Square
	// 		this._getRotatedCorners(this.x - 32, this.y + 4, this.w, this.rectH), // Rotated Rectangle
	// 	];
	// }
	/**
	 *
	 * @param {number} index
	 */
	setWorldCell(index) {
		const current = this.world.setGridCell(index, this);
		if (!current) {
			this.occupiedIndices.push(index);
		}
	}
	/**
	 *
	 * @param {CanvasRenderingContext2D} ctx
	 */
	draw(ctx) {
		ctx.save();
		ctx.translate(this.cx, this.cy);
		ctx.rotate(this.rotation);

		ctx.fillStyle = 'white';
		ctx.fillRect(this.holderX, this.holderY, this.holderW, this.holderH);
		// ctx.fillStyle = 'red';
		// ctx.fillRect(-2, -2, 4, 4);

		if (this.isOut) {
			ctx.restore();
			return;
		}

		const bodyX = this.bodyX - this.dx;
		const handX = this.handX - this.dx;
		// const rodY = startY + 4;

		ctx.fillStyle = '#edd48d';
		ctx.fillRect(bodyX, this.bodyY, this.bodyW, this.bodyH);
		ctx.strokeStyle = '#a38e52';
		ctx.strokeRect(bodyX, this.bodyY, this.bodyW, this.bodyH);
		ctx.drawImage(this.image, handX, this.handY, this.handW, this.handH);
		ctx.restore();
		// this.debugDrawAdjustedRod(ctx);
		// this.debugDrawConnectedRod(ctx);
	}

	/**
	 * Visualizes the connected compound rod hitbox from its structural origin
	 * @param {CanvasRenderingContext2D} ctx
	 */
	debugDrawConnectedRod(ctx) {
		const l = 500; //this.occupiedIndices.length;
		for (let i = 0; i < l; i++) {
			const index = this.occupiedIndices[i];

			const squareX = index % this.world.cols;
			const squareY = (index / this.world.cols) | 0;
			ctx.strokeStyle = 'rgba(0, 255, 0, 0.8)'; // Green border for base
			ctx.fillStyle = 'rgba(0, 255, 0, 0.2)'; // Transparent green fill
			ctx.fillRect(squareX, squareY, 1, 1);
			ctx.strokeRect(squareX, squareY, 1, 1);
		}
	}
	/**
	 * Visualizes the adjusted compound rod hitbox from its structural origin
	 * @param {CanvasRenderingContext2D} ctx
	 */
	debugDrawAdjustedRod(ctx) {
		ctx.save();
		ctx.translate(this.cx, this.cy);
		ctx.rotate(this.rotation);
		ctx.strokeStyle = 'rgba(255, 0, 0, 0.8)';
		ctx.fillStyle = 'rgba(255, 0, 0, 0.2)';
		ctx.fillRect(-48, 0 - 6, this.w, this.h + 1);
		ctx.strokeRect(-48, 0 - 6, this.w, this.h + 1);

		ctx.restore();
	}
	checkIfIsOut() {
		if (this.isOut || this.dx < 500) return;
		this.isOut = true;
		console.log('it happen');
		this.world.clearCells(this.occupiedIndices, this);
		this.world.ungroundedAll();
	}
	/**
	 *
	 * @param {number} timeStamp
	 * @returns
	 */
	update(timeStamp) {
		if (!this.isFadeOut || this.isEnd) return;
		if (!this.startTime) {
			this.startTime = timeStamp;
		}
		const progress = Math.min(1, (timeStamp - this.startTime) / this.duration);
		this.dx = progress * 1000;
		// console.log(progress);
		this.checkIfIsOut();
		// if(!this.out&&)
		this.isEnd = progress === 1;
	}
	// Micro-Bounding Box Clamping
	// The Center-Point Test (Rasterization)
	_checkIsAxisAligned() {
		// Normalize angle to degrees within a 0-360 range
		let deg = Math.round((this.rotation * 180) / Math.PI) % 360;
		if (deg < 0) deg += 360;

		// Check if the angle is perfectly aligned with the grid axes
		const isAxisAligned = deg === 0 || deg === 90 || deg === 180 || deg === 270;
		return true;
	}
}
