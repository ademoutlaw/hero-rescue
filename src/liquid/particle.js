// @ts-nocheck
const MAX = 1000;
export default class Particle {
	constructor(holder, index) {
		const j = index % holder.area.cols;
		const i = Math.floor(index / holder.area.cols);
		this.holder = holder;
		this.startPos = { i, j };
		this.pos = { i, j };
		this.index = index;
		this.max = MAX;
		this.state = 0;
		this.busy = false;
		this.rightFirst = Math.random() >= 0.49;
		this.firstEmptyRight = -1;
		this.firstEmptyLeft = -1;
		this.dx = 0;
		this.dy = 0;
	}
	get index() {
		return this._index;
	}
	set index(v) {
		const cols = this.holder.area.cols;
		const j = v % cols;
		const i = Math.floor(v / cols);
		this._index = v;
		this.pos = { i, j };
	}
	get i() {
		return this.pos.i;
	}
	get j() {
		return this.pos.j;
	}

	draw(P5) {
		if (this.state === 0) return;
		let x = this.startPos.j * 5 + this.dx;
		let y = this.startPos.i * 5 + this.dy;
		// P5.fill(this.state, 0, 0);
		P5.fill(this.state, 255, 255);
		P5.circle(x, y, 7);
	}
	/**
	 *
	 * @param {number} progress
	 * @returns animationEnd
	 */
	update(progress) {
		if (this.state === 0) {
			if (this.startPos.i !== this.pos.i || this.startPos.j !== this.pos.j) {
				this.startPos.i = this.pos.i;
				this.startPos.j = this.pos.j;
				this.dx = 0;
				this.dy = 0;
			}
			return true;
		}
		if (this.startPos.i !== this.pos.i || this.startPos.j !== this.pos.j) {
			if (progress === 1) {
				this.startPos.i = this.pos.i;
				this.startPos.j = this.pos.j;
				this.dx = 0;
				this.dy = 0;
				return true;
			}
			const startX = this.startPos.j * 5;
			const startY = this.startPos.i * 5;
			const endX = this.pos.j * 5;
			const endY = this.pos.i * 5;
			this.dx = (endX - startX) * progress;
			this.dy = (endY - startY) * progress;

			return false;
		}
		return true;
	}
}
