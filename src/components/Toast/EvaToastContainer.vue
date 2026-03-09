<script setup lang="ts">
import { watch, onUnmounted } from "vue";
import { AnimatePresence, motion } from "motion-v";
import { useToast, type Toast, type ToastVariant } from "./useToast";

const { toasts, removeToast } = useToast();

const VARIANT_CONFIG: Record<
  ToastVariant,
  { prefix: string; borderColor: string; textColor: string }
> = {
  info: {
    prefix: "[SYS]",
    borderColor: "border-l-data-blue",
    textColor: "text-eva-cyan",
  },
  success: {
    prefix: "[OK]",
    borderColor: "border-l-grid-green",
    textColor: "text-eva-green",
  },
  warning: {
    prefix: "[WARN]",
    borderColor: "border-l-text-orange",
    textColor: "text-eva-orange",
  },
  error: {
    prefix: "[ERR]",
    borderColor: "border-l-alert-red",
    textColor: "text-eva-red",
  },
  critical: {
    prefix: "[CRITICAL]",
    borderColor: "border-l-eva-magenta",
    textColor: "text-eva-magenta",
  },
};

const timers = new Map<string, ReturnType<typeof setTimeout>>();

function startTimer(toast: Toast) {
  if (timers.has(toast.id)) return;
  const timer = setTimeout(() => {
    removeToast(toast.id);
    timers.delete(toast.id);
  }, toast.duration);
  timers.set(toast.id, timer);
}

function handleDismiss(id: string) {
  const timer = timers.get(id);
  if (timer) {
    clearTimeout(timer);
    timers.delete(id);
  }
  removeToast(id);
}

watch(
  toasts,
  (current) => {
    for (const toast of current) {
      startTimer(toast);
    }
  },
  { deep: true, immediate: true }
);

onUnmounted(() => {
  for (const timer of timers.values()) {
    clearTimeout(timer);
  }
  timers.clear();
});

function getConfig(variant: ToastVariant) {
  return VARIANT_CONFIG[variant];
}
</script>

<template>
  <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
    <AnimatePresence>
      <motion.div
        v-for="toast in toasts"
        :key="toast.id"
        :initial="{ opacity: 0, x: 80, scale: 0.95 }"
        :animate="{ opacity: 1, x: 0, scale: 1 }"
        :exit="{ opacity: 0, x: 80, scale: 0.95 }"
        :transition="{ duration: 0.2, ease: 'easeOut' }"
        :class="[
          'relative pointer-events-auto cursor-pointer',
          'bg-eva-black border border-eva-mid-gray/30 border-l-4',
          'min-w-[300px] max-w-[420px] overflow-hidden',
          getConfig(toast.variant).borderColor,
        ]"
        :style="{ fontFamily: 'var(--font-eva-mono)' }"
        @click="handleDismiss(toast.id)"
      >
        <!-- Scanline decoration -->
        <div
          class="absolute inset-0 pointer-events-none"
          :style="{
            background:
              'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.08) 2px, rgba(0,0,0,0.08) 4px)',
          }"
        />

        <!-- Content -->
        <div class="relative px-3 py-2.5">
          <div class="flex items-start gap-2">
            <span
              :class="[
                'text-[10px] font-bold uppercase tracking-wider shrink-0',
                getConfig(toast.variant).textColor,
              ]"
              :style="{ fontFamily: 'var(--font-eva-display)' }"
            >
              {{ getConfig(toast.variant).prefix }}
            </span>
            <span
              :class="[
                'text-xs leading-relaxed',
                getConfig(toast.variant).textColor,
              ]"
            >
              {{ toast.message }}
            </span>
          </div>
        </div>

        <!-- Progress bar -->
        <div class="h-px w-full bg-eva-dark-gray relative overflow-hidden">
          <div
            class="absolute top-0 left-0 h-full toast-progress"
            :class="getConfig(toast.variant).textColor.replace('text-', 'bg-')"
            :style="{
              animationDuration: `${toast.duration}ms`,
            }"
          />
        </div>
      </motion.div>
    </AnimatePresence>
  </div>
</template>

<style scoped>
.toast-progress {
  width: 100%;
  animation: toast-shrink linear forwards;
}

@keyframes toast-shrink {
  from {
    width: 100%;
  }
  to {
    width: 0%;
  }
}
</style>
