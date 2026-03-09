<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";

interface TargetingReticleProps {
  mode?: string;
  locked?: boolean;
  coordinates?: { x: string; y: string; z?: string };
  readouts?: { label: string; value: string }[];
  color?: "red" | "green" | "cyan" | "orange";
  size?: number;
  animated?: boolean;
  targetLabel?: string;
  class?: string;
}

const props = withDefaults(defineProps<TargetingReticleProps>(), {
  mode: "MODE:SHOOT",
  locked: false,
  color: "red",
  size: 400,
  animated: true,
  class: "",
});

const COLOR_MAP: Record<string, { main: string; glow: string; dim: string }> = {
  red: {
    main: "#FF0000",
    glow: "rgba(255, 0, 0, 0.4)",
    dim: "rgba(255, 0, 0, 0.2)",
  },
  green: {
    main: "#00FF00",
    glow: "rgba(0, 255, 0, 0.4)",
    dim: "rgba(0, 255, 0, 0.2)",
  },
  cyan: {
    main: "#00FFFF",
    glow: "rgba(0, 255, 255, 0.4)",
    dim: "rgba(0, 255, 255, 0.2)",
  },
  orange: {
    main: "#FF9900",
    glow: "rgba(255, 153, 0, 0.4)",
    dim: "rgba(255, 153, 0, 0.2)",
  },
};

const colors = computed(() => COLOR_MAP[props.color]);
const center = computed(() => props.size / 2);
const outerRadius = computed(() => props.size / 2 - 20);
const innerRadius = computed(() => props.size / 4);

const rotation = ref(0);
let rafId = 0;

function animate() {
  rotation.value += 0.3;
  rafId = requestAnimationFrame(animate);
}

onMounted(() => {
  if (props.animated) {
    rafId = requestAnimationFrame(animate);
  }
});

onUnmounted(() => {
  cancelAnimationFrame(rafId);
});

const diamondPoints = computed(() => {
  const c = center.value;
  const s = props.size / 2 - 10;
  return `${c},${c - s} ${c + s},${c} ${c},${c + s} ${c - s},${c}`;
});

const tickMarks = computed(() => {
  const marks = [];
  const c = center.value;
  const r = outerRadius.value;
  for (let i = 0; i < 36; i++) {
    const angle = (i * 10 * Math.PI) / 180;
    const len = i % 9 === 0 ? 12 : 6;
    const x1 = c + (r - len) * Math.cos(angle);
    const y1 = c + (r - len) * Math.sin(angle);
    const x2 = c + r * Math.cos(angle);
    const y2 = c + r * Math.sin(angle);
    marks.push({ x1, y1, x2, y2, major: i % 9 === 0 });
  }
  return marks;
});

const innerCircleColor = computed(() =>
  props.locked ? "#FF0000" : colors.value.main
);

const displayTargetLabel = computed(() => {
  if (props.locked) return "LOCKED";
  return props.targetLabel ?? "";
});
</script>

<template>
  <div
    :class="['relative inline-block', props.class]"
    :style="{
      width: `${size}px`,
      height: `${size}px`,
    }"
  >
    <!-- SVG Reticle -->
    <svg
      :width="size"
      :height="size"
      :viewBox="`0 0 ${size} ${size}`"
      class="block"
    >
      <!-- Diamond frame -->
      <polygon
        :points="diamondPoints"
        fill="none"
        :stroke="colors.dim"
        stroke-width="1"
      />

      <!-- Outer rotating circle (dashed) -->
      <circle
        :cx="center"
        :cy="center"
        :r="outerRadius"
        fill="none"
        :stroke="colors.main"
        stroke-width="1.5"
        stroke-dasharray="8 4"
        :style="{
          transformOrigin: `${center}px ${center}px`,
          transform: `rotate(${rotation}deg)`,
          filter: `drop-shadow(0 0 2px ${colors.glow})`,
        }"
      />

      <!-- Tick marks -->
      <line
        v-for="(tick, idx) in tickMarks"
        :key="idx"
        :x1="tick.x1"
        :y1="tick.y1"
        :x2="tick.x2"
        :y2="tick.y2"
        :stroke="colors.main"
        :stroke-width="tick.major ? 2 : 1"
        :opacity="tick.major ? 0.8 : 0.4"
        :style="{
          transformOrigin: `${center}px ${center}px`,
          transform: `rotate(${rotation}deg)`,
        }"
      />

      <!-- Inner circle -->
      <circle
        :cx="center"
        :cy="center"
        :r="innerRadius"
        fill="none"
        :stroke="innerCircleColor"
        stroke-width="1.5"
        :style="{
          filter: `drop-shadow(0 0 3px ${locked ? 'rgba(255,0,0,0.5)' : colors.glow})`,
        }"
      />

      <!-- Crosshairs -->
      <line
        :x1="center - innerRadius - 10"
        :y1="center"
        :x2="center - 8"
        :y2="center"
        :stroke="colors.main"
        stroke-width="1"
        :opacity="0.6"
      />
      <line
        :x1="center + 8"
        :y1="center"
        :x2="center + innerRadius + 10"
        :y2="center"
        :stroke="colors.main"
        stroke-width="1"
        :opacity="0.6"
      />
      <line
        :x1="center"
        :y1="center - innerRadius - 10"
        :x2="center"
        :y2="center - 8"
        :stroke="colors.main"
        stroke-width="1"
        :opacity="0.6"
      />
      <line
        :x1="center"
        :y1="center + 8"
        :x2="center"
        :y2="center + innerRadius + 10"
        :stroke="colors.main"
        stroke-width="1"
        :opacity="0.6"
      />

      <!-- Center dot -->
      <circle
        :cx="center"
        :cy="center"
        :r="2"
        :fill="colors.main"
        :style="{ filter: `drop-shadow(0 0 3px ${colors.glow})` }"
      />
    </svg>

    <!-- Mode label (top-left) -->
    <div
      class="absolute top-4 left-4 text-[10px] uppercase tracking-[0.2em] font-bold"
      :style="{
        color: colors.main,
        fontFamily: 'var(--font-eva-display)',
        textShadow: `0 0 4px ${colors.glow}`,
      }"
    >
      {{ mode }}
    </div>

    <!-- Coordinates (left) -->
    <div
      v-if="coordinates"
      class="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col gap-0.5 text-[10px]"
      :style="{
        color: colors.main,
        fontFamily: 'var(--font-eva-mono)',
      }"
    >
      <span>X: {{ coordinates.x }}</span>
      <span>Y: {{ coordinates.y }}</span>
      <span v-if="coordinates.z">Z: {{ coordinates.z }}</span>
    </div>

    <!-- Target label (right) -->
    <div
      v-if="displayTargetLabel"
      class="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] uppercase tracking-[0.15em] font-bold"
      :class="locked ? 'reticle-blink' : ''"
      :style="{
        color: locked ? '#FF0000' : colors.main,
        fontFamily: 'var(--font-eva-display)',
        textShadow: `0 0 4px ${locked ? 'rgba(255,0,0,0.5)' : colors.glow}`,
      }"
    >
      {{ displayTargetLabel }}
    </div>

    <!-- Readouts (bottom-right) -->
    <div
      v-if="readouts && readouts.length > 0"
      class="absolute bottom-4 right-4 flex flex-col gap-0.5 text-[9px] text-right"
      :style="{
        fontFamily: 'var(--font-eva-mono)',
      }"
    >
      <div
        v-for="readout in readouts"
        :key="readout.label"
        class="flex items-center gap-2 justify-end"
      >
        <span :style="{ color: colors.dim }">{{ readout.label }}:</span>
        <span :style="{ color: colors.main }">{{ readout.value }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.reticle-blink {
  animation: eva-blink-hard 0.8s step-end infinite;
}

@keyframes eva-blink-hard {
  0%, 49% {
    opacity: 1;
  }
  50%, 100% {
    opacity: 0;
  }
}
</style>
