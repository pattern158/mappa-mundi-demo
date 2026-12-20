# Data model sketch

All content lives in `src/data/countries.json`. The shape is deliberately small and is a sketch of a larger model (Postgres tables would map one-to-one).

| Entity | Fields | Notes |
|---|---|---|
| **Place** (country) | `id` (ISO3), `numeric` (ISO 3166-1 numeric, joins to map shapes), `name`, `qid` (Wikidata) | One row per country here; a real model would add regions and cities, with a parent link. |
| **Metric** | `label`, `value`, `unit`, `year`, `note`, `source` | One indicator per place in the demo. A real model keys metrics by (place, indicator code, year) so time series and several indicators fit. |
| **Person** | `id`, `name`, `qid`, `born`, `died`, `field` (science / math / engineering / medicine / other), `summary`, `sources[]` | `born`/`died` are null when the source does not state them. `field` is a controlled vocabulary, extendable. A person links to a place (many-to-many in a real model: birthplace, worked-in). |
| **Source** | `label`, `url` | Every fact (metric or person) carries at least one. A real model gives sources their own table with retrieved-on date, licence and the claim they support. |
| **Curation flags** | `showcase`, `needsReview`, `reviewNote` | Editorial state kept next to the data: who picked an entry and whether a human still has to sign off. |

Design choices worth discussing:
- **Provenance first.** No fact without a source link; unverifiable facts are left out rather than filled in.
- **Open-data skeleton, human curation on top.** Wikidata QIDs give stable identifiers and dates (CC0); Wikipedia text is paraphrased (CC BY-SA); editorial picks sit in flags, not in the open-data layer.
- **Honest gaps.** A missing birth year is `null`, not a guess; a metric note says when the more usual indicator (gender pay gap) was not available.
- **Country curation.** The `needsReview` flag is where a country's own curators would sign off entries.

Verified 2026-12-20 against: World Bank indicator API (SL.TLF.CACT.FE.ZS, ILO modeled estimate), Wikidata, and English Wikipedia.
