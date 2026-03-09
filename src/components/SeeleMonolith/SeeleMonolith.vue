<script setup lang="ts">
import { computed } from "vue";
import { motion } from "motion-v";

interface SeeleMonolithProps {
  id: string;
  isSpeaking?: boolean;
  class?: string;
}

const props = withDefaults(defineProps<SeeleMonolithProps>(), {
  isSpeaking: false,
  class: "",
});

const barHeights = [4, 16, 6, 14, 4];

const containerClasses = computed(() => {
  return [
    "relative flex flex-col items-center justify-center",
    "w-full h-full min-h-[200px]",
    "bg-eva-black",
    props.class,
  ]
    .filter(Boolean)
    .join(" ");
});
</script>

<template>
  <div
    :class="containerClasses"
    :style="{
      border: '1px solid rgba(51, 51, 51, 0.35)',
      boxShadow: 'inset 0 0 30px rgba(0, 0, 0, 0.8)',
    }"
  >
    <!-- SEELE Header -->
    <div
      class="absolute top-3 left-0 right-0 text-center text-eva-mid-gray text-xs uppercase tracking-[0.3em] font-bold"
      :style="{ fontFamily: 'var(--font-eva-display)' }"
    >
      SEELE {{ props.id }}
    </div>

    <!-- SOUND ONLY Text -->
    <div
      class="text-eva-white text-2xl uppercase tracking-[0.4em] font-bold select-none"
      :style="{
        fontFamily: 'var(--font-eva-display)',
        textShadow: '0 0 8px rgba(224, 224, 224, 0.3)',
      }"
    >
      SOUND ONLY
    </div>

    <!-- Equalizer Bars -->
    <div
      v-if="props.isSpeaking"
      class="flex items-end gap-1 mt-4 h-5"
    >
      <motion.div
        v-for="(height, index) in barHeights"
        :key="index"
        class="w-1 bg-eva-mid-gray"
        :animate="{ height: [`${height}px`, `${barHeights[(index + 2) % barHeights.length]}px`, `${height}px`] }"
        :transition="{
          duration: 0.4 + index * 0.05,
          repeat: Infinity,
          ease: 'easeInOut',
        }"
        :style="{ height: `${height}px` }"
      />
    </div>

    <!-- Corner Brackets -->
    <span
      class="absolute top-0 left-0 w-3 h-3 border-t border-l border-eva-mid-gray/30"
    />
    <span
      class="absolute top-0 right-0 w-3 h-3 border-t border-r border-eva-mid-gray/30"
    />
    <span
      class="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-eva-mid-gray/30"
    />
    <span
      class="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-eva-mid-gray/30"
    />
  </div>
</template>
