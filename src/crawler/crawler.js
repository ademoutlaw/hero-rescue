import Connection from './connection.js';
import Node from './node.js';
let t = true;
export default class Crawler {
	/**
	 *
	 * @param {World} world
	 */
	constructor(world) {
		this.world = world;
		this.player = world.player;

		this.currentConnection = null;
		// this.targetConnection = null;
		this.isActivated = false;
		this.activatorId = null;

		// Crawler states: 'idle', 'obstructed', 'travelling'
		// this.state = 'idle';
		console.log(this);
		this.stoped = false;
		this.freezData = null;
	}
	/**
	 * Instantly loads pre-built path data when the game starts playing
	 * @param {{config:any, path:any[]}} pathData - The parsed JSON data loaded from your file
	 */
	init(pathData) {
		this.loadRuntimePaths(pathData);
	}

	// Call this to setup the crawler with a starting node network

	update() {
		if (!this.currentConnection) return;
		this.currentConnection.update(this);
		return;
	}

	/**
	 * Call this at the end of your game's draw loop to visualize the network
	 * @param {CanvasRenderingContext2D} ctx - Your canvas drawing context
	 */
	drawDebugNetwork(ctx) {
		// return;
		// We need a master list of all nodes to draw them.
		// For debugging, let's assume we store them in an array on the crawler during init
		if (!this.allNodesDebugList) return;

		ctx.lineWidth = 2;

		// 1. First, draw all the connection lines (the "strings")

		for (let i = 0; i < this.allNodesDebugList.length; i++) {
			const node = this.allNodesDebugList[i];

			node.draw(ctx);
		}
		const c = this._getPlayerCenter();
		ctx.fillStyle = '#ff0000'; // Red for the crawler's current position
		ctx.beginPath();
		ctx.arc(c.x, c.y, 5, 0, Math.PI * 2);

		// Highlight the this the crawler is currently resting on/moving from
		ctx.fill();

		// 2. Next, draw the physical node points on top of the lines
		// for (let i = 0; i < this.allNodesDebugList.length; i++) {
		// 	const node = this.allNodesDebugList[i];

		// 	ctx.beginPath();
		// 	ctx.arc(node.x, node.y, 5, 0, Math.PI * 2);

		// 	// Highlight the node the crawler is currently resting on/moving from
		// 	if (node === this.currentNode) {
		// 		ctx.fillStyle = '#ff00ff'; // Bright Fuchsia for active location
		// 	} else if (i === this.allNodesDebugList.length - 1) {
		// 		ctx.fillStyle = '#00ff00'; // Cyan for standard checkpoints
		// 	} else {
		// 		ctx.fillStyle = '#00ffff'; // Cyan for standard checkpoints
		// 	}
		// 	ctx.fill();
		// }
	}

	/**
	 * Instantly loads pre-built path data when the game starts playing
	 * @param {{config:any, path:any[]}} pathData - The parsed JSON data loaded from your file
	 */
	loadRuntimePaths(pathData) {
		// Always clear the old level memory map first before starting a clean layout
		Node.clearRegistry();
		const { path, config } = pathData;

		const { id, startNodeId, nextNodeId, crawlerActivatorId, ...configs } = config;
		this.activatorId = crawlerActivatorId;
		const currentNode = Node.getInstance(startNodeId); // || this.allNodesDebugList[0];
		currentNode.state = 'current';
		currentNode.isArrived = true;
		const nextNode = Node.getInstance(nextNodeId); // || this.allNodesDebugList[0];
		nextNode.state = 'goal';
		this.currentConnection = new Connection(id, nextNode, configs);

		// Loop through the data directly!
		path.forEach((data) => {
			console.log(data);
			// 1. Fetch or create the base node safely
			const currentNode = Node.getInstance(data.id, data.x, data.y, data.extraData);
			console.log(currentNode);

			data.connections.forEach((/** @type {any} */ connBundle) => {
				console.log(connBundle);
				// 2. We can pass coordinates or IDs directly here.
				currentNode.addConnection(connBundle);
			});
		});

		// Extract all managed nodes instantly from the global class registry
		this.allNodesDebugList = Array.from(Node.instanceRegistry.values());
		console.log(config);
		// const { id, startNodeId, nextNodeId, crawlerActivatorId, ...configs } = config;
		// this.activatorId = crawlerActivatorId;
		// const currentNode = Node.getById(startNodeId); // || this.allNodesDebugList[0];
		// currentNode.state = 'current';
		// const nextNode = Node.getById(nextNodeId); // || this.allNodesDebugList[0];
		// this.currentConnection = new Connection(id, nextNode, configs);
		console.log(this);
		this.state = 'idle';
	}
	click() {
		console.log(this.player.x + 16, this.player.y + 24);
	}
	/**
	 *
	 * @param {string} id
	 * @returns {boolean}
	 */
	activateConnectionById(id) {
		const connection = Connection.getById(id);
		connection?.activateCrawler(this);
		return this.isActivated;
	}
	/**
	 *
	 * @param {Connection} newConnection
	 */
	switchConnection(newConnection) {
		this.currentConnection = newConnection;
	}
	/**
	 *
	 * @param {string?} id
	 * @returns {boolean}
	 */
	ask_isPinRemoved(id) {
		if (!id) return false;
		// console.log(id);
		const pin = this.world.getEntityById(id);
		// console.log(pin);
		if (!pin || pin.type !== 'Pin') {
			return false;
		}
		// @ts-ignore
		return pin.isOut;
	}
	/**
	 * Internal geometric verification against a target node destination
	 * @param {Node} targetNode
	 * @returns {boolean}
	 */
	ask_hasArrivedAtNode(targetNode, t) {
		const playerCenter = this._getPlayerCenter();
		const dx = playerCenter.x - targetNode.x;
		const dy = playerCenter.y - targetNode.y;

		const distanceSquared = dx * dx + dy * dy;
		const requiredRadius = targetNode.arrivalRadius;
		const arrived = distanceSquared <= requiredRadius * requiredRadius;
		if (t) {
			console.log('dis', dx, dy);
			console.log('approaching', Math.sqrt(distanceSquared), requiredRadius, arrived, targetNode.id, this.stoped);
			console.log('approaching2', distanceSquared, requiredRadius * requiredRadius);
		}

		if (arrived) {
			// console.log(`Arrived at node ${targetNode.id}`, targetNode, this.stoped);
			if (!this.stoped || true) {
				this.freezData = {
					vx: this.player.vx,
					vy: this.player.vy,
					angularVelocity: this.player.angularVelocity,
					isStatic: this.player.isStatic,
				};
				this.player.vx = 0; // Stop horizontal movement upon arrival
				this.player.vy = 0; // Stop vertical movement upon arrival
				this.player.isStatic = true; // Optionally set the player to static if you want to disable all physics interactions
				// console.log(this.player.vx);
				this.stoped = true;
			}
			return true;
		}
		if (t && distanceSquared < 10000) {
			console.log(
				'approaching',
				this.player.vx,
				distanceSquared,
				Math.sqrt(distanceSquared),
				requiredRadius * requiredRadius,
				requiredRadius,
			);
		}
		// console.log('no', distanceSquared, requiredRadius * requiredRadius, requiredRadius);
		this.stoped = false;
		return false;
	}
	_getPlayerCenter() {
		return {
			x: this.player.x + this.player.w / 2,
			y: this.player.y + this.player.h / 2,
		};
	}
	/**
	 * Centralized execution pipeline for connection system requests
	 * @param {string} actionType - The design identifier for the operation
	 * @param {any} payload - Dynamic configuration fields
	 */
	executeAction(actionType, payload = {}) {
		console.log(actionType, payload);
		switch (actionType) {
			case 'PLAY_ANIMATION':
				// Routes rendering changes safely to the sprite controller
				// Expects: { name: string }
				this.play(payload.name);
				break;
			case 'UNFREEZE':
				// Handle the unfreeze action
				this.unfreeze();
				break;

			default:
				console.warn(`Crawler.executeAction: Unknown action type "${actionType}" requested.`);
				break;
		}
	}
	/**
	 *
	 * @param {string} animationName
	 * @returns
	 */
	play(animationName) {
		console.log(animationName);
		switch (animationName) {
			case 'walk_right':
				this.player.vx = 1;
				break;
			case 'walk_left':
				console.log(this.player.vx);
				this.player.vx = -1;
				break;
		}
	}
	/**
	 * Unfreezes the crawler's velocity
	 */
	unfreeze(payload = {}) {
		const { vx, vy, angularVelocity, isStatic } = this.player;
		this.freezData = { vx, vy, angularVelocity, isStatic, ...(this.freezData || {}), ...payload };
		this.player.vx = this.freezData.vx;
		console.error(this.freezData.vx);
		this.player.vy = this.freezData.vy;
		this.player.angularVelocity = this.freezData.angularVelocity;
		this.player.isStatic = this.freezData.isStatic;
		this.freezData = null;
	}
}
