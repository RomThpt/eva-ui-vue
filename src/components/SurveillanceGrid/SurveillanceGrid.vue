<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { motion } from "motion-v";

export interface SurveillanceFeed {
  id: string;
  label: string;
  subLabel?: string;
  status?: "active" | "signal-lost" | "warning" | "offline";
  imageUrl?: string;
}

type GridColor = "green" | "cyan" | "orange";

interface SurveillanceGridProps {
  feeds: SurveillanceFeed[];
  columns?: 2 | 3 | 4;
  color?: GridColor;
  title?: string;
  showTimestamp?: boolean;
  animated?: boolean;
  class?: string;
}

const props = withDefaults(defineProps<SurveillanceGridProps>(), {
  columns: 3,
  color: "green",
  showTimestamp: true,
  animated: true,
  class: "",
});

const COLOR_MAP: Record<GridColor, { border: string; text: string; bg: string; glow: string }> = {
  green: {
    border: "border-eva-green/40",
    text: "text-eva-green",
    bg: "bg-eva-green",
    glow: "rgba(0, 255, 0, 0.3)",
  },
  cyan: {
    border: "border-eva-cyan/40",
    text: "text-eva-cyan",
    bg: "bg-eva-cyan",
    glow: "rgba(0, 255, 255, 0.3)",
  },
  orange: {
    border: "border-eva-orange/40",
    text: "text-eva-orange",
    bg: "bg-eva-orange",
    glow: "rgba(255, 153, 0, 0.3)",
  },
};

const STATUS_CONFIG: Record<string, { indicator: string; overlayText: string; overlayBg: string }> = {
  active: { indicator: "bg-eva-green", overlayText: "", overlayBg: "" },
  "signal-lost": { indicator: "bg-eva-red", overlayText: "SIGNAL LOST", overlayBg: "bg-eva-red/20" },
  warning: { indicator: "bg-eva-orange", overlayText: "WARNING", overlayBg: "bg-eva-orange/20" },
  offline: { indicator: "bg-eva-mid-gray", overlayText: "OFFLINE", overlayBg: "bg-eva-dark-gray/80" },
};

const c = computed(() => COLOR_MAP[props.color]);

const gridColsClass = computed(() => {
  const map: Record<number, string> = {
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4",
  };
  return map[props.columns];
});

const timestamp = ref("");
let timerId: ReturnType<typeof setInterval> | null = null;

function updateTimestamp() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  const ms = String(now.getMilliseconds()).padStart(3, "0");
  timestamp.value = `${hours}:${minutes}:${seconds}.${ms}`;
}

onMounted(() => {
  if (props.showTimestamp) {
    updateTimestamp();
    timerId = setInterval(updateTimestamp, 100);
  }
});

onUnmounted(() => {
  if (timerId !== null) {
    clearInterval(timerId);
  }
});

function getStatusConfig(status?: string) {
  return STATUS_CONFIG[status ?? "active"];
}

function formatFeedIndex(index: number): string {
  return String(index + 1).padStart(2, "0");
}
</script>

<template>
  <div :class="['flex flex-col gap-2', props.class]">
    <!-- Header -->
    <div
      v-if="props.title || props.showTimestamp"
      class="flex items-center justify-between px-1"
    >
      <span
        v-if="props.title"
        :class="['text-xs uppercase tracking-[0.2em] font-bold', c.text]"
        :style="{ fontFamily: 'var(--font-eva-display)' }"
      >
        {{ props.title }}
      </span>
      <motion.span
        v-if="props.showTimestamp"
        class="text-[10px] font-mono text-eva-mid-gray"
        :style="{ fontFamily: 'var(--font-eva-mono)' }"
        :animate="props.animated ? { opacity: [1, 0.6, 1] } : {}"
        :transition="props.animated ? { duration: 2, repeat: Infinity } : {}"
      >
        {{ timestamp }}
      </motion.span>
    </div>

    <!-- Grid -->
    <div :class="['grid gap-1', gridColsClass]">
      <div
        v-for="(feed, index) in props.feeds"
        :key="feed.id"
        :class="[
          'relative border overflow-hidden bg-eva-black aspect-video',
          c.border,
        ]"
      >
        <!-- Feed image -->
        <img
          v-if="feed.imageUrl"
          :src="feed.imageUrl"
          :alt="feed.label"
          class="absolute inset-0 w-full h-full object-cover opacity-60"
        />

        <!-- Scanline overlay -->
        <div
          class="absolute inset-0 pointer-events-none z-10"
          :style="{
            background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 4px)',
          }"
        />

        <!-- Status overlay -->
        <div
          v-if="getStatusConfig(feed.status).overlayText"
          :class="[
            'absolute inset-0 z-20 flex items-center justify-center',
            getStatusConfig(feed.status).overlayBg,
          ]"
        >
          <motion.span
            class="text-sm font-bold uppercase tracking-[0.2em] text-eva-white"
            :style="{ fontFamily: 'var(--font-eva-display)' }"
            :animate="props.animated ? { opacity: [1, 0.3, 1] } : {}"
            :transition="props.animated ? { duration: 1, repeat: Infinity } : {}"
          >
            {{ getStatusConfig(feed.status).overlayText }}
          </motion.span>
        </div>

        <!-- Scoped slot for custom feed content -->
        <div class="absolute inset-0 z-15">
          <slot name="feed" :feed="feed" :index="index" />
        </div>

        <!-- Feed ID badge -->
        <div
          :class="[
            'absolute top-1 left-1 z-30 px-1.5 py-0.5 text-[9px] font-mono bg-black/70',
            c.text,
          ]"
          :style="{ fontFamily: 'var(--font-eva-mono)' }"
        >
          {{ formatFeedIndex(index) }}
        </div>

        <!-- Status indicator -->
        <div class="absolute top-1 right-1 z-30 flex items-center gap-1">
          <motion.div
            class="w-1.5 h-1.5"
            :class="getStatusConfig(feed.status).indicator"
            :animate="
              props.animated && feed.status === 'active'
                ? { opacity: [1, 0.3, 1] }
                : {}
            "
            :transition="
              props.animated && feed.status === 'active'
                ? { duration: 1.5, repeat: Infinity }
                : {}
            "
          />
        </div>

        <!-- Location label -->
        <div
          class="absolute bottom-0 left-0 right-0 z-30 px-1.5 py-1 bg-black/60"
        >
          <div
            :class="['text-[10px] uppercase tracking-[0.15em] truncate', c.text]"
            :style="{ fontFamily: 'var(--font-eva-mono)' }"
          >
            {{ feed.label }}
          </div>
          <div
            v-if="feed.subLabel"
            class="text-[8px] text-eva-mid-gray truncate"
            :style="{ fontFamily: 'var(--font-eva-mono)' }"
          >
            {{ feed.subLabel }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
