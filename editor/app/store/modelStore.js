const models = new Map();
export const modelStore = {
	register(key, model) {
		models.set(key, model);
		const raw = localStorage.getItem(key);
		if (raw) {
			try {
				model.setDataFromStorage(JSON.parse(raw));
			} catch (e) {
				console.warn(`ModelStorage: failed to parse data for key "${key}"`, e);
			}
		}
	},
};

window.addEventListener('beforeunload', () => {
	models.forEach((model, key) => {
		localStorage.setItem(key, JSON.stringify(model.getDataToStorage()));
	});
});
