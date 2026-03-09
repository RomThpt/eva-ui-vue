<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { motion } from "motion-v";
import { useResizeObserver } from "@/composables/useResizeObserver";

interface SyncRatioChartProps {
  frequencyA?: number;
  frequencyB?: number;
  amplitudeA?: number;
  amplitudeB?: number;
  phaseA?: number;
  phaseB?: number;
  showGrid?: boolean;
  title?: string;
  animated?: boolean;
  speed?: number;
  class?: string;
}

const props = withDefaults(defineProps<SyncRatioChartProps>(), {
  frequencyA: 0.02,
  frequencyB: 0.03,
  amplitudeA: 40,
  amplitudeB: 30,
  phaseA: 0,
  phaseB: Math.PI / 4,
  showGrid: true,
  animated: true,
  speed: 1,
  class: "",
});

const containerRef = ref<HTMLElement | null>(null);
const pathRefA = ref<SVGPathElement | null>(null);
const pathRefB = ref<SVGPathElement | null>(null);
const { width, height } = useResizeObserver(containerRef);

const drawComplete = ref(false);
let rafId = 0;
let phaseOffset = 0;

function generateSineWavePath(
  w: number,
  h: number,
  phase: number,
  amplitude: number,
  frequency: number
): string {
  let path = "";
  const points = 100;
  const step = w / points;
  const centerY = h / 2;
  for (let i = 0; i <= points; i++) {
    const x = i * step;
    const y = centerY + amplitude * Math.sin(x * frequency + phase);
    path += i === 0 ? `M ${x},${y}` : ` L ${x},${y}`;
  }
  return path;
}

const initialPathA = computed(() =>
  generateSineWavePath(width.value, height.value, props.phaseA, props.amplitudeA, props.frequencyA)
);

const initialPathB = computed(() =>
  generateSineWavePath(width.value, height.value, props.phaseB, props.amplitudeB, props.frequencyB)
);

const gridLinesH = computed(() => {
  const lines = [];
  const step = height.value / 6;
  for (let i = 1; i < 6; i++) {
    lines.push(i * step);
  }
  return lines;
});

const gridLinesV = computed(() => {
  const lines = [];
  const step = width.value / 10;
  for (let i = 1; i < 10; i++) {
    lines.push(i * step);
  }
  return lines;
});

function animate() {
  if (!props.animated || !drawComplete.value) {
    rafId = requestAnimationFrame(animate);
    return;
  }

  phaseOffset += 0.02 * props.speed;

  const w = width.value;
  const h = height.value;
  if (w > 0 && h > 0) {
    if (pathRefA.value) {
      pathRefA.value.setAttribute(
        "d",
        generateSineWavePath(w, h, props.phaseA + phaseOffset, props.amplitudeA, props.frequencyA)
      );
    }
    if (pathRefB.value) {
      pathRefB.value.setAttribute(
        "d",
        generateSineWavePath(w, h, props.phaseB + phaseOffset, props.amplitudeB, props.frequencyB)
      );
    }
  }

  rafId = requestAnimationFrame(animate);
}

function onDrawComplete() {
  drawComplete.value = true;
}

onMounted(() => {
  if (props.animated) {
    rafId = requestAnimationFrame(animate);
  }
});

onUnmounted(() => {
  cancelAnimationFrame(rafId);
});

watch(
  () => props.animated,
  (val) => {
    if (val && !rafId) {
      rafId = requestAnimationFrame(animate);
    }
  }
);
</script>

<template>
  <div
    :class="['relative bg-eva-black', props.class]"
    :style="{
      border: '1px solid rgba(0, 255, 255, 0.3)',
      fontFamily: 'var(--font-eva-mono)',
    }"
  >
    <!-- Title bar -->
    <div
      class="flex items-center justify-between px-3 py-2 border-b"
      :style="{ borderColor: 'rgba(0, 255, 255, 0.3)' }"
    >
      <span
        class="text-xs uppercase tracking-[0.2em] font-bold text-eva-cyan"
        :style="{ fontFamily: 'var(--font-eva-display)' }"
      >
        {{ title ?? "SYNC RATIO ANALYSIS" }}
      </span>
      <div class="flex items-center gap-3 text-[10px] uppercase tracking-wider">
        <span class="flex items-center gap-1">
          <span class="w-3 h-px inline-block bg-eva-cyan" />
          <span class="text-eva-cyan">WAVE A</span>
        </span>
        <span class="flex items-center gap-1">
          <span class="w-3 h-px inline-block bg-eva-magenta" />
          <span class="text-eva-magenta">WAVE B</span>
        </span>
      </div>
    </div>

    <!-- SVG container -->
    <div
      ref="containerRef"
      class="relative w-full"
      :style="{ minHeight: '200px' }"
    >
      <svg
        v-if="width > 0 && height > 0"
        :width="width"
        :height="height"
        class="block"
      >
        <!-- Grid -->
        <template v-if="showGrid">
          <line
            v-for="y in gridLinesH"
            :key="'h-' + y"
            :x1="0"
            :y1="y"
            :x2="width"
            :y2="y"
            stroke="rgba(0, 255, 255, 0.08)"
            stroke-width="0.5"
          />
          <line
            v-for="x in gridLinesV"
            :key="'v-' + x"
            :x1="x"
            :y1="0"
            :x2="x"
            :y2="height"
            stroke="rgba(0, 255, 255, 0.08)"
            stroke-width="0.5"
          />
        </template>

        <!-- Center axis -->
        <line
          :x1="0"
          :y1="height / 2"
          :x2="width"
          :y2="height / 2"
          stroke="rgba(0, 255, 255, 0.2)"
          stroke-width="1"
        />

        <!-- Wave A (cyan) -->
        <motion.path
          ref="pathRefA"
          :d="initialPathA"
          fill="none"
          stroke="#00FFFF"
          stroke-width="2"
          :style="{ filter: 'drop-shadow(0 0 3px rgba(0, 255, 255, 0.5))' }"
          :initial="animated ? { pathLength: 0 } : undefined"
          :animate="{ pathLength: 1 }"
          :transition="{ duration: 1.5, ease: 'easeOut' }"
          @motion-complete="onDrawComplete"
        />

        <!-- Wave B (magenta) -->
        <motion.path
          ref="pathRefB"
          :d="initialPathB"
          fill="none"
          stroke="#FF00FF"
          stroke-width="2"
          :style="{ filter: 'drop-shadow(0 0 3px rgba(255, 0, 255, 0.5))' }"
          :initial="animated ? { pathLength: 0 } : undefined"
          :animate="{ pathLength: 1 }"
          :transition="{ duration: 1.5, ease: 'easeOut', delay: 0.3 }"
        />
      </svg>
    </div>

    <!-- Footer -->
    <div
      class="flex items-center justify-between px-3 py-1.5 border-t text-[10px] uppercase tracking-wider"
      :style="{ borderColor: 'rgba(0, 255, 255, 0.3)' }"
    >
      <span class="text-eva-cyan">
        FREQ A: {{ frequencyA.toFixed(3) }} | AMP A: {{ amplitudeA.toFixed(1) }}
      </span>
      <span class="text-eva-magenta">
        FREQ B: {{ frequencyB.toFixed(3) }} | AMP B: {{ amplitudeB.toFixed(1) }}
      </span>
    </div>
  </div>
</template>
