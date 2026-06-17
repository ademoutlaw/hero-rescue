import BaseModel from '../baseModel.js';
import SpritesModel from './spritesModel.js';
import TileMapModel from './tileMapModel.js';

export default class AssetsModel extends BaseModel {
	constructor(editor, manager) {
		super(editor, manager);
		this.tileMap = new TileMapModel(editor, this);
		this.sprites = new SpritesModel(editor, this);
		this._addModel('tileMap', this.tileMap);
		this._addModel('sprites', this.sprites);
	}
	drawTileMap(ctx) {
		this.tileMap.drawLayers(ctx);
	}
}
