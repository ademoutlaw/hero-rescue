import { Base } from '../components/base.js';
import BaseModel from '../models/baseModel.js';
import { editorStore } from '../store/editorStore.js';
export class BaseEditor extends Base {
	constructor() {
		super();
		this.model = null;
	}
}
