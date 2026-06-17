import Block from '../../entities/config/block.js';
import { boxContains, isCollided } from '../../utils/utils.js';
import BaseModel from '../baseModel.js';

export default class BlocksModel extends BaseModel {
	constructor(editor, config) {
		super(editor, config.manager);
		this.config = config;
		this.bakedImage = document.getElementById('tower-background-img');
		this.width = 352;
		this.height = 688;
		this.blocks = [];
		this.block = null;
		this.onChangeBlockHandler = this.onChangeBlockHandler.bind(this);
		this.handleAddBlock = this.handleAddBlock.bind(this);
		this.handleSelectBlock = this.handleSelectBlock.bind(this);
		this.handleMoveBlock = this.handleMoveBlock.bind(this);
		this.action = { type: 'block', name: 'idle' };
		this.manager.addStorageModel('BlocksModel', this);
	}
	getDataToStorage() {
		return {
			blocks: this.dataBlocks,
		};
	}
	setDataFromStorage(store) {
		console.log(store);
		this.blocks = [];
		for (const blockData of store.blocks) {
			const block = new Block(0, 0);
			block.setData(blockData);
			block.id = blockData.id;
			this.blocks.push(block);
		}
		this.block = this.blocks[0] || null;
		this.validate();
	}
	sync() {
		this.manager.syncStorageModel('BlocksModel');
		console.log('BlocksModel sync');
	}
	get dataBlocks() {
		return this.blocks.map((b) => b.getData());
	}
	addBlock() {
		this.block = new Block(0, 0);
		this.blocks.push(this.block);
		this.onUpdateBlocks();
	}
	setBlock(blockData) {
		for (let i = 0; i < this.blocks.length; i++) {
			const block = this.blocks[i];
			if (block.id === blockData.id) {
				if (blockData.removed) {
					this.blocks.splice(i, 1);
					if (this.block?.id === blockData.id) {
						this.block = null;
					}
					this.onUpdateBlocks();
					return;
				}
				block.setData(blockData);
				this.onUpdateBlocks();
				return;
			}
		}
	}
	selectBlockByPos(x, y) {
		console.log(x, y);
		for (const block of this.blocks) {
			if (block.contains(x, y)) {
				console.log('yes', block);
				this.block = block;
				return true;
			}
			console.log('no', block);
		}
		console.log('nooooo');
		return false;
	}
	move(x, y) {
		if (!this.block) return;
		this.block.setPos(x, y);
		this.onUpdateBlocks();
	}
	validate() {
		for (const block of this.blocks) {
			block.isValid = true;
		}
		for (let i = 0; i < this.blocks.length - 1; i++) {
			for (let j = i + 1; j < this.blocks.length; j++) {
				const block1 = this.blocks[i];
				const block2 = this.blocks[j];
				if (isCollided(block1, block2)) {
					block1.isValid = false;
					block2.isValid = false;
				}
			}
		}
	}
	onUpdateBlocks() {
		this.validate();
		this.updateUI();
		this.sync();

		// this.store.setState(
		// 	'blocks',
		// 	this.blocks.map((b) => b.getData()),
		// );
	}

	draw(ctx) {
		// if (this.bakedImage) {
		// 	ctx.drawImage(this.bakedImage, 0, 0);
		// }
		// ctx.strokeStyle = 'black';
		// ctx.lineWidth = 1;
		// for (let x = 0; x <= this.w; x += 16) {
		// 	ctx.beginPath();
		// 	ctx.moveTo(x, 0);
		// 	ctx.lineTo(x, this.h);
		// 	ctx.stroke();
		// }
		// for (let y = 0; y <= this.h; y += 16) {
		// 	ctx.beginPath();
		// 	ctx.moveTo(0, y);
		// 	ctx.lineTo(this.w, y);
		// 	ctx.stroke();
		// }
		this.manager.drawTileMap();
		// if (this.editor.hidden) return;
		this.drawBlocks(ctx);
	}
	drawBlocks(ctx) {
		for (const block of this.blocks) {
			block.draw(ctx);
		}
	}
	update(timestamp) {
		// console.log(this.editor.hidden);
		// for (const block of this.blocks) {
		// 	block.update(timestamp);
		// }
	}

	onChangeBlockHandler(e) {
		this.setBlock(e.detail.value);
	}
	handleAddBlock() {
		this.action.type = 'block';
		this.action.name = 'select';
		this.addBlock();
	}
	handleSelectBlock() {
		if (this.action.type !== 'block' || this.action.name === 'select') return;
		this.setAction('name', 'select');
	}
	handleMoveBlock() {
		if (this.action.type !== 'block' || this.action.name === 'move') return;
		this.block = null;
		this.setAction('name', 'move');
	}
	onMainCanvasClick({ x, y }) {
		console.log('click', x, y, this.action.type, this.action.name);
		if (this.action.type === 'block') {
			if (this.action.name === 'select') {
				if (this.selectBlockByPos(x, y)) {
					this.setAction('name', 'select');
				}
			} else if (this.action.name === 'move') {
				if (!this.block) {
					this.selectBlockByPos(x, y);
					this.setAction('name', 'move');
				} else {
					this.block = null;
					this.setAction('name', 'move');
				}
			}
		}
	}
	onMainCanvasMouseMove({ snappedX: x, snappedY: y }) {
		if (this.action.type === 'block') {
			if (this.action.name === 'move') {
				if (!this.block) return;
				this.block.setPos(x, y);
			}
		}
	}
	getConfig() {
		return {
			blocks: this.blocks.filter((b) => b.isValid),
		};
	}
}
