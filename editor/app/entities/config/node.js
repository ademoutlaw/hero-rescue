import { getColorGenerator } from '../../utils/color.js';
import { flattenObject, genId, unflattenObject } from '../../utils/utils.js';
const genColor = getColorGenerator();
export default class Node {
	constructor(x, y) {
		this.id = genId();
		this.color = genColor();
		this.x = x;
		this.y = y;
		this.radius = 20;
		this.extra = {};
		this.connections = [];
		this.selectorColor = null;
		this.isSelected = false;
		this.lineDashOffset = 0;
	}
	addConnection(connection) {
		this.connections.unshift(connection);
	}
	getData() {
		return {
			id: this.id,
			color: this.color,
			x: this.x,
			y: this.y,
			radius: this.radius,
			extra: flattenObject(this.extra),
		};
	}
	getFullData() {
		return {
			...this.getData(),
			connections: this.getConnectionsData(),
		};
	}
	getConnectionsData() {
		return this.connections.map((c) => c.getData());
	}
	setData(data) {
		const dataObj = unflattenObject(data);
		this.x = dataObj.x ?? this.x;
		this.y = dataObj.y ?? this.y;
		this.radius = dataObj.radius ?? this.radius;
		if (typeof dataObj.extra === 'object') {
			this.extra = { ...this.extra, ...dataObj.extra };
		}
	}
	setPos(x, y) {
		this.x = x;
		this.y = y;
	}
	/**
	 *
	 * @param {CanvasRenderingContext2D} ctx
	 */
	draw(ctx) {
		ctx.fillStyle = this.selectorColor || 'rgba(255,255,255,0.5)';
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
		if (this.isSelected) {
			ctx.setLineDash([8, 4]);
			ctx.lineDashOffset = this.lineDashOffset;
			ctx.lineWidth = 3;
			ctx.beginPath();
			ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
			ctx.stroke();
			ctx.setLineDash([]);
			if (this.lineDashOffset++ > 150) {
				this.lineDashOffset = 0;
			}
		}
	}
}
