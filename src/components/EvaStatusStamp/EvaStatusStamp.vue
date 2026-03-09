<script setup lang="ts">
import { computed } from "vue";
import { AnimatePresence, motion } from "motion-v";

interface EvaStatusStampProps {
  text: string;
  visible?: boolean;
  color?: "red" | "green" | "orange" | "cyan" | "magenta";
  rotation?: number;
  repeat?: boolean;
  repeatRows?: number;
  repeatCols?: number;
  subtitle?: string;
  bordered?: boolean;
  fullScreen?: boolean;
  class?: string;
}

const props = withDefaults(defineProps<EvaStatusStampProps>(), {
  visible: true,
  color: "red",
  rotation: -12,
  repeat: false,
  repeatRows: 3,
  repeatCols: 3,
  bordered: true,
  fullScreen: false,
  class: "",
});

const colorMap: Record<
  string,
  { text: string; glow: string; border: string; bg: string }
> = {
  red: {
    text: "text-eva-red",
    glow: "0 0 20px rgba(255, 0, 0, 0.6), 0 0 40px rgba(255, 0, 0, 0.3)",
    border: "border-eva-red",
    bg: "rgba(255, 0, 0, 0.05)",
  },
  green: {
    text: "text-eva-green",
    glow: "0 0 20px rgba(0, 255, 0, 0.6), 0 0 40px rgba(0, 255, 0, 0.3)",
    border: "border-eva-green",
    bg: "rgba(0, 255, 0, 0.05)",
  },
  orange: {
    text: "text-eva-orange",
    glow: "0 0 20px rgba(255, 153, 0, 0.6), 0 0 40px rgba(255, 153, 0, 0.3)",
    border: "border-eva-orange",
    bg: "rgba(255, 153, 0, 0.05)",
  },
  cyan: {
    text: "text-eva-cyan",
    glow: "0 0 20px rgba(0, 255, 255, 0.6), 0 0 40px rgba(0, 255, 255, 0.3)",
    border: "border-eva-cyan",
    bg: "rgba(0, 255, 255, 0.05)",
  },
  magenta: {
    text: "text-eva-magenta",
    glow: "0 0 20px rgba(255, 0, 255, 0.6), 0 0 40px rgba(255, 0, 255, 0.3)",
    border: "border-eva-magenta",
    bg: "rgba(255, 0, 255, 0.05)",
  },
};

const c = computed(() => colorMap[props.color]);

const rows = computed(() => Array.from({ length: props.repeatRows }, (_, i) => i));
const cols = computed(() => Array.from({ length: props.repeatCols }, (_, i) => i));

const containerClasses = computed(() => {
  return [
    "flex items-center justify-center pointer-events-none select-none",
    props.fullScreen ? "fixed inset-0 z-50" : "relative w-full h-full",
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
      key="stamp"
      :class="containerClasses"
      :initial="{ scale: 2.5, opacity: 0 }"
      :animate="{ scale: 1, opacity: 1 }"
      :exit="{ scale: 0.8, opacity: 0 }"
      :transition="{ duration: 0.3, ease: 'easeOut' }"
      :style="{
        backgroundColor: props.fullScreen ? 'rgba(0, 0, 0, 0.7)' : 'transparent',
      }"
    >
      <!-- Repeat Grid Mode -->
      <div
        v-if="props.repeat"
        class="grid gap-8 p-8"
        :style="{
          gridTemplateColumns: `repeat(${props.repeatCols}, 1fr)`,
          transform: `rotate(${props.rotation}deg)`,
        }"
      >
        <div
          v-for="row in rows"
          v-bind:key="'row-' + row"
          class="contents"
        >
          <div
            v-for="col in cols"
            :key="'cell-' + row + '-' + col"
            :class="[
              'text-center text-4xl font-bold uppercase tracking-[0.3em] opacity-40',
              c.text,
            ]"
            :style="{
              fontFamily: 'var(--font-eva-display)',
              textShadow: c.glow,
            }"
          >
            {{ props.text }}
          </div>
        </div>
      </div>

      <!-- Single Stamp Mode -->
      <div
        v-else
        class="flex flex-col items-center gap-2"
        :style="{
          transform: `rotate(${props.rotation}deg)`,
        }"
      >
        <div
          :class="[
            'px-10 py-5',
            props.bordered ? `border-4 ${c.border}` : '',
          ]"
          :style="{
            boxShadow: props.bordered ? c.glow : 'none',
            backgroundColor: c.bg,
          }"
        >
          <div
            :class="[
              'text-6xl font-bold uppercase tracking-[0.3em] whitespace-nowrap',
              c.text,
            ]"
            :style="{
              fontFamily: 'var(--font-eva-display)',
              textShadow: c.glow,
            }"
          >
            {{ props.text }}
          </div>
        </div>

        <div
          v-if="props.subtitle"
          :class="[
            'text-sm uppercase tracking-[0.3em] font-bold opacity-60',
            c.text,
          ]"
          :style="{ fontFamily: 'var(--font-eva-display)' }"
        >
          {{ props.subtitle }}
        </div>
      </div>
    </motion.div>
  </AnimatePresence>
</template>
