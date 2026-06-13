import { LitElement, html, css } from 'https://esm.sh/lit';
import { imageStore } from '../../store/imageStore.js';
export class TilePalette extends LitElement {
	static styles = css`
		:host {
			display: block;
			height: 100%;
			width: 100%;
			min-height: 0;
			min-width: 0;
		}
		.tower-editor {
			display: flex;
			flex-direction: column;
			gap: 14px;
			background: #1e293b;
			color: #f8fafc;
			border-radius: 8px;
			height: 100%;
			width: 100%;
			min-height: 0;
		}

		.selector-header {
			display: flex;
			flex-direction: column;
			gap: 6px;
		}

		label {
			font-size: 0.75rem;
			text-transform: uppercase;
			letter-spacing: 0.05em;
			color: #94a3b8;
			font-weight: bold;
		}

		select {
			background: #334155;
			color: white;
			border: 1px solid #475569;
			padding: 8px 12px;
			border-radius: 6px;
			cursor: pointer;
			font-size: 0.9rem;
			outline: none;
		}

		select:focus {
			border-color: #38bdf8;
		}
		.palette-container {
			display: block;
			height: 100%;
			min-height: 0;
			width: 100%;
		}

		.palette-scroll-viewport {
			max-height: 100%;
			max-width: 100%;
			overflow: auto;
			border-radius: 6px;
			background: #0f172a;
			padding: 0px;
			box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.4);
			height: 100%;
		}

		/* Core Container Map Sheet Layer Layout */
		.palette-parent {
			display: grid;
			position: relative;
			background-repeat: no-repeat;
			background-size: 100% 100%;
			/* Prevents blurry anti-aliasing when resizing graphics charts */
			image-rendering: pixelated;
			image-rendering: crisp-edges;
			position: relative;
		}
		.palette-parent img {
			position: absolute;
			width: 100%;
		}

		/* Transparent Overlay Boundary Windows */
		.grid-cell {
			box-sizing: border-box;
			border: 1px solid rgba(255, 255, 255, 0.12);
			cursor: pointer;
			transition: all 0.1s ease-in-out;
			aspect-ratio: 1;
			position: relative;
		}

		.grid-cell:hover {
			background-color: rgba(56, 189, 248, 0.25);
			border-color: #38bdf8;
		}

		/* Highlight box style when cell matches selected tool state */
		.grid-cell.active {
			border: 2px solid #38bdf8;
			background-color: rgba(56, 189, 248, 0.15);
			box-shadow: inset 0 0 4px rgba(56, 189, 248, 0.5);
		}

		.loading-notice {
			font-size: 0.85rem;
			color: #64748b;
			padding: 20px text-align center;
		}
		.control-row {
			display: flex;
			gap: 12px;
			align-items: flex-end;
		}

		.field {
			display: flex;
			flex-direction: column;
			gap: 6px;
		}

		.zoom-btn {
			background: #334155;
			color: white;
			border: 1px solid #475569;
			padding: 8px 12px;
			border-radius: 6px;
			cursor: pointer;
			font-size: 0.9rem;
			font-weight: 500;
			transition: all 0.1s ease;
		}

		.zoom-btn:hover {
			background: #475569;
			border-color: #64748b;
		}

		.zoom-btn:active {
			transform: scale(0.97);
		}
	`;
	static properties = {
		controller: { type: Object },
	};

	constructor() {
		super();

		this.tilesets = [];
		this._dimensions = { width: 0, height: 0 };
		this._activeSrc = '';
		this._scale = 1;
		this.selectionAnchor = null;

		// Bind the keyup listener context safely
		this._handleGlobalKeyUp = this._handleGlobalKeyUp.bind(this);
	}

	connectedCallback() {
		super.connectedCallback();
		// Listen globally so we catch the keyup even if the focus shifts slightly
		window.addEventListener('keyup', this._handleGlobalKeyUp);
		this.controller.setComponent(this);
	}

	disconnectedCallback() {
		super.disconnectedCallback();
		window.removeEventListener('keyup', this._handleGlobalKeyUp);
	}

	willUpdate(changedProperties) {
		// If the tilesets array arrives or updates, automatically load the first sheet option
		if (changedProperties.has('controller') && this.controller) {
			console.log(this.controller);
			console.log(this.controller.upload);
			this.controller.loadFirstTileset();
		}
	}

	_handleDropdownChange(e) {
		this.controller.loadTileset(e.target.value);
	}

	_handleTileClick(event, col, row) {
		const isMultiSelect = event.ctrlKey || event.metaKey;
		this.controller.selectTile(row, col, isMultiSelect);
	}
	_handleGlobalKeyUp(event) {
		// Check if they just let go of the Control or Command key
		if (event.key === 'Control' || event.key === 'Meta') {
			this.controller.onControlUp();
		}
	}

	async _handleFileSelection(e) {
		const files = e.target.files;
		if (!files || files.length === 0) return;
		this.controller.upload(files);

		e.target.value = '';
	}

	render() {
		const { id, img, width, height, isLoaded, cols, rows, totalTiles, tileSize } = this.controller.activeTileset;
		const scale = this.controller.scale;
		// const tilesets = imageStore.gettilesets();
		return html`
			<div class="tower-editor">
				<div class="selector-header">
					<div class="control-row">
						<div class="field">
							<label for="sheet-select">Asset Category</label>
							<select id="sheet-select" @change="${this._handleDropdownChange}">
								${this.controller.tilesets.map(
									(sheet) => html` <option value="${sheet.id}" ?selected="${id === sheet.id}">${sheet.label}</option> `,
								)}
							</select>
						</div>

						<div class="field">
							<label>Zoom</label>
							<button class="zoom-btn" @click="${this.controller.toggleScale}">
								${scale === 1 ? '1x (16px)' : '2x (32px)'}
							</button>
						</div>
						<div class="field">
							<label>upload</label>
							<input type="file" accept="image/*" multiple @change="${this._handleFileSelection}" />
						</div>
					</div>
				</div>

				<div class="palette-container">
					<div class="palette-scroll-viewport">
						${isLoaded
							? html`
									<div
										class="palette-parent"
										style="
              grid-template-columns: repeat(${cols}, ${tileSize}px);
              width: ${width}px;
              height: ${height}px;
            ">
										${img}
										${Array.from({ length: totalTiles }).map((_, index) => {
											const col = index % cols;
											const row = Math.floor(index / cols);

											// Verify active tool selection state matching properties
											const isActive = this.controller.allSelectedTiles.has(`${row},${col}`);
											return html`
												<div
													class="grid-cell ${isActive ? 'active' : ''}"
													title="Tile Coordinate: [Col ${col}, Row ${row}]"
													@click="${(e) => this._handleTileClick(e, col, row)}"></div>
											`;
										})}
									</div>
								`
							: html` <div class="loading-notice">Loading graphics layer bounds...</div> `}
					</div>
				</div>
			</div>
		`;
	}
}
customElements.define('app-config-palette', TilePalette);
