# Mappa Mundi: independent prototype

A small, clickable prototype of a women's-history atlas: a spinning globe with three featured countries (UK, USA, Afghanistan). Each country shows one sourced indicator and a few sourced biographies, weighted toward women in science, math and engineering.

**An independent prototype by Dan Novak (Pattern 158), inspired by the Mappa Mundi project at the University of Cambridge. Not affiliated with Cambridge or the project.**

- Data: `src/data/countries.json`. Every figure and biography carries its source (World Bank/ILO, Wikipedia, Wikidata).
- Data model: see [DATA-MODEL.md](DATA-MODEL.md).
- Accessibility: keyboard-operable country list as a full alternative to the globe; respects `prefers-reduced-motion`.

## Run

```
pnpm install
pnpm dev      # or: pnpm build && pnpm preview
```
