// Private cache registry hidden inside the module scope
const cache = new Map();

export const imageStore = {
	/**
	 * Gets an image from cache, or loads it if it doesn't exist yet
	 * @param {string} url
	 * @returns {Promise<HTMLImageElement>}
	 */
	async load(url) {
		if (cache.has(url)) {
			return cache.get(url);
		}

		const img = new Image();
		img.src = url;

		const loadedImg = await new Promise((resolve, reject) => {
			img.onload = () => resolve(img);
			img.onerror = (err) => reject(err);
		});

		cache.set(url, loadedImg);
		return loadedImg;
	},

	/**
	 * Synchronous check: returns the image if already loaded, otherwise null
	 */
	get(url) {
		return cache.get(url) || null;
	},
};
