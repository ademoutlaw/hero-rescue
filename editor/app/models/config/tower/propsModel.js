import BaseModel from '../../baseModel.js';

export default class TowerPropsModel extends BaseModel {
	constructor(editor, tower) {
		super(editor, tower);
		this.manager = tower.manager;
		this.tower = tower;
	}
}
