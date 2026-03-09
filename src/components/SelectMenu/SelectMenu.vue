<script setup lang="ts">
import { ref, computed } from "vue";

interface SelectMenuOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectMenuProps {
  label?: string;
  options: SelectMenuOption[];
  color?: "orange" | "green" | "cyan";
  size?: "sm" | "md" | "lg";
  placeholder?: string;
  error?: string;
  wrapperClass?: string;
  class?: string;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  id?: string;
}

const props = withDefaults(defineProps<SelectMenuProps>(), {
  color: "orange",
  size: "md",
  placeholder: "SELECT...",
  wrapperClass: "",
  class: "",
});

const model = defineModel<string>();

defineEmits<{
  focus: [event: FocusEvent];
  blur: [event: FocusEvent];
}>();

const selectRef = ref<HTMLSelectElement | null>(null);

defineExpose({
  select: selectRef,
  focus: () => selectRef.value?.focus(),
  blur: () => selectRef.value?.blur(),
});

const focused = ref(false);

const colorMap: Record<string, { text: string; border: string }> = {
  orange: { text: "text-eva-orange", border: "border-eva-orange" },
  green: { text: "text-eva-green", border: "border-eva-green" },
  cyan: { text: "text-eva-cyan", border: "border-eva-cyan" },
};

const sizeMap: Record<string, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-5 py-3 text-base",
};

const c = computed(() => colorMap[props.color]);

const selectClasses = computed(() => {
  return [
    "w-full appearance-none bg-eva-black font-mono cursor-pointer border",
    focused.value ? `border-2 ${c.value.border}` : "border border-eva-mid-gray",
    props.error ? "border-eva-red" : "",
    c.value.text,
    sizeMap[props.size],
    "pr-8 outline-none transition-all duration-100",
    props.class,
  ]
    .filter(Boolean)
    .join(" ");
});

const leftAngleClasses = computed(() => [
  "text-lg font-mono mr-1 transition-all duration-100",
  focused.value ? `${c.value.text} opacity-100` : "opacity-0",
].join(" "));

const rightAngleClasses = computed(() => [
  "text-lg font-mono ml-1 transition-all duration-100",
  focused.value ? `${c.value.text} opacity-100` : "opacity-0",
].join(" "));

function onFocus(event: FocusEvent) {
  focused.value = true;
}

function onBlur(event: FocusEvent) {
  focused.value = false;
}
</script>

<template>
  <div :class="['flex flex-col gap-1.5', props.wrapperClass]">
    <label
      v-if="props.label"
      :class="['text-xs uppercase tracking-[0.2em] font-bold', c.text]"
      :style="{ fontFamily: 'var(--font-eva-display)' }"
    >
      <span class="opacity-50 mr-1">//</span>{{ props.label }}
    </label>
    <div class="relative flex items-center">
      <span :class="leftAngleClasses">&lt;</span>
      <div class="relative flex-1">
        <select
          ref="selectRef"
          v-model="model"
          :class="selectClasses"
          :style="{ fontFamily: 'var(--font-eva-mono)' }"
          :disabled="props.disabled"
          :required="props.required"
          :name="props.name"
          :id="props.id"
          @focus="onFocus($event); $emit('focus', $event)"
          @blur="onBlur($event); $emit('blur', $event)"
        >
          <option
            v-if="props.placeholder"
            value=""
            disabled
          >
            {{ props.placeholder }}
          </option>
          <option
            v-for="opt in props.options"
            :key="opt.value"
            :value="opt.value"
            :disabled="opt.disabled"
          >
            {{ opt.label }}
          </option>
        </select>
        <div
          :class="['absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none', c.text]"
        >
          <svg
            width="10"
            height="6"
            viewBox="0 0 10 6"
            fill="currentColor"
          >
            <path d="M0 0L5 6L10 0H0Z" />
          </svg>
        </div>
      </div>
      <span :class="rightAngleClasses">&gt;</span>
    </div>
    <span
      v-if="props.error"
      class="text-xs text-eva-red font-mono"
    >
      <span class="text-[10px]">!</span> {{ props.error }}
    </span>
  </div>
</template>
