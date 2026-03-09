<script setup lang="ts">
import { computed } from "vue";
import { AnimatePresence, motion } from "motion-v";

interface ClassifiedOverlayProps {
  text?: string;
  isUnlocked?: boolean;
  class?: string;
}

const props = withDefaults(defineProps<ClassifiedOverlayProps>(), {
  text: "CLASSIFIED",
  isUnlocked: false,
  class: "",
});

const containerClasses = computed(() => {
  return ["relative w-full h-full overflow-hidden", props.class]
    .filter(Boolean)
    .join(" ");
});
</script>

<template>
  <div :class="containerClasses">
    <!-- Hidden content behind overlay -->
    <div class="relative w-full h-full">
      <slot />
    </div>

    <!-- Classified Overlay -->
    <AnimatePresence>
      <motion.div
        v-if="!props.isUnlocked"
        key="classified-overlay"
        class="absolute inset-0 z-10 flex flex-col items-center justify-center"
        :initial="{ y: '0%' }"
        :exit="{ y: '-100%' }"
        :transition="{ duration: 0.6, ease: 'easeInOut' }"
        :style="{
          backgroundColor: 'rgba(0, 0, 0, 0.95)',
        }"
      >
        <!-- Hazard Stripes Top -->
        <div
          class="absolute top-0 left-0 right-0 h-6 hazard-stripes-black opacity-60"
        />

        <!-- Hazard Stripes Bottom -->
        <div
          class="absolute bottom-0 left-0 right-0 h-6 hazard-stripes-black opacity-60"
        />

        <!-- Classified Text -->
        <div
          class="border-4 border-eva-red px-10 py-5"
          :style="{
            boxShadow: '0 0 20px rgba(255, 0, 0, 0.3), inset 0 0 20px rgba(255, 0, 0, 0.1)',
          }"
        >
          <span
            class="text-eva-red text-4xl font-bold uppercase tracking-[0.4em] select-none"
            :style="{
              fontFamily: 'var(--font-eva-display)',
              textShadow: '0 0 10px rgba(255, 0, 0, 0.5), 0 0 20px rgba(255, 0, 0, 0.3)',
            }"
          >
            {{ props.text }}
          </span>
        </div>

        <!-- Classification Lines -->
        <div class="absolute left-4 top-10 bottom-10 flex flex-col justify-between">
          <div
            v-for="i in 3"
            :key="i"
            class="w-8 h-px bg-eva-red/30"
          />
        </div>
        <div class="absolute right-4 top-10 bottom-10 flex flex-col justify-between">
          <div
            v-for="i in 3"
            :key="i"
            class="w-8 h-px bg-eva-red/30"
          />
        </div>
      </motion.div>
    </AnimatePresence>
  </div>
</template>
