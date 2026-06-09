import BaseModel from '../baseModel.js';
import SpritesModel from './spritesModel.js';
import TileMapModel from './tileMapModel.js';

export default class AssetsModel extends BaseModel {
	constructor(editor, config) {
		super(editor, config);
		this.manager = config.manager;
		this.config = config;
		this.tileMap = new TileMapModel(editor, this);
		this.sprites = new SpritesModel(editor, this);
		this._addModel('tileMap', this.tileMap);
		this._addModel('sprites', this.sprites);
	}
	onMainCanvasClick(x, y) {
		for (const model of this.activeModels) {
			model.onMainCanvasClick(x, y);
		}
	}
}
