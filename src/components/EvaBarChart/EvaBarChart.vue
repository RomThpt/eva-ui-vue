<script setup lang="ts">
import { computed } from "vue";
import { motion } from "motion-v";

export interface EvaBarChartBar {
  label: string;
  value: number;
  color?: string;
}

interface EvaBarChartProps {
  bars: EvaBarChartBar[];
  maxValue?: number;
  color?: "cyan" | "green" | "orange" | "red" | "magenta";
  title?: string;
  showGrid?: boolean;
  showValues?: boolean;
  direction?: "vertical" | "horizontal";
  stagger?: number;
  height?: number;
  unit?: string;
  class?: string;
}

const props = withDefaults(defineProps<EvaBarChartProps>(), {
  color: "cyan",
  showGrid: true,
  showValues: true,
  direction: "vertical",
  stagger: 0.08,
  height: 200,
  unit: "",
  class: "",
});

const COLOR_MAP: Record<
  string,
  { bar: string; glow: string; text: string; grid: string }
> = {
  cyan: {
    bar: "#00FFFF",
    glow: "rgba(0, 255, 255, 0.4)",
    text: "#00FFFF",
    grid: "rgba(0, 255, 255, 0.15)",
  },
  green: {
    bar: "#00FF00",
    glow: "rgba(0, 255, 0, 0.4)",
    text: "#00FF00",
    grid: "rgba(0, 255, 0, 0.15)",
  },
  orange: {
    bar: "#FF9900",
    glow: "rgba(255, 153, 0, 0.4)",
    text: "#FF9900",
    grid: "rgba(255, 153, 0, 0.15)",
  },
  red: {
    bar: "#FF0000",
    glow: "rgba(255, 0, 0, 0.4)",
    text: "#FF0000",
    grid: "rgba(255, 0, 0, 0.15)",
  },
  magenta: {
    bar: "#FF00FF",
    glow: "rgba(255, 0, 255, 0.4)",
    text: "#FF00FF",
    grid: "rgba(255, 0, 255, 0.15)",
  },
};

const colors = computed(() => COLOR_MAP[props.color]);

const computedMax = computed(() => {
  if (props.maxValue !== undefined) return props.maxValue;
  return Math.max(...props.bars.map((b) => b.value), 1);
});

const gridLines = computed(() => {
  const lines = 5;
  return Array.from({ length: lines }, (_, i) => {
    const value = (computedMax.value / (lines - 1)) * i;
    const percent = (value / computedMax.value) * 100;
    return { value, percent };
  });
});

function getBarPercent(bar: EvaBarChartBar): number {
  return Math.min((bar.value / computedMax.value) * 100, 100);
}

function getBarColor(bar: EvaBarChartBar): string {
  return bar.color ?? colors.value.bar;
}

function getBarGlow(bar: EvaBarChartBar): string {
  if (bar.color) return `0 0 8px ${bar.color}80`;
  return `0 0 8px ${colors.value.glow}`;
}

function formatValue(value: number): string {
  return props.unit ? `${value}${props.unit}` : `${value}`;
}
</script>

<template>
  <div
    :class="[
      'relative bg-eva-black border border-eva-mid-gray/50 p-4',
      props.class,
    ]"
  >
    <!-- Title -->
    <div
      v-if="title"
      class="text-xs uppercase tracking-[0.2em] font-bold mb-3"
      :style="{
        fontFamily: 'var(--font-eva-display)',
        color: colors.text,
      }"
    >
      {{ title }}
    </div>

    <!-- Horizontal Mode -->
    <div v-if="direction === 'horizontal'" class="flex flex-col gap-2">
      <div
        v-for="(bar, index) in bars"
        :key="bar.label"
        class="flex items-center gap-3"
      >
        <span
          class="text-[10px] uppercase tracking-wider w-16 text-right shrink-0 font-bold"
          :style="{
            fontFamily: 'var(--font-eva-display)',
            color: colors.text,
          }"
        >
          {{ bar.label }}
        </span>
        <div class="flex-1 relative h-6 bg-eva-dark-gray/50">
          <!-- Grid lines for horizontal -->
          <template v-if="showGrid">
            <div
              v-for="line in gridLines"
              :key="line.value"
              class="absolute top-0 bottom-0 w-px"
              :style="{
                left: `${line.percent}%`,
                backgroundColor: colors.grid,
              }"
            />
          </template>
          <!-- Bar -->
          <motion.div
            class="absolute top-0 left-0 h-full"
            :initial="{ width: '0%' }"
            :animate="{ width: `${getBarPercent(bar)}%` }"
            :transition="{ duration: 0.6, delay: index * stagger }"
            :style="{
              backgroundColor: getBarColor(bar),
              boxShadow: getBarGlow(bar),
            }"
          >
            <!-- Scanline overlay -->
            <div
              class="absolute inset-0 pointer-events-none"
              :style="{
                background:
                  'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px)',
              }"
            />
          </motion.div>
        </div>
        <span
          v-if="showValues"
          class="text-[10px] font-mono w-12 shrink-0"
          :style="{
            fontFamily: 'var(--font-eva-mono)',
            color: colors.text,
          }"
        >
          {{ formatValue(bar.value) }}
        </span>
      </div>
    </div>

    <!-- Vertical Mode -->
    <div
      v-else
      class="relative flex items-end gap-2"
      :style="{ height: `${height}px` }"
    >
      <!-- Grid lines for vertical -->
      <template v-if="showGrid">
        <div
          v-for="line in gridLines"
          :key="line.value"
          class="absolute left-0 right-0 h-px"
          :style="{
            bottom: `${line.percent}%`,
            backgroundColor: colors.grid,
          }"
        >
          <span
            class="absolute right-full mr-2 text-[8px] font-mono -translate-y-1/2"
            :style="{ color: colors.grid }"
          >
            {{ Math.round(line.value) }}
          </span>
        </div>
      </template>

      <!-- Bars -->
      <div
        v-for="(bar, index) in bars"
        :key="bar.label"
        class="flex-1 flex flex-col items-center justify-end h-full"
      >
        <!-- Value label -->
        <span
          v-if="showValues"
          class="text-[10px] font-mono mb-1"
          :style="{
            fontFamily: 'var(--font-eva-mono)',
            color: colors.text,
          }"
        >
          {{ formatValue(bar.value) }}
        </span>

        <!-- Bar container -->
        <div class="w-full relative" :style="{ height: '100%' }">
          <motion.div
            class="absolute bottom-0 left-1 right-1"
            :initial="{ height: '0%' }"
            :animate="{ height: `${getBarPercent(bar)}%` }"
            :transition="{ duration: 0.6, delay: index * stagger }"
            :style="{
              backgroundColor: getBarColor(bar),
              boxShadow: getBarGlow(bar),
            }"
          >
            <!-- Scanline overlay -->
            <div
              class="absolute inset-0 pointer-events-none"
              :style="{
                background:
                  'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px)',
              }"
            />
          </motion.div>
        </div>

        <!-- Label -->
        <span
          class="text-[9px] uppercase tracking-wider mt-2 text-center font-bold"
          :style="{
            fontFamily: 'var(--font-eva-display)',
            color: colors.text,
          }"
        >
          {{ bar.label }}
        </span>
      </div>
    </div>
  </div>
</template>
