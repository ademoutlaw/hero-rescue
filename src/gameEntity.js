/**
 *
 * @typedef {import("./world.js").default} World
 */

import PhysicsEntity from './physicsEntity.js';
import Sprite from './sprite.js';

let test = 0;
export default class GameEntity extends PhysicsEntity {
	/**
	 *
	 * @param {World} world
	 */
	constructor(world) {
		super(world);
		this.sprite = new Sprite(this);
		this.type = 'GameEntity';
	}
	/**
	 *
	 * @param { {x:number,y:number,w:number,h:number,name:string,rotation:number,cx:number,cy:number}} data
	 */
	init({ x, y, w = 32, h = 48, name, rotation = 0, cx = 0, cy = 0 }) {
		super.init({ x, y, w, h, rotation, cx, cy });
		this.sprite.init(name);
		this.occupiedIndices = [];
		this.registerGridPresence();
	}
	/**
	 *
	 * @param {CanvasRenderingContext2D} ctx
	 */

	drawSprite(ctx) {
		this.sprite.draw(ctx);
	}
	/**
	 *
	 * @param {CanvasRenderingContext2D} ctx
	 */
	draw(ctx) {
		// console.log('draw', this.vy);
		this.drawSprite(ctx);
	}
}
