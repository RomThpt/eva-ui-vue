<script setup lang="ts">
import { computed, inject } from "vue";
import { AnimatePresence, motion } from "motion-v";
import { accordionKey, type AccordionContext } from "./EvaAccordion.vue";

type AccordionColor = "cyan" | "white" | "orange" | "green";

interface EvaAccordionItemProps {
  id: string;
  title: string;
  color?: AccordionColor;
}

const props = withDefaults(defineProps<EvaAccordionItemProps>(), {
  color: "cyan",
});

const injected = inject(accordionKey);

if (!injected) {
  throw new Error("EvaAccordionItem must be used inside EvaAccordion");
}

// Non-null assertion safe: guarded by throw above
const ctx: AccordionContext = injected!;

const COLOR_MAP: Record<AccordionColor, { text: string; border: string; icon: string }> = {
  cyan: { text: "text-eva-cyan", border: "border-eva-cyan/30", icon: "text-eva-cyan" },
  white: { text: "text-eva-white", border: "border-eva-white/30", icon: "text-eva-white" },
  orange: { text: "text-eva-orange", border: "border-eva-orange/30", icon: "text-eva-orange" },
  green: { text: "text-eva-green", border: "border-eva-green/30", icon: "text-eva-green" },
};

const c = computed(() => COLOR_MAP[props.color]);

const isOpen = computed(() => ctx.openIds.has(props.id));

function handleToggle() {
  ctx.toggle(props.id);
}
</script>

<template>
  <div class="border-b border-eva-mid-gray/20 last:border-b-0">
    <!-- Header -->
    <button
      class="w-full flex items-center gap-3 px-4 py-3 bg-transparent border-none cursor-pointer text-left transition-colors hover:bg-white/5"
      :class="c.text"
      :style="{ fontFamily: 'var(--font-eva-mono)' }"
      @click="handleToggle"
    >
      <!-- Terminal-style toggle icon -->
      <span :class="['text-xs font-mono shrink-0', c.icon]">
        {{ isOpen ? "[ - ]" : "[ + ]" }}
      </span>

      <!-- Title -->
      <span
        class="text-xs uppercase tracking-[0.15em] font-bold flex-1"
        :style="{ fontFamily: 'var(--font-eva-display)' }"
      >
        {{ props.title }}
      </span>
    </button>

    <!-- Content with animation -->
    <AnimatePresence>
      <motion.div
        v-if="isOpen"
        :key="`content-${props.id}`"
        :initial="{ height: 0, opacity: 0 }"
        :animate="{ height: 'auto', opacity: 1 }"
        :exit="{ height: 0, opacity: 0 }"
        :transition="{ duration: 0.25, ease: 'easeInOut' }"
        class="overflow-hidden"
      >
        <div
          :class="['px-4 py-3 text-xs border-t', c.border]"
          :style="{ fontFamily: 'var(--font-eva-mono)' }"
        >
          <slot />
        </div>
      </motion.div>
    </AnimatePresence>
  </div>
</template>
