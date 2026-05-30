import BaseModel from '../baseModel.js';
import CrawlerModel from './crawlerModel.js';
import TowerModel from './towerModel.js';

export default class ConfigModel extends BaseModel {
	constructor(editor, manager) {
		super(editor, manager);
		this.crawler = new CrawlerModel(editor, this);
		this.tower = new TowerModel(editor, this);
		this.addModel('tower', this.tower);
		this.addModel('crawler', this.crawler);
	}
	getConfig(name) {
		return this.getModel(name).getConfig();
	}
	draw(ctx) {
		this.manager.drawBackground();
		this.manager.drawTowerBlocks();
		this.crawler.draw(ctx);
	}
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
