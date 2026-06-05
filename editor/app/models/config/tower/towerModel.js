import BaseModel from '../../baseModel.js';
import TowerBackgroundModel from './backgroundModel.js';
import TowerBlocksModel from './blocksModel.js';
import TowerPropsModel from './propsModel.js';

export default class TowerModel extends BaseModel {
	constructor(editor, config) {
		super(editor, config);
		this.manager = config.manager;
		this.config = config;
		this.background = new TowerBackgroundModel(editor, this);
		this.blocks = new TowerBlocksModel(editor, this);
		this.props = new TowerPropsModel(editor, this);
		this._addModel('background', this.background);
		this._addModel('blocks', this.blocks);
		this._addModel('props', this.props);
		// this.editor = editor;
		// this.store = store;
		// engine.addModel(this);
		// this.bakedImage = document.getElementById('tower-background-img');
		// this.w = 352;
		// this.h = 688;
		// this.blocks = [];
		// this.block = null;
		// this.syncBlocksWithState();
		// this.onChangeBlockHandler = this.onChangeBlockHandler.bind(this);
		// this.handleAddBlock = this.handleAddBlock.bind(this);
		// this.handleSelectBlock = this.handleSelectBlock.bind(this);
		// this.handleMoveBlock = this.handleMoveBlock.bind(this);
		// this.action = { type: 'block', name: 'idle' };
	}
	// draw(ctx) {
	// 	this.background.drawModel(ctx);
	// 	this.blocks.drawModel(ctx);
	// 	this.props.drawModel(ctx);
	// }
	// update(timestamp) {
	// 	this.background.updateModel(timestamp);
	// 	this.blocks.updateModel(timestamp);
	// 	this.props.updateModel(timestamp);
	// }
	// enable() {
	// 	console.log('tower enable', this.isActive);
	// }
	// disable() {
	// 	console.log('tower disable', this.isActive);
	// }
	// drawBlocks(ctx) {
	// 	for (const block of this.blocks.blocks) {
	// 		block.draw(ctx);
	// 	}
	// }

	// get dataBlocks() {
	// 	return this.blocks.map((b) => b.getData());
	// }
	// addBlock() {
	// 	this.block = new Block(0, 0);
	// 	this.blocks.push(this.block);
	// 	this.saveBlocksInState();
	// }
	// setBlock(blockData) {
	// 	for (let i = 0; i < this.blocks.length; i++) {
	// 		const block = this.blocks[i];
	// 		if (block.id === blockData.id) {
	// 			if (blockData.removed) {
	// 				this.blocks.splice(i, 1);
	// 				if (this.block?.id === blockData.id) {
	// 					this.block = null;
	// 					this.saveBlocksInState();
	// 					return;
	// 				}
	// 			}
	// 			block.setData(blockData);
	// 			this.saveBlocksInState();
	// 			return;
	// 		}
	// 	}
	// }
	// selectBlockByPos(x, y) {
	// 	for (const block of this.blocks) {
	// 		if (boxContains(block, x, y)) {
	// 			this.block = block;
	// 			return true;
	// 		}
	// 	}
	// 	return false;
	// }
	// move(x, y) {
	// 	if (!this.block) return;
	// 	this.block.setPos(x, y);
	// 	this.saveBlocksInState();
	// }
	// saveBlocksInState() {
	// 	this.store.setState(
	// 		'blocks',
	// 		this.blocks.map((b) => b.getData()),
	// 	);
	// }
	// syncBlocksWithState() {
	// 	const blocks = this.store.state.blocks;
	// 	if (!blocks) {
	// 		this.saveBlocksInState();
	// 	}
	// 	for (const blockData of blocks) {
	// 		const block = new Block(0, 0);
	// 		block.setData(blockData);
	// 		this.blocks.push(block);
	// 	}
	// 	this.block = this.blocks[0] || null;
	// }
	// draw(ctx) {
	// 	// if (this.bakedImage) {
	// 	// 	ctx.drawImage(this.bakedImage, 0, 0);
	// 	// }
	// 	// ctx.strokeStyle = 'black';
	// 	// ctx.lineWidth = 1;
	// 	// for (let x = 0; x <= this.w; x += 16) {
	// 	// 	ctx.beginPath();
	// 	// 	ctx.moveTo(x, 0);
	// 	// 	ctx.lineTo(x, this.h);
	// 	// 	ctx.stroke();
	// 	// }
	// 	// for (let y = 0; y <= this.h; y += 16) {
	// 	// 	ctx.beginPath();
	// 	// 	ctx.moveTo(0, y);
	// 	// 	ctx.lineTo(this.w, y);
	// 	// 	ctx.stroke();
	// 	// }
	// 	this.manager.drawBackground();
	// 	// if (this.editor.hidden) return;
	// 	this.drawBlocks(ctx);
	// }

	// update(timestamp) {
	// 	// console.log(this.editor.hidden);
	// 	// for (const block of this.blocks) {
	// 	// 	block.update(timestamp);
	// 	// }
	// }
	// onUpdateChange(e) {
	// 	return {
	// 		toUpdate: false,
	// 		toForceUpdate: e.detail.property === 'blocks',
	// 		state: null,
	// 	};
	// }

	// onChangeBlockHandler(e) {
	// 	this.setBlock(e.detail.value);
	// }
	// handleAddBlock() {
	// 	this.action.type = 'block';
	// 	this.action.name = 'select';
	// 	this.addBlock();
	// }
	// handleSelectBlock() {
	// 	if (this.action.type !== 'block' || this.action.name === 'select') return;
	// 	this.setAction('name', 'select');
	// }
	// handleMoveBlock() {
	// 	if (this.action.type !== 'block' || this.action.name === 'move') return;
	// 	this.block = null;
	// 	this.setAction('name', 'move');
	// }
	// onMainCanvasClick(x, y) {
	// 	console.log('click');
	// 	if (this.action.type === 'block') {
	// 		if (this.action.name === 'select') {
	// 			if (this.selectBlockByPos(x, y)) {
	// 				this.setAction('name', 'select');
	// 			}
	// 		} else if (this.action.name === 'move') {
	// 			if (!this.block) {
	// 				this.selectBlockByPos(x, y);
	// 				this.setAction('name', 'move');
	// 			} else {
	// 				this.block = null;
	// 				this.setAction('name', 'move');
	// 			}
	// 		}
	// 	}
	// }
	// onMainCanvasMouseStep(x, y) {
	// 	if (this.action.type === 'block') {
	// 		if (this.action.name === 'move') {
	// 			if (!this.block) return;
	// 			this.block.setPos(x, y);
	// 		}
	// 	}
	// }
	onMainCanvasClick(x, y) {
		for (const model of this.activeModels) {
			model.onMainCanvasClick(x, y);
		}
	}
}
