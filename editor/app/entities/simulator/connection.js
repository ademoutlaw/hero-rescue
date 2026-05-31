export default class SimulatorConnection {
	constructor(startNode, nextNode, data) {
		this.id = data.id;
		this.color = data.color;
		this.startNode = startNode;
		this.nextNode = nextNode;
		this.state = {
			isActive: false,
			isCmdExecuted: false,
		};
		this.data = {
			maxVisit: -1,
			cmd: {
				type: 'free',
				entity: 'player',
			},
		};
		this.visitedTime = 0;
		this.hasExecuted = false;
		this.offset = 0;
		this.isSelected = false;
	}
	get canVisite() {
		if (this.data.maxVisit < 0) return true;
		return this.visitedTime <= this.data.maxVisit;
	}
	get isActive() {
		return this.state.isActive && this.canVisite;
	}
	get isCmdExecuted() {
		return this.isActive && this.state.isCmdExecuted;
	}

	setSelected(value) {
		if (value) {
			for (const conn of this.startNode.connections) {
				conn.setSelected(false);
			}
			this.isSelected = value;
			this.nextNode.mode = 'next';
		} else {
			this.isSelected = false;
			this.state.isActive = false;
			this.nextNode.mode = null;
		}
	}
	setData(data) {}
	getNextNode() {
		return this.nextNode;
	}
	getState() {
		return {
			id: this.id,
			isSelected: this.isSelected,
			state: {
				isActive: this.isActive,
			},
		};
	}
	updateState(prop, value) {
		console.log(this.state.isActive);
		console.log(prop, value);
		this.state[prop] = value;
		console.log(this.state, this.canVisite);
	}
	open() {
		this.hasExecuted = false;
	}
	visit() {
		this.visitedTime++;
		this.state.isCmdExecuted = true;
		return this.data.cmd;
	}
	draw(ctx) {
		if (!this.nextNode) return;
		ctx.strokeStyle = 'white';
		ctx.lineDashOffset = this.offset;
		if (this.isActive) {
			ctx.setLineDash([8, 8]); // Even dots/dashes
			ctx.lineWidth = 6;
		} else {
			ctx.setLineDash([5, 5]); // Even dots/dashes
			ctx.lineWidth = 3;
		}
		// ctx.setLineDash([15, 3, 3, 3]); // Long-dash, short-gap, dot, short-gap (Chained pattern)
		this.offset -= 1;
		if (this.offset < -150) this.offset = 0;
		ctx.beginPath();
		ctx.moveTo(this.startNode.x, this.startNode.y);
		ctx.lineTo(this.nextNode.x, this.nextNode.y);
		ctx.stroke();
		ctx.setLineDash([]); // Even dots/dashes
	}
}
