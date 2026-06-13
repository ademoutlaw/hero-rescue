// 1. Import your custom components so the browser registers them
import './app/components/ui/button.js';
import './app/components/ui/inputNumber.js';
import './app/components/ui/group-selectOptions.js';
import './app/components/ui/group-checkboxes.js';
import './app/components/ui/checkbox.js';
import './app/components/ui/modal.js';
import './app/components/ui/modal2.js';
import './app/components/header.js';
import './app/components/config/block.js';
import './app/components/config/connection.js';
import './app/components/config/node.js';
import './app/components/tileEditor/palette.js';
import './app/components/tileEditor/toolbar.js';
import './app/components/tileEditor/layerPanel.js';
import './app/components/tileEditor/animationPanel.js';
import './app/components/tileEditor/animationManager.js';
import './app/components/simulator/node.js';
import './app/components/simulator/connections.js';
import './app/editors/editorsManger.js';
// import './app/editors/config/tower/towerEditor.js';
// import './app/editors/config/tower/backgroundEditor.js';
import './app/editors/config/configEditor.js';
import './app/editors/config/blocksEditor.js';
// import './app/editors/config/tower/animatedPropsEditor.js';
import './app/editors/config/crawlerEditor.js';
import './app/editors/simulator/crawlerEditor.js';
import './app/editors/simulator/worldEditor.js';
import './app/editors/editor/assetsEditor.js';
import './app/editors/editor/spritesEditor.js';
import './app/editors/editor/tileMapEditor.js';

// // 2. State management for your level editor
// let currentBrush = 'Grass';
// const canvas = document.getElementById('editorCanvas');
// const ctx = canvas.getContext('2d');
// const statusText = document.getElementById('status');

// // 3. Draw a placeholder grid on the canvas
// function drawPlaceholder() {
// 	ctx.clearRect(0, 0, canvas.width, canvas.height);
// 	ctx.fillStyle = '#333';
// 	ctx.font = '20px Arial';
// 	ctx.fillText(`Canvas Active. Brush: ${currentBrush}`, 50, 50);
// }

// // 4. Listen to the custom event dispatched by Lit
// const pickerElement = document.getElementById('picker');
// pickerElement.addEventListener('tile-changed', (event) => {
// 	// Read the payload sent from the component
// 	currentBrush = event.detail.tile;
// 	statusText.textContent = currentBrush;

// 	// Redraw canvas with new tool context
// 	drawPlaceholder();
// });

// // 5. Canvas interactions
// canvas.addEventListener('click', (e) => {
// 	const rect = canvas.getBoundingClientRect();
// 	const x = e.clientX - rect.left;
// 	const y = e.clientY - rect.top;

// 	console.log(`Placed standard [${currentBrush}] tile at coordinates X: ${x}, Y: ${y}`);
// 	// Here is where your actual canvas array manipulation logic would go
// });

// // Run initial canvas draw
// drawPlaceholder();
