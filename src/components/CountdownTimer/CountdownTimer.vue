<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import { motion } from "motion-v";

interface CountdownTimerProps {
  initialSeconds: number;
  class?: string;
}

const props = withDefaults(defineProps<CountdownTimerProps>(), {
  class: "",
});

const emit = defineEmits<{
  expire: [];
}>();

const remainingMs = ref(props.initialSeconds * 1000);
const expired = ref(false);
const startTime = ref(Date.now());
let intervalId: ReturnType<typeof setInterval> | null = null;

const totalMs = computed(() => props.initialSeconds * 1000);

const percentage = computed(() => {
  if (totalMs.value === 0) return 0;
  return Math.max(0, (remainingMs.value / totalMs.value) * 100);
});

const elapsedSeconds = computed(() =>
  Math.floor((totalMs.value - remainingMs.value) / 1000)
);

const colorState = computed(() => {
  const secs = remainingMs.value / 1000;
  if (secs <= 0) return "expired";
  if (secs < 10) return "critical";
  if (secs < 60) return "urgent";
  return "normal";
});

const colorValue = computed(() => {
  switch (colorState.value) {
    case "normal":
      return "#00FF00";
    case "urgent":
      return "#FF9900";
    case "critical":
    case "expired":
      return "#FF0000";
    default:
      return "#00FF00";
  }
});

const glowValue = computed(() => {
  switch (colorState.value) {
    case "normal":
      return "rgba(0, 255, 0, 0.4)";
    case "urgent":
      return "rgba(255, 153, 0, 0.4)";
    case "critical":
    case "expired":
      return "rgba(255, 0, 0, 0.6)";
    default:
      return "rgba(0, 255, 0, 0.4)";
  }
});

const displayTime = computed(() => {
  const ms = Math.max(0, remainingMs.value);
  const totalSecs = Math.floor(ms / 1000);
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  const centis = Math.floor((ms % 1000) / 10);
  const minStr = String(mins).padStart(2, "0");
  const secStr = String(secs).padStart(2, "0");
  const msStr = String(centis).padStart(2, "0");
  return `${minStr}:${secStr}:${msStr}`;
});

const elapsedDisplay = computed(() => {
  const totalSecs = elapsedSeconds.value;
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
});

const BATTERY_BLOCKS = 20;

const batteryBlocks = computed(() => {
  const filledCount = Math.round((percentage.value / 100) * BATTERY_BLOCKS);
  return Array.from({ length: BATTERY_BLOCKS }, (_, i) => {
    const isFilled = i < filledCount;
    const blockPercent = ((i + 1) / BATTERY_BLOCKS) * 100;
    let blockColor: string;
    if (blockPercent > 60) {
      blockColor = "#00FF00";
    } else if (blockPercent > 25) {
      blockColor = "#FF9900";
    } else {
      blockColor = "#FF0000";
    }
    return { isFilled, blockColor };
  });
});

const shouldBlink = computed(() =>
  colorState.value === "critical" || colorState.value === "urgent"
);

const blinkAnimation = computed(() => {
  if (colorState.value === "critical") {
    return { opacity: [1, 0.2, 1] };
  }
  if (colorState.value === "urgent") {
    return { opacity: [1, 0.6, 1] };
  }
  return {};
});

const blinkTransition = computed(() => {
  if (colorState.value === "critical") {
    return { duration: 0.5, repeat: Infinity };
  }
  if (colorState.value === "urgent") {
    return { duration: 1, repeat: Infinity };
  }
  return {};
});

function tick() {
  const elapsed = Date.now() - startTime.value;
  const newRemaining = totalMs.value - elapsed;
  remainingMs.value = Math.max(0, newRemaining);

  if (remainingMs.value <= 0 && !expired.value) {
    expired.value = true;
    emit("expire");
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }
}

onMounted(() => {
  startTime.value = Date.now();
  intervalId = setInterval(tick, 50);
});

onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
});
</script>

<template>
  <div
    :class="[
      'relative bg-eva-black border border-eva-mid-gray/50 p-4 select-none',
      props.class,
    ]"
  >
    <!-- Header -->
    <div class="flex items-center justify-between mb-3">
      <span
        class="text-[10px] uppercase tracking-[0.2em] font-bold"
        :style="{
          fontFamily: 'var(--font-eva-display)',
          color: colorValue,
        }"
      >
        INTERNAL BATTERY
      </span>
      <span
        class="text-[10px] font-mono font-bold"
        :style="{
          fontFamily: 'var(--font-eva-mono)',
          color: colorValue,
        }"
      >
        {{ percentage.toFixed(1) }}%
      </span>
    </div>

    <!-- Timer Display -->
    <div class="flex justify-center mb-3">
      <motion.div
        class="text-center font-mono font-bold tracking-wider"
        :style="{
          fontFamily: 'var(--font-eva-mono)',
          color: colorValue,
          fontSize: '2.5rem',
          textShadow: `0 0 8px ${glowValue}, 0 0 16px ${glowValue}`,
          lineHeight: 1,
        }"
        :animate="shouldBlink ? blinkAnimation : {}"
        :transition="shouldBlink ? blinkTransition : {}"
      >
        {{ displayTime }}
      </motion.div>
    </div>

    <!-- Battery Bar -->
    <div class="flex gap-[2px] bg-eva-dark-gray border border-eva-mid-gray/30 p-1 mb-3">
      <div
        v-for="(block, i) in batteryBlocks"
        :key="i"
        class="flex-1 h-3"
        :style="{
          backgroundColor: block.isFilled
            ? block.blockColor
            : 'rgba(26, 26, 26, 0.5)',
          boxShadow: block.isFilled
            ? `0 0 4px ${block.blockColor}60`
            : 'none',
          border: block.isFilled
            ? 'none'
            : '1px solid rgba(85, 85, 85, 0.3)',
        }"
      />
    </div>

    <!-- Footer -->
    <div class="flex items-center justify-between">
      <span
        class="text-[9px] uppercase tracking-[0.15em] font-bold"
        :style="{
          fontFamily: 'var(--font-eva-display)',
          color: expired ? '#FF0000' : '#00FF00',
        }"
      >
        {{ expired ? "EXPIRED" : "ACTIVE" }}
      </span>
      <span
        class="text-[9px] font-mono"
        :style="{
          fontFamily: 'var(--font-eva-mono)',
          color: '#555555',
        }"
      >
        ELAPSED {{ elapsedDisplay }}
      </span>
    </div>
  </div>
</template>
