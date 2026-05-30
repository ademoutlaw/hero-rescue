export const path = {
	config: {
		id: 'start',
		startNodeId: '198,390',
		nextNodeId: '310,390',
		cmd: 'walk_right',
		crawlerActivatorId: 'beforeGoal',
		activator: { type: 'active' },
	},
	path: [
		{
			id: '198,390',
			x: 198,
			y: 390,
			connections: [
				{ id: 'start' },
				// { id: 'eef', nextNodeId: '310,390', cmd: 'walk_right', activator: { type: 'active' } }, // Choice A: Main route (Timed Gate)
				// { nextNodeId: '200,180', cmd: 'jump_up' }, // Choice B: Alternate detour route
			],
			extraData: { type: 'start' },
		},
		{
			id: '310,390',
			x: 312,
			y: 390,
			connections: [
				{ id: 'eed', nextNodeId: '310,527', cmd: 'fall', activator: { type: 'active' } }, // Choice A: Main route (Timed Gate)
				// { nextNodeId: '200,180', cmd: 'jump_up' }, // Choice B: Alternate detour route
			],
			extraData: { type: 'standard', arrivalEffects: { action: 'UNFREEZE' } },
		},
		{
			id: '310,527',
			x: 320,
			y: 527,
			connections: [
				{ id: 'eeg', nextNodeId: '450,527', cmd: 'free', activator: { type: 'active' } }, // Choice A: Main route (Timed Gate)
				// { nextNodeId: '200,180', cmd: 'jump_up' }, // Choice B: Alternate detour route
			],
			extraData: { type: 'standard', arrivalEffects: { action: 'UNFREEZE' } },
		},
		{
			id: '450,527',
			x: 440,
			y: 527,
			connections: [
				{ id: 'beforeGoal', nextNodeId: '450,177', cmd: 'walk_right', activator: { type: 'remove_pin', entityId: 'pin1' } }, // Choice A: Main route (Timed Gate)
				// { nextNodeId: '200,180', cmd: 'jump_up' }, // Choice B: Alternate detour route
			],
			extraData: { type: 'standard' },
		},
		{
			id: '450,177',
			x: 450,
			y: 177,
			connections: [
				// { nextNodeId: '307,395', cmd: 'walk_right' }, // Choice A: Main route (Timed Gate)
				// { nextNodeId: '200,180', cmd: 'jump_up' }, // Choice B: Alternate detour route
			],
			extraData: { type: 'goal' },
		},
	],
};
// 	{
// 		id: '350,300',
// 		x: 350,
// 		y: 300,
// 		connections: [{ nextNodeId: '500,300', cmd: 'walk_right' }],
// 		extraData: {
// 			type: 'timed_gate',
// 			isGateOpen: false, // The state of the barrier
// 			activationTimer: 120, // Frame countdown or condition
// 		},
// 	},
// 	{
// 		id: '200,180',
// 		x: 200,
// 		y: 180,
// 		connections: [{ nextNodeId: '500,300', cmd: 'walk_right' }],
// 		extraData: { type: 'standard' },
// 	},
// 	{
// 		id: '500,300',
// 		x: 500,
// 		y: 300,
// 		connections: [], // Final Goal Spot!
// 		extraData: { type: 'goal' },
// 	},
// ];
export const platforms = [
	{ x: 10, y: 26, w: 8 },
	// { x: 22, y: 26, w: 8 },
	{ x: 20, y: 36, w: 10 },
];
/**
 * @type {*[]}
 */
export const bricks = [];
// export const player = { x: 332, y: 123 };
export const player = { x: 182, y: 163 };
export const princess = { x: 432, y: 128 };
// export const princess = { x: 432, y: 528 };
