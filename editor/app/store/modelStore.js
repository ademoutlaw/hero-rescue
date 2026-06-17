import { isValidUUID } from '../utils/utils.js';
import { supabase } from './supabase.js';

const models = new Map();
const updateRequestes = [];
async function update(modelName, store) {
	const { data, error } = await supabase
		.from('editor_store')
		.update({
			store,
			updated_at: new Date().toISOString(), // Explicitly log modification time
		})
		.eq('model', modelName) // CRITICAL: Tells Supabase EXACTLY which row to target
		.select();

	if (error) {
		console.error(error);
		return { store: null };
	}
	if (!data[0]?.store) {
		return { store: null };
	}
	return { ...data[0], syncedAt: performance.now() };
}
async function updateAll() {
	while (updateRequestes.length) {
		const { modelName, requestedAt } = updateRequestes.pop();
		const modelData = models.get(modelName);
		if (modelData.syncedAt > requestedAt) continue;
		const store = modelData.model.getDataToStorage();
		const { store: newStore, updated_at } = await update(modelName, store);
		if (newStore) {
			modelData.syncedAt = performance.now();
			modelData.model.setDataFromStorage(newStore);
		}
	}
}

async function select(modelName) {
	const { data, error } = await supabase.from('editor_store').select().eq('model', modelName).order('created_at', { ascending: false });
	console.log({ data, modelName });
	if (error) {
		console.error(error);
		return { store: null };
	}
	return data[0] || { store: null };
}
let updateTimeout = null;
export const modelStore = {
	register(modelName, model) {
		models.set(modelName, { model });
		const raw = localStorage.getItem(modelName);
		if (raw) {
			try {
				model.setDataFromStorage(JSON.parse(raw));
			} catch (e) {
				console.warn(`ModelStorage: failed to parse data for key "${modelName}"`, e);
			}
		}
		(async () => {
			const { store } = await select(modelName);
			console.log({ store });
			if (!store) return;
			model.setDataFromStorage(store);
		})();
	},
	sync(modelName) {
		console.log('prestart sync', modelName);

		updateRequestes.push({ modelName, requestedAt: performance.now() });
		if (updateTimeout) {
			clearTimeout(updateTimeout);
		}
		updateTimeout = setTimeout(updateAll, 2000);
	},
};

window.addEventListener('beforeunload', () => {
	models.forEach(({ model }, key) => {
		localStorage.setItem(key, JSON.stringify(model.getDataToStorage()));
	});
});
