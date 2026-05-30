// @ts-nocheck
export default class SAT {
	static checkOLD(polyA, polyB) {
		let overlap = Infinity;
		let smallestAxis = null;

		// 1. Get axes from both shapes
		const axes = [...SAT.getAxes(polyA), ...SAT.getAxes(polyB)];

		for (const axis of axes) {
			// 2. Project both shapes onto axis
			const p1 = SAT.project(polyA, axis);
			const p2 = SAT.project(polyB, axis);

			// 3. Look for a gap (The Separating Axis)
			if (p1.max < p2.min || p2.max < p1.min) {
				return false; // Found a gap! No collision.
			}
		}
		return true; // No gaps found on any axis. Hit!
	}
	static check(polyA, polyB) {
		let overlap = Infinity;
		let smallestAxis = null;

		const axes = [...SAT.getAxes(polyA), ...SAT.getAxes(polyB)];

		for (const axis of axes) {
			// Normalize the axis for consistent math
			const length = Math.sqrt(axis.x * axis.x + axis.y * axis.y);
			const unitAxis = { x: axis.x / length, y: axis.y / length };

			const p1 = SAT.project(polyA, unitAxis);
			const p2 = SAT.project(polyB, unitAxis);

			// Check for gap
			if (p1.max < p2.min || p2.max < p1.min) {
				return null; // Gap found, return null (no collision)
			}

			// Find how much they overlap on this axis
			const currentOverlap = Math.min(p1.max, p2.max) - Math.max(p1.min, p2.min);
			if (currentOverlap < overlap) {
				overlap = currentOverlap;
				smallestAxis = unitAxis;
			}
		}

		// Return the collision data
		return {
			normal: smallestAxis,
			overlap: overlap,
		};
	}

	// Helper to get perpendicular vectors for each edge
	static getAxes(poly) {
		const axes = [];
		for (let i = 0; i < poly.length; i++) {
			const p1 = poly[i];
			const p2 = poly[(i + 1) % poly.length];
			const edge = { x: p1.x - p2.x, y: p1.y - p2.y };
			// Perpendicular vector
			axes.push({ x: -edge.y, y: edge.x });
		}
		return axes;
	}

	// Helper to flatten a shape onto an axis
	static project(poly, axis) {
		let min = Infinity;
		let max = -Infinity;
		for (const p of poly) {
			const dot = p.x * axis.x + p.y * axis.y;
			if (dot < min) min = dot;
			if (dot > max) max = dot;
		}
		return { min, max };
	}
}
