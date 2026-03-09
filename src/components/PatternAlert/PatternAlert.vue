<script setup lang="ts">
import { computed } from "vue";
import { AnimatePresence, motion } from "motion-v";

interface PatternAlertProps {
  designation: string;
  pattern?: string;
  bloodType?: "BLUE" | "ORANGE" | "RED" | "GREEN" | "UNKNOWN";
  visible?: boolean;
  scaleRange?: number;
  unit?: string;
  subtitle?: string;
  color?: "orange" | "red" | "cyan" | "green";
  animated?: boolean;
  class?: string;
}

const props = withDefaults(defineProps<PatternAlertProps>(), {
  pattern: "UNKNOWN",
  bloodType: "UNKNOWN",
  visible: true,
  scaleRange: 7,
  unit: "NERV",
  color: "orange",
  animated: true,
  class: "",
});

const colorMap: Record<
  string,
  { text: string; border: string; bg: string; glow: string; accentHex: string }
> = {
  orange: {
    text: "text-eva-orange",
    border: "border-eva-orange",
    bg: "bg-eva-orange",
    glow: "0 0 10px rgba(255, 153, 0, 0.4)",
    accentHex: "#FF9900",
  },
  red: {
    text: "text-eva-red",
    border: "border-eva-red",
    bg: "bg-eva-red",
    glow: "0 0 10px rgba(255, 0, 0, 0.4)",
    accentHex: "#FF0000",
  },
  cyan: {
    text: "text-eva-cyan",
    border: "border-eva-cyan",
    bg: "bg-eva-cyan",
    glow: "0 0 10px rgba(0, 255, 255, 0.4)",
    accentHex: "#00FFFF",
  },
  green: {
    text: "text-eva-green",
    border: "border-eva-green",
    bg: "bg-eva-green",
    glow: "0 0 10px rgba(0, 255, 0, 0.4)",
    accentHex: "#00FF00",
  },
};

const c = computed(() => colorMap[props.color]);

const bloodTypeColors: Record<string, string> = {
  BLUE: "text-eva-cyan",
  ORANGE: "text-eva-orange",
  RED: "text-eva-red",
  GREEN: "text-eva-green",
  UNKNOWN: "text-eva-mid-gray",
};

const scaleSegments = computed(() =>
  Array.from({ length: props.scaleRange }, (_, i) => i),
);

const containerClasses = computed(() => {
  return [
    "relative bg-eva-black overflow-hidden",
    props.class,
  ]
    .filter(Boolean)
    .join(" ");
});
</script>

<template>
  <AnimatePresence>
    <motion.div
      v-if="props.visible"
      key="pattern-alert"
      :class="containerClasses"
      :initial="props.animated ? { scaleY: 0, opacity: 0 } : undefined"
      :animate="{ scaleY: 1, opacity: 1 }"
      :exit="props.animated ? { scaleY: 0, opacity: 0 } : undefined"
      :transition="{ duration: 0.3, ease: 'easeOut' }"
      :style="{
        transformOrigin: 'center',
        border: `1px solid ${c.accentHex}33`,
        boxShadow: c.glow,
      }"
    >
      <!-- Scale Bars Top -->
      <div class="flex w-full h-1.5">
        <div
          v-for="seg in scaleSegments"
          :key="'top-' + seg"
          :class="[
            'flex-1 h-full',
            seg % 2 === 0 ? c.bg : 'bg-transparent',
          ]"
          :style="{ opacity: 0.4 }"
        />
      </div>

      <!-- Main Content -->
      <div class="px-4 py-3">
        <!-- Header Row -->
        <div class="flex items-center justify-between mb-2">
          <!-- Designation Badge -->
          <div class="flex items-center gap-2">
            <span
              :class="[
                'px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-eva-black',
                c.bg,
              ]"
              :style="{ fontFamily: 'var(--font-eva-display)' }"
            >
              {{ props.designation }}
            </span>
            <span
              v-if="props.unit"
              class="text-[10px] text-eva-mid-gray uppercase tracking-[0.15em] font-mono"
            >
              {{ props.unit }}
            </span>
          </div>

          <!-- Pattern -->
          <span
            :class="[
              'text-xs uppercase tracking-[0.2em] font-bold',
              c.text,
            ]"
            :style="{ fontFamily: 'var(--font-eva-display)' }"
          >
            {{ props.pattern }}
          </span>
        </div>

        <!-- Blood Type Classification -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span
              class="text-[10px] text-eva-mid-gray uppercase tracking-[0.15em]"
              :style="{ fontFamily: 'var(--font-eva-mono)' }"
            >
              BLOOD TYPE:
            </span>
            <span
              :class="[
                'text-xs font-bold uppercase tracking-[0.15em]',
                bloodTypeColors[props.bloodType],
              ]"
              :style="{ fontFamily: 'var(--font-eva-display)' }"
            >
              {{ props.bloodType }}
            </span>
          </div>

          <span
            v-if="props.subtitle"
            class="text-[10px] text-eva-mid-gray uppercase tracking-[0.1em] font-mono"
          >
            {{ props.subtitle }}
          </span>
        </div>
      </div>

      <!-- Scale Bars Bottom -->
      <div class="flex w-full h-1.5">
        <div
          v-for="seg in scaleSegments"
          :key="'bottom-' + seg"
          :class="[
            'flex-1 h-full',
            seg % 2 === 0 ? c.bg : 'bg-transparent',
          ]"
          :style="{ opacity: 0.4 }"
        />
      </div>
    </motion.div>
  </AnimatePresence>
</template>
