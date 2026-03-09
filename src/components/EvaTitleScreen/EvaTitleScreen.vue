<script setup lang="ts">
import { computed } from "vue";
import { motion } from "motion-v";

type Alignment = "center" | "split" | "random";

interface EvaTitleScreenProps {
  title: string;
  subtitle?: string;
  align?: Alignment;
  class?: string;
}

const props = withDefaults(defineProps<EvaTitleScreenProps>(), {
  align: "center",
  class: "",
});

function getDeterministicOffset(charCode: number, index: number): { x: number; y: number } {
  const seed = charCode * 17 + index * 31;
  const x = ((seed * 37) % 80) + 10;
  const y = ((seed * 53) % 70) + 15;
  return { x, y };
}

const titleChars = computed(() =>
  props.title.split("").map((char, i) => ({
    char,
    offset: getDeterministicOffset(char.charCodeAt(0), i),
    delay: i * 0.08,
  }))
);

const subtitleChars = computed(() =>
  (props.subtitle ?? "").split("").map((char, i) => ({
    char,
    offset: getDeterministicOffset(char.charCodeAt(0), i + 100),
    delay: (props.title.length + i) * 0.06,
  }))
);
</script>

<template>
  <!-- Center layout -->
  <div
    v-if="props.align === 'center'"
    :class="[
      'relative w-full h-screen bg-eva-black flex flex-col items-center justify-center overflow-hidden',
      props.class,
    ]"
  >
    <motion.div
      :initial="{ opacity: 0, y: 30 }"
      :animate="{ opacity: 1, y: 0 }"
      :transition="{ duration: 1, ease: 'easeOut' }"
      class="text-center"
    >
      <h1
        class="text-eva-white text-6xl md:text-8xl lg:text-9xl font-bold tracking-[0.1em] uppercase"
        :style="{ fontFamily: 'var(--font-eva-title)' }"
      >
        {{ props.title }}
      </h1>
    </motion.div>
    <motion.div
      v-if="props.subtitle"
      :initial="{ opacity: 0, y: 20 }"
      :animate="{ opacity: 0.6, y: 0 }"
      :transition="{ duration: 1, ease: 'easeOut', delay: 0.4 }"
      class="mt-4"
    >
      <p
        class="text-eva-white text-lg md:text-2xl tracking-[0.3em] uppercase"
        :style="{ fontFamily: 'var(--font-eva-mono)' }"
      >
        {{ props.subtitle }}
      </p>
    </motion.div>
  </div>

  <!-- Split layout -->
  <div
    v-else-if="props.align === 'split'"
    :class="[
      'relative w-full h-screen bg-eva-black flex flex-col justify-between overflow-hidden p-12',
      props.class,
    ]"
  >
    <motion.div
      :initial="{ opacity: 0, x: -50 }"
      :animate="{ opacity: 1, x: 0 }"
      :transition="{ duration: 0.8, ease: 'easeOut' }"
      class="self-start"
    >
      <h1
        class="text-eva-white text-5xl md:text-7xl lg:text-8xl font-bold tracking-[0.1em] uppercase"
        :style="{ fontFamily: 'var(--font-eva-title)' }"
      >
        {{ props.title }}
      </h1>
    </motion.div>
    <motion.div
      v-if="props.subtitle"
      :initial="{ opacity: 0, x: 50 }"
      :animate="{ opacity: 0.6, x: 0 }"
      :transition="{ duration: 0.8, ease: 'easeOut', delay: 0.3 }"
      class="self-end"
    >
      <p
        class="text-eva-white text-lg md:text-2xl tracking-[0.3em] uppercase"
        :style="{ fontFamily: 'var(--font-eva-mono)' }"
      >
        {{ props.subtitle }}
      </p>
    </motion.div>
  </div>

  <!-- Random layout -->
  <div
    v-else
    :class="[
      'relative w-full h-screen bg-eva-black overflow-hidden',
      props.class,
    ]"
  >
    <motion.span
      v-for="(item, i) in titleChars"
      :key="`title-${i}`"
      :initial="{ opacity: 0, scale: 0 }"
      :animate="{ opacity: 1, scale: 1 }"
      :transition="{ duration: 0.5, delay: item.delay, ease: 'easeOut' }"
      class="absolute text-eva-white text-4xl md:text-6xl font-bold"
      :style="{
        left: `${item.offset.x}%`,
        top: `${item.offset.y}%`,
        fontFamily: 'var(--font-eva-title)',
      }"
    >
      {{ item.char }}
    </motion.span>
    <motion.span
      v-for="(item, i) in subtitleChars"
      :key="`sub-${i}`"
      :initial="{ opacity: 0, scale: 0 }"
      :animate="{ opacity: 0.5, scale: 1 }"
      :transition="{ duration: 0.4, delay: item.delay, ease: 'easeOut' }"
      class="absolute text-eva-white text-lg md:text-2xl"
      :style="{
        left: `${item.offset.x}%`,
        top: `${item.offset.y}%`,
        fontFamily: 'var(--font-eva-mono)',
      }"
    >
      {{ item.char }}
    </motion.span>
  </div>
</template>
