<script setup lang="ts">
import { computed } from "vue";
import { motion } from "motion-v";

interface HexGridBackgroundProps {
  color?: string;
  opacity?: number;
  hexSize?: number;
  animated?: boolean;
  class?: string;
}

const props = withDefaults(defineProps<HexGridBackgroundProps>(), {
  color: "#FF9900",
  opacity: 0.08,
  hexSize: 30,
  animated: true,
  class: "",
});

const patternId = `hex-grid-${Math.random().toString(36).slice(2, 9)}`;

const w = computed(() => props.hexSize * 2);
const h = computed(() => props.hexSize * Math.sqrt(3));
const patternW = computed(() => w.value * 0.75);
const patternH = computed(() => h.value);

const hexPoints = computed(() =>
  Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    return `${props.hexSize * Math.cos(angle)},${props.hexSize * Math.sin(angle)}`;
  }).join(" ")
);

const hex1Transform = computed(
  () => `translate(${props.hexSize}, ${h.value / 2})`
);
const hex2Transform = computed(
  () =>
    `translate(${props.hexSize + patternW.value / 2}, ${h.value / 2 + patternH.value / 2})`
);

const pulseAnimation = computed(() => ({
  opacity: [props.opacity, props.opacity * 1.5, props.opacity],
}));
const pulseTransition = { duration: 4, repeat: Infinity, ease: "easeInOut" as const };
</script>

<template>
  <motion.div
    v-if="animated"
    class="absolute inset-0 pointer-events-none"
    :animate="pulseAnimation"
    :transition="pulseTransition"
  >
    <svg
      :class="['absolute inset-0 w-full h-full', props.class]"
      :style="{ opacity }"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          :id="patternId"
          x="0"
          y="0"
          :width="patternW"
          :height="patternH"
          patternUnits="userSpaceOnUse"
        >
          <polygon
            :points="hexPoints"
            fill="none"
            :stroke="color"
            stroke-width="0.5"
            :transform="hex1Transform"
          />
          <polygon
            :points="hexPoints"
            fill="none"
            :stroke="color"
            stroke-width="0.5"
            :transform="hex2Transform"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" :fill="`url(#${patternId})`" />
    </svg>
  </motion.div>

  <div v-else class="absolute inset-0 pointer-events-none">
    <svg
      :class="['absolute inset-0 w-full h-full', props.class]"
      :style="{ opacity }"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          :id="patternId"
          x="0"
          y="0"
          :width="patternW"
          :height="patternH"
          patternUnits="userSpaceOnUse"
        >
          <polygon
            :points="hexPoints"
            fill="none"
            :stroke="color"
            stroke-width="0.5"
            :transform="hex1Transform"
          />
          <polygon
            :points="hexPoints"
            fill="none"
            :stroke="color"
            stroke-width="0.5"
            :transform="hex2Transform"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" :fill="`url(#${patternId})`" />
    </svg>
  </div>
</template>
