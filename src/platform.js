// @ts-nocheck
export default class Platform {
	static image = new Image();
	static imageIsLoaded = false;
	static loadImage() {
		if (Platform.imageIsLoaded) {
			console.log('hi');
		} else {
			if (Platform.image.src) {
				console.log('ha');
			} else {
				console.log('ho');
				Platform.image.onload = () => {
					Platform.imageIsLoaded = true;
				};
				Platform.image.src = './help-the-hero/img/platform.png';
			}
		}
	}
	constructor({ x, y, w = 1, h = 1 }) {
		this.x = x * 16;
		this.y = y * 16;
		this.w = w * 16;
		this.h = h * 16;
		Platform.loadImage();
		// this.image =
		this.color = 'rgba(255,10,10,0.5)';
	}

	/**
	 *
	 * @param {CanvasRenderingContext2D} ctx
	 */
	drawForDebug(ctx) {
		ctx.fillStyle = this.color;
		ctx.fillRect(this.x, this.y, this.w, this.h);
	}
	/**
	 *
	 * @param {CanvasRenderingContext2D} ctx
	 */
	draw(ctx) {
		if (!Platform.imageIsLoaded) {
			this.drawForDebug(ctx);
			return;
		}
		for (let i = 0; i < this.w; i += 16) {
			ctx.drawImage(Platform.image, this.x + i, this.y, 16, 16);
		}
		this.drawForDebug(ctx);
		// super.draw(ctx);
	}
}
