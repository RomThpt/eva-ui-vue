<script setup lang="ts">
import { computed } from "vue";
import { motion } from "motion-v";

export interface PilotCardField {
  label: string;
  value: string;
  status?: "ok" | "warning" | "critical" | "unknown";
}

interface PilotCardProps {
  designation: string;
  name: string;
  unit?: string;
  fields?: PilotCardField[];
  plugNumber?: string;
  checkStatus?: "O.K." | "ERROR" | "OFFLINE" | "SYNC";
  color?: "red" | "cyan" | "green" | "orange";
  imageUrl?: string;
  animated?: boolean;
  class?: string;
}

const props = withDefaults(defineProps<PilotCardProps>(), {
  unit: "NERV",
  fields: () => [],
  checkStatus: "O.K.",
  color: "red",
  animated: true,
  class: "",
});

const colorMap: Record<
  string,
  { text: string; border: string; bg: string; accentHex: string; glow: string }
> = {
  red: {
    text: "text-eva-red",
    border: "border-eva-red",
    bg: "bg-eva-red",
    accentHex: "#FF0000",
    glow: "0 0 8px rgba(255, 0, 0, 0.3)",
  },
  cyan: {
    text: "text-eva-cyan",
    border: "border-eva-cyan",
    bg: "bg-eva-cyan",
    accentHex: "#00FFFF",
    glow: "0 0 8px rgba(0, 255, 255, 0.3)",
  },
  green: {
    text: "text-eva-green",
    border: "border-eva-green",
    bg: "bg-eva-green",
    accentHex: "#00FF00",
    glow: "0 0 8px rgba(0, 255, 0, 0.3)",
  },
  orange: {
    text: "text-eva-orange",
    border: "border-eva-orange",
    bg: "bg-eva-orange",
    accentHex: "#FF9900",
    glow: "0 0 8px rgba(255, 153, 0, 0.3)",
  },
};

const statusColors: Record<string, string> = {
  ok: "text-eva-green",
  warning: "text-eva-orange",
  critical: "text-eva-red",
  unknown: "text-eva-mid-gray",
};

const checkStatusColors: Record<string, string> = {
  "O.K.": "text-eva-green",
  ERROR: "text-eva-red",
  OFFLINE: "text-eva-mid-gray",
  SYNC: "text-eva-cyan",
};

const c = computed(() => colorMap[props.color]);

const containerClasses = computed(() => {
  return [
    "relative bg-eva-black overflow-hidden",
    props.class,
  ]
    .filter(Boolean)
    .join(" ");
});

const motionProps = computed(() => {
  if (!props.animated) return {};
  return {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4, ease: "easeOut" },
  };
});
</script>

<template>
  <component
    :is="props.animated ? motion.div : 'div'"
    :class="containerClasses"
    :style="{
      border: `1px solid ${c.accentHex}44`,
      boxShadow: c.glow,
    }"
    v-bind="motionProps"
  >
    <!-- Scanline Overlay -->
    <div
      class="absolute inset-0 pointer-events-none z-10 opacity-[0.03]"
      :style="{
        backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255, 255, 255, 0.03) 2px, rgba(255, 255, 255, 0.03) 4px)',
      }"
    />

    <!-- Image Area -->
    <div
      v-if="props.imageUrl"
      class="relative w-full h-40 overflow-hidden"
      :style="{
        borderBottom: `1px solid ${c.accentHex}33`,
      }"
    >
      <img
        :src="props.imageUrl"
        :alt="props.name"
        class="w-full h-full object-cover"
        :style="{ filter: 'contrast(1.1) brightness(0.9)' }"
      />
      <!-- Image overlay gradient -->
      <div
        class="absolute inset-0"
        :style="{
          background: `linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 50%)`,
        }"
      />
    </div>

    <!-- Designation Header -->
    <div
      class="flex items-center justify-between px-4 py-2"
      :style="{
        borderBottom: `1px solid ${c.accentHex}22`,
      }"
    >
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

        <!-- Unit Badge -->
        <span
          v-if="props.unit"
          class="text-[10px] text-eva-mid-gray uppercase tracking-[0.15em] font-mono border border-eva-mid-gray/30 px-1.5 py-0.5"
        >
          {{ props.unit }}
        </span>
      </div>

      <span
        v-if="props.plugNumber"
        class="text-[10px] text-eva-mid-gray uppercase tracking-[0.1em] font-mono"
      >
        PLUG#{{ props.plugNumber }}
      </span>
    </div>

    <!-- Name -->
    <div class="px-4 py-2">
      <div
        :class="[
          'text-lg font-bold uppercase tracking-[0.2em]',
          c.text,
        ]"
        :style="{
          fontFamily: 'var(--font-eva-display)',
          textShadow: `0 0 6px ${c.accentHex}44`,
        }"
      >
        {{ props.name }}
      </div>
    </div>

    <!-- Fields List -->
    <div
      v-if="props.fields.length > 0"
      class="px-4 pb-2"
    >
      <div
        v-for="(field, index) in props.fields"
        :key="index"
        class="flex items-center justify-between py-1"
        :style="{
          borderBottom: index < props.fields.length - 1 ? '1px solid rgba(85, 85, 85, 0.2)' : 'none',
        }"
      >
        <span
          class="text-[10px] text-eva-mid-gray uppercase tracking-[0.15em]"
          :style="{ fontFamily: 'var(--font-eva-mono)' }"
        >
          {{ field.label }}
        </span>
        <span
          :class="[
            'text-xs font-bold uppercase tracking-[0.1em]',
            field.status ? statusColors[field.status] : 'text-eva-white',
          ]"
          :style="{ fontFamily: 'var(--font-eva-mono)' }"
        >
          {{ field.value }}
        </span>
      </div>
    </div>

    <!-- Bottom Status Bar -->
    <div
      class="flex items-center justify-between px-4 py-2"
      :style="{
        borderTop: `1px solid ${c.accentHex}22`,
        backgroundColor: 'rgba(10, 10, 10, 0.8)',
      }"
    >
      <span
        class="text-[10px] text-eva-mid-gray uppercase tracking-[0.15em] font-mono"
      >
        STATUS CHECK
      </span>
      <span
        :class="[
          'text-xs font-bold uppercase tracking-[0.15em]',
          checkStatusColors[props.checkStatus],
        ]"
        :style="{ fontFamily: 'var(--font-eva-display)' }"
      >
        {{ props.checkStatus }}
      </span>
    </div>

    <!-- Corner Brackets -->
    <span
      class="absolute top-0 left-0 w-2.5 h-2.5 border-t border-l z-20"
      :style="{ borderColor: `${c.accentHex}55` }"
    />
    <span
      class="absolute top-0 right-0 w-2.5 h-2.5 border-t border-r z-20"
      :style="{ borderColor: `${c.accentHex}55` }"
    />
    <span
      class="absolute bottom-0 left-0 w-2.5 h-2.5 border-b border-l z-20"
      :style="{ borderColor: `${c.accentHex}55` }"
    />
    <span
      class="absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r z-20"
      :style="{ borderColor: `${c.accentHex}55` }"
    />
  </component>
</template>
