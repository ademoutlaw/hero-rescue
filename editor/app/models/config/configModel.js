import BaseModel from '../baseModel.js';
import BlocksModel from './blocksModel.js';
import CrawlerModel from './crawlerModel.js';

export default class ConfigModel extends BaseModel {
	constructor(editor, manager) {
		super(editor, manager);
		this.crawler = new CrawlerModel(editor, this);
		this.blocks = new BlocksModel(editor, this);
		this._addModel('blocks', this.blocks);
		this._addModel('crawler', this.crawler);
	}
	getConfig(name) {
		return this._getModel(name).getConfig();
	}
}
