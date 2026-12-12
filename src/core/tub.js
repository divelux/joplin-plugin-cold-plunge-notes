// Tub volume math (inside sizes). Plain JS so tests can require it directly.
'use strict';
const IN3_PER_GALLON = 231;
const LITERS_PER_GALLON = 3.785411784;
const LB_PER_GALLON = 8.34;

function num(v) {
	if (v === null || v === undefined || String(v).trim() === '') return null;
	const n = Number(String(v).replace(',', '.'));
	return Number.isFinite(n) && n > 0 ? n : null;
}

function area(shape, length, width) {
	if (length === null) return null;
	if (shape === 'round') return Math.PI * (length / 2) * (length / 2);
	if (width === null) return null;
	if (shape === 'oval') return Math.PI * (length / 2) * (width / 2);
	return length * width;
}

/**
 * input: { shape, units: 'us'|'metric', length, width, depth, bodyWeight }
 * us: inches and lb; metric: centimeters and kg.
 */
function compute(input) {
	const shape = ['round', 'rectangular', 'oval'].includes(input.shape) ? input.shape : 'round';
	const metric = input.units === 'metric';
	const L = num(input.length), W = num(input.width), D = num(input.depth), BW = num(input.bodyWeight);
	const a = area(shape, L, W);
	if (a === null || D === null) return null;
	const cubic = a * D;
	const liters = metric ? cubic / 1000 : (cubic / IN3_PER_GALLON) * LITERS_PER_GALLON;
	const gallons = liters / LITERS_PER_GALLON;
	let rise = null;
	if (BW !== null) {
		// Body density is close to water: displaced water ≈ 0.9 × body weight.
		rise = metric ? (0.9 * BW * 1000) / a : (((0.9 * BW) / LB_PER_GALLON) * IN3_PER_GALLON) / a;
	}
	return { shape, metric, length: L, width: W, depth: D, bodyWeight: BW, gallons, liters,
		weightLb: gallons * LB_PER_GALLON, weightKg: liters, rise };
}

const r1 = n => (Math.round(n * 10) / 10).toString();

function toMarkdown(res, today) {
	const u = res.metric ? 'cm' : 'in';
	const size = res.shape === 'round' ? `diameter ${res.length} ${u}` : `${res.length} × ${res.width} ${u}`;
	const lines = [
		`### Tub volume (${res.shape}, ${size}, water depth ${res.depth} ${u})`,
		'',
		`- Volume: **${r1(res.gallons)} US gal** (${r1(res.liters)} L)`,
		`- Water weight: about ${Math.round(res.weightLb)} lb (${Math.round(res.weightKg)} kg), before the tub and a person`,
	];
	if (res.rise !== null) {
		lines.push(`- Level rise with a ${res.bodyWeight} ${res.metric ? 'kg' : 'lb'} person sitting in: about ${r1(res.rise)} ${u}. Fill that much below where the water should end up.`);
	}
	lines.push('', `_Worked out ${today}. Formulas: π·r²·depth, L·W·depth, π·(L/2)·(W/2)·depth; 231 in³ per US gallon._`, '');
	return lines.join('\n');
}

function logTemplate(today) {
	return [
		'### Cold plunge log',
		'',
		'| Date | Water °F/°C | Minutes | Breathing / how it felt | Notes |',
		'|---|---|---|---|---|',
		`| ${today} |  |  |  |  |`,
		'|  |  |  |  |  |',
		'|  |  |  |  |  |',
		'',
		'Start short and not too cold, keep your head above the water, and do not plunge alone the first few times or after alcohol.',
		'',
		'_For general education only, not medical advice. Talk to your doctor before cold or heat exposure, especially if you have a heart condition, high blood pressure, are pregnant, or have Raynaud\'s._',
		'',
	].join('\n');
}

module.exports = { compute, toMarkdown, logTemplate, num };
