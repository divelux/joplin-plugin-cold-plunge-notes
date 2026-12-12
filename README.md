# Cold Plunge Notes — Joplin plugin

Two small helpers for people who keep notes about a cold plunge or ice bath tub. Both live under **Tools → Cold plunge** and can be bound to a shortcut in *Options → Keyboard Shortcuts*.

## Tub volume…

Opens a short form: shape (round/barrel, rectangular or oval), units (inches and lb, or centimeters and kg), the **inside** length or diameter, width, water depth and, if you like, a body weight. Press *Insert into note* and the plugin writes a block like this at the cursor:

```markdown
### Tub volume (round, diameter 30 in, water depth 28 in)

- Volume: **85.7 US gal** (324.4 L)
- Water weight: about 715 lb (324 kg), before the tub and a person
- Level rise with a 180 lb person sitting in: about 6.3 in. Fill that much below where the water should end up.
```

The math: round π × (d ÷ 2)² × depth, rectangular L × W × depth, oval π × (L ÷ 2) × (W ÷ 2) × depth; 231 cubic inches per US gallon, 1000 cm³ per liter, about 8.34 lb per gallon. The fill-line hint uses the rough rule that a seated person displaces about 0.9 × their body weight of water, since body density is close to water.

The same steps run in the browser in the free [cold plunge volume calculator](https://diveluxwellness.com/tools/cold-plunge-volume-calculator/) by DIVELUX Wellness.

## Insert session log table

Inserts a Markdown table with today's date (date, water temperature, minutes, breathing and how it felt, notes) and a short safety reminder, so you can track sessions in one note.

## Safety

For general education only, not medical advice. Talk to your doctor before cold or heat exposure, especially if you have a heart condition, high blood pressure, are pregnant, or have Raynaud's. Start with short sessions, keep your head above the water, and do not plunge alone the first few times or after alcohol.

## Build

```bash
npm install
npm run dist   # builds publish/com.divelux.cold-plunge-notes.jpl
npm test
```

## License

MIT © DIVELUX
