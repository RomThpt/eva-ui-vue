<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from "vue";

export type MagiStatus = "idle" | "computing" | "accepted" | "rejected";

export interface MagiVote {
  name: string;
  status: MagiStatus;
}

interface MagiSystemPanelProps {
  votes: MagiVote[];
  title?: string;
  class?: string;
}

const props = withDefaults(defineProps<MagiSystemPanelProps>(), {
  title: "MAGI SUPER COMPUTER SYSTEM",
  class: "",
});

const hexChars = "0123456789ABCDEF";

function randomHexLine(): string {
  let line = "";
  const length = 8 + Math.floor(Math.random() * 16);
  for (let i = 0; i < length; i++) {
    line += hexChars[Math.floor(Math.random() * 16)];
    if (i % 4 === 3 && i < length - 1) line += " ";
  }
  return line;
}

const hexDataMap = ref<Map<string, string[]>>(new Map());
const intervals = new Map<string, ReturnType<typeof setInterval>>();

function startHexScroll(name: string) {
  if (intervals.has(name)) return;
  hexDataMap.value.set(name, []);
  const id = setInterval(() => {
    const lines = hexDataMap.value.get(name) ?? [];
    const updated = [...lines, randomHexLine()].slice(-20);
    hexDataMap.value.set(name, updated);
    hexDataMap.value = new Map(hexDataMap.value);
  }, 120);
  intervals.set(name, id);
}

function stopHexScroll(name: string) {
  const id = intervals.get(name);
  if (id) {
    clearInterval(id);
    intervals.delete(name);
  }
  hexDataMap.value.delete(name);
}

watch(
  () => props.votes,
  (votes) => {
    for (const vote of votes) {
      if (vote.status === "computing") {
        startHexScroll(vote.name);
      } else {
        stopHexScroll(vote.name);
      }
    }
  },
  { immediate: true, deep: true }
);

onUnmounted(() => {
  for (const [name] of intervals) {
    stopHexScroll(name);
  }
});

const statusFooterText: Record<MagiStatus, string> = {
  idle: "STANDBY",
  computing: "PROCESSING...",
  accepted: "PROPOSAL ACCEPTED",
  rejected: "PROPOSAL REJECTED",
};

const statusDotColor = computed(() => {
  const statuses = props.votes.map((v) => v.status);
  if (statuses.includes("computing")) return "#FF9900";
  if (statuses.includes("rejected")) return "#FF0000";
  if (statuses.every((s) => s === "accepted")) return "#00FF00";
  return "#555555";
});
</script>

<template>
  <div
    :class="['relative bg-eva-black', props.class]"
    :style="{
      border: '2px solid rgba(255, 153, 0, 0.4)',
      fontFamily: 'var(--font-eva-mono)',
    }"
  >
    <!-- Title bar -->
    <div
      class="flex items-center justify-between px-3 py-2 border-b-2"
      :style="{ borderColor: 'rgba(255, 153, 0, 0.4)' }"
    >
      <div class="flex items-center gap-2">
        <span
          class="w-2 h-2 inline-block"
          :style="{ backgroundColor: statusDotColor }"
        />
        <span
          class="text-xs uppercase tracking-[0.2em] font-bold text-eva-orange"
          :style="{ fontFamily: 'var(--font-eva-display)' }"
        >
          {{ title }}
        </span>
      </div>
      <div class="flex items-center gap-1">
        <span class="w-1.5 h-1.5 bg-eva-green inline-block" />
        <span class="w-1.5 h-1.5 bg-eva-orange inline-block" />
        <span class="w-1.5 h-1.5 bg-eva-red inline-block" />
      </div>
    </div>

    <!-- 3-column grid -->
    <div class="grid grid-cols-3">
      <div
        v-for="(vote, idx) in votes"
        :key="vote.name"
        class="flex flex-col min-h-[200px]"
        :style="{
          borderRight: idx < votes.length - 1 ? '2px solid rgba(255, 153, 0, 0.4)' : 'none',
        }"
      >
        <!-- Column header -->
        <div
          class="px-2 py-1.5 border-b-2 text-center text-[10px] uppercase tracking-[0.2em] font-bold text-eva-orange"
          :style="{
            borderColor: 'rgba(255, 153, 0, 0.4)',
            fontFamily: 'var(--font-eva-display)',
          }"
        >
          {{ vote.name }}
        </div>

        <!-- Column body -->
        <div class="flex-1 relative overflow-hidden">
          <!-- IDLE -->
          <div
            v-if="vote.status === 'idle'"
            class="flex items-center justify-center h-full text-eva-mid-gray text-xs uppercase tracking-[0.2em]"
            :style="{ fontFamily: 'var(--font-eva-display)' }"
          >
            STANDBY
          </div>

          <!-- COMPUTING -->
          <div
            v-else-if="vote.status === 'computing'"
            class="h-full overflow-hidden p-2"
          >
            <div
              v-for="(line, lineIdx) in hexDataMap.get(vote.name) ?? []"
              :key="lineIdx"
              class="text-[9px] leading-tight text-eva-green whitespace-nowrap overflow-hidden"
              :style="{ opacity: 0.4 + (lineIdx / 20) * 0.6 }"
            >
              {{ line }}
            </div>
          </div>

          <!-- ACCEPTED -->
          <div
            v-else-if="vote.status === 'accepted'"
            class="flex items-center justify-center h-full"
            :style="{ backgroundColor: 'rgba(255, 153, 0, 0.15)' }"
          >
            <span
              class="text-lg uppercase tracking-[0.3em] font-bold text-eva-orange"
              :style="{
                fontFamily: 'var(--font-eva-display)',
                textShadow: '0 0 8px rgba(255, 153, 0, 0.6)',
              }"
            >
              ACCEPTED
            </span>
          </div>

          <!-- REJECTED -->
          <div
            v-else-if="vote.status === 'rejected'"
            class="flex items-center justify-center h-full"
            :style="{ backgroundColor: 'rgba(255, 0, 0, 0.15)' }"
          >
            <span
              class="text-lg uppercase tracking-[0.3em] font-bold text-eva-red magi-blink"
              :style="{
                fontFamily: 'var(--font-eva-display)',
                textShadow: '0 0 8px rgba(255, 0, 0, 0.6)',
              }"
            >
              REJECTED
            </span>
          </div>
        </div>

        <!-- Column footer -->
        <div
          class="px-2 py-1.5 border-t-2 text-center text-[9px] uppercase tracking-wider"
          :style="{
            borderColor: 'rgba(255, 153, 0, 0.4)',
            color:
              vote.status === 'accepted'
                ? '#FF9900'
                : vote.status === 'rejected'
                  ? '#FF0000'
                  : '#555555',
            fontFamily: 'var(--font-eva-display)',
          }"
        >
          {{ statusFooterText[vote.status] }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.magi-blink {
  animation: eva-blink-hard 1s step-end infinite;
}

@keyframes eva-blink-hard {
  0%, 49% {
    opacity: 1;
  }
  50%, 100% {
    opacity: 0;
  }
}
</style>
