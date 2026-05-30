// @ts-nocheck
import GameEntity from './gameEntity.js';

export default class Princess extends GameEntity {
	constructor(world) {
		super(world);
		this.type = 'Princess';
	}
	init({ x, y }) {
		super.init({ x, y, name: 'princess' });
	}
	// draw(ctx) {
	// 	super.draw(ctx);
	// 	ctx.fillStyle = 'rgba(0,255,255,0.5)';
	// 	ctx.fillRect(this.x, this.y, this.w, this.h);
	// }
}
