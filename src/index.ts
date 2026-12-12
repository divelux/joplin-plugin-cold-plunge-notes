import joplin from 'api';
import { MenuItemLocation } from 'api/types';

const T = require('./core/tub.js');

function escapeHtml(s: string): string {
	return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]));
}

function today(): string {
	return new Date().toISOString().slice(0, 10);
}

function formHtml(prev: Record<string, string>, error: string): string {
	const v = (k: string, d = '') => escapeHtml(prev[k] ?? d);
	const sel = (k: string, val: string, d: string) => ((prev[k] ?? d) === val ? ' selected' : '');
	return `
<form name="tub" style="font-family: var(--joplin-font-family, sans-serif); min-width: 360px">
	<h3 style="margin-top:0">Tub volume</h3>
	${error ? `<p style="color:#c0392b">${escapeHtml(error)}</p>` : ''}
	<p style="margin:0 0 8px">Measure the <b>inside</b> of the tub.</p>
	<label>Shape<br><select name="shape">
		<option value="round"${sel('shape', 'round', 'round')}>Round (barrel)</option>
		<option value="rectangular"${sel('shape', 'rectangular', 'round')}>Rectangular</option>
		<option value="oval"${sel('shape', 'oval', 'round')}>Oval</option>
	</select></label><br><br>
	<label>Units<br><select name="units">
		<option value="us"${sel('units', 'us', 'us')}>Inches and lb</option>
		<option value="metric"${sel('units', 'metric', 'us')}>Centimeters and kg</option>
	</select></label><br><br>
	<label>Length, or diameter for round<br><input name="length" type="number" step="any" min="0" value="${v('length')}"></label><br><br>
	<label>Width (rectangular and oval)<br><input name="width" type="number" step="any" min="0" value="${v('width')}"></label><br><br>
	<label>Water depth<br><input name="depth" type="number" step="any" min="0" value="${v('depth')}"></label><br><br>
	<label>Body weight for the fill-line hint (optional)<br><input name="bodyWeight" type="number" step="any" min="0" value="${v('bodyWeight')}"></label>
</form>`;
}

joplin.plugins.register({
	onStart: async function() {
		const dialog = await joplin.views.dialogs.create('coldPlungeTubDialog');
		await joplin.views.dialogs.setButtons(dialog, [
			{ id: 'ok', title: 'Insert into note' },
			{ id: 'cancel', title: 'Cancel' },
		]);

		await joplin.commands.register({
			name: 'coldPlungeTubVolume',
			label: 'Cold plunge: tub volume…',
			iconName: 'fas fa-water',
			execute: async () => {
				let prev: Record<string, string> = {};
				let error = '';
				for (;;) {
					await joplin.views.dialogs.setHtml(dialog, formHtml(prev, error));
					const r = await joplin.views.dialogs.open(dialog);
					if (r.id !== 'ok') return;
					prev = (r.formData && r.formData.tub) || {};
					const res = T.compute(prev);
					if (res) {
						await joplin.commands.execute('insertText', T.toMarkdown(res, today()));
						return;
					}
					error = 'Enter the length (or diameter), the width for rectangular or oval tubs, and the water depth.';
				}
			},
		});

		await joplin.commands.register({
			name: 'coldPlungeInsertLog',
			label: 'Cold plunge: insert session log table',
			iconName: 'fas fa-table',
			execute: async () => {
				await joplin.commands.execute('insertText', T.logTemplate(today()));
			},
		});

		await joplin.views.menus.create('coldPlungeMenu', 'Cold plunge', [
			{ commandName: 'coldPlungeTubVolume' },
			{ commandName: 'coldPlungeInsertLog' },
		], MenuItemLocation.Tools);
	},
});
