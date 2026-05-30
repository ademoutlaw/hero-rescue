// @ts-nocheck
import loadGameAssets from './utilities/imageLoader.js';
import World from './world.js';
import * as levelData from './level.js';

export default class Game {
	constructor() {
		this.w = 640;
		this.h = 720;
		const canvas = document.getElementById('canvas');
		canvas.width = this.w;
		canvas.height = this.h;
		this.ctx = canvas.getContext('2d');
		this.isLevelLoading = true;
		this.isAssetsLoading = true;
		this.levelId = 1;
		this.levelData = {};
		this.assets = {};
		this.world = new World();

		const loop = (timestamp) => {
			this.loop(timestamp);
			requestAnimationFrame(loop);
		};
		requestAnimationFrame(loop);

		canvas.addEventListener('click', this.click.bind(this));
	}
	async init() {
		// 1. Load ALL global assets first (Sounds, UI, common tiles)
		// This is done once at the very beginning of the game
		this.assets = await loadGameAssets();
		this.isAssetsLoading = false;

		this.initLevel();
		await this.loadLevel();
		this.world.init(this.assets, this.levelData);
	}
	get isLoading() {
		return this.isLevelLoading || this.isAssetsLoading;
	}
	click(e) {
		console.log(e.offsetX, e.offsetY);
		this.world.click(e.offsetX, e.offsetY);
	}
	loop(timeStamp) {
		if (this.isLoading) {
			return;
		}
		this.world.draw(this.ctx);
		this.world.update(timeStamp);
	}

	initLevel() {
		this.level = 1;
	}
	async loadLevel() {
		this.levelData = levelData;
		this.isLevelLoading = false;
	}
	async nextLevel() {
		this.isLevelLoading = true;
		this.levelId++;
		this.loadLevel();
	}
}

const game = new Game();
game.init();

window.game = game;

/*
const worldWidth = 500;
const worldHeight = 300;

// 1. Create a "Ground Truth" Canvas
const canvas = document.getElementById('canvas');
canvas.width = worldWidth;
canvas.height = worldHeight;
const ctx = canvas.getContext('2d', { alpha: true });
// CRITICAL: Disable anti-aliasing for pixel-perfect comparison
ctx.imageSmoothingEnabled = true;
const canvas2 = document.getElementById('canvas2');
canvas2.width = worldWidth;
canvas2.height = worldHeight;
const ctx2 = canvas2.getContext('2d', { alpha: true });
// CRITICAL: Disable anti-aliasing for pixel-perfect comparison
ctx2.imageSmoothingEnabled = false;

function getRandomMovementData() {
	// 1. Randomize Rock Size (between 1x1 and 20x20)
	const w = (Math.random() * 20 + 1) | 0;
	const h = (Math.random() * 20 + 1) | 0;

	// 2. Randomize Start Position (ensuring it stays in bounds)
	const x1 = (Math.random() * (worldWidth - w)) | 0;
	const y1 = (Math.random() * (worldHeight - h)) | 0;

	// 3. Randomize Movement Vector (between -20 and 20 pixels)
	const dx = (Math.random() * 40 - 20) | 0;
	const dy = (Math.random() * 40 - 20) | 0;

	// 4. Calculate End Position and Clamp to World
	const x2 = Math.max(0, Math.min(worldWidth - w, x1 + dx)) | 0;
	const y2 = Math.max(0, Math.min(worldHeight - h, y1 + dy)) | 0;

	const r = {
		x1: 10,
		y1: 10,
		w1: 100,
		h1: 100,
		x2: 390,
		y2: 190,
		w2: 100,
		h2: 100,
	};
	console.log(r);

	return r;
}
function runMassTest(iterations = 100) {
	let passCount = 0;
	let failCount = 0;

	console.log(`Starting stress test: ${iterations} iterations...`);

	for (let i = 0; i < iterations; i++) {
		const randomData = getRandomMovementData();

		// This assumes runCollisionTest returns true/false based on PASS/FAIL
		const result = runCollisionTest(randomData);

		// (Note: You'll need to modify runCollisionTest slightly to
		// return a boolean instead of just logging)

		result ? passCount++ : failCount++;
	}

	console.log(`--- Stress Test Results ---`);
	console.log(`Pass: ${passCount}`);
	console.log(`Fail: ${failCount}`);
}
const dxs = [];
const dys = [];
const dxys = [];
const dis = [];
const t = new Set();
const tys = new Set();
const txs = new Set();
function setElementGridH(data, indices) {
	let x1, x2, y1, y2, d, sx, sy, dx, dy;
	if (data.y1 > data.y2) {
		x1 = data.x1 | 0;
		y1 = data.y1 | 0;
		x2 = data.x2 | 0;
		y2 = data.y2 | 0;
	} else {
		x1 = data.x1 | 0;
		y1 = (data.y1 + data.h1) | 0;
		x2 = data.x2 | 0;
		y2 = (data.y2 + data.h2) | 0;
	}
	console.log('cd', [x1, y1], [x1 + data.w1, y1]);
	console.log('c4d4', [x2, y2], [x2 + data.w2, y2]);

	dx = Math.abs(x2 - x1);
	dy = Math.abs(y2 - y1);

	if (dx > dy) {
		d = (dx + 0.99999999) | 0;
		sx = x1 < x2 ? 1 : -1;
		sy = (dy / dx) * (y1 < y2 ? 1 : -1);
	} else {
		d = (dy + 0.99999999) | 0;
		sx = (dx / dy) * (x1 < x2 ? 1 : -1);
		sy = y1 < y2 ? 1 : -1;
	}

	console.log({ dx, dy, d, sx, sy });

	for (let w = 2; w < data.w1; w++) {
		for (let i = 0; i < d; i++) {
			const x = (x1 + w + i * sx) | 0;
			const y = (y1 + i * sy) | 0;

			// Add the 1D index to our search array
			const idx = y * worldWidth + x;
			indices.push(idx);
			if (txs.has(x)) {
				// console.log('how!!!');
				dxs.push(x);
			}
			if (tys.has(y)) {
				dys.push(y);
			}
			if (tys.has(y) && txs.has(x)) {
				dxys.push(y);
			}
			if (t.has(idx)) {
				dis.push(idx);
			}
			txs.add(x);
			tys.add(y);
			t.add(idx);
		}
	}
	console.log(indices.length, t.size, t.size - indices.length);
	console.log(txs.size, dxs.length);
	console.log(tys.size, dys.length);
	console.log(dxys.length);
	console.log(dis.length);
}
function setElementGridV(data, indices) {
	let x1, x2, y1, y2, d, sx, sy, dx, dy;
	if (data.x1 > data.x2) {
		x1 = data.x1 | 0;
		x2 = data.x2 | 0;

		y1 = data.y1 | 0;
		y2 = data.y2 | 0;
		// y1 = (data.y1 + data.h1) | 0;
		// y2 = (data.y2 + data.h2) | 0;
	} else {
		x1 = (data.x1 + data.w1) | 0;
		y1 = data.y1 | 0;

		x2 = (data.x2 + data.w2) | 0;
		y2 = data.y2 | 0;

		// y2 = data.y2 | 0;
		// y2 = (data.y2 + data.h2) | 0;
	}
	console.log('bd', [x1, y1], [x1, y1 + data.h1]);
	console.log('b4d4', [x2, y2], [x2, y2 + data.h1]);

	dx = Math.abs(x2 - x1);
	dy = Math.abs(y2 - y1);

	if (dx > dy) {
		d = (dx + 0.99999999) | 0;
		sx = x1 < x2 ? 1 : -1;
		sy = (dy / dx) * (y1 < y2 ? 1 : -1);
	} else {
		d = (dy + 0.99999999) | 0;
		sx = (dx / dy) * (x1 < x2 ? 1 : -1);
		sy = y1 < y2 ? 1 : -1;
	}

	console.log({ dx, dy, d, sx, sy });

	for (let h = 0.5; h < data.h1; h++) {
		for (let i = 0; i < d; i++) {
			const x = (x1 + i * sx) | 0;
			const y = (y1 + h + i * sy) | 0;
			// Add the 1D index to our search array
			indices.push(y * worldWidth + x);
		}
	}
}

function getElementGrid(data) {
	// 2. Con 2: The "Quantization Gap" (Still Present)
	// 3. Con 3: Major Redundancy (The "Corner" Overlap)
	// 4. Con 4: Garbage Collection (The Memory Leak)
	// 5. Con 5: Non-Sequential Checks (Physics Accuracy)

	const indices = [];

	setElementGridH(data, indices);
	// setElementGridV(data, indices);

	return indices;

	if (data.x1 > data.x2) {
		x1 = data.x1 | 0;
		x2 = data.x2 | 0;
		// x1 = (data.x1 + data.w1) | 0;
		// x2 = (data.x2 + data.w2) | 0;
		if (data.y1 > data.y2) {
			y1 = data.y1 | 0;
			y2 = data.y2 | 0;
			// y1 = (data.y1 + data.h1) | 0;
			// y2 = (data.y2 + data.h2) | 0;
		} else {
			y1 = data.y1 | 0;
			// y2 = data.y2 | 0;
			y2 = (data.y1 + data.h1) | 0;
			// y2 = (data.y2 + data.h2) | 0;
		}
	} else {
		x1 = data.x1 | 0;
		x2 = (data.x1 + data.w1) | 0;
	}

	console.log({ x1, x2, y1, y2 });
	console.log('2', x2, y1);
	console.log('3', x1, y2);
	console.log('4', x1 + data.w1, y1 + data.h1);

	dx = Math.abs(x2 - x1);
	dy = Math.abs(y2 - y1);

	// let d, sx, sy;
	if (dx > dy) {
		d = (dx + 0.99999999) | 0;
		sx = x1 < x2 ? 1 : -1;
		sy = (dy / dx) * (y1 < y2 ? 1 : -1);
	} else {
		d = (dy + 0.99999999) | 0;
		sx = (dx / dy) * (x1 < x2 ? 1 : -1);
		sy = y1 < y2 ? 1 : -1;
	}

	for (let w = 0; w < data.w1; w++) {
		for (let i = 0; i < d; i++) {
			const x = (x1 + w + i * sx) | 0;
			const y = (y1 + i * sy) | 0;
			// Add the 1D index to our search array
			indices.push(y * worldWidth + x);
		}
	}
	for (let h = 0; h < data.h1 - 1; h++) {
		for (let i = 0; i < d; i++) {
			const x = (x1 + i * sx) | 0;
			const y = (y1 + h + i * sy) | 0;
			// Add the 1D index to our search array
			indices.push(y * worldWidth + x);
		}
	}

	return indices;
}
function drawGridIndices(indices, color) {
	ctx2.fillStyle = color || 'rgb(255, 255, 255)';

	for (let i = 0; i < indices.length; i++) {
		const index = indices[i];

		// Convert 1D index back to 2D coordinates
		const x = index % worldWidth;
		const y = (index / worldWidth) | 0;

		// console.log(x, y);
		// Draw a 1x1 rect (one pixel)
		// We use 1.1 to avoid tiny sub-pixel lines caused by canvas rendering
		ctx2.fillRect(x, y, 1, 1);
	}
}
function runCollisionTest(data) {
	ctx.fillStyle = 'black';
	ctx.fillRect(0, 0, canvas.width, canvas.height);

	// 2. Draw the "Sweep"
	// To match your logic, we draw the rectangle at every step along the path
	const dx = Math.abs(data.x2 - data.x1);
	const dy = Math.abs(data.y2 - data.y1);
	const steps = Math.max(Math.round(dx), Math.round(dy));

	const sx = (data.x2 - data.x1) / steps;
	const sy = (data.y2 - data.y1) / steps;

	ctx.fillStyle = 'white';
	for (let i = 0; i <= steps; i++) {
		const drawX = (data.x1 + i * sx) | 0;
		const drawY = (data.y1 + i * sy) | 0;
		ctx.fillRect(drawX, drawY, data.w1, data.h1);
	}
	ctx.fillStyle = 'black';
	ctx.fillRect(data.x1, data.y1, data.w1, data.h1);

	// 3. Extract Ground Truth Indices
	const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
	const groundTruth = new Set();
	for (let i = 0; i < imgData.length; i += 4) {
		if (imgData[i] > 0) {
			// If the pixel is White
			groundTruth.add(i / 4);
		}
	}

	// 4. Get your Function's Results
	const functionResult = getElementGrid(data);
	const functionSet = new Set(functionResult);

	// 5. Compare Results
	const missing = [...groundTruth].filter((idx) => {
		if (idx === 2973) {
			console.log('whaaaaaat');
		}
		return !functionSet.has(idx);
	});
	const extra = [...functionSet].filter((idx) => !groundTruth.has(idx));

	// 6. Visulation
	// drawGridIndices([...functionSet], 'white');
	drawGridIndices([...missing], 'red');
	drawGridIndices([...extra], 'white');
	// 7. Report
	console.log('%c --- Collision Test Results ---', 'font-weight: bold; color: blue;');
	console.log(`Total Expected Pixels: ${groundTruth.size}`);
	console.log(`Function Returned: ${functionResult.length} (Unique: ${functionSet.size})`);

	if (missing.length === 0 && extra.length === 0) {
		console.log('%c PASS: Logic matches Canvas Rasterization!', 'color: green; font-weight: bold;');
		return true;
	} else {
		console.error(`FAIL: Missing ${missing.length} pixels, Found ${extra.length} extra pixels.`);
		if (missing.length > 0) console.log('Example Missing Index:', missing[0]);
		if (extra.length > 0) console.log('Example Extra Index:', extra[0]);
		return false;
	}
}
requestAnimationFrame(() => runMassTest(1));
*/
