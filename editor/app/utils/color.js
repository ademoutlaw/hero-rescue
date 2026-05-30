export const LIGHT_DISTINCT_COLORS = [
	'#FFB3BA', // 1. Soft Rose
	'#FFDFBA', // 2. Light Peach
	'#FFFFBA', // 3. Pale Lemon
	'#BAFFC9', // 4. Mint Green
	'#BAE1FF', // 5. Sky Blue
	'#D6AAFF', // 6. Soft Lavender
	'#FFC6FF', // 7. Bubblegum Pink
	'#BFFCC6', // 8. Light Sage
	'#FFABE7', // 9. Cotton Candy
	'#FFCC99', // 10. Muted Apricot
	'#CCE5FF', // 11. Ice Blue
	'#E8EAFF', // 12. Periwinkle Tint
	'#D4F0F0', // 13. Pale Turquoise
	'#FFF2CC', // 14. Creamy Chiffon
	'#E2F0D9', // 15. Celadon Light
	'#FCE4D6', // 16. Desert Sand Glow
	'#E8D5C4', // 17. Pale Warm Taupe
	'#C9F1FD', // 18. Bright Robin Egg
	'#EAEAEA', // 19. Clean Light Gray
	'#F3C6F1', // 20. Pale Orchid
];
export const CANVAS_HIGH_CONTRAST_COLORS = [
	// --- Vibrant Blues & Cyans (Completely distinct from red/green) ---
	'#005F9E', // 1. Deep Sapphire Blue
	'#0088CC', // 2. Vivid Sky Blue
	'#00A896', // 3. Dark Persian Teal
	'#028090', // 4. Ocean Wave Blue
	'#2EC4B6', // 5. Deep Turquoise

	// --- Purples, Pinks & Magentas (High contrast against red & white) ---
	'#6A0572', // 6. Royal Purple
	'#AB83A1', // 7. Dusty Orchid
	'#D946EF', // 8. Neon Fuchsia
	'#8B5CF6', // 9. Bright Violet
	'#312E81', // 10. Midnight Indigo

	// --- Oranges, Yellows & Browns (Creates distance from red/green) ---
	'#F59E0B', // 11. Amber Yellow
	'#EA580C', // 12. Burnt Orange
	'#D97706', // 13. Deep Ochre Gold
	'#78350F', // 14. Dark Chocolate Brown
	'#B45309', // 15. Raw Sienna

	// --- High-Contrast Neutrals & Slates (Safe background layers) ---
	'#374151', // 16. Charcoal Slate
	'#4B5563', // 17. Cool Gray Storm
	'#111827', // 18. Jet Obsidian
	'#6B7280', // 19. Muted Granite
	'#9CA3AF', // 20. Medium Silver
];
export function getColorGenerator() {
	let colorCounter = Math.floor(Math.random() * CANVAS_HIGH_CONTRAST_COLORS.length);
	/**
	 * Returns a highly distinct light color from the predefined palette.
	 * Automatically cycles back to the start if called more than 20 times.
	 * @returns {string} Hex color string
	 */
	return function () {
		const color = CANVAS_HIGH_CONTRAST_COLORS[colorCounter % CANVAS_HIGH_CONTRAST_COLORS.length];
		colorCounter += 4; // Advance the pointer for the next block entity
		return color;
	};
}
/**
 * Adds an alpha channel opacity level to a 6-character hex color string.
 * @param {string} hex - The original hex code (e.g., "#FFB3BA")
 * @param {number} opacity - Opacity multiplier between 0.0 and 1.0 (e.g., 0.5)
 * @returns {string} An 8-character hex color string with alpha (e.g., "#FFB3BA80")
 */
export function addAlphaChanel(hex, opacity) {
	// 1. Clean the string by stripping the '#' symbol if it exists
	let cleanHex = hex.replace('#', '');
	if (cleanHex.length === 8) {
		cleanHex = cleanHex.slice(0, 5);
	}

	// 2. Clamp the opacity value strictly between 0 and 1
	const clampedOpacity = Math.min(Math.max(opacity, 0), 1);

	// 3. Convert the 0-1 decimal number into a 0-255 integer, then to a hex string
	const alphaInt = Math.round(clampedOpacity * 255);
	const alphaHex = alphaInt.toString(16).toUpperCase().padStart(2, '0');

	// 4. Return the assembled 8-character hex string
	return `#${cleanHex}${alphaHex}`;
}
export function getNewRGB() {
	return [Math.floor(Math.random() * 256), Math.floor(Math.random() * 256), Math.floor(Math.random() * 256)];
}
export function getColorFromRGBA(r, g, b, alpha) {
	return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
