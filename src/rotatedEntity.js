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
	 * @param {{x:number,y:number,w:number,h:number, rotation?:number, cx:number|null, cy:number|null}} data
	 */
	init({ x, y, w, h, rotation = 0, cx = null, cy = null }) {
		super.init({ x, y, w, h });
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
}
