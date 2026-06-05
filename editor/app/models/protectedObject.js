export default class ProtectedObject {
	constructor() {
		if (this.constructor === ProtectedObject) {
			throw new Error("AbstractClassError: 'ProtectedObject' cannot be instantiated directly.");
		}

		let protoChain = this._getProtoChainTree();

		// This bucket grows as we move down the inheritance chain
		const cumulativeProtectedRules = new Set();

		while (protoChain && protoChain.proto && protoChain.child?.proto) {
			const parentProto = protoChain.proto;
			const childProto = protoChain.child.proto;
			const parentConstructor = parentProto.constructor;

			// 1. Gather brand-new underscore methods introduced at this specific parent layer
			Object.getOwnPropertyNames(parentProto).forEach((method) => {
				if (method.startsWith('_') && typeof parentProto[method] === 'function') {
					cumulativeProtectedRules.add(method);
				}
			});

			// 2. Gather brand-new non-underscored methods declared at this specific parent layer
			if (Object.prototype.hasOwnProperty.call(parentConstructor, 'protectedMethods')) {
				if (parentConstructor.protectedMethods instanceof Set) {
					parentConstructor.protectedMethods.forEach((method) => {
						cumulativeProtectedRules.add(method);
					});
				}
			}

			// 3. ENFORCE ALL ACCUMULATED RULES UP TO THIS POINT
			// If the child overrides ANY method provided by ANY ancestor above it, crash!
			cumulativeProtectedRules.forEach((method) => {
				if (childProto.hasOwnProperty(method) && typeof this[method] === 'function') {
					throw new TypeError(
						`OverridingError: Method '${method}' is a final protected utility. ` +
							`Class '${childProto.constructor.name}' is not permitted to override it.`,
					);
				}
			});

			// Move to the next layer down the chain
			protoChain = protoChain.child;
		}
	}

	_getProtoChainTree() {
		const stack = [];
		let current = Object.getPrototypeOf(this);

		while (current && current !== Object.prototype) {
			stack.unshift(current);
			current = Object.getPrototypeOf(current);
		}

		let tree = null;
		let currentLeaf = null;

		for (const proto of stack) {
			const node = { proto, child: null };
			if (!tree) {
				tree = node;
			} else {
				currentLeaf.child = node;
			}
			currentLeaf = node;
		}

		return tree;
	}
}
