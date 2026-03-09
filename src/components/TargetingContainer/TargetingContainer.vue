<script setup lang="ts">
import { computed } from "vue";
import { motion } from "motion-v";

interface TargetingContainerProps {
  label?: string;
  showCrosshairs?: boolean;
  color?: "orange" | "green" | "cyan" | "red";
  bracketSize?: number;
  class?: string;
}

const props = withDefaults(defineProps<TargetingContainerProps>(), {
  showCrosshairs: true,
  color: "orange",
  bracketSize: 24,
  class: "",
});

const bracketColors: Record<string, string> = {
  orange: "#FF9900",
  green: "#00FF00",
  cyan: "#00FFFF",
  red: "#FF0000",
};

const c = computed(() => bracketColors[props.color]);

const crosshairBackground = computed(() => ({
  backgroundImage: `radial-gradient(circle, ${c.value} 1px, transparent 1px), linear-gradient(${c.value} 0.5px, transparent 0.5px), linear-gradient(90deg, ${c.value} 0.5px, transparent 0.5px)`,
  backgroundSize: "40px 40px, 40px 40px, 40px 40px",
  backgroundPosition: "20px 20px, 0 0, 0 0",
}));

const bracketSizePx = computed(() => `${props.bracketSize}px`);
</script>

<template>
  <motion.div
    :initial="{ opacity: 0 }"
    :animate="{ opacity: 1 }"
    :transition="{ duration: 0.3 }"
    :class="['relative p-6', props.class]"
  >
    <!-- Crosshairs grid background -->
    <div
      v-if="showCrosshairs"
      class="absolute inset-0 pointer-events-none opacity-[0.06]"
      :style="crosshairBackground"
    />

    <!-- Top-left bracket -->
    <div
      class="absolute top-0 left-0 pointer-events-none"
      :style="{
        width: bracketSizePx,
        height: bracketSizePx,
        borderTop: `2px solid ${c}`,
        borderLeft: `2px solid ${c}`,
      }"
    />
    <!-- Top-right bracket -->
    <div
      class="absolute top-0 right-0 pointer-events-none"
      :style="{
        width: bracketSizePx,
        height: bracketSizePx,
        borderTop: `2px solid ${c}`,
        borderRight: `2px solid ${c}`,
      }"
    />
    <!-- Bottom-left bracket -->
    <div
      class="absolute bottom-0 left-0 pointer-events-none"
      :style="{
        width: bracketSizePx,
        height: bracketSizePx,
        borderBottom: `2px solid ${c}`,
        borderLeft: `2px solid ${c}`,
      }"
    />
    <!-- Bottom-right bracket -->
    <div
      class="absolute bottom-0 right-0 pointer-events-none"
      :style="{
        width: bracketSizePx,
        height: bracketSizePx,
        borderBottom: `2px solid ${c}`,
        borderRight: `2px solid ${c}`,
      }"
    />

    <!-- Center crosshair -->
    <div
      class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-10"
    >
      <div class="relative w-12 h-12">
        <div
          class="absolute top-1/2 left-0 right-0 h-px"
          :style="{ backgroundColor: c }"
        />
        <div
          class="absolute left-1/2 top-0 bottom-0 w-px"
          :style="{ backgroundColor: c }"
        />
        <div
          class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 border"
          :style="{ borderColor: c }"
        />
      </div>
    </div>

    <!-- Label -->
    <div
      v-if="label"
      class="absolute -top-3 left-6 px-2 bg-eva-black text-xs uppercase tracking-[0.2em] font-bold"
      :style="{ color: c, fontFamily: 'var(--font-eva-display)' }"
    >
      {{ label }}
    </div>

    <!-- Content -->
    <div class="relative z-10">
      <slot />
    </div>
  </motion.div>
</template>
