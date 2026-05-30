// @ts-nocheck
export default class Block {
	constructor({ x, y, w = 1, h = 1 }) {
		this.x = x * 16;
		this.y = y * 16;
		this.w = w * 16;
		this.h = h * 16;
		this.type = 'Block';
	}
}
