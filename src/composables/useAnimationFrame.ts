import { ref, onMounted, onUnmounted } from "vue";

export function useAnimationFrame(callback: (deltaTime: number) => void) {
  const rafId = ref(0);
  let lastTime = 0;

  function loop(timestamp: number) {
    if (lastTime === 0) lastTime = timestamp;
    const delta = (timestamp - lastTime) / 1000;
    lastTime = timestamp;
    callback(delta);
    rafId.value = requestAnimationFrame(loop);
  }

  onMounted(() => {
    rafId.value = requestAnimationFrame(loop);
  });

  onUnmounted(() => {
    cancelAnimationFrame(rafId.value);
  });

  return { rafId };
}
