<script setup lang="ts">
import { computed, ref, watch } from "vue";
import data from "./data/countries.json";
import type { Country } from "./types";
import Globe from "./components/Globe.vue";

const themes = { vellum: "Ebstorf vellum", almanac: "Almanac", nightchart: "Night chart" } as const;
type Theme = keyof typeof themes;
const saved = localStorage.getItem("theme") as Theme | null;
const theme = ref<Theme>(saved && saved in themes ? saved : "vellum");
watch(theme, (t) => { document.documentElement.dataset.theme = t; localStorage.setItem("theme", t); }, { immediate: true });
const countries = data.countries as Country[];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const spinning = ref(!reduced);
const selectedId = ref<string | null>(null);
const numToId = Object.fromEntries(countries.map((c) => [String(Number(c.numeric)), c.id]));
const selected = computed(() => countries.find((c) => c.id === selectedId.value) ?? null);
const globeSelected = computed(() => selected.value ? String(Number(selected.value.numeric)) : null);
function pick(id: string) { selectedId.value = id; }
function fromGlobe(num: string) { const id = numToId[String(Number(num))]; if (id) pick(id); }
const dates = (b: number | null, d: number | null) => b || d ? `${b ?? "?"}\u2013${d ?? ""}` : "dates not stated in source";
const fieldLabel: Record<string, string> = { science: "Science", math: "Mathematics", engineering: "Engineering", medicine: "Medicine", other: "Other" };
const status = computed(() => selected.value ? `Showing ${selected.value.name}: ${selected.value.people.length} women and one indicator.` : "No country selected.");
</script>

<template>
  <a class="skip" href="#panel">Skip to country details</a>
  <header class="banner">
    <p class="disclaimer">An independent prototype by Dan Novak (Pattern 158), inspired by the Mappa Mundi project. Not affiliated.</p>
  </header>
  <main>
    <p class="theme"><label for="theme">Colour theme</label>
      <select id="theme" v-model="theme"><option v-for="(name, key) in themes" :key="key" :value="key">{{ name }}</option></select></p>
    <h1>A women's history atlas <span class="sub">prototype, three countries</span></h1>
    <p class="lede">Choose a country on the globe or from the list to see one indicator and some women worth knowing about. Every fact links to its source.</p>
    <div class="layout">
      <section aria-labelledby="explore">
        <h2 id="explore" class="visually-hidden">Explore</h2>
        <Globe :featured="countries.map((c) => String(Number(c.numeric)))" :selected="globeSelected" :spinning="spinning" @select="fromGlobe" />
        <button class="spin" type="button" :aria-pressed="!spinning" @click="spinning = !spinning">{{ spinning ? "Pause globe rotation" : "Resume globe rotation" }}</button>
        <nav aria-label="Countries">
          <ul class="countries">
            <li v-for="c in countries" :key="c.id">
              <button type="button" :aria-pressed="selectedId === c.id" @click="pick(c.id)">{{ c.name }}</button>
            </li>
          </ul>
        </nav>
      </section>
      <section id="panel" class="panel" aria-labelledby="panel-h" tabindex="-1">
        <p class="visually-hidden" role="status" aria-live="polite">{{ status }}</p>
        <div v-if="!selected" class="empty"><h2 id="panel-h">Pick a country</h2><p>Highlighted countries on the globe are clickable. The list works with keyboard and screen readers.</p></div>
        <template v-else>
          <h2 id="panel-h">{{ selected.name }}</h2>
          <div class="metric">
            <p class="metric-label">{{ selected.metric.label }}, {{ selected.metric.year }}</p>
            <p class="metric-value">{{ selected.metric.value }}</p>
            <p class="metric-unit">{{ selected.metric.unit }}</p>
            <p class="small">{{ selected.metric.note }}</p>
            <p class="small">Source: <a :href="selected.metric.source.url" rel="noopener">{{ selected.metric.source.label }}</a></p>
          </div>
          <h3>Women to know</h3>
          <ul class="people">
            <li v-for="p in selected.people" :key="p.id">
              <article :aria-labelledby="'n-' + p.id">
                <h4 :id="'n-' + p.id">{{ p.name }} <span class="dates">({{ dates(p.born, p.died) }})</span></h4>
                <p class="tags"><span class="tag">{{ fieldLabel[p.field] }}</span>
                  <span v-if="p.showcase" class="tag showcase">Showcase</span>
                  <span v-if="p.needsReview" class="tag review">Needs Dan's review</span></p>
                <p>{{ p.summary }}</p>
                <p v-if="p.reviewNote" class="small">Review note: {{ p.reviewNote }}</p>
                <p class="small">Sources: <template v-for="(s, i) in p.sources" :key="s.url"><a :href="s.url" rel="noopener">{{ s.label }}</a><span v-if="i < p.sources.length - 1">, </span></template></p>
              </article>
            </li>
          </ul>
        </template>
      </section>
    </div>
  </main>
  <footer>
    <p><strong>An independent prototype by Dan Novak (Pattern 158), inspired by the Mappa Mundi project. Not affiliated.</strong> It is not an official project of the University of Cambridge or anyone involved in Mappa Mundi, and uses none of their logos.</p>
    <p>Data: <a href="https://data.worldbank.org/indicator/SL.TLF.CACT.FE.ZS">World Bank / ILO</a> indicators; <a href="https://www.wikidata.org/">Wikidata</a> (CC0) identifiers and dates; <a href="https://en.wikipedia.org/">Wikipedia</a> (CC BY-SA) for biographies; <a href="https://www.naturalearthdata.com/">Natural Earth</a> (public domain) country shapes via <a href="https://github.com/topojson/world-atlas">world-atlas</a>.</p>
    <p>Why: women are thinly recorded in the sources most tools draw on, so a sourced, accessible atlas is a useful thing to explore, and this is a small, concrete way to show how its data model could work.</p>
  </footer>
</template>
