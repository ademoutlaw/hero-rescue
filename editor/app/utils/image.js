/**
 * Helper: Checks if a specific cell bounding box is 100% transparent
 * within a pre-loaded flat RGBA pixel array.
 * * @param {Uint8ClampedArray} pixels - The complete flat image data array (RGBA)
 * @param {number} sheetWidth - True naturalWidth of the entire sheet
 * @param {number} cellX - Starting pixel X coordinate of the target cell
 * @param {number} cellY - Starting pixel Y coordinate of the target cell
 * @param {number} cellWidth - Width of the cell block
 * @param {number} cellHeight - Height of the cell block
 * @returns {boolean} True if every single pixel in the box has an alpha of 0
 */
export function isCellFullyTransparent(pixels, sheetWidth, cellX, cellY, cellWidth, cellHeight) {
	// Loop through the local dimensions of this cell block
	for (let localY = 0; localY < cellHeight; localY++) {
		for (let localX = 0; localX < cellWidth; localX++) {
			// Compute the absolute pixel coordinates on the full layout sheet
			const globalX = cellX + localX;
			const globalY = cellY + localY;

			// 2D to 1D Array Mapping Formula: ((Y * Width) + X) * 4 channels + 3 (Alpha)
			const alphaIndex = (globalY * sheetWidth + globalX) * 4 + 3;

			// If any pixel has opacity, exit immediately
			if (pixels[alphaIndex] !== 0) {
				return false;
			}
		}
	}
	return true; // Whole box scanned, completely see-through!
}

/**
 * Main Scanner: Map-loops over the entire image grid using the helper function.
 * * @param {HTMLImageElement} imgElement - Pre-loaded sprite sheet image element
 * @param {number} cellWidth - Grid cell width (e.g., 32)
 * @param {number} cellHeight - Grid cell height (e.g., 32)
 * @returns {Array<{col: number, row: number, index: number}>} Array of transparent cells
 */
export function getTransparentCells(imgElement, cellWidth, cellHeight) {
	const canvas = document.createElement('canvas');
	const w = snapTo16(imgElement.naturalWidth);
	const h = snapTo16(imgElement.naturalHeight);
	canvas.width = w;
	canvas.height = h;

	const ctx = canvas.getContext('2d');
	ctx.drawImage(imgElement, 0, 0);

	// Extract all pixel data exactly once into memory
	const fullImageData = ctx.getImageData(0, 0, w, h);
	const pixels = fullImageData.data;

	const cols = Math.floor(w / cellWidth);
	const rows = Math.floor(h / cellHeight);
	const transparentCells = new Set();

	// Walk through the grid system rows and columns
	for (let r = 0; r < rows; r++) {
		for (let c = 0; c < cols; c++) {
			const cellX = c * cellWidth;
			const cellY = r * cellHeight;

			// Call our newly exported standalone helper function
			const isTransparent = isCellFullyTransparent(pixels, w, cellX, cellY, cellWidth, cellHeight);

			if (isTransparent) {
				transparentCells.add(`${r},${c}`);
			}
		}
	}

	return transparentCells;
}
function snapTo16(val) {
	return Math.ceil(val / 16) * 16;
}
