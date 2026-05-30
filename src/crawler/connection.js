// @ts-check
/** @typedef {import('./node.js').default} Node */
/** @typedef {import('./crawler.js').default} Crawler */
export default class Connection {
	// 1. A static map attached directly to the class definition
	/**
	 * @type {Map<string,Connection>}
	 */
	static instanceRegistry = new Map();
	/**
	 *
	 * @param {string} id
	 * @returns
	 */
	static getById(id) {
		return Connection.instanceRegistry.get(id);
	}
	/**
	 * @param {string} id - The unique design ID for this specific path segment
	 * @param {Node} nextNode - The explicit destination Node instance
	 * @param {any} config - The raw properties object (e.g., { cmd: 'jump_right', cost: 10, requiresKey: 'red' })
	 */
	constructor(id, nextNode, config = {}) {
		console.log(config);
		this.id = id;
		this.next = nextNode; // Reference to the target Node object
		this.nextNode = nextNode; // Reference to the target Node object

		// Explicit core properties
		this.cmd = config.cmd || 'free'; // Default to 'free' if no command specified
		this.cost = config.cost !== undefined ? config.cost : 1;

		// Store any extra dynamic parameters securely
		this.config = config;
		this.isActivated = false;
		this.isValidated = false;
		this.isCmdFired = false;
		Connection.instanceRegistry.set(id, this);
	}

	/**
	 * A helper method to instantly check if the crawler can use this link right now.
	 * @param {Crawler} crawler - Reference to the crawler entity
	 *
	 */
	update(crawler) {
		// if (this.id === 'eed') {
		// 	console.log(this.isActivated);
		// }
		if (this.id === 'eed' && !this.isActivated) {
			console.log(this.isCmdFired, this.isActivated, this.isValidated);
		}
		if (!this.isActive(crawler)) return;
		if (this.id === 'eed' && !this.isCmdFired) {
			console.log(this.isCmdFired, this.isActivated, this.isValidated);
		}
		if (!this.isCommandExecuted(crawler)) {
			return;
		}
		// if (this.id === 'eed') {
		// 	console.log(this.next.isArrived, this.isActivated, this.isValidated);
		// }
		if (!this.hasArrived(crawler)) {
			return;
		}
		if (this.id === 'eed') {
			console.log(this.next.isArrived, this.isActivated, this.isValidated);
		}
		// console.log('yes');
		this.resolveNextConnection(crawler);
	}

	/**
	 *
	 * @param {Crawler} crawler - Reference to the crawler
	 * @returns {boolean}
	 */
	isActive(crawler) {
		// ==========================================
		// PHASE 1: ACTIVATION & REDIRECTION ROUTING
		// ==========================================
		if (!crawler.isActivated) {
			if (crawler.activatorId === this.id) {
				return this.activateCrawler(crawler);
			} else {
				return crawler.activateConnectionById(crawler.activatorId);
			}
		}
		if (!this.isActivated) {
			return this.activate(crawler);
		}
		return true;
	}
	/**
	 *
	 * @param {Crawler} crawler - Reference to the crawler
	 * @returns {boolean}
	 */
	activateCrawler(crawler) {
		if (!this.activate(crawler)) {
			return false;
		}
		crawler.isActivated = true;
		return true;
	}
	/**
	 *
	 * @param {Crawler} crawler - Reference to the crawler
	 * @returns {boolean}
	 */
	activate(crawler) {
		const { type, entityId } = this.config.activator || {};
		if (type === 'remove_pin') {
			if (crawler.ask_isPinRemoved(entityId)) {
				this.isActivated = true;
				// this.isValidated = true;
				return true;
			}
			return false;
		}
		if (type === 'active') {
			this.isActivated = true;
			// this.isValidated = true;
			return true;
		}
		return false;
	}
	/**
	 *
	 * @param {Crawler} crawler - Reference to the crawler
	 * @returns {boolean}
	 */
	isCommandExecuted(crawler) {
		// ==========================================
		// PHASE 1: FIRST-FRAME INITIALIZATION
		// ==========================================

		if (!this.isCmdFired) {
			this.fireCommand(crawler);
			return false; // Yield this single frame to let the setup settle
		}

		// ==========================================
		// PHASE 2: CONTINUOUS STATE VERIFICATION
		// ==========================================
		return this.verifyCommandCompletion(crawler);
	}

	/**
	 * One-shot command initializer. Pulls the trigger exactly once per lifecycle step.
	 * @param {Crawler} crawler
	 */
	fireCommand(crawler) {
		this.isCmdFired = true; // Mark as fired immediately

		// Execute unique one-time structural commands on the crawler body
		switch (this.cmd) {
			case 'wait_three_seconds':
				this._timer = 0;
				crawler.executeAction('PLAY_ANIMATION', { name: 'idle' });
				break;

			case 'play_activation_anim':
				crawler.executeAction('PLAY_ANIMATION', { name: 'activate' });
				break;

			case 'walk_right':
			case 'walk_left':
				crawler.executeAction('PLAY_ANIMATION', { name: this.cmd });
				break;
		}
		console.log('cmd', this.cmd);
	}
	/**
	 * Frame-by-frame status checker monitoring the running command
	 * @param {Crawler} crawler
	 * @returns {boolean}
	 * @private
	 */
	verifyCommandCompletion(crawler) {
		return true; // Placeholder: Assume all commands complete instantly for now
		// switch (this.cmd) {
		// 	case 'wait_three_seconds':
		// 		this._timer += 1;
		// 		return this._timer >= 180; // 3 seconds at 60fps

		// 	case 'play_activation_anim':
		// 		return crawler.ask_isAnimationFinished('activate');

		// 	case 'walk_right':
		// 	case 'walk_left':
		// 	case 'standby':
		// 	default:
		// 		// Normal physical tracks pass verification automatically every frame
		// 		return true;
		// }
	}
	/**
	 * Checks if the crawler's physical position matches the target node
	 * @param {Crawler} crawler
	 * @returns {boolean}
	 */
	hasArrived(crawler) {
		if (this.next.isArrived) {
			return true;
		}

		if (!crawler.ask_hasArrivedAtNode(this.nextNode, this.id === 'start')) {
			if (this.id === 'eed') {
				// console.log('waiting for arrival...', this.next.isArrived, this.isActivated, this.isValidated);
			}
			return false;
		}
		this.next.isArrived = true;
		// this.next.state = 'current';
		return this.applyArrivalEffects(crawler);
		// console.log('ask');
		// Complete delegation: Let the crawler body handle the geometric proximity math
	}
	/**
	 *
	 * @param {Crawler} crawler - Reference to the crawler
	 * @returns {boolean}
	 */
	isValid(crawler) {
		if (!this.isValidated) {
			return this.validate(crawler);
		}
		return true;
	}
	/**
	 * A method to check if the crawler can currently use this connection based on its config and state
	 * @param {Crawler} crawler
	 * @returns {boolean}
	 */
	validate(crawler) {
		// console.log(this);
		const { type } = this.config.validator || {};
		// console.log(type);
		if (type === 'valid') {
			this.isValidated = true;
			return true;
		}
		if (!type || type === 'active') {
			// console.log('here');
			return this.activate(crawler);
		}
		return false;
	}
	/**
	 *
	 * @param {Crawler} crawler
	 * @returns
	 */
	resolveNextConnection(crawler) {
		const newConnection = this.next.getValidConnection(crawler);
		if (this.id === 'eed') {
			// console.log(newConnection);
		}
		if (!newConnection) return;
		// this.next.state = 'old';
		this.isActivated = false;
		this.isValidated = false;
		this.isCmdFired = false;
		this.next.state = 'current';
		crawler.switchConnection(newConnection);
		newConnection.next.state = 'goal';
		console.log(newConnection);
	}
	/**
	 * Applies any special effects or state changes upon arriving at the next node
	 * @param {Crawler} crawler
	 * @returns {boolean}
	 */
	applyArrivalEffects(crawler) {
		console.log(this.nextNode);
		if (!this.next.extraData.arrivalEffects) {
			return true;
		}
		const { arrivalEffects } = this.next.extraData;
		// if (config.type === 'timed_gate') {
		// 	// Example effect: Open the gate for 5 seconds
		// 	config.isGateOpen = true;
		// 	setTimeout(() => {
		// 		config.isGateOpen = false;
		// 	}, 5000);
		// }
		switch (arrivalEffects.action) {
			case 'UNFREEZE':
				crawler.executeAction('UNFREEZE');
				break;
		}
		if (arrivalEffects.watchArrival) {
			this.next.isArrived = false;
		}
		return true;
	}

	// /**
	//  * A helper method to instantly check if the crawler can use this link right now.
	//  * @param {Object} crawlerRef - Reference to the crawler entity
	//  * @returns {boolean}
	//  */
	// isAvailable(crawlerRef) {
	// 	// Example condition check: If this specific jump connection requires an upgrade
	// 	if (this.config.requiresHighJump && !crawlerRef.player.hasHighJumpUpgrade) {
	// 		return false;
	// 	}

	// 	// Check if the destination node itself is blocked/locked
	// 	if (this.nextNode.extraData.type === 'timed_gate' && !this.nextNode.extraData.isGateOpen) {
	// 		return false;
	// 	}

	// 	return true;
	// }
}
