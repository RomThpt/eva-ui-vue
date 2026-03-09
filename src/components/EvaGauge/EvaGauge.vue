<script setup lang="ts">
import { computed } from "vue";
import { motion } from "motion-v";

interface EvaGaugeProps {
  value: number;
  min?: number;
  max?: number;
  label?: string;
  unit?: string;
  color?: "cyan" | "green" | "orange" | "red" | "magenta";
  size?: number;
  showTicks?: boolean;
  threshold?: number;
  class?: string;
}

const props = withDefaults(defineProps<EvaGaugeProps>(), {
  min: 0,
  max: 100,
  unit: "",
  color: "cyan",
  size: 200,
  showTicks: true,
  class: "",
});

const COLOR_MAP: Record<string, { arc: string; glow: string; text: string }> = {
  cyan: {
    arc: "#00FFFF",
    glow: "rgba(0, 255, 255, 0.6)",
    text: "#00FFFF",
  },
  green: {
    arc: "#00FF00",
    glow: "rgba(0, 255, 0, 0.6)",
    text: "#00FF00",
  },
  orange: {
    arc: "#FF9900",
    glow: "rgba(255, 153, 0, 0.6)",
    text: "#FF9900",
  },
  red: {
    arc: "#FF0000",
    glow: "rgba(255, 0, 0, 0.6)",
    text: "#FF0000",
  },
  magenta: {
    arc: "#FF00FF",
    glow: "rgba(255, 0, 255, 0.6)",
    text: "#FF00FF",
  },
};

const THRESHOLD_COLOR = "#FF0000";
const THRESHOLD_GLOW = "rgba(255, 0, 0, 0.6)";

const colors = computed(() => COLOR_MAP[props.color]);

const cx = computed(() => props.size / 2);
const cy = computed(() => props.size / 2);
const radius = computed(() => props.size / 2 - 20);

const START_ANGLE = 150;
const END_ANGLE = 390;
const SWEEP = END_ANGLE - START_ANGLE;

const normalizedValue = computed(() => {
  const clamped = Math.max(props.min, Math.min(props.max, props.value));
  return (clamped - props.min) / (props.max - props.min);
});

const isAboveThreshold = computed(() => {
  if (props.threshold === undefined) return false;
  const threshNorm =
    (props.threshold - props.min) / (props.max - props.min);
  return normalizedValue.value >= threshNorm;
});

const activeArcColor = computed(() =>
  isAboveThreshold.value ? THRESHOLD_COLOR : colors.value.arc
);
const activeGlowColor = computed(() =>
  isAboveThreshold.value ? THRESHOLD_GLOW : colors.value.glow
);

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

function describeArc(
  centerX: number,
  centerY: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(centerX, centerY, r, endAngle);
  const end = polarToCartesian(centerX, centerY, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

const bgArcPath = computed(() =>
  describeArc(cx.value, cy.value, radius.value, START_ANGLE, END_ANGLE)
);

const valueArcPath = computed(() => {
  const endAngle = START_ANGLE + SWEEP * normalizedValue.value;
  return describeArc(cx.value, cy.value, radius.value, START_ANGLE, endAngle);
});

const thresholdArcPath = computed(() => {
  if (props.threshold === undefined) return "";
  const threshNorm =
    (props.threshold - props.min) / (props.max - props.min);
  const threshAngle = START_ANGLE + SWEEP * threshNorm;
  return describeArc(cx.value, cy.value, radius.value, threshAngle, END_ANGLE);
});

const needleAngle = computed(() => {
  return START_ANGLE + SWEEP * normalizedValue.value;
});

const needleEnd = computed(() =>
  polarToCartesian(cx.value, cy.value, radius.value - 10, needleAngle.value)
);

const needleStart = computed(() =>
  polarToCartesian(cx.value, cy.value, 10, needleAngle.value + 180)
);

const TOTAL_TICKS = 13;

const ticks = computed(() =>
  Array.from({ length: TOTAL_TICKS }, (_, i) => {
    const angle = START_ANGLE + (SWEEP / (TOTAL_TICKS - 1)) * i;
    const isMajor = i % 3 === 0;
    const outerR = radius.value + 8;
    const innerR = isMajor ? radius.value - 8 : radius.value - 4;
    const outer = polarToCartesian(cx.value, cy.value, outerR, angle);
    const inner = polarToCartesian(cx.value, cy.value, innerR, angle);
    const tickValue = props.min + ((props.max - props.min) / (TOTAL_TICKS - 1)) * i;
    const labelPos = polarToCartesian(cx.value, cy.value, outerR + 10, angle);
    return { outer, inner, isMajor, angle, tickValue, labelPos };
  })
);

const filterId = `gauge-glow-${Math.random().toString(36).slice(2, 9)}`;
</script>

<template>
  <div
    :class="['inline-flex flex-col items-center', props.class]"
  >
    <svg
      :width="size"
      :height="size"
      :viewBox="`0 0 ${size} ${size}`"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter :id="filterId" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <!-- Background arc -->
      <path
        :d="bgArcPath"
        fill="none"
        stroke="#333333"
        :stroke-width="8"
        stroke-linecap="butt"
      />

      <!-- Threshold zone -->
      <path
        v-if="threshold !== undefined && thresholdArcPath"
        :d="thresholdArcPath"
        fill="none"
        stroke="rgba(255, 0, 0, 0.2)"
        :stroke-width="8"
        stroke-linecap="butt"
      />

      <!-- Value arc -->
      <motion.path
        :d="valueArcPath"
        fill="none"
        :stroke="activeArcColor"
        :stroke-width="6"
        stroke-linecap="butt"
        :filter="`url(#${filterId})`"
        :initial="{ pathLength: 0 }"
        :animate="{ pathLength: 1 }"
        :transition="{ duration: 1, ease: 'easeOut' }"
        :style="{ filter: `drop-shadow(0 0 4px ${activeGlowColor})` }"
      />

      <!-- Tick marks -->
      <template v-if="showTicks">
        <g v-for="(tick, i) in ticks" :key="i">
          <line
            :x1="tick.inner.x"
            :y1="tick.inner.y"
            :x2="tick.outer.x"
            :y2="tick.outer.y"
            :stroke="tick.isMajor ? colors.arc : '#555555'"
            :stroke-width="tick.isMajor ? 2 : 1"
          />
          <text
            v-if="tick.isMajor"
            :x="tick.labelPos.x"
            :y="tick.labelPos.y"
            text-anchor="middle"
            dominant-baseline="middle"
            :fill="colors.text"
            :font-size="9"
            font-family="var(--font-eva-mono)"
          >
            {{ Math.round(tick.tickValue) }}
          </text>
        </g>
      </template>

      <!-- Needle -->
      <motion.line
        :x1="needleStart.x"
        :y1="needleStart.y"
        :x2="needleEnd.x"
        :y2="needleEnd.y"
        stroke="#E0E0E0"
        :stroke-width="2"
        :initial="{ opacity: 0 }"
        :animate="{ opacity: 1 }"
        :transition="{ duration: 0.5, delay: 0.8 }"
      />

      <!-- Center dot -->
      <circle
        :cx="cx"
        :cy="cy"
        :r="5"
        :fill="activeArcColor"
        :style="{ filter: `drop-shadow(0 0 4px ${activeGlowColor})` }"
      />

      <!-- Value text -->
      <text
        :x="cx"
        :y="cy + 30"
        text-anchor="middle"
        :fill="activeArcColor"
        :font-size="Math.max(18, size / 8)"
        font-weight="bold"
        font-family="var(--font-eva-mono)"
      >
        {{ props.value }}{{ unit }}
      </text>
    </svg>

    <!-- Label -->
    <div
      v-if="label"
      class="text-xs uppercase tracking-[0.2em] font-bold mt-1"
      :style="{
        fontFamily: 'var(--font-eva-display)',
        color: colors.text,
      }"
    >
      {{ label }}
    </div>
  </div>
</template>
