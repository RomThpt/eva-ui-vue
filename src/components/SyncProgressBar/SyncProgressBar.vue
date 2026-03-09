<script setup lang="ts">
import { computed } from "vue";
import { motion } from "motion-v";

interface SyncProgressBarProps {
  value: number;
  label?: string;
  showPercentage?: boolean;
  blocks?: number;
  blockHeight?: number;
  class?: string;
}

const props = withDefaults(defineProps<SyncProgressBarProps>(), {
  showPercentage: true,
  blocks: 20,
  blockHeight: 16,
  class: "",
});

function getColorForValue(value: number): {
  filled: string;
  glow: string;
  text: string;
  blink: boolean;
} {
  if (value >= 95)
    return {
      filled: "bg-eva-red",
      glow: "shadow-[0_0_6px_rgba(255,0,0,0.5)]",
      text: "text-eva-red",
      blink: true,
    };
  if (value >= 80)
    return {
      filled: "bg-eva-orange",
      glow: "shadow-[0_0_6px_rgba(255,153,0,0.3)]",
      text: "text-eva-orange",
      blink: false,
    };
  if (value >= 50)
    return {
      filled: "bg-eva-green",
      glow: "shadow-[0_0_6px_rgba(0,255,0,0.3)]",
      text: "text-eva-green",
      blink: false,
    };
  return {
    filled: "bg-eva-cyan",
    glow: "shadow-[0_0_6px_rgba(0,255,255,0.3)]",
    text: "text-eva-cyan",
    blink: false,
  };
}

const clamped = computed(() => Math.max(0, Math.min(100, props.value)));
const filledBlocks = computed(() =>
  Math.round((clamped.value / 100) * props.blocks)
);
const colorConfig = computed(() => getColorForValue(clamped.value));

const blinkAnimation = computed(() => ({
  opacity: [1, 0.3, 1],
}));
const blinkTransition = computed(() => ({
  duration: 0.5,
  repeat: Infinity,
}));

function getBlockAnimation(index: number) {
  const isFilled = index < filledBlocks.value;
  const { blink } = colorConfig.value;
  if (isFilled && blink && index >= filledBlocks.value - 2) {
    return { opacity: [1, 0.4, 1] };
  }
  return { opacity: isFilled ? 1 : 0.3 };
}

function getBlockTransition(index: number) {
  const isFilled = index < filledBlocks.value;
  const { blink } = colorConfig.value;
  if (isFilled && blink && index >= filledBlocks.value - 2) {
    return { duration: 0.5, repeat: Infinity, delay: index * 0.05 };
  }
  return { duration: 0.2 };
}

function getBlockClass(index: number) {
  const isFilled = index < filledBlocks.value;
  const { filled, glow } = colorConfig.value;
  if (isFilled) {
    return `flex-1 ${filled} ${glow}`;
  }
  return "flex-1 bg-eva-black/50 border border-eva-mid-gray/30";
}
</script>

<template>
  <div :class="['flex flex-col gap-1', props.class]">
    <div class="flex items-center justify-between">
      <span
        v-if="label"
        :class="[
          'text-xs uppercase tracking-[0.2em] font-bold',
          colorConfig.text,
        ]"
        :style="{ fontFamily: 'var(--font-eva-display)' }"
      >
        {{ label }}
      </span>
      <motion.span
        v-if="showPercentage"
        :class="['text-xs font-mono font-bold', colorConfig.text]"
        :style="{ fontFamily: 'var(--font-eva-mono)' }"
        :animate="colorConfig.blink ? blinkAnimation : {}"
        :transition="colorConfig.blink ? blinkTransition : {}"
      >
        {{ clamped.toFixed(1) }}%
      </motion.span>
    </div>
    <div
      class="flex gap-[2px] bg-eva-dark-gray border border-eva-mid-gray p-1"
      role="progressbar"
      :aria-valuenow="clamped"
      :aria-valuemin="0"
      :aria-valuemax="100"
    >
      <motion.div
        v-for="(_, i) in blocks"
        :key="i"
        :class="getBlockClass(i)"
        :style="{ height: `${blockHeight}px` }"
        :initial="false"
        :animate="getBlockAnimation(i)"
        :transition="getBlockTransition(i)"
      />
    </div>
    <div
      class="flex justify-between text-[9px] font-mono text-eva-mid-gray px-1"
    >
      <span>000</span>
      <span>025</span>
      <span>050</span>
      <span>075</span>
      <span>100</span>
    </div>
  </div>
</template>
