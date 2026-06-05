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
		this.config = {
			activation: {
				auto: false,
			},
			cmd: {
				auto: false,
			},
			arrival: {
				auto: false,
			},
			arrivalEffect: {
				auto: false,
			},
		};
		this.nextHandler = this.nextHandler.bind(this);
		this.changeSeletedConnectionHandler = this.changeSeletedConnectionHandler.bind(this);
		this.changeActivationConnectionHandler = this.changeActivationConnectionHandler.bind(this);
		this.changeNodeHandler = this.changeNodeHandler.bind(this);
		this.changeConfigHandler = this.changeConfigHandler.bind(this);
		this.clickConfigHandler = this.clickConfigHandler.bind(this);
	}

	get startNodeState() {
		if (!this.startNode) return {};
		return this.startNode.getState();
	}
	get nextNodeState() {
		if (!this.nextNode) return {};
		return this.nextNode.getState();
	}
	get connectionState() {
		if (!this.startNode) return { current: {}, others: [], config: {} };
		const config = {
			state: { 'config.activation.auto': this.config.activation.auto, 'connection.isActive': false },
			labels: { 'config.activation.auto': 'Auto', 'connection.isActive': 'Is Active' },
			disabled: this.config.activation.auto ? ['connection.isActive'] : [],
		};
		const state = this.connection?.getState() || { state: {} };
		console.log({ state });
		config.state['connection.isActive'] = state.state.isActive || false;
		if (!state.id) {
			config.disabled.push('connection.isActive');
		}
		return {
			current: state.id || null,
			config,
			others: this.startNode.connections.map(({ id, isSelected }) => ({ id, isSelected })),
		};
	}
	get configState() {
		console.error('!!!!!');
		return {};
		// return {
		// 	cmd: this.#getCmdConfigState(),
		// 	arrival: this.#getArrivalConfigState(),
		// 	arrivalEffect: this.#getArrivalEffectConfigState(),
		// 	actions: {
		// 		cmd: this.connection?.isActive || false,
		// 		arrival: this.connection?.isCmdExecuted || false,
		// 		arrivalEffect: this.nextNode?.isArrived() || false,
		// 	},
		// };
	}
	#getCmdConfigState() {
		const state = {
			'config.cmd.auto': this.config.cmd.auto,
			'connection.isCmdExecuted': this.connection?.state.isCmdExecuted || false,
		};
		const labels = { 'config.cmd.auto': 'Auto', 'connection.isCmdExecuted': 'Is Executed' };
		const disabled = ['connection.isCmdExecuted'];
		// if(this.config.activation.auto||this.nextNode?.isArrived()){
		// 	disabled.push('connection.isCmdExecuted');
		// }

		return {
			state,
			labels,
			disabled,
		};
	}
	#getArrivalConfigState() {
		const state = {
			'config.arrival.auto': this.config.arrival.auto,
			'node.isArrived': this.nextNode?.isArrived() || false,
		};
		const labels = { 'config.arrival.auto': 'Auto', 'node.isArrived': 'Is Arrived' };
		const disabled = ['node.isArrived'];
		return {
			state,
			labels,
			disabled,
		};
	}
	#getArrivalEffectConfigState() {
		const state = {
			'config.arrivalEffect.auto': this.config.arrivalEffect.auto,
			'node.isEffectApplied': this.nextNode?.isEffectApplied() || false,
		};
		const labels = { 'config.arrivalEffect.auto': 'Auto', 'node.isEffectApplied': 'Effects Applied' };
		const disabled = ['node.isEffectApplied'];
		return {
			state,
			labels,
			disabled,
		};
	}
	enable() {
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
		this.connection = this.startNode.getSelectedConnection();
		if (this.connection) {
			this.nextNode = this.connection.getNextNode();
		}
		this.updateUI();
	}
	updateConfig(props, value) {
		const property = props.pop();
		let config = this.config;
		for (const prop of props) {
			config = config[prop];
		}
		config[property] = value;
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
	executeCmd(cmd) {
		console.log('how I execute the ', cmd);
	}

	checkArrival() {
		return true;
	}
	#startNodeActivate() {
		if (this.connection?.isActive) return true;
		if (!this.connection) {
			this.connection = this.startNode.getActiveConnection();
			if (!this.connection) {
				return false;
			}
		}

		return this.connection.isActive;
	}

	#executeCmd() {
		const cmd = this.connection.visit();
		this.executeCmd(cmd);
		this.updateUI();
	}
	#reachNextNode() {
		if (this.checkArrival()) {
			this.nextNode.state.arrived = true;
			this.updateUI();
		}
	}
	#autoExecuteCmd() {
		if (!this.config.cmd.auto) return false;
		this.#executeCmd();
		return true;
	}
	#isCmdExecuted() {
		if (this.connection.isCmdExecuted) return true;
		return this.#autoExecuteCmd();
	}
	#autoReachNextNode() {
		if (!this.config.arrival.auto) return false;
		this.#reachNextNode();
		return this.nextNode.isArrived();
	}
	#nextNodeArrived() {
		if (this.nextNode?.isArrived()) return true;
		return this.#autoReachNextNode();
	}
	#walk() {
		// disactive
		this.startNode.mode = null;
		this.startNode = this.nextNode;
		// active
		this.startNode.mode = 'start';
		this.nextNode = null;
		this.connection = null;
	}
	step() {
		console.log('step');
		console.log('startNodeActivate');
		if (!this.#startNodeActivate()) {
			console.log('no');
			return;
		}
		console.log('yes');
		console.log('isCmdExecuted');
		if (!this.#isCmdExecuted()) {
			console.log('no');
			return;
		}
		console.log('yes');
		console.log('nextNodeArrived');
		if (!this.#nextNodeArrived()) {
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
		this.#walk();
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
	changeSeletedConnectionHandler(e) {
		if (!this.startNode) return;
		const { id, value } = e.detail;
		for (const conn of this.startNode.connections) {
			if (conn.id === id) {
				conn.setSelected(value);
				if (value) {
					this.connection = conn;
					this.nextNode = this.connection.getNextNode();
				} else {
					this.connection = null;
					this.nextNode = null;
				}
				break;
			}
		}
		this.updateUI();
	}
	changeActivationConnectionHandler(e) {
		if (!this.startNode) return;
		const { id, property, value } = e.detail;
		console.log({ id, property, value });
		const [group, ...props] = property.split('.');
		console.log({ group, props });
		if (group === 'connection') {
			if (!id || this.connection?.id !== id) {
				console.log('why!!', id, this.connection);
				return;
			}
			this.connection.updateState(props[0], value);
		} else if (group === 'config') {
			this.updateConfig(props, value);
		}
		this.updateUI();
	}
	changeNodeHandler(e) {
		if (!this.startNode) return;
		const { id, property, value } = e.detail;
		const node = this.startNode.id === id ? this.startNode : this.nextNode?.id === id ? this.nextNode : null;
		if (!node) return;
		node.updateState(property, value);
		this.updateUI();
	}
	changeConfigHandler(e) {
		const { property, value } = e.detail;
		const [group, ...props] = property.split('.');
		if (group !== 'config') {
			return;
		}
		this.updateConfig(props, value);
		this.updateUI();
	}
	clickConfigHandler(prop) {
		console.log(prop);
		switch (prop) {
			case 'cmd':
				this.#executeCmd();
				break;
			case 'arrival':
				this.#reachNextNode();
				break;

			default:
				break;
		}
	}
}
