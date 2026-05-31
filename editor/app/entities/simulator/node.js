export default class SimulatorNode {
	constructor(node) {
		this.id = node.id;
		this.color = node.color;
		this.x = node.x;
		this.y = node.y;
		this.radius = node.radius;
		this.extra = node.extra;
		this.connections = [];
		this.state = {
			arrived: false,
		}; // start/next/null
		this.mode = null; // start/next/null
		this.activeConnection = null;
	}
	open() {}
	setArrived(value) {
		this.state.hasArrived = value;
	}
	addConnection(connection) {
		this.connections.push(connection);
	}
	updateData(node) {
		this.x = node.x;
		this.y = node.y;
		this.radius = node.radius;
		this.extra = node.extra;
	}
	isArrived() {
		return this.state.arrived;
	}
	isEffectApplied() {
		return true;
	}

	getState() {
		return {
			id: this.id,
			color: this.color,
			state: this.mode === 'next' ? { arrived: this.isArrived(), effectsApplied: true, force: false } : {},
		};
	}
	updateState(prop, value) {
		this.state[prop] = value;
	}
	getActiveConnection() {
		return this.connections.find((c) => c.isActive);
	}
	getSelectedConnection() {
		return this.connections.find((c) => c.isSelected);
	}
	draw(ctx) {
		ctx.fillStyle = this.mode === 'start' ? 'rgba(0,255,0,0.3)' : this.mode === 'next' ? 'rgba(255,0,0,0.3)' : 'rgba(255,255,255,0.3)';
		ctx.beginPath();
		ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = 'white';
		ctx.lineWidth = 5;
		ctx.beginPath();
		ctx.arc(this.x, this.y, 7, 0, Math.PI * 2);
		ctx.stroke();
		ctx.fillStyle = this.color;
		ctx.beginPath();
		ctx.arc(this.x, this.y, 7, 0, Math.PI * 2);
		ctx.fill();
	}
}
