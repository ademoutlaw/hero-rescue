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
		return this.getModel(name).getConfig();
	}
	// draw(ctx) {
	// 	// this.manager.drawBackground();
	// 	// this.manager.drawTowerBlocks();
	// 	this.tower.drawModel(ctx);
	// 	this.crawler.drawModel(ctx);
	// }
	// update(timestamp) {
	// 	this.tower.updateModel(timestamp);
	// 	this.crawler.updateModel(timestamp);
	// }
	drawTowerBlocks(ctx) {
		this.tower.drawBlocks(ctx);
	}
	onMainCanvasClick(x, y) {
		for (const model of this.activeModels) {
			model.onMainCanvasClick(x, y);
		}
	}
	onMainCanvasMouseMove(x, y) {
		for (const model of this.activeModels) {
			model.onMainCanvasMouseMove(x, y);
		}
	}
	onMainCanvasMouseStep(x, y) {
		for (const model of this.activeModels) {
			model.onMainCanvasMouseStep(x, y);
		}
	}
}
