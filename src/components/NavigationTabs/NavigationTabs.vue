<script setup lang="ts">
import { computed } from "vue";
import { motion } from "motion-v";

export interface NavigationTab {
  id: string;
  label: string;
  icon?: string;
  disabled?: boolean;
}

interface NavigationTabsProps {
  tabs: NavigationTab[];
  activeTab: string;
  direction?: "horizontal" | "vertical";
  color?: "orange" | "green" | "cyan";
  class?: string;
}

const props = withDefaults(defineProps<NavigationTabsProps>(), {
  direction: "horizontal",
  color: "orange",
  class: "",
});

const emit = defineEmits<{
  tabChange: [tabId: string];
}>();

const colorMap: Record<string, { text: string; active: string; indicator: string; dot: string; hoverBg: string }> = {
  orange: {
    text: "text-eva-orange",
    active: "text-eva-orange",
    indicator: "bg-eva-orange",
    dot: "bg-eva-orange",
    hoverBg: "hover:bg-eva-orange/10",
  },
  green: {
    text: "text-eva-green",
    active: "text-eva-green",
    indicator: "bg-eva-green",
    dot: "bg-eva-green",
    hoverBg: "hover:bg-eva-green/10",
  },
  cyan: {
    text: "text-eva-cyan",
    active: "text-eva-cyan",
    indicator: "bg-eva-cyan",
    dot: "bg-eva-cyan",
    hoverBg: "hover:bg-eva-cyan/10",
  },
};

const c = computed(() => colorMap[props.color]);

const isHorizontal = computed(() => props.direction === "horizontal");

const containerClasses = computed(() => {
  return [
    "relative flex gap-0",
    isHorizontal.value ? "flex-row" : "flex-col",
    props.class,
  ]
    .filter(Boolean)
    .join(" ");
});

function formatIndex(index: number): string {
  return String(index + 1).padStart(2, "0");
}

function handleTabClick(tab: NavigationTab) {
  if (tab.disabled) return;
  emit("tabChange", tab.id);
}
</script>

<template>
  <div :class="containerClasses">
    <button
      v-for="(tab, index) in props.tabs"
      :key="tab.id"
      :disabled="tab.disabled"
      :class="[
        'relative flex items-center gap-2 px-4 py-2.5 cursor-pointer',
        'uppercase tracking-[0.15em] text-sm font-bold',
        'bg-transparent border-none outline-none transition-colors duration-100',
        'disabled:opacity-30 disabled:cursor-not-allowed',
        tab.id === props.activeTab ? c.active : 'text-eva-mid-gray',
        !tab.disabled ? c.hoverBg : '',
      ]"
      :style="{ fontFamily: 'var(--font-eva-display)' }"
      @click="handleTabClick(tab)"
    >
      <!-- Classification marker -->
      <span class="text-[10px] opacity-40 font-mono">
        {{ formatIndex(index) }}
      </span>

      <!-- Icon -->
      <span v-if="tab.icon" class="text-xs">
        {{ tab.icon }}
      </span>

      <!-- Label -->
      <span>{{ tab.label }}</span>

      <!-- Active dot -->
      <span
        v-if="tab.id === props.activeTab"
        :class="['w-1.5 h-1.5 ml-1', c.dot]"
        :style="{
          boxShadow: `0 0 4px currentColor`,
        }"
      />

      <!-- Active indicator line -->
      <motion.div
        v-if="tab.id === props.activeTab"
        layoutId="nav-active-indicator"
        :class="[
          'absolute',
          c.indicator,
          isHorizontal
            ? 'bottom-0 left-0 right-0 h-0.5'
            : 'top-0 bottom-0 left-0 w-0.5',
        ]"
        :style="{
          boxShadow: `0 0 6px currentColor`,
        }"
        :transition="{ duration: 0.2, ease: 'easeInOut' }"
      />
    </button>
  </div>
</template>
