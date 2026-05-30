// types.d.ts (Global Namespace Mode)

// Reach into your real JS files and instantly expose their shapes globally!
type Entity = import('./src/entity').default; // or .Entity depending on your export style
type GameEntity = import('./src/gameEntity').default; // or .Entity depending on your export style
type Player = import('./src/player').default;
type World = import('./src/world').default;
type Connection = import('./src/crawler/connection').default;
type Crawler = import('./src/crawler/crawler').default;

/** You can also define your registry dictionaries here too! */
type AssetRegistry = Record<
	string,
	{
		img: HTMLImageElement;
		name: string;
		config: any;
	}
>;

type CollisionData = {
	hasCollided: boolean;
	time: number;
	normalX: number;
	normalY: number;
};
