import { getColorGenerator } from '../../utils/color.js';
import { flattenObject, genId, unflattenObject } from '../../utils/utils.js';
const genColor = getColorGenerator();
export default class Connection {
	static optionsMap = {
		cmd: ['free', 'jump', 'walk-right', 'walk-left'],
		'activator.type': ['active', 'remove-pin', 'crawler'],
		'activator.entity': [],
	};
	constructor(startNode) {
		this.id = genId();
		this.startNode = startNode;
		this.nextNode = null;
		this.options = {
			cmd: 'free',
			'activator.type': 'active',
			'activator.entity': '',
		};
		this.offset = 0;
		this.isActive = false;
	}
	get nextNodeId() {
		return this.nextNode?.id || null;
	}
	getData() {
		return {
			id: this.id,
			startNode: this.startNode.id,
			nextNode: this.nextNode?.id || null,
			//
		};
	}
	setData() {}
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
	getPropOptions() {
		const map = {};
		for (const [key, options] of Object.entries(Connection.optionsMap)) {
			map[key] = { key, options, value: this.options[key] || '' };
		}
		return map;
	}
}
