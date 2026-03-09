import { ref, watch, onUnmounted } from "vue";

export function useTypewriter(
  lines: () => string[],
  options: { typeSpeed?: number; lineDelay?: number; enabled?: boolean } = {}
) {
  const { typeSpeed = 30, lineDelay = 200, enabled = true } = options;

  const displayedLines = ref<string[]>(enabled ? [] : lines());
  const isTyping = ref(enabled);
  const currentLine = ref(0);
  const currentChar = ref(0);
  let timeout: ReturnType<typeof setTimeout> | null = null;

  function clear() {
    if (timeout) clearTimeout(timeout);
    timeout = null;
  }

  function tick() {
    clear();
    const allLines = lines();

    if (currentLine.value >= allLines.length) {
      isTyping.value = false;
      return;
    }

    const line = allLines[currentLine.value];

    if (currentChar.value === 0) {
      displayedLines.value = [...displayedLines.value, ""];
    }

    if (currentChar.value < line.length) {
      timeout = setTimeout(() => {
        const updated = [...displayedLines.value];
        updated[updated.length - 1] = line.substring(
          0,
          currentChar.value + 1
        );
        displayedLines.value = updated;
        currentChar.value++;
        tick();
      }, typeSpeed);
    } else {
      timeout = setTimeout(() => {
        currentLine.value++;
        currentChar.value = 0;
        tick();
      }, lineDelay);
    }
  }

  if (enabled) {
    tick();
  }

  watch(lines, (newLines) => {
    if (!enabled) {
      displayedLines.value = newLines;
    }
  });

  onUnmounted(clear);

  return { displayedLines, isTyping };
}
