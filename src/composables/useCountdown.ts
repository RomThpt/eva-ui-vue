import { ref, watch, onUnmounted } from "vue";

export function useCountdown(
  initialMs: () => number,
  options: { interval?: number; onComplete?: () => void } = {}
) {
  const { interval = 50, onComplete } = options;

  const remaining = ref(initialMs());
  const fired = ref(false);
  let timer: ReturnType<typeof setInterval> | null = null;

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  function start() {
    stop();
    remaining.value = initialMs();
    fired.value = false;

    timer = setInterval(() => {
      const next = remaining.value - interval;
      if (next <= 0) {
        remaining.value = 0;
        stop();
        if (!fired.value) {
          fired.value = true;
          onComplete?.();
        }
      } else {
        remaining.value = next;
      }
    }, interval);
  }

  start();

  watch(initialMs, () => {
    start();
  });

  onUnmounted(stop);

  return { remaining, stop, start };
}
