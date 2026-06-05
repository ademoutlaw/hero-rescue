import CrawlerModel from './crawlerModel.js';
import BaseModel from '../baseModel.js';

export default class WorldModel extends BaseModel {
	constructor(editor, manager) {
		super(editor, manager);
		this.crawler = new CrawlerModel(editor, this);
		this._addModel('crawler', this.crawler);
	}
	// draw(ctx) {
	// 	this.manager.drawBackground();
	// 	this.manager.drawTowerBlocks();
	// 	this.crawler.draw(ctx);
	// }
}
