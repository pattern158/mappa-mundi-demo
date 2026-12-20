<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from "vue";
import { geoOrthographic, geoPath, geoGraticule10, geoCentroid, geoContains } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import world from "../data/world-110m.json";

const props = defineProps<{ featured: string[]; selected: string | null; spinning: boolean }>();
const emit = defineEmits<{ select: [numeric: string] }>();
const canvas = ref<HTMLCanvasElement>();
const topo = world as unknown as Topology;
const countries = (feature(topo, topo.objects.countries as any) as any).features as any[];
const size = 560;
const proj = geoOrthographic().scale(size / 2 - 6).translate([size / 2, size / 2]).rotate([10, -25]);
let raf = 0, last = 0, dragging = false, moved = 0, lx = 0, ly = 0, anim: { from: number[]; to: number[]; t: number } | null = null;

const css = () => getComputedStyle(document.documentElement);
let hatchKey = "", hatch: CanvasPattern | null = null;
function hatchFor(ctx: CanvasRenderingContext2D, color: string) { // non-colour cue: diagonal stripes on the selected country
  if (hatchKey !== color) {
    const p = document.createElement("canvas"); p.width = p.height = 8; const x = p.getContext("2d")!;
    x.strokeStyle = color; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 8); x.lineTo(8, 0); x.moveTo(-2, 2); x.lineTo(2, -2); x.moveTo(6, 10); x.lineTo(10, 6); x.stroke();
    hatch = ctx.createPattern(p, "repeat"); hatchKey = color;
  }
  return hatch!;
}
function draw() {
  const k = css(), v = (n: string) => k.getPropertyValue(n).trim();
  const c = canvas.value!; const ctx = c.getContext("2d")!;
  const dpr = window.devicePixelRatio || 1;
  if (c.width !== size * dpr) { c.width = size * dpr; c.height = size * dpr; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size, size);
  const path = geoPath(proj, ctx);
  ctx.beginPath(); path({ type: "Sphere" }); ctx.fillStyle = v("--g-ocean"); ctx.fill();
  ctx.beginPath(); path(geoGraticule10()); ctx.strokeStyle = v("--g-grat"); ctx.lineWidth = 0.5; ctx.stroke();
  for (const f of countries) {
    const feat = props.featured.includes(f.id), sel = f.id === props.selected;
    ctx.beginPath(); path(f);
    ctx.fillStyle = sel ? v("--g-sel") : feat ? v("--g-feat") : v("--g-land"); ctx.fill();
    if (sel) { ctx.fillStyle = hatchFor(ctx, v("--g-sel-line")); ctx.fill(); }
    ctx.strokeStyle = sel ? v("--g-sel-line") : feat ? v("--g-feat-line") : v("--g-land-line"); ctx.lineWidth = sel ? 3 : feat ? 1.2 : 0.4; ctx.stroke();
  }
  ctx.beginPath(); path({ type: "Sphere" }); ctx.strokeStyle = v("--g-rim"); ctx.lineWidth = 1.5; ctx.stroke();
}
function tick(t: number) {
  const dt = Math.min(t - last, 50); last = t;
  if (anim) {
    anim.t = Math.min(1, anim.t + dt / 800);
    const e = 1 - Math.pow(1 - anim.t, 3);
    proj.rotate([anim.from[0] + (anim.to[0] - anim.from[0]) * e, anim.from[1] + (anim.to[1] - anim.from[1]) * e]);
    if (anim.t >= 1) anim = null;
  } else if (props.spinning && !dragging && !props.selected) {
    const r = proj.rotate(); proj.rotate([r[0] + dt * 0.012, r[1]]);
  }
  draw(); raf = requestAnimationFrame(tick);
}
function pos(e: PointerEvent) { const b = canvas.value!.getBoundingClientRect(); return [(e.clientX - b.left) * size / b.width, (e.clientY - b.top) * size / b.height]; }
function down(e: PointerEvent) { dragging = true; moved = 0; [lx, ly] = pos(e); canvas.value!.setPointerCapture(e.pointerId); anim = null; }
function move(e: PointerEvent) {
  if (!dragging) return; const [x, y] = pos(e); const r = proj.rotate();
  moved += Math.abs(x - lx) + Math.abs(y - ly);
  proj.rotate([r[0] + (x - lx) * 0.4, Math.max(-80, Math.min(80, r[1] - (y - ly) * 0.4))]); lx = x; ly = y;
}
function up(e: PointerEvent) {
  dragging = false; if (moved > 5) return;
  const ll = proj.invert!(pos(e) as [number, number]); if (!ll) return;
  const hit = countries.find((f) => props.featured.includes(f.id) && geoContains(f, ll));
  if (hit) emit("select", hit.id);
}
function rotateTo(id: string | null) {
  if (!id) return; const f = countries.find((x) => x.id === id); if (!f) return;
  const [lon, lat] = geoCentroid(f); const r = proj.rotate();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) proj.rotate([-lon, -lat]);
  else anim = { from: [r[0], r[1]], to: [-lon, -lat], t: 0 };
}
watch(() => props.selected, rotateTo);
onMounted(() => { raf = requestAnimationFrame(tick); });
onBeforeUnmount(() => cancelAnimationFrame(raf));
</script>
<template>
  <canvas ref="canvas" class="globe" :style="{ width: '100%', maxWidth: size + 'px', aspectRatio: '1' }"
    role="img" aria-label="Interactive globe. Highlighted countries are the United Kingdom, the United States and Afghanistan. Use the country list beside the globe to choose one with the keyboard."
    @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="dragging = false" />
</template>
