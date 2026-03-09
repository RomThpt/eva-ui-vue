<script setup lang="ts">
import { computed } from "vue";
import { motion } from "motion-v";

type LoaderColor = "cyan" | "green" | "orange" | "red" | "magenta";

interface WireframeLoaderProps {
  size?: number;
  color?: LoaderColor;
  label?: string;
  speed?: number;
  class?: string;
}

const props = withDefaults(defineProps<WireframeLoaderProps>(), {
  size: 64,
  color: "cyan",
  label: "PROCESSING...",
  speed: 2.5,
  class: "",
});

const COLOR_MAP: Record<LoaderColor, string> = {
  cyan: "#00FFFF",
  green: "#00FF00",
  orange: "#FF9900",
  red: "#FF0000",
  magenta: "#FF00FF",
};

const TEXT_COLOR_MAP: Record<LoaderColor, string> = {
  cyan: "text-eva-cyan",
  green: "text-eva-green",
  orange: "text-eva-orange",
  red: "text-eva-red",
  magenta: "text-eva-magenta",
};

const strokeColor = computed(() => COLOR_MAP[props.color]);
const textClass = computed(() => TEXT_COLOR_MAP[props.color]);

const rotationDuration = computed(() => props.speed);

const totalPathLength = 800;
</script>

<template>
  <div :class="['flex flex-col items-center gap-3', props.class]">
    <!-- Rotating wireframe -->
    <motion.div
      :animate="{ rotateY: 360 }"
      :transition="{
        duration: rotationDuration,
        repeat: Infinity,
        ease: 'linear',
      }"
      :style="{ perspective: '800px' }"
    >
      <svg
        :width="props.size"
        :height="props.size"
        :viewBox="'0 0 64 64'"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <!-- Outer diamond -->
        <motion.polygon
          points="32,2 62,32 32,62 2,32"
          :stroke="strokeColor"
          stroke-width="1.5"
          fill="none"
          :initial="{ strokeDasharray: totalPathLength, strokeDashoffset: totalPathLength }"
          :animate="{ strokeDashoffset: 0 }"
          :transition="{ duration: 1.5, ease: 'easeInOut' }"
        />
        <!-- Inner diamond -->
        <motion.polygon
          points="32,14 50,32 32,50 14,32"
          :stroke="strokeColor"
          stroke-width="1"
          fill="none"
          opacity="0.6"
          :initial="{ strokeDasharray: totalPathLength, strokeDashoffset: totalPathLength }"
          :animate="{ strokeDashoffset: 0 }"
          :transition="{ duration: 1.5, ease: 'easeInOut', delay: 0.3 }"
        />
        <!-- Horizontal cross line -->
        <motion.line
          x1="2"
          y1="32"
          x2="62"
          y2="32"
          :stroke="strokeColor"
          stroke-width="0.8"
          opacity="0.4"
          :initial="{ strokeDasharray: 60, strokeDashoffset: 60 }"
          :animate="{ strokeDashoffset: 0 }"
          :transition="{ duration: 1, ease: 'easeInOut', delay: 0.6 }"
        />
        <!-- Vertical cross line -->
        <motion.line
          x1="32"
          y1="2"
          x2="32"
          y2="62"
          :stroke="strokeColor"
          stroke-width="0.8"
          opacity="0.4"
          :initial="{ strokeDasharray: 60, strokeDashoffset: 60 }"
          :animate="{ strokeDashoffset: 0 }"
          :transition="{ duration: 1, ease: 'easeInOut', delay: 0.6 }"
        />
        <!-- Structural edge: top-left to center -->
        <motion.line
          x1="2"
          y1="32"
          x2="32"
          y2="2"
          :stroke="strokeColor"
          stroke-width="0.5"
          opacity="0.3"
          :initial="{ strokeDasharray: 60, strokeDashoffset: 60 }"
          :animate="{ strokeDashoffset: 0 }"
          :transition="{ duration: 1.2, ease: 'easeInOut', delay: 0.8 }"
        />
        <!-- Structural edge: top-right to center -->
        <motion.line
          x1="62"
          y1="32"
          x2="32"
          y2="2"
          :stroke="strokeColor"
          stroke-width="0.5"
          opacity="0.3"
          :initial="{ strokeDasharray: 60, strokeDashoffset: 60 }"
          :animate="{ strokeDashoffset: 0 }"
          :transition="{ duration: 1.2, ease: 'easeInOut', delay: 0.8 }"
        />
        <!-- Structural edge: bottom-left to center -->
        <motion.line
          x1="2"
          y1="32"
          x2="32"
          y2="62"
          :stroke="strokeColor"
          stroke-width="0.5"
          opacity="0.3"
          :initial="{ strokeDasharray: 60, strokeDashoffset: 60 }"
          :animate="{ strokeDashoffset: 0 }"
          :transition="{ duration: 1.2, ease: 'easeInOut', delay: 0.9 }"
        />
        <!-- Structural edge: bottom-right to center -->
        <motion.line
          x1="62"
          y1="32"
          x2="32"
          y2="62"
          :stroke="strokeColor"
          stroke-width="0.5"
          opacity="0.3"
          :initial="{ strokeDasharray: 60, strokeDashoffset: 60 }"
          :animate="{ strokeDashoffset: 0 }"
          :transition="{ duration: 1.2, ease: 'easeInOut', delay: 0.9 }"
        />
      </svg>
    </motion.div>

    <!-- Blinking label -->
    <motion.span
      v-if="props.label"
      :class="[
        'text-[10px] uppercase tracking-[0.2em] font-bold',
        textClass,
      ]"
      :style="{ fontFamily: 'var(--font-eva-mono)' }"
      :animate="{ opacity: [1, 0.3, 1] }"
      :transition="{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }"
    >
      {{ props.label }}
    </motion.span>
  </div>
</template>
