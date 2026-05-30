import Block from '../../entities/config/block.js';
import Connection from '../../entities/simulator/connection.js';
import Node from '../../entities/simulator/node.js';
import { boxContains } from '../../utils/utils.js';
import BaseModel from '../baseModel.js';

export default class CrawlerModel extends BaseModel {
	constructor(editor, world) {
		super(editor, world);
		this.manager = world.manager;
		this.world = world;
		this.isInitialized = false;
		this.startNode = null;
		// this.activatorNodeId = 'start';
		// this.hasCrawlerActiavted = false;
		this.nextNode = null;
		this.connection = null;
		this.connections = [];
		this.nodes = [];
		this.nextHandler = this.nextHandler.bind(this);
		this.changeConnectionHandler = this.changeConnectionHandler.bind(this);
		this.changeNodeHandler = this.changeNodeHandler.bind(this);
	}

	get startNodeState() {
		if (!this.startNode) return {};
		return this.startNode.getState();
	}
	get nextNodeState() {
		if (!this.connection?.isActive) return {};
		return this.connection.getNextNode().getState();
	}
	get connectionState() {
		console.log(this.isInitialized);
		if (!this.startNode) return { current: {}, others: [] };
		return { current: this.connection?.getState() || {}, others: this.startNode.connections.map((c) => c.getState()) };
	}
	enable() {
		// this.isActive = true;
		this.resetNodes(this.manager.getModel('config.crawler'));
	}

	init(crawler) {
		this.isInitialized = true;
		this.nodesMap = {};
		for (const _node of crawler.nodes) {
			const node = new Node(_node);
			this.nodesMap[node.id] = node;
		}
		for (const _node of crawler.nodes) {
			const node = this.nodesMap[_node.id];
			for (const conn of _node.connections) {
				if (!conn.nextNodeId) continue;
				const next = this.nodesMap[conn.nextNodeId];
				const connection = new Connection(node, next, conn);
				node.addConnection(connection);
			}
		}
		this.nodes = Object.values(this.nodesMap);
		this.startNode = this.nodesMap['start'];
		this.startNode.mode = 'start';

		this.updateUI();
	}
	updateNodes(nodes) {
		for (const _node of nodes) {
			const node = this.nodesMap[_node.id];
			node.updateData(_node);
		}
		this.connection = this.startNode.getActiveConnection();
		if (this.connection) {
			this.nextNode = this.connection.getNextNode();
		}
		this.updateUI();
	}
	resetNodes(crawler) {
		if (crawler.isTopologyChanged() || !this.isInitialized) {
			return this.init(crawler);
		}
		this.updateNodes(crawler.nodes);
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
	startNodeActivate() {
		if (this.connection?.isActive) return true;
		if (!this.connection) {
			this.connection = this.startNode.getActiveConnection();
			if (!this.connection) {
				return false;
			}
		}

		return this.connection.isActive;
	}
	executeCmd(cmd) {}
	isCmdExecuted() {
		if (this.connection.hasExecuted) return true;
		const cmd = this.connection.visit();
		console.log(cmd);
		this.executeCmd(cmd);
		return true;
	}
	nextNodeArrived() {
		if (this.nextNode?.isArrived()) return true;
		return false;
	}
	step() {
		console.log('step');
		console.log('startNodeActivate');
		if (!this.startNodeActivate()) {
			console.log('no');
			return;
		}
		console.log('yes');
		console.log('isCmdExecuted');
		if (!this.isCmdExecuted()) {
			console.log('no');
			return;
		}
		console.log('yes');
		console.log('nextNodeArrived');
		if (!this.nextNodeArrived()) {
			console.log('no');
			return;
		}
		console.log('yes');
		// console.log('effectsApplied');
		// if (!this.effectsApplied()) {
		// 	console.log('no');
		// 	return;
		// }
		// console.log('yes');
		this.walk();
	}
	walk() {
		// disactive
		this.startNode.mode = null;
		this.startNode = this.nextNode;
		// active
		this.startNode.mode = 'start';
		this.nextNode = null;
		this.connection = null;
	}
	switchConnection(connection, value) {
		if (value) {
			for (const conn of this.startNode.connections) {
				conn.updateState('isActive', false);
			}
			connection.updateState('isActive', true);
			if (this.nextNode) {
				this.nextNode.mode = null;
			}
			this.connection = this.startNode.getActiveConnection();
			this.nextNode = this.connection.getNextNode();
			this.nextNode.mode = 'next';
		} else {
			if (connection.id === this.connection?.id) {
				this.connection = null;
				if (this.nextNode) {
					this.nextNode.mode = null;
				}
				this.nextNode = null;
			}
			connection.updateState('isActive', false);
		}
	}
	nextHandler() {
		this.noChange = false;
		this.hasChange = false;
		while (!this.hasChange && !this.noChange) {
			this.step();
			this.noChange = true;
			this.hasChange = true;
		}
	}
	changeConnectionHandler(e) {
		if (!this.startNode) return;
		const { id, property, value } = e.detail;
		for (const connection of this.startNode.connections) {
			if (id === connection.id) {
				if (property === 'isActive') {
					this.switchConnection(connection, value);
				} else {
					connection.updateState(property, value);
				}
				this.updateUI();
				return;
			}
		}
	}
	changeNodeHandler(e) {
		if (!this.startNode) return;
		const { id, property, value } = e.detail;
		const node = this.startNode.id === id ? this.startNode : this.nextNode?.id === id ? this.nextNode : null;
		if (!node) return;
		node.updateState(property, value);
		this.updateUI();
	}
}
