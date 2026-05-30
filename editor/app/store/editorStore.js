class EditorStore extends EventTarget {
	constructor() {
		super();
		// 1. Core Editor State (Your Raw Data)
		this.state = {
			lastChange: 0,
			blocks: [], // Array representing your grid layout
			nodes: [], // Array representing your grid layout
		};
		// Configuration variables for our timing gate
		this._lastNotificationTime = 0;
		this._debounceTimeout = null;
		this._cooldownThreshold = 50; // Milliseconds (Adjust as needed)
		window.addEventListener('beforeunload', () => {
			this._writeToLocalStorage();
		});
		this._restoreFromLocalStorage();
	}
	updateAction(action) {
		this._notify('editor-action', action);
	}
	setState(property, value) {
		this.state[property] = value;
		this._notify(property, value);
	}
	getState(property) {
		return this.state[property];
	}

	// Your internal notification engine mechanism
	_notify(property, value) {
		const now = performance.now();
		const elapsedTime = now - this._lastNotificationTime;

		// Clear any pending delayed notifications waiting in the wings
		clearTimeout(this._debounceTimeout);

		if (elapsedTime >= this._cooldownThreshold) {
			// 🚀 CASE 1: Immediate Dispatch (First hit or user paused long enough)
			this._executeNotification(now, property, value);
		} else {
			// ⏳ CASE 2: Debounce Window (User is updating state too fast)
			this._debounceTimeout = setTimeout(() => {
				// Use the current execution timestamp for the next cycle's evaluation
				this._executeNotification(performance.now(), property, value);
			}, this._cooldownThreshold);
		}
	}

	// The actual loop runner that triggers your components' updates
	_executeNotification(timestamp, property, value) {
		this._lastNotificationTime = timestamp;
		console.log('object');
		this.dispatchEvent(
			new CustomEvent('state-changed', {
				detail: {
					property,
					value,
				},
			}),
		);
	}
	_writeToLocalStorage() {
		localStorage.setItem('store-state', JSON.stringify({ blocks: this.state.blocks, nodes: this.state.nodes }));
		// if()
	}
	_restoreFromLocalStorage() {
		try {
			const store = localStorage.getItem('store-state');
			if (!store) return;
			const state = JSON.parse(store);
			this.state = {
				...this.state,
				...state,
			};
		} catch (error) {
			console.error(error);
		}
	}

	// getWatchedState(properties) {
	// 	const state = {};
	// 	for (const prop of properties) {
	// 		state[prop] = this.state[prop];
	// 	}
	// 	return state;
	// }
}

// 3. Export a single instance (The Singleton)
export const editorStore = new EditorStore();
