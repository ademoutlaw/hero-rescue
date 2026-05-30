// https://liberatedpixelcup.github.io/Universal-LPC-Spritesheet-Character-Generator/#sex=female&body=Body_Color_light&head=Human_Female_light&hair=Long_band_blonde&dress=Sash_dress_slate&weapon=Flail_flail
/**
 * @type {[string, string, any][]}
 */
const imagesData = [
	['tower', './img/tower-background.png', {}],
	['brick', './img/platform.png', {}],
	['platform', './img/platform.png', {}],
	['pin', './img/circle2.png', {}],
	[
		'player',
		'./img/captin.png',
		{
			frameW: 64,
			frameH: 48,
			speed: 6, // Global switch speed (6 ticks per frame ~ 10 FPS)
			animations: {
				idle: { row: 0, frames: 4 },
				run: { row: 1, frames: 6 },
				jump: { row: 2, frames: 1 },
				fall: { row: 3, frames: 1 },
				idleLeft: { row: 4, frames: 4 },
				runLeft: { row: 5, frames: 6 },
				jumpLeft: { row: 6, frames: 1 },
				fallLeft: { row: 7, frames: 1 },
			},
		},
	],
	[
		'princess',
		'./img/princess.png',
		{
			frameW: 64,
			frameH: 64,
			speed: 6, // Global switch speed (6 ticks per frame ~ 10 FPS)
			animations: {
				idle: { row: 2, frames: 8 },
				run: { row: 1, frames: 6 },
				jump: { row: 2, frames: 1 },
				fall: { row: 2, frames: 1 },
				idleLeft: { row: 4, frames: 4 },
				runLeft: { row: 5, frames: 6 },
				jumpLeft: { row: 6, frames: 1 },
				fallLeft: { row: 7, frames: 1 },
			},
			margin: {
				x: -18,
				y: -15,
				w: 36,
				h: 20,
			},
		},
	],
	['rock', './img/circle2.png', {}],
];

export default async function loadGameAssets() {
	/**
	 *
	 * @param {string} src
	 * @returns {Promise<HTMLImageElement>}
	 */
	const loadImage = (src) => {
		return new Promise((resolve) => {
			const img = new Image();
			img.src = src;
			img.onload = () => resolve(img);
		});
	};

	// Load everything in parallel
	const images = await Promise.all(imagesData.map((img) => loadImage(img[1])));

	return imagesData
		.map((data, i) => ({ img: images[i], name: data[0], config: data[2] }))
		.reduce((prev, curr) => {
			prev[curr.name] = curr;
			return prev;
		}, /** @type {Record<string, any>}*/ ({}));
}
