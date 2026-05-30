import { LitElement } from '../../vendor/lit.js';
import { themeStyles, utilityStyles, mainStyles } from '../styles/shared-css.js';
export class Base extends LitElement {
	// Every component extending this class gets these styles automatically!
	static styles = [themeStyles, utilityStyles, mainStyles];
}
