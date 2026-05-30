import Connection from './connection.js';

export default class Node {
	// 1. A static map attached directly to the class definition
	/**
	 * @type {Map<string,Node>}
	 */
	static instanceRegistry = new Map();
	static defaultArrivalRadius = 40; // Default radius for arrival detection, can be overridden by individual nodes

	/**
	 *
	 * @param {string} id
	 * @param {number} x
	 * @param {number} y
	 * @param {any} extraData
	 */
	constructor(id, x, y, extraData = null) {
		this.id = id || `${Math.round(x)},${Math.round(y)}`;
		this.x = Math.round(x);
		this.y = Math.round(y);
		/**
		 * @type {Connection []}
		 */
		this.connections = []; // Holds Connection instances
		this.extraData = extraData || { type: 'standard' };
		this.state = 'standard';
		this.isArrived = false;
	}
	get arrivalRadius() {
		return this.extraData.arrivalRadius || Node.defaultArrivalRadius;
	}

	/**
	 * Factory method to fetch an existing unique Node or generate a new one.
	 * @param {string} id
	 * @param {*} x
	 * @param {*} y
	 * @param {*} extraData
	 * @returns {Node}
	 */
	static getInstance(id, x = null, y = null, extraData = null) {
		if (!id || id === '0,0') {
			console.error(id, x, y, extraData);
		}
		// If an ID wasn't provided, generate it instantly from coordinates
		const targetId = id || `${Math.round(x)},${Math.round(y)}`;

		// Check our global class registry map
		const existingNode = Node.instanceRegistry.get(targetId);
		if (existingNode) {
			// Optional: Update data if new configuration is loaded over it
			if (x !== null) existingNode.x = x;
			if (y !== null) existingNode.y = y;
			if (extraData) existingNode.extraData = extraData;

			return existingNode;
		}

		// Otherwise, create a brand new one and register it
		const newNode = new Node(targetId, x, y, extraData);
		Node.instanceRegistry.set(targetId, newNode);

		return newNode;
	}
	/**
	 *
	 * @param {string} id
	 * @returns {Node}
	 */
	static getById(id) {
		const node = Node.instanceRegistry.get(id);
		if (!node) {
			throw new Error(`Node with ID "${id}" not found in registry.`);
		}
		return node;
	}

	/**
	 * Essential utility to wipe memory clean when changing or reloading levels
	 */
	static clearRegistry() {
		Node.instanceRegistry.clear();
	}
	/**
	 *
	 * @param {*} connBundle
	 * @returns
	 */

	addConnection(connBundle) {
		const existConn = Connection.getById(connBundle.id);
		if (existConn) {
			const alreadyExists = this.connections.some((conn) => conn.nextNode.id === nextNode.id);
			if (alreadyExists) {
				return;
			}
			this.connections.push(existConn);
			return;
		}
		// 2. We can pass coordinates or IDs directly here.
		// If the target node hasn't been parsed yet, getInstance instantly creates it on the fly!
		const nextNode = Node.getInstance(connBundle.nextNodeId);

		this.connections.push(new Connection(connBundle.id, nextNode, connBundle));
	}
	/**
	 * A method to check if the crawler can currently use this connection based on its config and state
	 * @param {Crawler} crawler
	 * @returns {Connection | null} - Returns the valid Connection instance if usable, or null if not
	 */
	getValidConnection(crawler) {
		// 4. The Node uses its own data list to find the matching path
		return this.connections.find((conn) => conn.isValid(crawler)) || null;
	}
	/**
	 *
	 * @param {CanvasRenderingContext2D} ctx
	 * @returns
	 */
	draw(ctx) {
		// return;
		if (this.state === 'old') return;
		this.drawConnections(ctx);
		if (this.state === 'current') {
			if (!this.isArrived) {
				ctx.fillStyle = '#ffff00'; // Bright Yellow for the current node after arrival
				ctx.strokeStyle = '#ffff00'; // Bright Yellow for the current node after arrival
			} else {
				ctx.fillStyle = '#ff00ff'; // Bright Fuchsia for active location
				ctx.strokeStyle = '#ff00ff'; // Bright Fuchsia for active location
			}
		} else if (this.state === 'goal') {
			if (!this.isArrived) {
				ctx.fillStyle = '#0000ff'; // Bright Green for the goal node before arrival
				ctx.strokeStyle = '#0000ff'; // Bright Green for the goal node before arrival
			} else {
				ctx.fillStyle = '#00ff00'; // Cyan for standard checkpoints
				ctx.strokeStyle = '#00ff00'; // Cyan for standard checkpoints
			}
		} else {
			ctx.fillStyle = '#00ffff'; // Cyan for standard checkpoints
			ctx.strokeStyle = '#00ffff'; // Cyan for standard checkpoints
		}
		ctx.beginPath();
		ctx.arc(this.x, this.y, 5, 0, Math.PI * 2);

		// Highlight the this the crawler is currently resting on/moving from
		ctx.fill();
		ctx.beginPath();
		ctx.arc(this.x, this.y, this.arrivalRadius, 0, Math.PI * 2);

		// Highlight the this the crawler is currently resting on/moving from
		ctx.stroke();
	}
	/**
	 *
	 * @param {CanvasRenderingContext2D} ctx
	 */
	drawConnections(ctx) {
		if (this.state !== 'current') return;
		for (let j = 0; j < this.connections.length; j++) {
			const conn = this.connections[j];
			// Draw a line from this node to its connected neighbor
			ctx.beginPath();
			ctx.moveTo(this.x, this.y);
			ctx.lineTo(conn.next.x, conn.next.y);
			// Color code the lines based on the command type
			if (conn.cmd.startsWith('jump')) {
				ctx.strokeStyle = 'rgba(255, 165, 0, 0.6)'; // Orange for Jumps
			} else {
				ctx.strokeStyle = 'rgba(0, 255, 0, 0.6)'; // Green for Walks
			}
			ctx.stroke();
		}
	}
}
