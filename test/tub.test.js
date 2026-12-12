const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../src/core/tub.js');
const near = (a, b, t = 0.1) => assert.ok(Math.abs(a - b) <= t, `${a} vs ${b}`);
test('round 30x28 in', () => { const r = T.compute({ shape: 'round', units: 'us', length: '30', depth: '28', bodyWeight: '180' }); near(r.gallons, 85.68); near(r.weightLb, 714.6, 0.5); near(r.rise, 6.35); });
test('rectangular 60x24x24 in', () => near(T.compute({ shape: 'rectangular', units: 'us', length: 60, width: 24, depth: 24 }).gallons, 149.61));
test('oval 56x28x24 in', () => near(T.compute({ shape: 'oval', units: 'us', length: 56, width: 28, depth: 24 }).gallons, 127.95));
test('metric round 75x70 cm', () => { const r = T.compute({ shape: 'round', units: 'metric', length: '75', depth: '70' }); near(r.liters, 309.25); assert.equal(r.rise, null); });
test('missing width -> null', () => assert.equal(T.compute({ shape: 'oval', units: 'us', length: 56, depth: 24 }), null));
test('markdown and log', () => {
	const md = T.toMarkdown(T.compute({ shape: 'round', units: 'us', length: 30, depth: 28, bodyWeight: 180 }), '2026-12-12');
	assert.match(md, /85\.7 US gal/); assert.match(md, /about 6\.3 in/);
	assert.match(T.logTemplate('2026-12-12'), /\| 2026-12-12 \|/);
});
