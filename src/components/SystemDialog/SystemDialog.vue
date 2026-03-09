<script setup lang="ts">
import { computed } from "vue";
import { AnimatePresence, motion } from "motion-v";
import Button from "../Button/Button.vue";
import HexGridBackground from "../HexGridBackground/HexGridBackground.vue";

export interface SystemDialogProps {
  open: boolean;
  title?: string;
  severity?: "normal" | "warning" | "critical";
  acceptText?: string;
  declineText?: string;
  showAcceptButton?: boolean;
  showDeclineButton?: boolean;
  showHazardStripes?: boolean;
  class?: string;
}

const props = withDefaults(defineProps<SystemDialogProps>(), {
  title: "SYSTEM NOTIFICATION",
  severity: "normal",
  acceptText: "ACCEPT",
  declineText: "DECLINE",
  showAcceptButton: true,
  showDeclineButton: true,
  showHazardStripes: false,
  class: "",
});

const emit = defineEmits<{
  accept: [];
  decline: [];
  close: [];
}>();

const isDestructive = computed(
  () => props.severity === "critical" || props.showHazardStripes,
);

const borderColor = computed(() => {
  if (props.severity === "critical") return "border-eva-red";
  if (props.severity === "warning") return "border-eva-orange";
  return "border-eva-mid-gray";
});

const titleColor = computed(() => {
  if (props.severity === "critical") return "text-eva-red";
  return "text-eva-orange";
});

const hexColor = computed(() =>
  props.severity === "critical" ? "#FF0000" : "#FF9900",
);

const buttonVariant = computed(() =>
  props.severity === "critical" ? "danger" : "primary",
);
</script>

<template>
  <AnimatePresence>
    <motion.div
      v-if="props.open"
      :initial="{ opacity: 0 }"
      :animate="{ opacity: 1 }"
      :exit="{ opacity: 0 }"
      :transition="{ duration: 0.15 }"
      class="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      :aria-label="props.title"
    >
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-black/80" @click="emit('close')">
        <HexGridBackground
          :color="hexColor"
          :opacity="0.04"
          :animated="false"
        />
      </div>

      <!-- Dialog panel -->
      <motion.div
        :initial="{ scale: 0.9, y: 20 }"
        :animate="{ scale: 1, y: 0 }"
        :exit="{ scale: 0.9, y: 20 }"
        :transition="{ duration: 0.15, ease: 'easeOut' }"
        :class="[
          'relative w-full max-w-lg bg-eva-black border-2',
          borderColor,
          props.class,
        ]"
      >
        <!-- Hazard stripes top -->
        <div v-if="isDestructive" class="h-3 hazard-stripes-black" />

        <!-- Title bar -->
        <div
          :class="[
            'flex items-center justify-between px-4 py-2 border-b bg-eva-dark-gray',
            borderColor,
          ]"
        >
          <div class="flex items-center gap-2">
            <motion.span
              v-if="props.severity === 'critical'"
              :animate="{ opacity: [1, 0, 1] }"
              :transition="{ duration: 0.8, repeat: Infinity }"
              class="text-eva-red text-lg leading-none"
            >
              !
            </motion.span>
            <h2
              :class="[
                'text-sm uppercase tracking-[0.2em] font-bold',
                titleColor,
              ]"
              :style="{ fontFamily: 'var(--font-eva-display)' }"
            >
              {{ props.title }}
            </h2>
          </div>
          <span class="text-[10px] font-mono text-eva-mid-gray">MAGI.SYS</span>
        </div>

        <!-- Content -->
        <div class="px-6 py-5 text-sm text-eva-white font-mono leading-relaxed">
          <slot />
        </div>

        <!-- Action buttons -->
        <div class="flex gap-3 px-6 py-4 border-t border-eva-mid-gray bg-eva-dark-gray">
          <Button
            v-if="showDeclineButton"
            variant="ghost"
            size="sm"
            full-width
            @click="emit('decline')"
          >
            {{ props.declineText }}
          </Button>
          <Button
            v-if="showAcceptButton"
            :variant="buttonVariant"
            size="sm"
            full-width
            @click="emit('accept')"
          >
            {{ props.acceptText }}
          </Button>
        </div>

        <!-- Hazard stripes bottom -->
        <div v-if="isDestructive" class="h-3 hazard-stripes-black" />

        <!-- Corner decorations -->
        <div class="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-current opacity-30 -translate-x-px -translate-y-px" />
        <div class="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-current opacity-30 translate-x-px -translate-y-px" />
        <div class="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-current opacity-30 -translate-x-px translate-y-px" />
        <div class="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-current opacity-30 translate-x-px translate-y-px" />
      </motion.div>
    </motion.div>
  </AnimatePresence>
</template>
