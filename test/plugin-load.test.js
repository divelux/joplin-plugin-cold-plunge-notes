// Loads the built dist/index.js with a stand-in joplin API and runs both commands.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
test('plugin registers and inserts text', async () => {
	const cmds = {}; const inserted = []; let menu = null;
	const joplin = {
		plugins: { register: (p) => { global.__p = p; } },
		views: {
			dialogs: { create: async () => 'd', setButtons: async () => {}, setHtml: async () => {},
				open: async () => ({ id: 'ok', formData: { tub: { shape: 'rectangular', units: 'us', length: '60', width: '24', depth: '24' } } }) },
			menus: { create: async (id, label, items) => { menu = items; } },
		},
		commands: { register: async (c) => { cmds[c.name] = c; }, execute: async (n, t) => { if (n === 'insertText') inserted.push(t); } },
	};
	global.joplin = joplin;
	const Module = require('node:module'); const orig = Module._load;
	Module._load = function(req, ...a) { if (req === 'api') return { default: joplin }; return orig.call(this, req, ...a); };
	require(path.resolve(__dirname, '../dist/index.js'));
	await global.__p.onStart();
	assert.equal(menu.length, 2);
	await cmds.coldPlungeTubVolume.execute();
	await cmds.coldPlungeInsertLog.execute();
	assert.match(inserted[0], /149\.6 US gal/);
	assert.match(inserted[1], /Cold plunge log/);
});
