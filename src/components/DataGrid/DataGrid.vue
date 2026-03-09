<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import { motion } from "motion-v";

export interface DataGridColumn {
  key: string;
  header: string;
  width?: string;
  align?: "left" | "center" | "right";
  sortable?: boolean;
  type?: "string" | "int" | "float" | "datetime" | "auto";
}

interface DataGridProps {
  columns: DataGridColumn[];
  data: Record<string, string | number>[];
  color?: "orange" | "green" | "cyan";
  autoScroll?: boolean;
  scrollSpeed?: number;
  maxHeight?: string;
  title?: string;
  showIndex?: boolean;
  pageSize?: number;
  class?: string;
}

const props = withDefaults(defineProps<DataGridProps>(), {
  color: "orange",
  autoScroll: false,
  scrollSpeed: 50,
  maxHeight: "400px",
  showIndex: false,
  pageSize: 20,
  class: "",
});

type SortDirection = "asc" | "desc" | "none";

const sortKey = ref<string | null>(null);
const sortDirection = ref<SortDirection>("none");
const currentPage = ref(0);
const isHovered = ref(false);
const scrollContainer = ref<HTMLElement | null>(null);
let scrollInterval: ReturnType<typeof setInterval> | null = null;

const COLOR_MAP: Record<string, { main: string; glow: string; dim: string; border: string }> = {
  orange: {
    main: "#FF9900",
    glow: "rgba(255, 153, 0, 0.4)",
    dim: "rgba(255, 153, 0, 0.15)",
    border: "rgba(255, 153, 0, 0.3)",
  },
  green: {
    main: "#00FF00",
    glow: "rgba(0, 255, 0, 0.4)",
    dim: "rgba(0, 255, 0, 0.15)",
    border: "rgba(0, 255, 0, 0.3)",
  },
  cyan: {
    main: "#00FFFF",
    glow: "rgba(0, 255, 255, 0.4)",
    dim: "rgba(0, 255, 255, 0.15)",
    border: "rgba(0, 255, 255, 0.3)",
  },
};

const colors = computed(() => COLOR_MAP[props.color]);

function detectType(value: string | number): "int" | "float" | "datetime" | "string" {
  if (typeof value === "number") {
    return Number.isInteger(value) ? "int" : "float";
  }
  const str = String(value);
  if (/^\d+$/.test(str)) return "int";
  if (/^\d+\.\d+$/.test(str)) return "float";
  if (!isNaN(Date.parse(str)) && str.length > 4) return "datetime";
  return "string";
}

function getColumnType(col: DataGridColumn): string {
  if (col.type && col.type !== "auto") return col.type;
  const firstRow = props.data[0];
  if (!firstRow) return "string";
  return detectType(firstRow[col.key]);
}

function compareValues(a: string | number, b: string | number, type: string): number {
  switch (type) {
    case "int":
      return Number(a) - Number(b);
    case "float":
      return parseFloat(String(a)) - parseFloat(String(b));
    case "datetime":
      return new Date(String(a)).getTime() - new Date(String(b)).getTime();
    default:
      return String(a).localeCompare(String(b));
  }
}

const sortedData = computed(() => {
  if (!sortKey.value || sortDirection.value === "none") return [...props.data];
  const col = props.columns.find((c) => c.key === sortKey.value);
  if (!col) return [...props.data];
  const type = getColumnType(col);
  const dir = sortDirection.value === "asc" ? 1 : -1;
  return [...props.data].sort((a, b) => {
    return dir * compareValues(a[sortKey.value!], b[sortKey.value!], type);
  });
});

const totalPages = computed(() => Math.max(1, Math.ceil(sortedData.value.length / props.pageSize)));

const pagedData = computed(() => {
  if (props.autoScroll) return sortedData.value;
  const start = currentPage.value * props.pageSize;
  return sortedData.value.slice(start, start + props.pageSize);
});

function handleSort(col: DataGridColumn) {
  if (!col.sortable) return;
  if (sortKey.value !== col.key) {
    sortKey.value = col.key;
    sortDirection.value = "asc";
  } else {
    const cycle: SortDirection[] = ["asc", "desc", "none"];
    const idx = cycle.indexOf(sortDirection.value);
    sortDirection.value = cycle[(idx + 1) % cycle.length];
    if (sortDirection.value === "none") sortKey.value = null;
  }
}

function getSortIndicator(col: DataGridColumn): string {
  if (!col.sortable) return "";
  if (sortKey.value !== col.key || sortDirection.value === "none") return " --";
  return sortDirection.value === "asc" ? " ^" : " v";
}

function prevPage() {
  if (currentPage.value > 0) currentPage.value--;
}

function nextPage() {
  if (currentPage.value < totalPages.value - 1) currentPage.value++;
}

function startAutoScroll() {
  if (!props.autoScroll || !scrollContainer.value) return;
  scrollInterval = setInterval(() => {
    if (isHovered.value || !scrollContainer.value) return;
    scrollContainer.value.scrollTop += 1;
    if (
      scrollContainer.value.scrollTop >=
      scrollContainer.value.scrollHeight - scrollContainer.value.clientHeight
    ) {
      scrollContainer.value.scrollTop = 0;
    }
  }, props.scrollSpeed);
}

function stopAutoScroll() {
  if (scrollInterval) {
    clearInterval(scrollInterval);
    scrollInterval = null;
  }
}

watch(() => props.autoScroll, (val) => {
  if (val) startAutoScroll();
  else stopAutoScroll();
});

onMounted(() => {
  if (props.autoScroll) startAutoScroll();
});

onUnmounted(() => {
  stopAutoScroll();
});

const alignClass: Record<string, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};
</script>

<template>
  <div
    :class="['relative bg-eva-black', props.class]"
    :style="{
      border: `1px solid ${colors.border}`,
      fontFamily: 'var(--font-eva-mono)',
    }"
  >
    <!-- Title bar -->
    <div
      v-if="title"
      class="flex items-center justify-between px-3 py-2 border-b"
      :style="{ borderColor: colors.border }"
    >
      <span
        class="text-xs uppercase tracking-[0.2em] font-bold"
        :style="{
          color: colors.main,
          fontFamily: 'var(--font-eva-display)',
        }"
      >
        {{ title }}
      </span>
      <span
        class="text-[10px] uppercase tracking-wider"
        :style="{ color: colors.dim }"
      >
        ENTRIES: {{ data.length }}
      </span>
    </div>

    <!-- Table container -->
    <div
      ref="scrollContainer"
      class="overflow-auto"
      :style="{ maxHeight }"
      @mouseenter="isHovered = true"
      @mouseleave="isHovered = false"
    >
      <table class="w-full border-collapse">
        <thead>
          <tr>
            <th
              v-if="showIndex"
              class="px-3 py-2 text-left text-[10px] uppercase tracking-wider font-bold sticky top-0 bg-eva-black z-10 border-b"
              :style="{
                color: colors.main,
                borderColor: colors.border,
                fontFamily: 'var(--font-eva-display)',
              }"
            >
              #
            </th>
            <th
              v-for="col in columns"
              :key="col.key"
              class="px-3 py-2 text-[10px] uppercase tracking-wider font-bold sticky top-0 bg-eva-black z-10 border-b select-none"
              :class="[
                alignClass[col.align ?? 'left'],
                col.sortable ? 'cursor-pointer hover:opacity-80' : '',
              ]"
              :style="{
                color: colors.main,
                borderColor: colors.border,
                width: col.width,
                fontFamily: 'var(--font-eva-display)',
              }"
              @click="handleSort(col)"
            >
              {{ col.header }}{{ getSortIndicator(col) }}
            </th>
          </tr>
        </thead>
        <tbody>
          <motion.tr
            v-for="(row, idx) in pagedData"
            :key="idx"
            :initial="{ opacity: 0 }"
            :animate="{ opacity: 1 }"
            :transition="{ duration: 0.3, delay: idx * 0.03 }"
            class="border-b transition-colors duration-100"
            :style="{
              borderColor: colors.border,
            }"
            :class="'hover:bg-[rgba(255,255,255,0.03)]'"
          >
            <td
              v-if="showIndex"
              class="px-3 py-1.5 text-[11px]"
              :style="{ color: colors.dim }"
            >
              {{ autoScroll ? idx + 1 : currentPage * pageSize + idx + 1 }}
            </td>
            <td
              v-for="col in columns"
              :key="col.key"
              class="px-3 py-1.5 text-[11px]"
              :class="alignClass[col.align ?? 'left']"
              :style="{
                color: colors.main,
                width: col.width,
                opacity: 0.85,
              }"
            >
              {{ row[col.key] }}
            </td>
          </motion.tr>
        </tbody>
      </table>
    </div>

    <!-- Footer -->
    <div
      class="flex items-center justify-between px-3 py-2 border-t text-[10px] uppercase tracking-wider"
      :style="{
        borderColor: colors.border,
        color: colors.dim,
        fontFamily: 'var(--font-eva-display)',
      }"
    >
      <span>ROWS: {{ sortedData.length }}</span>

      <div v-if="!autoScroll" class="flex items-center gap-3">
        <button
          class="px-2 py-0.5 border bg-transparent cursor-pointer uppercase tracking-wider text-[10px] font-bold transition-opacity duration-100 disabled:opacity-30 disabled:cursor-not-allowed"
          :style="{
            color: colors.main,
            borderColor: colors.border,
            fontFamily: 'var(--font-eva-display)',
          }"
          :disabled="currentPage === 0"
          @click="prevPage"
        >
          PREV
        </button>
        <span :style="{ color: colors.main }">
          {{ currentPage + 1 }}/{{ totalPages }}
        </span>
        <button
          class="px-2 py-0.5 border bg-transparent cursor-pointer uppercase tracking-wider text-[10px] font-bold transition-opacity duration-100 disabled:opacity-30 disabled:cursor-not-allowed"
          :style="{
            color: colors.main,
            borderColor: colors.border,
            fontFamily: 'var(--font-eva-display)',
          }"
          :disabled="currentPage >= totalPages - 1"
          @click="nextPage"
        >
          NEXT
        </button>
      </div>
    </div>
  </div>
</template>
