import { getTransparentCells } from '../utils/image.js';
import { supabase } from './supabase.js';

// const tilesets

function snapTo16(val) {
	return Math.ceil(val / 16) * 16;
}

// This is your live local runtime map: key (srcURL) -> value (Image/Canvas Element)
const imagesList = new Map();

/**
 * Uploads a local file or canvas blob to Supabase Storage,
 * retrieves its public static URL, and commits it to the local image state.
 * @param {File|Blob} fileHandle - The raw file binary from the input element
 * @param {string} customName - A clean label for your asset list
 */
async function syncAsset(fileHandle, customName) {
	try {
		// 1. Generate a unique, clean filename to prevent overwriting cloud storage
		const fileExtension = fileHandle.name ? fileHandle.name.split('.').pop() : 'png';
		const uniqueFileName = `atlas_${Date.now()}.${fileExtension}`;
		const storagePath = `assets/${uniqueFileName}`;

		// 2. Upload the raw binary bytes straight to your public bucket
		const { data: uploadData, error: uploadError } = await supabase.storage.from('editor').upload(storagePath, fileHandle, {
			cacheControl: '3600',
			upsert: false,
		});

		if (uploadError) throw uploadError;

		// 3. Extract the permanent, public static asset URL from Supabase
		const { data: urlData } = supabase.storage.from('editor').getPublicUrl(storagePath);

		const permanentSrcURL = urlData.publicUrl;

		// 4. Create a relational tracker entry row inside your PostgreSQL table
		const {
			data: [row],
			error: dbError,
		} = await supabase
			.from('assets')
			.insert([{ src_url: permanentSrcURL, label: customName || uniqueName }])
			.select(); // Returns the generated row containing the UUID

		if (dbError) throw dbError;

		// 5. Create an in-memory HTML Image Element to update the UI instantly
		const img = new Image();
		img.src = permanentSrcURL;

		// Wait for the browser to decode the image bytes before pushing to state
		await new Promise((resolve, reject) => {
			img.onload = () => resolve();
			img.onerror = () => reject(new Error('Failed to load uploaded image into memory'));
		});

		// 6. AUTOMATIC MUTATION: Add item directly to your imagesList Map
		// Key: The true server URL, Value: Object containing the metadata and element
		imagesList.set(row.id, {
			id: row.id,
			label: row.label,
			srcURL: row.src_url,
			timestamp: row.created_at, // The Supabase timestamp string
			img,
			synced: true,
		});

		console.log(`Success! Synchronized: ${permanentSrcURL}`);
		return row.id;
	} catch (err) {
		console.error('Critical upload and sync failure:', err);
		alert(`Sync failed: ${err.message}`);
		// throw err;
	}
}

async function loadTempImages(files) {
	const loadedImages = await Promise.all(
		files.map((file) => {
			return new Promise((resolve) => {
				const tempUrl = URL.createObjectURL(file);
				const img = new Image();
				img.src = tempUrl;
				img.onload = async () => {
					await img.decode();
					URL.revokeObjectURL(tempUrl);
					resolve({ img, file });
				};
				img.onerror = () => {
					URL.revokeObjectURL(tempUrl);
					resolve(null);
				};
			});
		}),
	);

	return loadedImages.filter((img) => img !== null);
}

function concateImages(loadedImages) {
	const images = loadedImages.map(({ img }) => img);
	// 1. Analyze the batch to find the standard/best width
	const widthFrequencies = {};
	let maxIndividualWidth = 0;

	images.forEach((img) => {
		const snappedW = snapTo16(img.naturalWidth);
		widthFrequencies[snappedW] = (widthFrequencies[snappedW] || 0) + 1;
		if (snappedW > maxIndividualWidth) maxIndividualWidth = snappedW;
	});

	// Find the width that appears most frequently (The Mode)
	let bestImageWidth = maxIndividualWidth;
	let highestFrequency = 0;

	for (const [w, freq] of Object.entries(widthFrequencies)) {
		if (freq > highestFrequency) {
			highestFrequency = freq;
			bestImageWidth = Number(w);
		}
	}

	// 2. Compute dynamic MAX_SHEET_WIDTH based on the ideal width.
	// We aim for roughly a square layout by fitting around ceil(sqrt(total_images)) per row.
	const itemsPerRow = Math.ceil(Math.sqrt(images.length));

	// Ensure the sheet is at least as wide as the widest item,
	// but ideally perfectly scaled to hold an even row of the most common width.
	const DYNAMIC_MAX_WIDTH = Math.max(bestImageWidth * itemsPerRow, maxIndividualWidth);

	let currentX = 0;
	let currentY = 0;
	let maxRowHeightInGrid = 0;

	// Pass 1: Plot relative layouts
	const layoutPositions = images.map((img) => {
		const snappedWidth = snapTo16(img.naturalWidth);
		const snappedHeight = snapTo16(img.naturalHeight);

		// Handle wrapping using our new dynamic width threshold
		if (currentX + snappedWidth > DYNAMIC_MAX_WIDTH && currentX > 0) {
			currentX = 0;
			currentY += maxRowHeightInGrid;
			maxRowHeightInGrid = 0;
		}

		const position = { x: currentX, y: currentY, sw: snappedWidth, sh: snappedHeight };

		currentX += snappedWidth;
		if (snappedHeight > maxRowHeightInGrid) {
			maxRowHeightInGrid = snappedHeight;
		}

		return position;
	});

	// Pass 2: Calculate actual bounding constraints
	const finalCanvasWidth = Math.max(...layoutPositions.map((p) => p.x + p.sw), DYNAMIC_MAX_WIDTH);
	const finalCanvasHeight = snapTo16(currentY + maxRowHeightInGrid);

	// Pass 3: Draw directly into the calculated coordinates
	const canvas = document.createElement('canvas');
	canvas.width = finalCanvasWidth;
	canvas.height = finalCanvasHeight;
	const ctx = canvas.getContext('2d');

	images.forEach((img, index) => {
		const pos = layoutPositions[index];
		ctx.drawImage(img, pos.x, pos.y);
	});
	return canvas;
}
/**
 * Synchronously or Asynchronously wraps canvas data into a formal File object.
 * @param {HTMLCanvasElement} canvasElement - Your active drawing workspace canvas
 * @param {string} desiredFileName - The name you want to assign (e.g., "spritesheet_v1.png")
 * @returns {Promise<File>} A standard File object ready for Supabase storage uploads
 */
function convertCanvasToFile(canvasElement, desiredFileName) {
	return new Promise((resolve, reject) => {
		// 1. Convert canvas rendering context to a binary PNG Blob chunk
		canvasElement.toBlob((blob) => {
			if (!blob) {
				reject(new Error("Extraction failed. Ensure the canvas isn't cross-origin tainted."));
				return;
			}

			// 2. Wrap the raw binary Blob inside a structured web File object
			const compiledFile = new File([blob], desiredFileName, {
				type: 'image/png',
				lastModified: Date.now(), // Adds an explicit system timestamp to the file metadata
			});

			// 3. Resolve the promise with your brand new file asset
			resolve(compiledFile);
		}, 'image/png'); // Can be switched to 'image/jpeg' if you don't need alpha transparencies
	});
}

const loadingImages = new Map();

async function _loadImage(srcURL) {
	// Instantiate an in-memory image node for canvas rendering
	const img = new Image();
	img.crossOrigin = 'anonymous'; // CRITICAL: Avoids CORS tainted canvas bugs
	img.src = srcURL;

	// Wrap image decoding in a promise so we know it's ready to paint
	await new Promise((resolve) => {
		img.onload = () => resolve();
		img.onerror = () => {
			console.warn(`Failed to preload image file from CDN: ${srcURL}`);
			resolve(); // Resolve anyway to not block the whole application loop
		};
	});

	const transparentCells = getTransparentCells(img, 16, 16);
	return { img, transparentCells };
}
async function _init() {
	try {
		// 1. Query the explicit columns you need from your project_assets table
		const { data: assetRows, error } = await supabase
			.from('assets')
			.select('id, src_url, label, created_at')
			.order('created_at', { ascending: false }); // Newest uploads first

		if (error) throw error;

		// 3. Loop through rows and hydrate your application memory
		assetRows.forEach((row) => {
			// 4. Map Mutation: Store everything cleanly in your single source of truth
			imagesList.set(row.id, {
				id: row.id,
				label: row.label,
				srcURL: row.src_url,
				timestamp: row.created_at, // The Supabase timestamp string
				img: null,
				synced: true,
			});
		});

		console.log(`Synchronization complete. Loaded ${imagesList.size} images into memory.`);
	} catch (err) {
		console.error('Failed to load asset index table from Supabase:', err);
		// throw err;
	}
}

export const imageStore = {
	/**
	 * Gets an image from cache, or loads it if it doesn't exist yet
	 * @param {string} id
	 * @returns {Promise<{ img:HTMLImageElement, transparentCells:Array<{col: number, row: number, index: number}> }>}
	 */
	async load(id) {
		if (!imagesList.has(id)) {
			return null;
		}
		const asset = imagesList.get(id);
		if (asset.img) {
			loadingImages.delete(id);
			return { img: asset.img, transparentCells: asset.transparentCells };
		}
		if (!loadingImages.has(id)) {
			loadingImages.set(id, _loadImage(asset.srcURL));
		}
		const { img, transparentCells } = await loadingImages.get(id);
		asset.img = img;
		asset.transparentCells = transparentCells;
		return { img, transparentCells };
	},

	/**
	 * Synchronous check: returns the image if already loaded, otherwise null
	 */
	get(id) {
		return imagesList.get(id)?.img || null;
	},
	async upload(files, label) {
		// --- CASE A: SINGLE IMAGE UPLOAD ---
		if (files.length === 1) {
			return syncAsset(files[0], label);
		}
		// --- CASE B: MULTIPLE IMAGES (DYNAMIC PACKING GRID) ---
		// Parse files into raw Image elements
		const loadedImages = await loadTempImages(files);
		const canvas = concateImages(loadedImages);
		const file = await convertCanvasToFile(canvas, label);
		return syncAsset(file, label);
	},
	getTilesets() {
		return [...imagesList.values()].map(({ id, label }) => ({ id, label }));
	},
	async init() {
		if (imagesList.size > 0) return;
		if (!loadingImages.has('init')) {
			loadingImages.set('init', _init());
		}
		return loadingImages.get('init');
	},
};
