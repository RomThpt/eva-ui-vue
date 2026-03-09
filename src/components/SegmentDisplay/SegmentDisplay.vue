<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from "vue";

interface SegmentDisplayProps {
  value?: number;
  countdown?: boolean;
  format?: "H:MM:SS" | "MM:SS" | "SS" | "raw";
  digits?: number;
  color?: "orange" | "red" | "green" | "cyan";
  criticalThreshold?: number;
  label?: string;
  subLabel?: string;
  size?: "sm" | "md" | "lg" | "xl";
  blinkSeparator?: boolean;
  class?: string;
}

const props = withDefaults(defineProps<SegmentDisplayProps>(), {
  value: 0,
  countdown: false,
  format: "MM:SS",
  digits: 4,
  color: "orange",
  criticalThreshold: 10,
  size: "md",
  blinkSeparator: true,
  class: "",
});

const emit = defineEmits<{
  complete: [];
}>();

const COLOR_MAP: Record<string, { on: string; off: string; glow: string }> = {
  orange: {
    on: "#FF9900",
    off: "rgba(255, 153, 0, 0.08)",
    glow: "rgba(255, 153, 0, 0.5)",
  },
  red: {
    on: "#FF0000",
    off: "rgba(255, 0, 0, 0.08)",
    glow: "rgba(255, 0, 0, 0.5)",
  },
  green: {
    on: "#00FF00",
    off: "rgba(0, 255, 0, 0.08)",
    glow: "rgba(0, 255, 0, 0.5)",
  },
  cyan: {
    on: "#00FFFF",
    off: "rgba(0, 255, 255, 0.08)",
    glow: "rgba(0, 255, 255, 0.5)",
  },
};

const SIZE_MAP: Record<string, { width: number; height: number; gap: number }> = {
  sm: { width: 20, height: 32, gap: 4 },
  md: { width: 32, height: 52, gap: 6 },
  lg: { width: 48, height: 78, gap: 8 },
  xl: { width: 64, height: 104, gap: 10 },
};

const SEGMENT_MAP: Record<string, boolean[]> = {
  "0": [true, true, true, true, true, true, false],
  "1": [false, true, true, false, false, false, false],
  "2": [true, true, false, true, true, false, true],
  "3": [true, true, true, true, false, false, true],
  "4": [false, true, true, false, false, true, true],
  "5": [true, false, true, true, false, true, true],
  "6": [true, false, true, true, true, true, true],
  "7": [true, true, true, false, false, false, false],
  "8": [true, true, true, true, true, true, true],
  "9": [true, true, true, true, false, true, true],
  "-": [false, false, false, false, false, false, true],
  " ": [false, false, false, false, false, false, false],
};

const currentValue = ref(props.value);
let countdownInterval: ReturnType<typeof setInterval> | null = null;
const separatorVisible = ref(true);
let blinkInterval: ReturnType<typeof setInterval> | null = null;

const sizeConfig = computed(() => SIZE_MAP[props.size]);

const isCritical = computed(() => {
  if (!props.countdown) return false;
  return currentValue.value <= props.criticalThreshold;
});

const activeColor = computed(() => {
  if (isCritical.value) return COLOR_MAP.red;
  return COLOR_MAP[props.color];
});

const displayChars = computed((): string[] => {
  const val = currentValue.value;

  if (props.format === "raw") {
    const str = String(Math.max(0, val)).padStart(props.digits, "0");
    return str.split("");
  }

  if (props.format === "SS") {
    const secs = Math.max(0, Math.floor(val));
    const str = String(secs).padStart(2, "0");
    return str.split("");
  }

  if (props.format === "MM:SS") {
    const totalSecs = Math.max(0, Math.floor(val));
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    const minStr = String(mins).padStart(2, "0");
    const secStr = String(secs).padStart(2, "0");
    return [...minStr.split(""), ":", ...secStr.split("")];
  }

  if (props.format === "H:MM:SS") {
    const totalSecs = Math.max(0, Math.floor(val));
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    const hStr = String(hours);
    const mStr = String(mins).padStart(2, "0");
    const sStr = String(secs).padStart(2, "0");
    return [...hStr.split(""), ":", ...mStr.split(""), ":", ...sStr.split("")];
  }

  return String(val).split("");
});

function getSegmentPaths(
  w: number,
  h: number
): string[] {
  const sw = w * 0.15;
  const margin = 2;
  const halfH = h / 2;

  return [
    // 0: top
    `M ${margin + sw} ${margin} L ${w - margin - sw} ${margin} L ${w - margin - sw * 0.5} ${margin + sw} L ${margin + sw * 0.5} ${margin + sw} Z`,
    // 1: topRight
    `M ${w - margin} ${margin + sw} L ${w - margin} ${halfH - 1} L ${w - margin - sw} ${halfH - sw * 0.5} L ${w - margin - sw} ${margin + sw + 1} Z`,
    // 2: bottomRight
    `M ${w - margin} ${halfH + 1} L ${w - margin} ${h - margin - sw} L ${w - margin - sw} ${h - margin - sw - 1} L ${w - margin - sw} ${halfH + sw * 0.5} Z`,
    // 3: bottom
    `M ${margin + sw * 0.5} ${h - margin - sw} L ${w - margin - sw * 0.5} ${h - margin - sw} L ${w - margin - sw} ${h - margin} L ${margin + sw} ${h - margin} Z`,
    // 4: bottomLeft
    `M ${margin} ${halfH + 1} L ${margin + sw} ${halfH + sw * 0.5} L ${margin + sw} ${h - margin - sw - 1} L ${margin} ${h - margin - sw} Z`,
    // 5: topLeft
    `M ${margin} ${margin + sw} L ${margin + sw} ${margin + sw + 1} L ${margin + sw} ${halfH - sw * 0.5} L ${margin} ${halfH - 1} Z`,
    // 6: middle
    `M ${margin + sw * 0.5} ${halfH - sw / 2} L ${w - margin - sw * 0.5} ${halfH - sw / 2} L ${w - margin - sw * 0.3} ${halfH} L ${w - margin - sw * 0.5} ${halfH + sw / 2} L ${margin + sw * 0.5} ${halfH + sw / 2} L ${margin + sw * 0.3} ${halfH} Z`,
  ];
}

const segmentPaths = computed(() =>
  getSegmentPaths(sizeConfig.value.width, sizeConfig.value.height)
);

function startCountdown() {
  if (countdownInterval) clearInterval(countdownInterval);
  countdownInterval = setInterval(() => {
    if (currentValue.value <= 0) {
      if (countdownInterval) clearInterval(countdownInterval);
      emit("complete");
      return;
    }
    currentValue.value--;
  }, 1000);
}

function startBlinkSeparator() {
  if (blinkInterval) clearInterval(blinkInterval);
  if (!props.blinkSeparator) return;
  blinkInterval = setInterval(() => {
    separatorVisible.value = !separatorVisible.value;
  }, 500);
}

watch(
  () => props.value,
  (newVal) => {
    currentValue.value = newVal;
  }
);

watch(
  () => props.countdown,
  (val) => {
    if (val) startCountdown();
    else if (countdownInterval) clearInterval(countdownInterval);
  }
);

onMounted(() => {
  if (props.countdown) startCountdown();
  startBlinkSeparator();
});

onUnmounted(() => {
  if (countdownInterval) clearInterval(countdownInterval);
  if (blinkInterval) clearInterval(blinkInterval);
});
</script>

<template>
  <div :class="['inline-flex flex-col items-center gap-1', props.class]">
    <!-- Label -->
    <div
      v-if="label"
      class="text-xs uppercase tracking-[0.2em] font-bold"
      :style="{
        fontFamily: 'var(--font-eva-display)',
        color: activeColor.on,
      }"
    >
      {{ label }}
    </div>

    <!-- Display -->
    <div
      class="flex items-center bg-eva-black border border-eva-mid-gray/50 px-3 py-2"
      :style="{ gap: `${sizeConfig.gap}px` }"
    >
      <template v-for="(char, i) in displayChars" :key="i">
        <!-- Colon separator -->
        <div
          v-if="char === ':'"
          class="flex flex-col justify-center gap-1"
          :style="{
            width: `${sizeConfig.gap * 2}px`,
            height: `${sizeConfig.height}px`,
          }"
        >
          <div
            class="w-1.5 h-1.5 mx-auto"
            :style="{
              backgroundColor:
                separatorVisible || !blinkSeparator
                  ? activeColor.on
                  : activeColor.off,
              boxShadow:
                separatorVisible || !blinkSeparator
                  ? `0 0 4px ${activeColor.glow}`
                  : 'none',
            }"
          />
          <div
            class="w-1.5 h-1.5 mx-auto"
            :style="{
              backgroundColor:
                separatorVisible || !blinkSeparator
                  ? activeColor.on
                  : activeColor.off,
              boxShadow:
                separatorVisible || !blinkSeparator
                  ? `0 0 4px ${activeColor.glow}`
                  : 'none',
            }"
          />
        </div>

        <!-- Digit -->
        <svg
          v-else
          :width="sizeConfig.width"
          :height="sizeConfig.height"
          :viewBox="`0 0 ${sizeConfig.width} ${sizeConfig.height}`"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            v-for="(segPath, si) in segmentPaths"
            :key="si"
            :d="segPath"
            :fill="
              SEGMENT_MAP[char]?.[si]
                ? activeColor.on
                : activeColor.off
            "
            :style="{
              filter: SEGMENT_MAP[char]?.[si]
                ? `drop-shadow(0 0 2px ${activeColor.glow})`
                : 'none',
            }"
          />
        </svg>
      </template>
    </div>

    <!-- Sub-label -->
    <div
      v-if="subLabel"
      class="text-[9px] uppercase tracking-[0.15em] text-eva-mid-gray"
      :style="{ fontFamily: 'var(--font-eva-display)' }"
    >
      {{ subLabel }}
    </div>
  </div>
</template>
