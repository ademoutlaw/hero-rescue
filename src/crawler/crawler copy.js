// @ts-nocheck
import Node from './node.js';
let t = true;
export default class Crawler {
	constructor(world, path) {
		this.world = world;
		this.player = world.player;

		this.currentNode = null;
		this.targetConnection = null;
		this.nodeArrivalRadius = 8;

		// Crawler states: 'idle', 'obstructed', 'travelling'
		this.state = 'idle';
		console.log(this);
	}
	init(path, id) {
		this.loadRuntimePaths(path, id);
	}

	// Call this to setup the crawler with a starting node network
	initold(startNode) {
		this.currentNode = startNode;
		this.targetConnection = null;
		this.state = 'idle';
	}
	update() {
		if (this.state === 'idle') {
			this.updateIdle();
			return;
		}
		if (this.state === 'obstructed') {
			this.evaluatePath();
			return;
		}
		if (this.state === 'travelling') {
			this.trackTravel();
			return;
		}
	}
	// 1. Explicitly monitors the world trigger while resting on standby
	updateIdle() {
		if (this.world.isStart) {
			// Snap the player center onto the initial starting checkpoint node
			// this.player.x = this.currentNode.x - this.player.width / 2;
			// this.player.y = this.currentNode.y - this.player.height / 2;

			// Advance straight to assessing the branches
			this.state = 'obstructed';
		}
	}
	// 2. Evaluating branches to find an unblocked path
	evaluatePath() {
		// If this node has no connections, the crawler has reached the final goal
		if (this.currentNode.connections.length === 0) {
			this.player.vx = 0;
			this.player.vy = 0;
			this.state = 'idle';
			console.log('Goal Spot Reached!');
			return;
		}

		const validConnections = [];

		// Scan choices from our current node position
		for (let i = 0; i < this.currentNode.connections.length; i++) {
			const conn = this.currentNode.connections[i];

			// Use the newly named unobstructed checker
			if (true || this.isUnobstructedPath(this.currentNode, conn.nextNode)) {
				validConnections.push(conn);
			}
		}

		// Still blocked: Keep player frozen and remain in the 'obstructed' state
		if (validConnections.length === 0) {
			this.player.vx = 0;
			this.player.vy = 0;
			return;
		}

		// Path found! Pick one randomly
		this.targetConnection = validConnections[Math.floor(Math.random() * validConnections.length)];

		// Execute the command attached to this route
		this.executeCommand(this.targetConnection.cmd);

		// Transition to travel mode
		this.state = 'travelling';
	}
	// 3. Driving movement and monitoring arrival at the next node
	trackTravel() {
		// Continuously apply the overridden inputs to maintain the player's speed/action
		// this.executeCommand(this.targetConnection.cmd);

		// Check if the player's bounding box has hit the destination node
		if (this.hasArrivedAt(this.targetConnection.next)) {
			// Update the crawler's current position checkpoint to the new node
			this.currentNode.state = 'old';
			this.currentNode = this.targetConnection.next;
			this.currentNode.state = 'current';

			// Wipe out the old target reference
			this.targetConnection = null;

			// Instantly loop back to assess the next set of branching choices
			this.state = 'obstructed';
		}
	}

	// --- Core Utility Helper Methods ---

	isPathClear(nodeA, nodeB) {
		const minX = Math.min(nodeA.x, nodeB.x) - this.player.width;
		const maxX = Math.max(nodeA.x, nodeB.x) + this.player.width;
		const minY = Math.min(nodeA.y, nodeB.y) - this.player.height;
		const maxY = Math.max(nodeA.y, nodeB.y) + this.player.height;

		const obstacles = this.world.getEntitiesInBox(minX, minY, maxX, maxY);
		const pathSimulation = {
			x: nodeA.x - this.player.width / 2,
			y: nodeA.y - this.player.height / 2,
			width: this.player.width,
			height: this.player.height,
			vx: nodeB.x - nodeA.x,
			vy: nodeB.y - nodeA.y,
		};

		for (let i = 0; i < obstacles.length; i++) {
			const hitData = this.player.preciseSweptCheck(pathSimulation, obstacles[i]);
			if (hitData.hasCollided && hitData.time < 1.0) {
				return false;
			}
		}
		return true;
	}

	executeCommand(cmd) {
		switch (cmd) {
			case 'fall':
				this.player.vx = 0;
				break;
			case 'walk_left':
				this.player.vx = -2;
				break;
			case 'walk_right':
				this.player.vx = 2;
				break;
			case 'jump_left':
				this.player.vx = -2;
				if (this.player.isGrounded) this.player.vy = -5;
				break;
			case 'jump_right':
				this.player.vx = 2;
				if (this.player.isGrounded) this.player.vy = -5;
				break;
		}
	}

	hasArrivedAt(node) {
		const playerCenterX = this.player.x + this.player.w / 2;
		const playerCenterY = this.player.y + this.player.w / 2;
		const dx = playerCenterX - node.x;
		const dy = playerCenterY - node.y;
		return dx * dx + dy * dy < this.nodeArrivalRadius * this.nodeArrivalRadius;
	}

	// ------------------------- builder
	/**
	 * Initializes the crawler, dynamically builds the node graph layout,
	 * and sets up the starting tracking reference.
	 * @param {Object} targetPos - The destination coordinate object {x, y}
	 */
	init2(targetPos) {
		// 1. Establish the key spatial positions as raw node objects
		const startNode = this.initStartNode();

		const goalNode = {
			x: targetPos.x,
			y: targetPos.y,
			connections: [],
		};

		// 2. Generate intermediate pathfinding nodes based on fixed obstacles
		// For example, finding the corner edges of platforms/walls in the world
		const structuralNodes = this.calculateObstacleCornerNodes();
		console.log(startNode);
		console.log(goalNode);
		console.log(structuralNodes);
		this.allNodesDebugList = [startNode, ...structuralNodes, goalNode];

		// 3. Link the nodes together into a traversable graph network
		this.buildConnections(startNode, goalNode, structuralNodes);

		// 4. Anchor the crawler's state machine to the beginning of the network
		this.currentNode = startNode;
		this.targetConnection = null;
		this.state = 'idle';
	}
	init3(targetPos) {
		// 1. Establish our absolute start and goal nodes
		// 1. Establish the key spatial positions as raw node objects
		const startNode = this.initStartNode();
		// const startNode = {
		// 	x: this.player.x + this.player.width / 2,
		// 	y: this.player.y + this.player.height / 2,
		// 	connections: [],
		// };
		const goalNode = { x: targetPos.x, y: targetPos.y, connections: [] };

		// 2. Explore the world dynamically using a queue (Flood Fill style)
		const generatedNodes = this.exploreWorldSpace(startNode, goalNode);

		// 3. Filter out all connections and nodes that cannot physically reach the goal
		this.pruneDeadEnds(startNode, goalNode, generatedNodes);

		// 4. Fire up the crawler state machine
		this.currentNode = startNode;
		this.targetConnection = null;
		this.state = 'idle';

		// Save for your canvas debug rendering tool
		this.allNodesDebugList = [startNode, ...generatedNodes, goalNode];
	}
	initStartNode() {
		const firstFloorY = 416;
		return {
			x: this.player.x + this.player.w / 2,
			y: firstFloorY - 8,
			connections: [],
		};
	}
	exploreWorldSpace(startNode, goalNode) {
		const discoveredNodes = [startNode];
		const queue = [startNode]; // Nodes waiting to be explored from

		// Prevent infinite loops by limiting total sampled nodes
		const MAX_NODES = 200;

		while (queue.length > 0 && discoveredNodes.length < MAX_NODES) {
			const currentNode = queue.shift();

			// Try different actions from this position: Walk Left, Walk Right, Jump Left, Jump Right
			const actions = ['walk_left', 'walk_right', 'jump_left', 'jump_right'];

			for (let action of actions) {
				// Simulate where this action takes the player physically
				const resultPos = this.simulateTrajectory(currentNode, action);

				if (resultPos) {
					// Check if we already have a node very close to this result position
					let existingNode = this.findNearbyNode(resultPos.x, resultPos.y, discoveredNodes);

					if (!existingNode) {
						// Create a brand new node where the physics simulation stopped/landed
						existingNode = { x: resultPos.x, y: resultPos.y, connections: [] };
						discoveredNodes.push(existingNode);
						queue.push(existingNode); // Add to queue to explore from *this* new spot later
					}

					// Link the current node to this landing/stopping node
					currentNode.connections.push({ nextNode: existingNode, cmd: action });
				}
			}

			// If we are within line-of-sight and jumping distance of the goal, link it directly!
			if (this.isUnobstructedPath(currentNode, goalNode) && this.getDistanceSq(currentNode, goalNode) < 10000) {
				const finalCmd = goalNode.x > currentNode.x ? 'walk_right' : 'walk_left';
				currentNode.connections.push({ nextNode: goalNode, cmd: finalCmd });
			}
		}

		return discoveredNodes;
	}
	/**
	 * Simulates a single action using your physics swept checks.
	 * Returns {x, y} landing position, or null if it's a fatal fall/impossible jump.
	 */
	simulateTrajectory(fromNode, action) {
		// Here you run a mini loop running your swept checks frame-by-frame
		// For 'walk_right': move X forward until hitData.hasCollided OR player falls off ledge.
		// For 'jump_right': simulate gravity over multiple frames until player hits a floor.

		// If it hits a wall -> Return position right before impact
		// If it clears a gap and lands safely -> Return landing position
		// If it falls into a bottomless pit -> Return null (ignore this node)

		return this.world.runMiniPhysicsSimulation(fromNode.x, fromNode.y, action, this.player);
	}
	/**
 * I need to understand  the // 2. Explore the world dynamically using a queue (Flood Fill style)
        const generatedNodes = this.exploreWorldSpace(startNode, goalNode);
and I wonder if is better to use a Node class and what about recursive mode
 * @param {*} x 
 * @param {*} y 
 * @param {*} nodeList 
 * @returns 
 */
	findNearbyNode(x, y, nodeList) {
		const snapRadius = 12; // Group positions within 12 pixels together
		for (let node of nodeList) {
			const dx = node.x - x;
			const dy = node.y - y;
			if (dx * dx + dy * dy < snapRadius * snapRadius) {
				return node;
			}
		}
		return null;
	}

	calculateObstacleCornerNodes() {
		const nodes = [];
		const staticObjects = this.world.getStaticObstacles();

		// Loop through static world geometry to extract safe navigation ledge positions
		for (let i = 0; i < staticObjects.length; i++) {
			const obs = staticObjects[i];

			// Example: Generate nodes just slightly offset from the top corners of a platform
			const offset = 8;
			nodes.push({ x: obs.x - offset, y: obs.y - offset, connections: [] }); // Top-Left corner
			nodes.push({ x: obs.x + obs.w + offset, y: obs.y - offset, connections: [] }); // Top-Right corner
		}

		return nodes;
	}

	buildConnections(startNode, goalNode, structuralNodes) {
		// Combine all possible checkpoints into a master list for scanning
		const allNodes = [startNode, ...structuralNodes, goalNode];

		// Double-loop to test line-of-sight and link nodes close to each other
		for (let i = 0; i < allNodes.length; i++) {
			const nodeA = allNodes[i];

			for (let j = 0; j < allNodes.length; j++) {
				if (i === j) continue; // Skip connecting a node to itself
				const nodeB = allNodes[j];

				// Check distance limit so the player doesn't try to cross the whole screen at once
				const distSq = this.getDistanceSq(nodeA, nodeB);
				if (distSq > 25000) continue; // Maximum leap distance threshold (e.g., ~158 pixels)

				// Determine the correct driving command based on relative positions
				const cmd = this.determineCommand(nodeA, nodeB);

				// If it's a valid movement trajectory, link it up
				if (cmd) {
					nodeA.connections.push({ nextNode: nodeB, cmd: cmd });
				}
			}
		}
	}

	determineCommand(nodeA, nodeB) {
		const dx = nodeB.x - nodeA.x;
		const dy = nodeB.y - nodeA.y;

		// Simple vector analysis to assign driving rules
		if (Math.abs(dy) < 16) {
			return dx > 0 ? 'walk_right' : 'walk_left';
		}
		if (dy < -16) {
			// Target is higher up, require a jump operation
			return dx > 0 ? 'jump_right' : 'jump_left';
		}

		// Dropping down safely
		return dx > 0 ? 'walk_right' : 'walk_left';
	}

	getDistanceSq(nodeA, nodeB) {
		const dx = nodeB.x - nodeA.x;
		const dy = nodeB.y - nodeA.y;
		return dx * dx + dy * dy;
	}

	/* test the data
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
			if (t) {
				console.log(node);
			}

			node.draw(ctx);
		}
		t = false;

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
	 * @param {Array} preBuiltPathArray - The parsed JSON data array loaded from your file
	 * @param {string} startNodeId - The ID of the node where the player starts
	 */
	loadRuntimePaths(preBuiltPathArray, startNodeId) {
		// Always clear the old level memory map first before starting a clean layout
		Node.clearRegistry();

		// Loop through the data directly!
		preBuiltPathArray.forEach((data) => {
			console.log(data);
			// 1. Fetch or create the base node safely
			const currentNode = Node.getInstance(data.id, data.x, data.y, data.extraData);

			data.connections.forEach((connBundle) => {
				console.log(connBundle);
				// 2. We can pass coordinates or IDs directly here.
				currentNode.addConnection(connBundle);
			});
		});

		// Extract all managed nodes instantly from the global class registry
		this.allNodesDebugList = Array.from(Node.instanceRegistry.values());
		this.currentNode = Node.instanceRegistry.get(startNodeId) || this.allNodesDebugList[0];
		this.currentNode.state = 'current';
		this.targetConnection = null;
		this.state = 'idle';
	}
	loadRuntimePaths2(preBuiltPathArray, startNodeId) {
		const nodesMap = new Map();

		// 1. First pass: Re-create all the blank Node objects in memory
		preBuiltPathArray.forEach((data) => {
			const node = new Node(data.x, data.y);
			node.id = data.id;
			nodesMap.set(node.id, node);
		});

		// 2. Second pass: Re-link the connections using the saved IDs
		preBuiltPathArray.forEach((data) => {
			const currentNode = nodesMap.get(data.id);
			console.log(currentNode, data);
			data.connections.forEach((connData) => {
				const targetNode = nodesMap.get(connData.nextNodeId);
				if (targetNode) {
					currentNode.addConnection(targetNode, connData.cmd);
				}
			});
		});

		// 3. Convert map back to our debug array for visual confirmation
		this.allNodesDebugList = Array.from(nodesMap.values());

		// 4. Snap the crawler straight to the designated level starting point
		this.currentNode = nodesMap.get(startNodeId) || this.allNodesDebugList[0];
		this.currentNode.state = 'current';
		this.targetConnection = null;
		this.state = 'idle';
	}
	click() {
		console.log(this.player.x + 16, this.player.y + 24);
	}
}
class Node2 {
	constructor(x, y) {
		this.x = x;
		this.y = y;
		this.connections = []; // Stores objects: { nextNode, cmd }

		// Helpful properties for pathfinding extensions later (like A*)
		this.id = `${Math.round(x)},${Math.round(y)}`;
	}

	/**
	 * Links this node to another node with a movement command
	 */
	addConnection(next, command) {
		// Prevent duplicate connections to the exact same node
		const exists = this.connections.some((c) => c.next === next);
		if (!exists) {
			this.connections.push({ next, nextId: next.id, cmd: command });
		}
	}
	draw(ctx) {
		// return;
		if (this.state === 'old') return;
		if (this.state === 'current') {
			ctx.fillStyle = '#ff00ff'; // Bright Fuchsia for active location
			ctx.strokeStyle = '#ff00ff'; // Bright Fuchsia for active location
		} else if (this.state === 'goal') {
			ctx.fillStyle = '#00ff00'; // Cyan for standard checkpoints
			ctx.strokeStyle = '#00ff00'; // Cyan for standard checkpoints
		} else {
			ctx.fillStyle = '#00ffff'; // Cyan for standard checkpoints
			ctx.strokeStyle = '#00ffff'; // Cyan for standard checkpoints
		}
		ctx.beginPath();
		ctx.arc(this.x, this.y, 5, 0, Math.PI * 2);

		// Highlight the this the crawler is currently resting on/moving from
		ctx.fill();
		ctx.beginPath();
		ctx.arc(this.x, this.y, 64, 0, Math.PI * 2);

		// Highlight the this the crawler is currently resting on/moving from
		ctx.stroke();
	}
}
class Crawler2 {
	constructor(player, world) {
		this.player = player;
		this.world = world;
		this.state = 'idle';
	}

	init(targetPos) {
		// 1. Establish our absolute start and goal nodes
		const startNode = {
			x: this.player.x + this.player.width / 2,
			y: this.player.y + this.player.height / 2,
			connections: [],
		};
		const goalNode = { x: targetPos.x, y: targetPos.y, connections: [] };

		// 2. Explore the world dynamically using a queue (Flood Fill style)
		const generatedNodes = this.exploreWorldSpace(startNode, goalNode);

		// 3. Filter out all connections and nodes that cannot physically reach the goal
		this.pruneDeadEnds(startNode, goalNode, generatedNodes);

		// 4. Fire up the crawler state machine
		this.currentNode = startNode;
		this.targetConnection = null;
		this.state = 'idle';

		// Save for your canvas debug rendering tool
		this.allNodesDebugList = [startNode, ...generatedNodes, goalNode];
	}

	exploreWorldSpace(startNode, goalNode) {
		const discoveredNodes = [startNode];
		const queue = [startNode]; // Nodes waiting to be explored from

		// Prevent infinite loops by limiting total sampled nodes
		const MAX_NODES = 200;

		while (queue.length > 0 && discoveredNodes.length < MAX_NODES) {
			const currentNode = queue.shift();

			// Try different actions from this position: Walk Left, Walk Right, Jump Left, Jump Right
			const actions = ['walk_left', 'walk_right', 'jump_left', 'jump_right'];

			for (let action of actions) {
				// Simulate where this action takes the player physically
				const resultPos = this.simulateTrajectory(currentNode, action);

				if (resultPos) {
					// Check if we already have a node very close to this result position
					let existingNode = this.findNearbyNode(resultPos.x, resultPos.y, discoveredNodes);

					if (!existingNode) {
						// Create a brand new node where the physics simulation stopped/landed
						existingNode = { x: resultPos.x, y: resultPos.y, connections: [] };
						discoveredNodes.push(existingNode);
						queue.push(existingNode); // Add to queue to explore from *this* new spot later
					}

					// Link the current node to this landing/stopping node
					currentNode.connections.push({ nextNode: existingNode, cmd: action });
				}
			}

			// If we are within line-of-sight and jumping distance of the goal, link it directly!
			if (this.isUnobstructedPath(currentNode, goalNode) && this.getDistanceSq(currentNode, goalNode) < 10000) {
				const finalCmd = goalNode.x > currentNode.x ? 'walk_right' : 'walk_left';
				currentNode.connections.push({ nextNode: goalNode, cmd: finalCmd });
			}
		}

		return discoveredNodes;
	}

	/**
	 * Simulates a single action using your physics swept checks.
	 * Returns {x, y} landing position, or null if it's a fatal fall/impossible jump.
	 */
	simulateTrajectory(fromNode, action) {
		// Here you run a mini loop running your swept checks frame-by-frame
		// For 'walk_right': move X forward until hitData.hasCollided OR player falls off ledge.
		// For 'jump_right': simulate gravity over multiple frames until player hits a floor.

		// If it hits a wall -> Return position right before impact
		// If it clears a gap and lands safely -> Return landing position
		// If it falls into a bottomless pit -> Return null (ignore this node)

		return this.world.runMiniPhysicsSimulation(fromNode.x, fromNode.y, action, this.player);
	}

	findNearbyNode(x, y, nodeList) {
		const snapRadius = 12; // Group positions within 12 pixels together
		for (let node of nodeList) {
			const dx = node.x - x;
			const dy = node.y - y;
			if (dx * dx + dy * dy < snapRadius * snapRadius) {
				return node;
			}
		}
		return null;
	}
}
