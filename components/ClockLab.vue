<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from 'vue';
import { BehaviorSubject, EMPTY, Subject, interval, map, merge, scan, startWith, switchMap } from 'rxjs';
import { add, advance, concept, concepts, mod, point } from './clock-algebra.mjs';

const props = defineProps({
  kind: { type: String, default: 'arithmetic', validator: value => ['arithmetic', 'dataflow'].includes(value) }
});

const isDataflow = computed(() => props.kind === 'dataflow');
const size = computed(() => isDataflow.value ? 5 : 12);
const top = computed(() => isDataflow.value ? 1 : 12);
const hours = computed(() => Array.from({ length: size.value }, (_, i) => i + 1));
const colors = ['#2878c8', '#12836b', '#8756c8', '#c21875', '#ac600c'];
const color = hour => isDataflow.value ? colors[hour - 1] : '#b41470';
const names = hour => isDataflow.value ? concept(hour) : String(hour);
const optionLabel = hour => {
  const label = isDataflow.value ? hour + ' — ' + concept(hour) : String(hour);
  return hour === size.value ? label + ' (zero)' : label;
};

const a = ref(isDataflow.value ? 1 : 9);
const b = ref(isDataflow.value ? 2 : 5);
const result = computed(() => add(a.value, b.value, size.value));
const residue = computed(() => mod(a.value + b.value, size.value));
const mode = ref('add');
const inRhythm = computed(() => isDataflow.value && mode.value === 'rhythm');
const rhythmHour = ref(1);
const playing = ref(false);
const beatMs = ref(1200);
const currentHour = computed(() => inRhythm.value ? rhythmHour.value : result.value);
const pos = (hour, radius) => point(hour, size.value, top.value, radius);
const line = (hour, radius) => {
  const p = pos(hour, radius);
  return 'M240 190 L' + p.x + ' ' + p.y;
};
const addArc = computed(() => {
  if (inRhythm.value) return '';
  const steps = mod(b.value, size.value);
  if (steps === 0) return '';
  const from = pos(a.value, 108);
  const to = pos(result.value, 108);
  const large = steps > size.value / 2 ? 1 : 0;
  return 'M' + from.x + ' ' + from.y + ' A108 108 0 ' + large + ' 1 ' + to.x + ' ' + to.y;
});
const labelY = hour => pos(hour, 160).y + 4;
const stageDescription = [
  'Construct the blueprint.',
  'Establish and manage the relationship.',
  'Evaluate the computation; generate or acquire signals.',
  'Deliver the signals to the connected consumers.',
  'Receive and use the signals.'
];

// Rhythm is a deliberately separate simulation, not the clock's addition law.
// No automatic interval starts during construction, SSR or initial display.
const commands$ = new Subject();
const cadence$ = new BehaviorSubject(null);
const rhythm$ = merge(
  commands$,
  cadence$.pipe(
    switchMap(period => period === null
      ? EMPTY
      : interval(period).pipe(map(() => 'step')))
  )
).pipe(scan(advance, 1), startWith(1));

let connection;
onMounted(() => {
  if (isDataflow.value) {
    connection = rhythm$.subscribe(hour => { rhythmHour.value = hour; });
  }
});
const pause = () => {
  playing.value = false;
  cadence$.next(null);
};
const play = () => {
  if (playing.value || !inRhythm.value) return;
  playing.value = true;
  cadence$.next(beatMs.value);
};
const changeCadence = () => {
  if (playing.value) cadence$.next(beatMs.value);
};
const chooseMode = next => {
  pause();
  mode.value = next;
};
const step = () => commands$.next('step');
const reset = () => {
  pause();
  commands$.next('reset');
};
onBeforeUnmount(() => {
  connection?.unsubscribe();
  commands$.complete();
  cadence$.complete();
});
</script>

<template>
  <section class="clock-lab" :aria-label="isDataflow ? 'RxJS Dataflow Clock experiment' : 'Arithmetic Clock experiment'">
    <header class="clock-heading">
      <span class="eyebrow">LEARNING EXPERIMENT</span>
      <strong>{{ isDataflow ? 'RxJS Dataflow Clock' : 'Arithmetic Clock' }}</strong>
      <span class="muted">Addition modulo {{ size }} · {{ isDataflow ? 'Description at 12 o’clock' : 'Twelve familiar positions' }}</span>
    </header>

    <div v-if="isDataflow" class="mode-buttons" role="group" aria-label="Choose experiment">
      <button type="button" :aria-pressed="!inRhythm" @click="chooseMode('add')">Add concepts</button>
      <button type="button" :aria-pressed="inRhythm" @click="chooseMode('rhythm')">Follow the rhythm</button>
    </div>

    <svg viewBox="0 0 480 380" class="clock-dial" role="img"
      :aria-label="(isDataflow ? 'Five-concept clock, Description at the top. ' : 'Twelve-hour clock. ') + 'Highlighted position: ' + names(currentHour)">
      <circle cx="240" cy="190" r="128" class="dial" />
      <circle cx="240" cy="190" r="96" class="inner-ring" />
      <g v-for="hour in hours" :key="hour">
        <line :x1="pos(hour, 115).x" :y1="pos(hour, 115).y"
          :x2="pos(hour, 125).x" :y2="pos(hour, 125).y"
          :stroke="color(hour)" stroke-width="2" />
      </g>

      <path v-if="addArc" :d="addArc" class="addition-arc" />
      <path v-if="!inRhythm" :d="line(a, 66)" class="start-hand" />
      <path :d="line(currentHour, 88)" :stroke="color(currentHour)" class="result-hand" />
      <circle cx="240" cy="190" r="7" class="hub" />

      <g v-for="hour in hours" :key="'position-' + hour">
        <circle v-if="hour === currentHour" :cx="pos(hour, 128).x" :cy="pos(hour, 128).y"
          :r="isDataflow ? 24 : 19" :stroke="color(hour)" class="highlight-ring" />
        <circle :cx="pos(hour, 128).x" :cy="pos(hour, 128).y"
          :r="isDataflow ? 18 : 14" :fill="hour === currentHour || isDataflow ? color(hour) : 'var(--vp-c-bg)'" />
        <text :x="pos(hour, 128).x" :y="pos(hour, 128).y + 5"
          :class="hour === currentHour || isDataflow ? 'position-number filled' : 'position-number'">{{ hour }}</text>
        <text v-if="isDataflow" :x="pos(hour, 164).x" :y="labelY(hour)"
          class="concept-label">{{ concepts[hour - 1] }}</text>
      </g>
      <text x="240" y="229" class="dial-caption">{{ inRhythm ? 'Five-beat rhythm' : 'mod ' + size }}</text>
      <text v-if="isDataflow && !inRhythm" x="240" y="249" class="dial-caption">5 represents zero</text>
    </svg>

    <div v-if="!inRhythm" class="clock-controls">
      <label>Starting position
        <select v-model.number="a">
          <option v-for="hour in hours" :key="hour" :value="hour">{{ optionLabel(hour) }}</option>
        </select>
      </label>
      <label>Amount to add
        <select v-model.number="b">
          <option v-for="hour in hours" :key="hour" :value="hour">{{ optionLabel(hour) }}</option>
        </select>
      </label>
    </div>

    <div v-if="!inRhythm" class="clock-output" aria-live="polite">
      <span class="equation">{{ a }} + {{ b }} ≡ {{ residue }} (mod {{ size }})</span>
      <strong>{{ isDataflow ? names(result) : result + ' o’clock' }}</strong>
      <span v-if="isDataflow">{{ names(a) }} ⊕ {{ names(b) }} = {{ names(result) }}</span>
      <span v-if="residue === 0" class="muted">Zero is displayed as {{ size }}.</span>
    </div>

    <template v-else>
      <div class="rhythm-controls">
        <button type="button" class="primary" :disabled="playing" @click="play">Play</button>
        <button type="button" :disabled="!playing" @click="pause">Pause</button>
        <button type="button" :disabled="playing" @click="step">Next beat</button>
        <button type="button" @click="reset">Reset</button>
        <label>Beat interval
          <select v-model.number="beatMs" @change="changeCadence">
            <option :value="2000">Slow · 2 s</option>
            <option :value="1200">Medium · 1.2 s</option>
            <option :value="600">Fast · 0.6 s</option>
          </select>
        </label>
      </div>
      <div class="clock-output" :aria-live="playing ? 'off' : 'polite'">
        <span class="eyebrow">BEAT {{ rhythmHour }} / 5</span>
        <strong>{{ concept(rhythmHour) }}</strong>
        <span>{{ stageDescription[rhythmHour - 1] }}</span>
        <span class="muted">A teaching rhythm, not the timing of a real pipeline.</span>
      </div>
    </template>
  </section>
</template>

<style scoped>
.clock-lab {
  --clock-pink: #b41470;
  margin: 24px 0 32px;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}
.clock-heading, .clock-output {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  text-align: center;
}
.clock-heading strong { font-size: 1.25rem; }
.eyebrow { font-size: 0.7rem; letter-spacing: 0.12em; font-weight: 700; color: var(--vp-c-brand-1); }
.muted { font-size: 0.83rem; color: var(--vp-c-text-2); }
.clock-dial { display: block; width: 100%; max-width: 480px; margin: 6px auto; overflow: visible; }
.dial { fill: var(--vp-c-bg); stroke: var(--vp-c-brand-1); stroke-width: 2; }
.inner-ring { fill: none; stroke: var(--vp-c-divider); stroke-dasharray: 4 6; }
.addition-arc { fill: none; stroke: var(--vp-c-brand-1); stroke-width: 4; stroke-linecap: round; stroke-dasharray: 5 4; }
.start-hand { fill: none; stroke: var(--vp-c-text-2); stroke-width: 4; stroke-linecap: round; }
.result-hand { fill: none; stroke-width: 6; stroke-linecap: round; }
.hub { fill: var(--vp-c-brand-1); }
.highlight-ring { fill: none; stroke-width: 2.5; }
.position-number { text-anchor: middle; fill: var(--vp-c-text-1); font-weight: 650; font-size: 14px; }
.position-number.filled { fill: #fff; }
.concept-label { font-size: 12px; font-weight: 650; text-anchor: middle; fill: var(--vp-c-text-1); }
.dial-caption { font-size: 11px; text-anchor: middle; fill: var(--vp-c-text-2); }
.mode-buttons, .rhythm-controls {
  display: flex; flex-wrap: wrap; justify-content: center; align-items: end; gap: 8px; margin-top: 12px;
}
.clock-controls { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
label { display: flex; flex-direction: column; gap: 4px; font-size: 0.83rem; font-weight: 600; min-width: 0; }
select, button {
  min-height: 40px; border: 1px solid var(--vp-c-divider); border-radius: 7px;
  padding: 7px 11px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font: inherit;
}
select { width: 100%; }
button { cursor: pointer; font-size: 0.85rem; }
button[aria-pressed="true"], button.primary { background: var(--vp-c-brand-3); color: #fff; border-color: var(--vp-c-brand-3); }
button:disabled { opacity: 0.48; cursor: not-allowed; }
button:focus-visible, select:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.clock-output { margin-top: 16px; border-top: 1px solid var(--vp-c-divider); padding-top: 16px; }
.clock-output strong { font-size: 1.45rem; color: var(--vp-c-brand-1); }
.equation { font-size: 1rem; font-variant-numeric: tabular-nums; }
@media (max-width: 520px) {
  .clock-lab { padding: 12px; }
  .clock-controls { grid-template-columns: 1fr; }
  .concept-label { font-size: 13px; }
}
</style>
