// import { boxContain } from '../utils/utils.js';
import Connection from '../../entities/config/connection.js';
import Node from '../../entities/config/node.js';
import { circleContains } from '../../utils/utils.js';
import BaseModel from '../baseModel.js';

const RED = 'rgba(255,0,0,0.5)';
const GREEN = 'rgba(0,255,0,0.5)';

export default class CrawlerModel extends BaseModel {
	constructor(editor, world) {
		super(editor, world);
		this.manager = world.manager;
		this.world = world;
		this.nodes = [];
		this.node = null;
		this.w = 352;
		this.h = 688;
		this.action = { type: 'node', name: 'idle', index: 'start' };
		this.movingNode = null;
		this.syncNodesWithState();
		this.selectNodeHandler = this.selectNodeHandler.bind(this);
		this.selectNextNodeHandler = this.selectNextNodeHandler.bind(this);
		this.changeNodeHandler = this.changeNodeHandler.bind(this);
		this.addNodeHandler = this.addNodeHandler.bind(this);
		this.moveNodeHandler = this.moveNodeHandler.bind(this);
		this.removeNodeHandler = this.removeNodeHandler.bind(this);
		this.cancelRemoveNodeHandler = this.cancelRemoveNodeHandler.bind(this);
		this.confirmRemoveNodeHandler = this.confirmRemoveNodeHandler.bind(this);
		this.addConnectionHandler = this.addConnectionHandler.bind(this);
		this.selectConnectionHandler = this.selectConnectionHandler.bind(this);

		this._isTopologyChanged = true;
		this._isDataChanged = true;
		if (this.nodes.length === 0) {
			this.node = new Node(60, 60);
			this.node.id = 'start';
			this.node.selectorColor = GREEN;
			this.connection = new Connection(this.node);
			this.connection.id = 'start';
			this.connection.isActive = true;
			this.connection.nextNode = new Node(120, 120);
			this.connection.nextNode.selectorColor = RED;
			const connection = new Connection(this.node);
			this.node.addConnection(this.connection);
			this.connection.nextNode.addConnection(connection);
			this.nodesPush(this.node, this.connection.nextNode);
		}
	}
	get nodeActiveAction() {
		console.error('who call me');
		if (this.action.type !== 'node' || this.action.index !== 'start') return '';
		return this.action.name;
	}
	get nextNodeActiveAction() {
		if (this.action.type !== 'node' || this.action.index !== 'next') return '';
		return this.action.name;
	}
	get activeAction() {
		return this.action.type + '-' + this.action.name;
	}
	get nextNodeData() {
		if (!this.connection?.nextNode) return {};
		const nodeData = this.connection.nextNode.getData();
		return this.getDataNode(nodeData);
	}
	get nextNodeId() {
		return this.connection?.nextNode?.id || null;
	}
	get nodeData() {
		if (!this.node) return {};
		const nodeData = this.node.getData();
		return this.getDataNode(nodeData);
	}
	get dataNodes() {
		return this.nodes.map((b) => b.getData());
	}

	isTopologyChanged() {
		if (!this._isTopologyChanged) return false;
		this._isTopologyChanged = false;
		return true;
	}
	isDataChanged() {
		if (!this._isDataChanged) return false;
		this._isDataChanged = false;
		return true;
	}
	nodesPush(...args) {
		this.nodes.push(...args);
		this._isTopologyChanged = true;
	}
	nodesSplice(...args) {
		this.nodes.splice(...args);
		this._isTopologyChanged = true;
	}
	selectNodeByPos(x, y) {
		for (const node of this.nodes) {
			if (circleContains(node, x, y)) {
				return node;
			}
		}
		return null;
	}
	selectConnectionByPos(x, y) {
		for (const connection of this.node.connections) {
			if (circleContains(connection.nextNode, x, y)) {
				return connection;
			}
		}
		return null;
	}
	getDataNode(nodeData) {
		return {
			...nodeData,
			maxX: this.w - nodeData.radius,
			maxY: this.h - nodeData.radius,
			maxRadius: Math.min(this.w, this.h),
		};
	}
	addNode() {
		const node = new Node(60, 60);
		const connection = new Connection(node);
		node.addConnection(connection);
		this.nodesPush(node);
		if (this.nodes.length === 1) {
			node.id = 'start';
		}
		this.saveNodesInState();
	}

	moveNodeHandler() {
		this.setAction('name', 'move');
		console.log('move');
	}
	addNodeHandler() {
		this.addNode();
	}
	changeNodeHandler(e) {
		const nodeData = e.detail.value;
		for (let i = 0; i < this.nodes.length; i++) {
			const node = this.nodes[i];
			if (node.id === nodeData.id) {
				node.setData(nodeData);
				this.saveNodesInState();
				return;
			}
		}
	}
	removeNodeHandler(e) {
		this.setAction('name', 'remove');
		console.log('remove');
	}
	confirmRemoveNodeHandler(e) {
		if (!this.removingNode) {
			this.setAction('name', 'remove');
			return;
		}
		if (this.removingNode.id === 'start') {
			this.removingNode.isSelected = false;
			this.removingNode = null;
			this.setAction('name', 'remove');
			return;
		}

		for (let i = 0; i < this.nodes.length; i++) {
			const node = this.nodes[i];
			if (node.id === this.removingNode.id) {
				this.nodes.splice(i, 1);
				if (this.node.id === node.id) {
					this.node = this.nodes[0];
					this.connection.isActive = false;
					this.connection = this.node.connections[0];
					this.connection.isActive = true;
				} else if (this.nextNodeId === node.id) {
					this.connection.nextNode = null;
				}
				this.action.name = 'remove';
				this.saveNodesInState();
				return;
			}
		}
	}
	cancelRemoveNodeHandler(e) {
		if (this.removingNode) {
			this.removingNode.isSelected = false;
		}
		this.removingNode = null;
		// const oldId = this.removingNode?.id || '';
		// if (oldId && oldId !== this.node.id && oldId != this.nextNodeId) {
		// 	this.removingNode.isSelected = false;
		// }
		this.setAction('name', 'remove');
		console.log('cancel move back to move');
	}

	selectNodeHandler() {
		if (this.action.name === 'confirmRemove') return;
		this.action.index = 'start';
		this.action.type = 'node';
		this.setAction('name', 'select');
		console.log('select');
	}
	selectNextNodeHandler() {
		if (this.action.name === 'confirmRemove') return;
		this.action.index = 'next';
		this.action.type = 'node';
		this.setAction('name', 'select');
		console.log('next-select');
	}
	addConnectionHandler() {
		if (!this.connection.nextNode) {
			return;
		}
		this.connection.isActive = false;
		this.connection.nextNode.selectorColor = null;
		this.connection.nextNode.isSelected = false;
		this.connection = new Connection(this.node);
		this.connection.isActive = true;
		this.node.addConnection(this.connection);
		this.saveNodesInState();
		this._isTopologyChanged = true;
		console.log('add connection');
	}
	selectConnectionHandler() {
		if (!this.connection.nextNode) {
			return;
		}
		if (this.action.name === 'confirmRemove') return;
		this.action.type = 'connection';
		this.setAction('name', 'select');
		console.log('select connection');
	}
	// --------- end handlers---------------
	saveNodesInState() {
		this.store.setState(
			'nodes',
			this.nodes.map((n) => n.getFullData()),
		);
	}
	onUpdateChange(e) {
		return {
			toUpdate: false,
			toForceUpdate: e.detail.property === 'nodes',
			state: null,
		};
	}

	draw(ctx) {
		if (!this.isActive) return;
		for (const node of this.nodes) {
			for (const connection of node.connections) {
				connection.draw(ctx);
			}
		}
		for (const node of this.nodes) {
			node.draw(ctx);
		}
	}
	update(timestamp) {}
	toggleNodeMove(x, y) {
		if (this.action.name !== 'move' || this.action.type === 'connection') return false;
		if (this.movingNode) {
			this.movingNode.isSelected = false;
			this.movingNode = null;
			this.saveNodesInState();
			return;
		}
		const node = this.selectNodeByPos(x, y);
		if (node) {
			this.movingNode = node;
			this.movingNode.isSelected = true;
		}
	}
	selectNode(x, y) {
		if (this.action.name !== 'select' || this.action.type === 'connection') return false;
		if (this.action.index === 'start') {
			const node = this.selectNodeByPos(x, y);
			if (node && node.id != this.node.id) {
				console.log(node);
				this.node.selectorColor = null;
				if (this.connection.nextNode) {
					this.connection.nextNode.selectorColor = null;
				}
				this.connection.isActive = false;
				this.node = node;
				this.node.selectorColor = GREEN;

				this.connection = this.node.connections[0];
				this.connection.isActive = true;
				if (this.connection.nextNode) {
					this.connection.nextNode.selectorColor = RED;
				}
				this.setAction('name', 'select');
			}
			return true;
		}
		const node = this.selectNodeByPos(x, y);
		if (node && node.id != this.node.id && node.id != this.connection?.nextNode?.id) {
			if (this.connection.nextNode) {
				this.connection.nextNode.selectorColor = null;
			}
			node.isSelected = false;
			this.connection.nextNode = node;
			this.connection.nextNode.selectorColor = RED;
			console.log(this.connection);
			this._isTopologyChanged = true;
			this.setAction('name', 'select');
		}
		return true;
	}
	selectConnection(x, y) {
		if (this.action.name !== 'select' || this.action.type !== 'connection') return false;

		const connection = this.selectConnectionByPos(x, y);
		if (!connection) return true;
		if (this.connection.nextNode) {
			this.connection.nextNode.selectorColor = null;
		}
		this.connection = connection;
		if (this.connection.nextNode) {
			this.connection.nextNode.selectorColor = RED;
		}
		this.saveNodesInState();

		return true;
	}

	onNodeMove(x, y) {
		if (this.action.name !== 'move' || this.action.type === 'connection') return false;
		this.movingNode?.setPos(x, y);
		return true;
	}
	removeNode(x, y) {
		if (this.action.name !== 'remove' || this.action.type === 'connection') return false;

		const node = this.selectNodeByPos(x, y);
		if (!node || node.id === 'start') return true;
		node.isSelected = true;
		this.removingNode = node;
		this.setAction('name', 'confirmRemove');
		return true;
	}
	onMainCanvasClick(x, y) {
		if (this.removeNode(x, y)) return;
		if (this.selectNode(x, y)) return;
		if (this.toggleNodeMove(x, y)) return;
		if (this.selectConnection(x, y)) return;
	}
	onMainCanvasMouseMove(x, y) {
		if (this.onNodeMove(x, y)) return;
	}
	syncNodesWithState() {
		console.error('use modelStore register instead');

		// const nodes = this.store.state.nodes;
		// if (!nodes) {
		// 	this.saveNodesInState();
		// }
		// const nodesMap = {};
		// for (const nodeData of nodes) {
		// 	const node = new Node(0, 0);
		// 	node.id = nodeData.id;
		// 	node.setData(nodeData);
		// 	nodesMap[node.id] = node;
		// 	this.nodes.push(node);
		// }
		// console.log(nodesMap);
		// for (const nodeData of nodes) {
		// 	const node = nodesMap[nodeData.id];
		// 	for (const conn of nodeData.connections) {
		// 		const connection = new Connection(node);
		// 		connection.id = conn.id;
		// 		connection.setData(conn);
		// 		if (conn.nextNode) {
		// 			const nextNode = nodesMap[conn.nextNode];
		// 			connection.nextNode = nextNode;
		// 		}
		// 		node.addConnection(connection);
		// 	}
		// }
		// this.node = nodesMap['start'];
		// this.connection = this.node.connections[0];
		// this.connection.isActive = true;
		// this.node.selectorColor = GREEN;
		// if (this.connection.nextNode) {
		// 	this.connection.nextNode.selectorColor = RED;
		// }
	}
}
