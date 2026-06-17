export const genId = () => {
	return Math.random().toString(36).substr(2, 9);
};
export const boxContains = (box, x, y, include = false) => {
	const bx = box.x + (include ? -0.1 : 0);
	const by = box.y + (include ? -0.1 : 0);
	return bx < x && bx + box.width > x && by < y && by + box.height > y;
};
export const circleContains = (circle, x, y) => {
	// 1. Calculate the horizontal and vertical distance components
	const dx = x - circle.x;
	const dy = y - circle.y;

	// 2. Square both distances and sum them up
	const distanceSquared = dx * dx + dy * dy;

	// 3. Compare directly to the squared radius
	return distanceSquared <= circle.radius * circle.radius;
};
/**
 * Flattens a nested object into a single-level object with dot-notation keys.
 * @param {Object} obj - The nested object to flatten.
 * @param {String} currentPath - Internal tracking string for recursion keys.
 * @param {Object} accu - Internal accumulator object gathering the flat data.
 * @returns {Object} A flat object with no nested objects.
 */
export function flattenObject(obj, currentPath = '', accu = {}) {
	// Guard clause for null or non-object primitives
	if (obj === null || typeof obj !== 'object') {
		return accu;
	}

	for (const key in obj) {
		if (Object.prototype.hasOwnProperty.call(obj, key)) {
			// Construct the new dot-notation key path
			const newPath = currentPath ? `${currentPath}.${key}` : key;
			const value = obj[key];

			// If the value is a plain object (and not null), recurse deeper
			if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
				flattenObject(value, newPath, accu);
			} else {
				// Otherwise, we hit a primitive value (Number, String, Boolean)—assign it!
				accu[newPath] = value;
			}
		}
	}

	return accu;
}
/**
 * Unflattens a single-level object with dot-notation keys back into a nested object structure.
 * @param {Object} flatObj - The flat object to unflatten.
 * @returns {Object} The restored nested object.
 */
export function unflattenObject(flatObj) {
	if (flatObj === null || typeof flatObj !== 'object') {
		return flatObj;
	}

	const result = {};

	for (const keyPath in flatObj) {
		if (Object.prototype.hasOwnProperty.call(flatObj, keyPath)) {
			const value = flatObj[keyPath];

			// Split the path into individual key segments (e.g., ['c', 'e', 'f'])
			const keys = keyPath.split('.');

			// Set a pointer reference to walk the building object tree
			let currentPointer = result;

			// Iterate through the keys up until the very last one
			for (let i = 0; i < keys.length - 1; i++) {
				const currentKey = keys[i];

				// If the path doesn't exist yet, initialize it as an empty object
				if (currentPointer[currentKey] === undefined) {
					currentPointer[currentKey] = {};
				}

				// Move the pointer deeper into the newly found or created object layer
				currentPointer = currentPointer[currentKey];
			}

			// Assign the value to the absolute final key segment
			const finalKey = keys[keys.length - 1];
			currentPointer[finalKey] = value;
		}
	}

	return result;
}
/**
 *
 * @param {string} newName
 * @param {Array<string>} names
 * @returns
 */
export function getNewName(newName, names) {
	const namesSet = new Set(names);
	let name = newName;
	let _count = 1;
	while (namesSet.has(name)) {
		name = `${newName}-${++_count}`;
	}
	return name;
}
export function snapTo16(val) {
	return Math.ceil(val / 16) * 16;
}
/**
 * Validates if a given string is a standard UUID v4 format.
 * @param {string} uuidStr - The string reference to test (e.g. asset IDs)
 * @returns {boolean}
 */
export function isValidUUID(uuidStr) {
	const uuidv4Regex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
	return uuidv4Regex.test(uuidStr);
}
/**
 * Determines if two bounding boxes overlap using AABB collision detection.
 * @param {Object} boxA - The first bounding box {x, y, width, height}
 * @param {Object} boxB - The second bounding box {x, y, width, height}
 * @returns {boolean} True if a collision is detected
 */
export function isCollided(boxA, boxB) {
	return (
		boxA.x < boxB.x + boxB.width && // Box A's left edge is to the left of Box B's right edge
		boxA.x + boxA.width > boxB.x && // Box A's right edge is to the right of Box B's left edge
		boxA.y < boxB.y + boxB.height && // Box A's top edge is above Box B's bottom edge
		boxA.y + boxA.height > boxB.y // Box A's bottom edge is below Box B's top edge
	);
}
