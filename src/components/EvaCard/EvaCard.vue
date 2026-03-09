<script setup lang="ts">
import { computed } from "vue";

interface EvaCardProps {
  title?: string;
  variant?: "default" | "orange" | "red" | "cyan" | "green" | "alert";
  cutSize?: number;
  class?: string;
}

const props = withDefaults(defineProps<EvaCardProps>(), {
  variant: "default",
  cutSize: 20,
  class: "",
});

const VARIANT_CONFIG: Record<string, { borderColor: string; titleColor: string; glowColor: string; decorColor: string }> = {
  default: {
    borderColor: "#00FF00",
    titleColor: "text-eva-green",
    glowColor: "rgba(0, 255, 0, 0.08)",
    decorColor: "bg-eva-green",
  },
  green: {
    borderColor: "#00FF00",
    titleColor: "text-eva-green",
    glowColor: "rgba(0, 255, 0, 0.08)",
    decorColor: "bg-eva-green",
  },
  orange: {
    borderColor: "#FF9900",
    titleColor: "text-eva-orange",
    glowColor: "rgba(255, 153, 0, 0.08)",
    decorColor: "bg-eva-orange",
  },
  red: {
    borderColor: "#FF0000",
    titleColor: "text-eva-red",
    glowColor: "rgba(255, 0, 0, 0.12)",
    decorColor: "bg-eva-red",
  },
  alert: {
    borderColor: "#FF0000",
    titleColor: "text-eva-red",
    glowColor: "rgba(255, 0, 0, 0.12)",
    decorColor: "bg-eva-red",
  },
  cyan: {
    borderColor: "#00FFFF",
    titleColor: "text-eva-cyan",
    glowColor: "rgba(0, 255, 255, 0.08)",
    decorColor: "bg-eva-cyan",
  },
};

const config = computed(() => VARIANT_CONFIG[props.variant]);

const clipPath = computed(
  () =>
    `polygon(0 0, calc(100% - ${props.cutSize}px) 0, 100% ${props.cutSize}px, 100% 100%, 0 100%)`
);

const containerStyle = computed(() => ({
  clipPath: clipPath.value,
  border: `1px solid ${config.value.borderColor}`,
  boxShadow: `0 0 12px ${config.value.glowColor}, inset 0 0 6px ${config.value.glowColor}`,
}));

const cutCornerSize = computed(() => props.cutSize + 1);
const cutCornerViewBox = computed(
  () => `0 0 ${cutCornerSize.value} ${cutCornerSize.value}`
);
</script>

<template>
  <div
    :class="['relative bg-eva-black', props.class]"
    :style="containerStyle"
  >
    <!-- Cut corner diagonal line -->
    <div
      class="absolute top-0 right-0 pointer-events-none"
      :style="{ width: `${cutCornerSize}px`, height: `${cutCornerSize}px` }"
    >
      <svg
        :width="cutCornerSize"
        :height="cutCornerSize"
        :viewBox="cutCornerViewBox"
        class="absolute top-0 right-0"
      >
        <line
          x1="0"
          y1="0"
          :x2="cutSize"
          :y2="cutSize"
          :stroke="config.borderColor"
          stroke-width="1"
          opacity="0.4"
        />
      </svg>
    </div>

    <!-- Title bar -->
    <div
      v-if="title"
      class="px-4 py-2.5 border-b flex items-center gap-2"
      :style="{ borderColor: config.borderColor }"
    >
      <span
        :class="['text-[10px] opacity-70', config.titleColor]"
        :style="{ fontFamily: 'var(--font-eva-mono)' }"
      >
        &#9632;
      </span>
      <span
        :class="[
          'text-xs uppercase tracking-[0.2em] font-bold',
          config.titleColor,
        ]"
        :style="{ fontFamily: 'var(--font-eva-display)' }"
      >
        {{ title }}
      </span>
    </div>

    <!-- Content -->
    <div class="p-4">
      <slot />
    </div>

    <!-- Footer -->
    <div
      v-if="$slots.footer"
      class="px-4 py-2 border-t text-[10px] font-mono text-eva-white/50"
      :style="{ borderColor: config.borderColor }"
    >
      <slot name="footer" />
    </div>
  </div>
</template>
