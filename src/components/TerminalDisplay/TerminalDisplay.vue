<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from "vue";

interface TerminalDisplayProps {
  lines: string[];
  typewriter?: boolean;
  typeSpeed?: number;
  lineDelay?: number;
  color?: "green" | "orange" | "cyan" | "red";
  showCursor?: boolean;
  title?: string;
  maxHeight?: string;
  class?: string;
  showLineNumbers?: boolean;
  prompt?: string;
}

const props = withDefaults(defineProps<TerminalDisplayProps>(), {
  typewriter: false,
  typeSpeed: 30,
  lineDelay: 200,
  color: "green",
  showCursor: true,
  maxHeight: "400px",
  class: "",
  showLineNumbers: false,
  prompt: "",
});

const COLOR_MAP: Record<string, { main: string; glow: string; dim: string }> = {
  green: {
    main: "#00FF00",
    glow: "0 0 4px rgba(0, 255, 0, 0.4)",
    dim: "rgba(0, 255, 0, 0.3)",
  },
  orange: {
    main: "#FF9900",
    glow: "0 0 4px rgba(255, 153, 0, 0.4)",
    dim: "rgba(255, 153, 0, 0.3)",
  },
  cyan: {
    main: "#00FFFF",
    glow: "0 0 4px rgba(0, 255, 255, 0.4)",
    dim: "rgba(0, 255, 255, 0.3)",
  },
  red: {
    main: "#FF0000",
    glow: "0 0 4px rgba(255, 0, 0, 0.4)",
    dim: "rgba(255, 0, 0, 0.3)",
  },
};

const colors = computed(() => COLOR_MAP[props.color]);

const displayedLines = ref<string[]>([]);
const currentLineIdx = ref(0);
const currentCharIdx = ref(0);
const isTyping = ref(false);
const containerRef = ref<HTMLElement | null>(null);
let typingTimeout: ReturnType<typeof setTimeout> | null = null;

function clearTimeout_() {
  if (typingTimeout) {
    clearTimeout(typingTimeout);
    typingTimeout = null;
  }
}

function scrollToBottom() {
  nextTick(() => {
    if (containerRef.value) {
      containerRef.value.scrollTop = containerRef.value.scrollHeight;
    }
  });
}

function tick() {
  clearTimeout_();
  const allLines = props.lines;

  if (currentLineIdx.value >= allLines.length) {
    isTyping.value = false;
    return;
  }

  const line = allLines[currentLineIdx.value];

  if (currentCharIdx.value === 0) {
    displayedLines.value = [...displayedLines.value, ""];
  }

  if (currentCharIdx.value < line.length) {
    typingTimeout = setTimeout(() => {
      const updated = [...displayedLines.value];
      updated[updated.length - 1] = line.substring(0, currentCharIdx.value + 1);
      displayedLines.value = updated;
      currentCharIdx.value++;
      scrollToBottom();
      tick();
    }, props.typeSpeed);
  } else {
    typingTimeout = setTimeout(() => {
      currentLineIdx.value++;
      currentCharIdx.value = 0;
      tick();
    }, props.lineDelay);
  }
}

function startTyping() {
  clearTimeout_();
  displayedLines.value = [];
  currentLineIdx.value = 0;
  currentCharIdx.value = 0;
  isTyping.value = true;
  tick();
}

watch(
  () => props.lines,
  (newLines) => {
    if (props.typewriter) {
      startTyping();
    } else {
      displayedLines.value = [...newLines];
      scrollToBottom();
    }
  },
  { deep: true }
);

onMounted(() => {
  if (props.typewriter) {
    startTyping();
  } else {
    displayedLines.value = [...props.lines];
  }
});

onUnmounted(() => {
  clearTimeout_();
});

const renderedLines = computed(() => displayedLines.value);
const statusText = computed(() => (isTyping.value ? "TRANSMITTING..." : "READY"));
</script>

<template>
  <div
    :class="['relative bg-eva-black overflow-hidden', props.class]"
    :style="{
      border: `1px solid ${colors.dim}`,
      fontFamily: 'var(--font-eva-mono)',
    }"
  >
    <!-- Terminal header -->
    <div
      class="flex items-center justify-between px-3 py-2 border-b"
      :style="{ borderColor: colors.dim }"
    >
      <div class="flex items-center gap-2">
        <!-- Traffic light dots -->
        <span class="w-2 h-2 bg-eva-red inline-block" />
        <span class="w-2 h-2 bg-eva-orange inline-block" />
        <span class="w-2 h-2 bg-eva-green inline-block" />
        <span
          v-if="title"
          class="ml-2 text-xs uppercase tracking-[0.2em] font-bold"
          :style="{
            color: colors.main,
            fontFamily: 'var(--font-eva-display)',
          }"
        >
          {{ title }}
        </span>
      </div>
      <span
        class="text-[10px] uppercase tracking-wider font-bold"
        :style="{
          color: colors.dim,
          fontFamily: 'var(--font-eva-display)',
        }"
      >
        MAGI_SYS
      </span>
    </div>

    <!-- Terminal content -->
    <div
      ref="containerRef"
      class="overflow-auto p-3"
      :style="{ maxHeight }"
    >
      <div
        v-for="(line, idx) in renderedLines"
        :key="idx"
        class="flex text-[12px] leading-relaxed whitespace-pre-wrap break-all"
      >
        <span
          v-if="showLineNumbers"
          class="select-none mr-3 text-right shrink-0"
          :style="{
            color: colors.dim,
            minWidth: '2.5em',
          }"
        >
          {{ String(idx + 1).padStart(3, "0") }}
        </span>
        <span
          v-if="prompt"
          class="shrink-0 mr-1"
          :style="{ color: colors.dim }"
        >
          {{ prompt }}
        </span>
        <span :style="{ color: colors.main, textShadow: colors.glow }">
          {{ line }}
          <span
            v-if="showCursor && isTyping && idx === renderedLines.length - 1"
            class="terminal-cursor"
            :style="{ borderColor: colors.main }"
          />
        </span>
      </div>

      <!-- Resting cursor when not typing -->
      <div
        v-if="showCursor && !isTyping && renderedLines.length > 0"
        class="flex text-[12px] leading-relaxed"
      >
        <span
          v-if="showLineNumbers"
          class="select-none mr-3 text-right shrink-0"
          :style="{
            color: colors.dim,
            minWidth: '2.5em',
          }"
        >
          &nbsp;
        </span>
        <span
          v-if="prompt"
          class="shrink-0 mr-1"
          :style="{ color: colors.dim }"
        >
          {{ prompt }}
        </span>
        <span
          class="terminal-cursor"
          :style="{ borderColor: colors.main }"
        />
      </div>
    </div>

    <!-- Status bar -->
    <div
      class="flex items-center justify-between px-3 py-1.5 border-t text-[10px] uppercase tracking-wider"
      :style="{
        borderColor: colors.dim,
        color: colors.dim,
        fontFamily: 'var(--font-eva-display)',
      }"
    >
      <span>LINES: {{ renderedLines.length }}</span>
      <span
        :style="{ color: isTyping ? colors.main : colors.dim }"
      >
        {{ statusText }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.terminal-cursor {
  display: inline-block;
  width: 8px;
  height: 14px;
  border-right: 2px solid currentColor;
  animation: cursor-blink 1s step-end infinite;
  vertical-align: text-bottom;
}

@keyframes cursor-blink {
  0%, 49% {
    opacity: 1;
  }
  50%, 100% {
    opacity: 0;
  }
}
</style>
