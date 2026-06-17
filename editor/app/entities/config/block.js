import { boxContains, genId } from '../../utils/utils.js';

export default class Block {
	constructor() {
		this.id = genId();
		this.x = 50;
		this.y = 60;
		this.width = 16;
		this.height = 16;
		this.isValid = true;
	}
	getData() {
		return {
			id: this.id,
			x: this.x,
			y: this.y,
			width: this.width,
			height: this.height,
		};
	}
	setData(data) {
		this.x = data.x ?? this.x;
		this.y = data.y ?? this.y;
		this.width = data.width ?? this.width;
		this.height = data.height ?? this.height;
	}
	setPos(x, y) {
		this.x = x;
		this.y = y;
	}
	update() {}
	draw(ctx) {
		ctx.fillStyle = this.isValid ? 'rgba(0, 255, 0, .2)' : 'rgba(255, 0, 0, .4)';
		ctx.fillRect(this.x, this.y, this.width, this.height);
	}
	contains(x, y) {
		return boxContains(
			{
				x: this.x - 1,
				y: this.y - 1,
				width: this.width,
				height: this.height,
			},
			x,
			y,
		);
	}
}
