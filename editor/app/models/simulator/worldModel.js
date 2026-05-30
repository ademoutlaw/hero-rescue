import CrawlerModel from './crawlerModel.js';
import BaseModel from '../baseModel.js';

export default class WorldModel extends BaseModel {
	constructor(editor, manager) {
		super(editor, manager);
		// this.crawlerConfig = new CrawlerConfigModel(editor, this);
		this.crawler = new CrawlerModel(editor, this);
		this.addModel('crawler', this.crawler);
		// this.switchEditor = this.switchEditor.bind(this);
	}

	// switchEditor(e) {
	// 	const editor = e.detail.value;
	// 	this.editor.editor = editor;
	// 	// this.crawler = this.manager.getModel('CrawlerModel');
	// 	// this.simulator = this.manager.getModel('SimulatorModel');
	// 	if (editor === 'crawler') {
	// 		// this.crawlerSimulator.disable();
	// 		this.crawler.enable();
	// 	} else {
	// 		// this.crawlerConfig.disable();
	// 		this.crawler.enable();
	// 	}
	// 	this.action.type = 'crawler';
	// 	this.setAction('name', editor);
	// }
	draw(ctx) {
		this.manager.drawBackground();
		this.manager.drawTowerBlocks();
		// this.crawlerConfig.draw(ctx);
		this.crawler.draw(ctx);
	}
}
