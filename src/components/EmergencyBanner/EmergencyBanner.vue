<script setup lang="ts">
import { computed } from "vue";
import { AnimatePresence, motion } from "motion-v";

type Severity =
  | "emergency"
  | "warning"
  | "info"
  | "success"
  | "critical"
  | "contrast"
  | "disabled";

interface SeverityConfig {
  bg: string;
  text: string;
  flicker: boolean;
  stripe1: string;
  stripe2: string;
}

interface EmergencyBannerProps {
  text?: string;
  subtext?: string;
  visible?: boolean;
  severity?: Severity;
  fullScreen?: boolean;
  class?: string;
}

const props = withDefaults(defineProps<EmergencyBannerProps>(), {
  text: "EMERGENCY",
  visible: true,
  severity: "emergency",
  fullScreen: false,
  class: "",
});

const SEVERITY_CONFIG: Record<Severity, SeverityConfig> = {
  emergency: {
    bg: "bg-eva-red",
    text: "text-eva-black",
    flicker: true,
    stripe1: "#000000",
    stripe2: "#FF0000",
  },
  warning: {
    bg: "bg-eva-orange",
    text: "text-eva-black",
    flicker: true,
    stripe1: "#000000",
    stripe2: "#FF9900",
  },
  info: {
    bg: "bg-eva-cyan",
    text: "text-eva-black",
    flicker: false,
    stripe1: "#006666",
    stripe2: "#00FFFF",
  },
  success: {
    bg: "bg-eva-green",
    text: "text-eva-black",
    flicker: false,
    stripe1: "#004400",
    stripe2: "#00FF00",
  },
  critical: {
    bg: "bg-eva-red",
    text: "text-white",
    flicker: true,
    stripe1: "#FF0000",
    stripe2: "#660000",
  },
  contrast: {
    bg: "bg-eva-black",
    text: "text-eva-white",
    flicker: true,
    stripe1: "#E0E0E0",
    stripe2: "#000000",
  },
  disabled: {
    bg: "bg-eva-mid-gray",
    text: "text-eva-dark-gray",
    flicker: false,
    stripe1: "#555555",
    stripe2: "#333333",
  },
};

const config = computed(() => SEVERITY_CONFIG[props.severity]);

const hazardStripesStyle = computed(() => ({
  backgroundImage: `repeating-linear-gradient(
    -45deg,
    ${config.value.stripe1},
    ${config.value.stripe1} 10px,
    ${config.value.stripe2} 10px,
    ${config.value.stripe2} 20px
  )`,
  backgroundSize: "28.28px 28.28px",
  animation: "hazard-scroll 0.5s linear infinite",
}));

const sideIndicatorIndices = [0, 1, 2];
</script>

<template>
  <AnimatePresence>
    <motion.div
      v-if="props.visible"
      key="emergency-banner"
      :initial="{ scaleY: 0 }"
      :animate="{ scaleY: 1 }"
      :exit="{ scaleY: 0 }"
      :transition="{ duration: 0.3, ease: 'easeOut' }"
      :class="[
        'relative overflow-hidden select-none',
        config.bg,
        props.fullScreen ? 'fixed inset-0 z-50 flex flex-col items-center justify-center' : 'w-full',
        props.class,
      ]"
      :style="{ transformOrigin: 'center', fontFamily: 'var(--font-eva-display)' }"
    >
      <!-- Scanline overlay -->
      <div
        class="absolute inset-0 pointer-events-none z-10"
        :style="{
          background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.06) 2px, rgba(0,0,0,0.06) 4px)',
        }"
      />

      <!-- Top hazard stripes -->
      <div class="w-full h-3 opacity-80" :style="hazardStripesStyle" />

      <!-- Main content area -->
      <div class="relative flex items-center justify-center py-6 px-8">
        <!-- Left side indicators -->
        <div class="absolute left-3 top-1/2 -translate-y-1/2 flex flex-col gap-1.5">
          <motion.div
            v-for="i in sideIndicatorIndices"
            :key="`left-${i}`"
            class="w-2.5 h-2.5"
            :class="config.text === 'text-eva-black' ? 'bg-black/60' : 'bg-white/60'"
            :animate="{ opacity: [1, 0.2, 1] }"
            :transition="{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }"
          />
        </div>

        <!-- Corner brackets top-left -->
        <div class="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-current opacity-50" :class="config.text" />
        <!-- Corner brackets top-right -->
        <div class="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-current opacity-50" :class="config.text" />
        <!-- Corner brackets bottom-left -->
        <div class="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-current opacity-50" :class="config.text" />
        <!-- Corner brackets bottom-right -->
        <div class="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-current opacity-50" :class="config.text" />

        <!-- Center content -->
        <div class="flex flex-col items-center gap-1 z-20">
          <div
            :class="[
              'text-4xl md:text-6xl font-bold uppercase tracking-[0.3em]',
              config.text,
            ]"
            :style="{
              animation: config.flicker ? 'eva-flicker 2s infinite' : 'none',
            }"
          >
            {{ props.text }}
          </div>
          <div
            v-if="props.subtext"
            :class="[
              'text-xs md:text-sm uppercase tracking-[0.25em] opacity-80',
              config.text,
            ]"
            :style="{ fontFamily: 'var(--font-eva-mono)' }"
          >
            {{ props.subtext }}
          </div>
          <!-- Slot for custom content -->
          <slot />
        </div>

        <!-- Right side indicators -->
        <div class="absolute right-3 top-1/2 -translate-y-1/2 flex flex-col gap-1.5">
          <motion.div
            v-for="i in sideIndicatorIndices"
            :key="`right-${i}`"
            class="w-2.5 h-2.5"
            :class="config.text === 'text-eva-black' ? 'bg-black/60' : 'bg-white/60'"
            :animate="{ opacity: [1, 0.2, 1] }"
            :transition="{ duration: 0.8, repeat: Infinity, delay: i * 0.2 + 0.1 }"
          />
        </div>
      </div>

      <!-- Bottom hazard stripes -->
      <div class="w-full h-3 opacity-80" :style="hazardStripesStyle" />
    </motion.div>
  </AnimatePresence>
</template>
