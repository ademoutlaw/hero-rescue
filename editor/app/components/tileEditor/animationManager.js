import { LitElement, html, css } from 'https://esm.sh/lit';
// Initial data structure matching your spreadsheet logic
const INITIAL_DATA = {
	entities: [
		{
			id: 'entity-1',
			name: 'Hero Knight',
			animations: [
				{
					id: 'anim-1',
					name: 'Walk',
					frames: [
						{ id: 'f-1', hitbox: { left: 10, top: 12, right: 30, bottom: 45 } },
						{ id: 'f-2', hitbox: { left: 12, top: 10, right: 32, bottom: 45 } },
					],
				},
				{
					id: 'anim-2',
					name: 'Jump',
					frames: [{ id: 'f-3', hitbox: { left: 5, top: 20, right: 25, bottom: 50 } }],
				},
			],
		},
	],
};

export class AnimationManager extends LitElement {
	static styles = css`
		:host {
			display: block;
			font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
			padding: 20px;
			background-color: #f9f9fb;
			border-radius: 8px;
			box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
			max-width: 850px;
			margin: 20px auto;
			color: #333;
		}
		h3 {
			margin: 0 0 20px 0;
			border-bottom: 2px solid #eaeaea;
			padding-bottom: 10px;
			color: #444;
		}
		.row {
			display: flex;
			align-items: center;
			padding: 12px 0;
			border-bottom: 1px solid #eee;
		}
		.label-col {
			width: 150px;
			font-weight: bold;
			color: #555;
			font-size: 14px;
		}
		.control-col {
			display: flex;
			align-items: center;
			flex-wrap: wrap;
			gap: 10px;
			flex: 1;
		}
		select {
			padding: 6px 12px;
			border-radius: 4px;
			border: 1px solid #ccc;
			background-color: #fff;
			min-width: 140px;
		}
		button {
			padding: 6px 12px;
			border: none;
			border-radius: 4px;
			cursor: pointer;
			font-weight: 500;
		}
		.add-btn {
			background-color: #28a745;
			color: #fff;
		}
		.nav-btn {
			background-color: #007bff;
			color: #fff;
		}
		button:disabled {
			background-color: #cccccc;
			cursor: not-allowed;
		}
		.frame-status {
			font-size: 14px;
			font-weight: 600;
			min-width: 100px;
			text-align: center;
		}
		.hitbox-group {
			display: flex;
			align-items: center;
			gap: 8px;
			margin-left: auto;
			background-color: #e9ecef;
			padding: 6px 12px;
			border-radius: 6px;
		}
		.hitbox-label {
			font-weight: bold;
			font-size: 13px;
			color: #495057;
		}
		.input-label {
			font-size: 12px;
			color: #6c757d;
			display: flex;
			flex-direction: column;
			align-items: flex-start;
		}
		input[type='number'] {
			width: 50px;
			padding: 4px;
			margin-top: 2px;
			border-radius: 4px;
			border: 1px solid #ced4da;
		}
		.debug-box {
			margin-top: 20px;
			padding: 12px;
			background-color: #212529;
			color: #39ff14;
			border-radius: 6px;
			font-family: monospace;
		}
	`;
	static properties = {
		data: { type: Object },
		selectedEntityId: { type: String },
		selectedAnimId: { type: String },
		currentFrameIndex: { type: Number },
	};

	constructor() {
		super();
		this.data = INITIAL_DATA;
		this.selectedEntityId = 'entity-1';
		this.selectedAnimId = 'anim-1';
		this.currentFrameIndex = 0;
	}

	// --- Derived State Getters ---
	get currentEntity() {
		return this.data.entities.find((e) => e.id === this.selectedEntityId) || this.data.entities[0];
	}

	get currentAnim() {
		return this.currentEntity?.animations.find((a) => a.id === this.selectedAnimId) || this.currentEntity?.animations[0];
	}

	get currentFrame() {
		return this.currentAnim?.frames[this.currentFrameIndex];
	}

	// --- Row 1 Actions ---
	_handleAddEntity() {
		const name = prompt('Enter new Entity name:');
		if (!name) return;
		const newId = `entity-${Date.now()}`;
		const newEntity = { id: newId, name, animations: [] };

		this.data = { ...this.data, entities: [...this.data.entities, newEntity] };
		this.selectedEntityId = newId;
		this.selectedAnimId = '';
		this.currentFrameIndex = 0;
	}

	_handleEntityChange(e) {
		this.selectedEntityId = e.target.value;
		const ent = this.data.entities.find((x) => x.id === this.selectedEntityId);
		this.selectedAnimId = ent?.animations[0]?.id || '';
		this.currentFrameIndex = 0;
	}

	// --- Row 2 Actions ---
	_handleAddAnimation() {
		if (!this.selectedEntityId) return alert('Please select or create an entity first.');
		const name = prompt('Enter animation name (e.g., Run, Jump, Walk):');
		if (!name) return;

		const newAnimId = `anim-${Date.now()}`;
		const newAnim = { id: newAnimId, name, frames: [] };

		this.data = {
			entities: this.data.entities.map((entity) => {
				if (entity.id === this.selectedEntityId) {
					return { ...entity, animations: [...entity.animations, newAnim] };
				}
				return entity;
			}),
		};
		this.selectedAnimId = newAnimId;
		this.currentFrameIndex = 0;
	}

	_handleHitboxChange(side, value) {
		if (!this.currentFrame) return;

		this.data = {
			entities: this.data.entities.map((entity) => {
				if (entity.id === this.selectedEntityId) {
					const updatedAnims = entity.animations.map((anim) => {
						if (anim.id === this.selectedAnimId) {
							const updatedFrames = [...anim.frames];
							updatedFrames[this.currentFrameIndex] = {
								...updatedFrames[this.currentFrameIndex],
								hitbox: { ...updatedFrames[this.currentFrameIndex].hitbox, [side]: Number(value) },
							};
							return { ...anim, frames: updatedFrames };
						}
						return anim;
					});
					return { ...entity, animations: updatedAnims };
				}
				return entity;
			}),
		};
	}

	// --- Row 3 Actions ---
	_handleAddFrame() {
		if (!this.selectedAnimId) return alert('Please select or create an animation first.');

		const defaultHitbox = this.currentFrame ? { ...this.currentFrame.hitbox } : { left: 0, top: 0, right: 0, bottom: 0 };

		const newFrame = { id: `frame-${Date.now()}`, hitbox: defaultHitbox };

		this.data = {
			entities: this.data.entities.map((entity) => {
				if (entity.id === this.selectedEntityId) {
					const updatedAnims = entity.animations.map((anim) => {
						if (anim.id === this.selectedAnimId) {
							return { ...anim, frames: [...anim.frames, newFrame] };
						}
						return anim;
					});
					return { ...entity, animations: updatedAnims };
				}
				return entity;
			}),
		};

		this.currentFrameIndex = this.currentAnim?.frames.length - 1 || 0;
	}

	_handlePrevFrame() {
		if (this.currentFrameIndex > 0) this.currentFrameIndex--;
	}

	_handleNextFrame() {
		if (this.currentAnim && this.currentFrameIndex < this.currentAnim.frames.length - 1) {
			this.currentFrameIndex++;
		}
	}

	render() {
		const entity = this.currentEntity;
		const anim = this.currentAnim;
		const frame = this.currentFrame;
		const hasFrames = anim?.frames?.length > 0;

		return html`
			<div class="row">
				<div class="label-col">Entity</div>
				<div class="control-col">
					<select .value="${this.selectedEntityId}" @change="${this._handleEntityChange}">
						${this.data.entities.map((e) => html`<option value="${e.id}">${e.name}</option>`)}
					</select>
					<button class="add-btn" @click="${this._handleAddEntity}">+ Add Entity</button>
				</div>
			</div>

			<div class="row">
				<div class="label-col">Row 2: Animation</div>
				<div class="control-col">
					<select
						.value="${this.selectedAnimId}"
						@change="${(e) => {
							this.selectedAnimId = e.target.value;
							this.currentFrameIndex = 0;
						}}"
						?disabled="${!entity?.animations?.length}">
						${entity?.animations?.length === 0 ? html`<option value="">No animations yet</option>` : ''}
						${entity?.animations?.map((a) => html`<option value="${a.id}">${a.name}</option>`)}
					</select>
					<button class="add-btn" @click="${this._handleAddAnimation}">+ Add Animation</button>

					<div class="hitbox-group">
						<span class="hitbox-label">Hitbox:</span>
						${['left', 'top', 'right', 'bottom'].map(
							(side) => html`
								<label class="input-label">
									${side.charAt(0).toUpperCase() + side.slice(1)}:
									<input
										type="number"
										.value="${frame ? frame.hitbox[side] : 0}"
										@input="${(e) => this._handleHitboxChange(side, e.target.value)}"
										?disabled="${!frame}" />
								</label>
							`,
						)}
					</div>
				</div>
			</div>

			<div class="row">
				<div class="label-col">Row 3: Frame Control</div>
				<div class="control-col">
					<button class="nav-btn" @click="${this._handlePrevFrame}" ?disabled="${this.currentFrameIndex === 0 || !hasFrames}">
						◀ Prev
					</button>

					<span class="frame-status">
						${hasFrames ? `Frame ${this.currentFrameIndex + 1} of ${anim.frames.length}` : 'No frames'}
					</span>

					<button
						class="nav-btn"
						@click="${this._handleNextFrame}"
						?disabled="${!hasFrames || this.currentFrameIndex === anim.frames.length - 1}">
						Next ▶
					</button>

					<button class="add-btn" style="margin-left: 15px;" @click="${this._handleAddFrame}">+ Add Frame</button>
				</div>
			</div>
		`;
	}
}

customElements.define('animation-manager', AnimationManager);
