<script setup lang="ts">
import { computed } from "vue";
import { motion } from "motion-v";

export interface EvaPieSlice {
  label: string;
  value: number;
  color?: string;
}

interface EvaPieChartProps {
  slices: EvaPieSlice[];
  title?: string;
  size?: number;
  donut?: boolean;
  showLegend?: boolean;
  showLabels?: boolean;
  color?: "cyan" | "green" | "orange" | "mixed";
  class?: string;
}

const props = withDefaults(defineProps<EvaPieChartProps>(), {
  size: 200,
  donut: false,
  showLegend: true,
  showLabels: true,
  color: "cyan",
  class: "",
});

const COLOR_PALETTES: Record<string, string[]> = {
  cyan: [
    "#00FFFF",
    "#00CCCC",
    "#009999",
    "#006666",
    "#00AADD",
    "#0088BB",
  ],
  green: [
    "#00FF00",
    "#00CC00",
    "#009900",
    "#006600",
    "#33FF33",
    "#00DD44",
  ],
  orange: [
    "#FF9900",
    "#CC7700",
    "#FFAA33",
    "#DD8800",
    "#FFBB55",
    "#AA6600",
  ],
  mixed: [
    "#00FFFF",
    "#FF9900",
    "#00FF00",
    "#FF0000",
    "#FF00FF",
    "#9933FF",
  ],
};

const THEME_TEXT: Record<string, string> = {
  cyan: "#00FFFF",
  green: "#00FF00",
  orange: "#FF9900",
  mixed: "#E0E0E0",
};

const palette = computed(() => COLOR_PALETTES[props.color]);
const themeTextColor = computed(() => THEME_TEXT[props.color]);

const cx = computed(() => props.size / 2);
const cy = computed(() => props.size / 2);
const radius = computed(() => props.size / 2 - 10);
const innerRadius = computed(() => (props.donut ? radius.value * 0.55 : 0));

const total = computed(() =>
  props.slices.reduce((sum, s) => sum + s.value, 0)
);

interface ComputedSlice {
  label: string;
  value: number;
  percentage: number;
  color: string;
  startAngle: number;
  endAngle: number;
  path: string;
  labelX: number;
  labelY: number;
}

function polarToCartesian(
  centerX: number,
  centerY: number,
  r: number,
  angleDeg: number
): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: centerX + r * Math.cos(rad),
    y: centerY + r * Math.sin(rad),
  };
}

const computedSlices = computed<ComputedSlice[]>(() => {
  if (total.value === 0) return [];
  let currentAngle = -90;
  return props.slices.map((slice, i) => {
    const percentage = (slice.value / total.value) * 100;
    const sweep = (slice.value / total.value) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sweep;
    const midAngle = startAngle + sweep / 2;

    const outerR = radius.value;
    const innerR = innerRadius.value;

    const outerStart = polarToCartesian(cx.value, cy.value, outerR, startAngle);
    const outerEnd = polarToCartesian(cx.value, cy.value, outerR, endAngle);
    const largeArc = sweep > 180 ? 1 : 0;

    let path: string;
    if (props.donut) {
      const innerStart = polarToCartesian(cx.value, cy.value, innerR, startAngle);
      const innerEnd = polarToCartesian(cx.value, cy.value, innerR, endAngle);
      path = [
        `M ${outerStart.x} ${outerStart.y}`,
        `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
        `L ${innerEnd.x} ${innerEnd.y}`,
        `A ${innerR} ${innerR} 0 ${largeArc} 0 ${innerStart.x} ${innerStart.y}`,
        "Z",
      ].join(" ");
    } else {
      path = [
        `M ${cx.value} ${cy.value}`,
        `L ${outerStart.x} ${outerStart.y}`,
        `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
        "Z",
      ].join(" ");
    }

    const labelR = props.donut
      ? (outerR + innerR) / 2
      : outerR * 0.65;
    const labelPos = polarToCartesian(cx.value, cy.value, labelR, midAngle);

    currentAngle = endAngle;

    return {
      label: slice.label,
      value: slice.value,
      percentage,
      color: slice.color ?? palette.value[i % palette.value.length],
      startAngle,
      endAngle,
      path,
      labelX: labelPos.x,
      labelY: labelPos.y,
    };
  });
});

const gridRings = computed(() => {
  const count = 3;
  return Array.from({ length: count }, (_, i) => {
    return ((i + 1) / (count + 1)) * radius.value;
  });
});
</script>

<template>
  <div :class="['relative bg-eva-black border border-eva-mid-gray/50 p-4', props.class]">
    <!-- Title -->
    <div
      v-if="title"
      class="text-xs uppercase tracking-[0.2em] font-bold mb-3"
      :style="{
        fontFamily: 'var(--font-eva-display)',
        color: themeTextColor,
      }"
    >
      {{ title }}
    </div>

    <div class="flex items-start gap-4">
      <!-- Chart -->
      <svg
        :width="size"
        :height="size"
        :viewBox="`0 0 ${size} ${size}`"
        xmlns="http://www.w3.org/2000/svg"
      >
        <!-- Grid rings -->
        <circle
          v-for="(r, i) in gridRings"
          :key="`ring-${i}`"
          :cx="cx"
          :cy="cy"
          :r="r"
          fill="none"
          stroke="#333333"
          :stroke-width="0.5"
          stroke-dasharray="2 4"
        />

        <!-- Crosshairs -->
        <line
          :x1="cx"
          :y1="10"
          :x2="cx"
          :y2="size - 10"
          stroke="#333333"
          :stroke-width="0.5"
        />
        <line
          :x1="10"
          :y1="cy"
          :x2="size - 10"
          :y2="cy"
          stroke="#333333"
          :stroke-width="0.5"
        />

        <!-- Slices -->
        <motion.path
          v-for="(slice, i) in computedSlices"
          :key="slice.label"
          :d="slice.path"
          :fill="slice.color"
          :stroke="'#000000'"
          :stroke-width="1"
          fill-opacity="0.85"
          :initial="{ scale: 0, opacity: 0 }"
          :animate="{ scale: 1, opacity: 1 }"
          :transition="{ duration: 0.5, delay: i * 0.1 }"
          :style="{ transformOrigin: `${cx}px ${cy}px` }"
        />

        <!-- Percentage labels -->
        <template v-if="showLabels">
          <text
            v-for="slice in computedSlices.filter((s) => s.percentage >= 5)"
            :key="`label-${slice.label}`"
            :x="slice.labelX"
            :y="slice.labelY"
            text-anchor="middle"
            dominant-baseline="middle"
            fill="#000000"
            :font-size="10"
            font-weight="bold"
            font-family="var(--font-eva-mono)"
          >
            {{ Math.round(slice.percentage) }}%
          </text>
        </template>
      </svg>

      <!-- Legend -->
      <div
        v-if="showLegend"
        class="flex flex-col gap-1.5 pt-2"
      >
        <div
          v-for="slice in computedSlices"
          :key="`legend-${slice.label}`"
          class="flex items-center gap-2"
        >
          <div
            class="w-3 h-3 shrink-0"
            :style="{ backgroundColor: slice.color }"
          />
          <span
            class="text-[10px] uppercase tracking-wider font-bold"
            :style="{
              fontFamily: 'var(--font-eva-display)',
              color: themeTextColor,
            }"
          >
            {{ slice.label }}
          </span>
          <span
            class="text-[10px] font-mono opacity-60"
            :style="{
              fontFamily: 'var(--font-eva-mono)',
              color: themeTextColor,
            }"
          >
            {{ Math.round(slice.percentage) }}%
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
