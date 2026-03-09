<script setup lang="ts">
import { computed } from "vue";
import { motion } from "motion-v";

interface ButtonProps {
  variant?: "primary" | "secondary" | "danger" | "ghost" | "terminal";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  class?: string;
  type?: "button" | "submit" | "reset";
}

const props = withDefaults(defineProps<ButtonProps>(), {
  variant: "primary",
  size: "md",
  loading: false,
  fullWidth: false,
  disabled: false,
  class: "",
  type: "button",
});

defineEmits<{
  click: [event: MouseEvent];
}>();

const variants: Record<
  string,
  { base: string; hover: string; active: string }
> = {
  primary: {
    base: "bg-eva-black text-eva-orange border-2 border-eva-orange",
    hover: "hover:bg-eva-orange hover:text-eva-black",
    active: "active:bg-eva-amber active:text-eva-black",
  },
  danger: {
    base: "bg-eva-black text-eva-red border-2 border-eva-red",
    hover: "hover:bg-eva-red hover:text-eva-black",
    active: "active:bg-red-700 active:text-white",
  },
  secondary: {
    base: "bg-eva-black text-eva-cyan border-2 border-eva-cyan",
    hover: "hover:bg-eva-cyan hover:text-eva-black",
    active: "active:bg-cyan-700 active:text-eva-black",
  },
  ghost: {
    base: "bg-transparent text-eva-orange border border-eva-mid-gray",
    hover: "hover:border-eva-orange hover:bg-eva-orange/10",
    active: "active:bg-eva-orange/20",
  },
  terminal: {
    base: "bg-eva-black text-eva-green border border-eva-green",
    hover: "hover:bg-eva-green hover:text-eva-black",
    active: "active:bg-green-700 active:text-black",
  },
};

const sizes: Record<string, string> = {
  sm: "px-3 py-1 text-xs",
  md: "px-5 py-2 text-sm",
  lg: "px-8 py-3 text-base",
};

const buttonClasses = computed(() => {
  const v = variants[props.variant];
  return [
    "relative uppercase tracking-[0.15em] font-bold transition-colors duration-100",
    "cursor-pointer select-none outline-none",
    "disabled:opacity-30 disabled:cursor-not-allowed disabled:pointer-events-none",
    v.base,
    v.hover,
    v.active,
    sizes[props.size],
    props.fullWidth ? "w-full" : "",
    props.class,
  ]
    .filter(Boolean)
    .join(" ");
});

const isDisabled = computed(() => props.disabled || props.loading);

const dotIndices = [0, 1, 2];
</script>

<template>
  <motion.button
    :type="props.type"
    :whileHover="{ scale: 1.02 }"
    :whileTap="{ scale: 0.98 }"
    :class="buttonClasses"
    :style="{ fontFamily: 'var(--font-eva-display)' }"
    :disabled="isDisabled"
    @click="$emit('click', $event)"
  >
    <span
      v-if="props.loading"
      class="absolute inset-0 flex items-center justify-center"
    >
      <span class="flex gap-1">
        <motion.span
          v-for="i in dotIndices"
          :key="i"
          class="w-1.5 h-1.5 bg-current"
          :animate="{ opacity: [1, 0.2, 1] }"
          :transition="{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }"
        />
      </span>
    </span>
    <span :class="props.loading ? 'invisible' : ''">
      <slot />
    </span>
    <span
      class="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-current opacity-50"
    />
    <span
      class="absolute top-0 right-0 w-1.5 h-1.5 border-t border-r border-current opacity-50"
    />
    <span
      class="absolute bottom-0 left-0 w-1.5 h-1.5 border-b border-l border-current opacity-50"
    />
    <span
      class="absolute bottom-0 right-0 w-1.5 h-1.5 border-b border-r border-current opacity-50"
    />
  </motion.button>
</template>
