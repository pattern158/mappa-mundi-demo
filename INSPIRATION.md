# Colour inspiration

Three themes, switchable in the page header. They are stored as CSS custom properties in `src/themes.css`, and the choice is remembered in localStorage.

| Theme | Inspiration | Notes |
|---|---|---|
| **Ebstorf vellum** (default) | The Ebstorf Map (c. 1300), the medieval mappa mundi the project is named after: parchment ground, red ink, verdigris sea | Colours sampled from a Wikimedia Commons facsimile image. Facsimile colours vary, and the pigment names are not confirmed by a source. |
| **Almanac** | The cover of *Toksvig's Almanac 2021* (Hachette UK cover image): two-tone teal on white, dark-teal old-style serif | The coral "selected" colour is our addition, not from the cover. |
| **Night chart** | A dark navigational chart with amber and coral; also serves as a dark mode | Original. |

## Accessibility

Contrast ratios are computed with `scripts/contrast.mjs` (WCAG relative luminance):

- Body text is at least 4.5:1 in every theme.
- UI components, focus rings and map fills are at least 3:1. The lowest such ratio per theme is vellum 3.29, almanac 3.98 and night chart 3.56.
- A selected country also gets diagonal hatching and a 3px outline, so its state never depends on colour alone.

## Not verified

- The LCFI page was not read.
- The Cambridge philanthropy page shows no visual identity.
- worldhistory.org returned 403.
