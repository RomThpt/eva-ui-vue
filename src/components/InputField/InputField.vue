<script setup lang="ts">
import { ref, computed, type InputHTMLAttributes } from "vue";

interface InputFieldProps {
  label?: string;
  color?: "orange" | "green" | "cyan";
  size?: "sm" | "md" | "lg";
  error?: string;
  hint?: string;
  wrapperClass?: string;
  class?: string;
  placeholder?: string;
  disabled?: boolean;
  readonly?: boolean;
  name?: string;
  id?: string;
  type?: InputHTMLAttributes["type"];
  autocomplete?: string;
  maxlength?: number;
  minlength?: number;
  min?: number | string;
  max?: number | string;
  step?: number | string;
  pattern?: string;
  required?: boolean;
  autofocus?: boolean;
}

const props = withDefaults(defineProps<InputFieldProps>(), {
  color: "orange",
  size: "md",
  wrapperClass: "",
  class: "",
});

const model = defineModel<string | number>();

defineEmits<{
  focus: [event: FocusEvent];
  blur: [event: FocusEvent];
}>();

const inputRef = ref<HTMLInputElement | null>(null);

defineExpose({
  input: inputRef,
  focus: () => inputRef.value?.focus(),
  blur: () => inputRef.value?.blur(),
});

const focused = ref(false);

const colorMap: Record<
  string,
  { text: string; border: string; focusBorder: string; label: string }
> = {
  orange: {
    text: "text-eva-orange",
    border: "border-eva-orange",
    focusBorder: "focus:border-eva-orange",
    label: "text-eva-orange",
  },
  green: {
    text: "text-eva-green",
    border: "border-eva-green",
    focusBorder: "focus:border-eva-green",
    label: "text-eva-green",
  },
  cyan: {
    text: "text-eva-cyan",
    border: "border-eva-cyan",
    focusBorder: "focus:border-eva-cyan",
    label: "text-eva-cyan",
  },
};

const sizeMap: Record<string, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-5 py-3 text-base",
};

const c = computed(() => colorMap[props.color]);

const inputClasses = computed(() => {
  return [
    "flex-1 bg-eva-black font-mono border",
    focused.value ? `border-2 ${c.value.border}` : "border border-eva-mid-gray",
    props.error ? "border-eva-red" : "",
    c.value.text,
    "placeholder:text-eva-mid-gray",
    sizeMap[props.size],
    "outline-none transition-all duration-100",
    props.class,
  ]
    .filter(Boolean)
    .join(" ");
});

const leftBracketClasses = computed(() => [
  "text-lg font-mono mr-1 transition-all duration-100",
  focused.value
    ? `${c.value.text} opacity-100 translate-x-0`
    : "opacity-0 -translate-x-2",
].join(" "));

const rightBracketClasses = computed(() => [
  "text-lg font-mono ml-1 transition-all duration-100",
  focused.value
    ? `${c.value.text} opacity-100 translate-x-0`
    : "opacity-0 translate-x-2",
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
      :class="['text-xs uppercase tracking-[0.2em] font-bold', c.label]"
      :style="{ fontFamily: 'var(--font-eva-display)' }"
    >
      <span class="opacity-50 mr-1">//</span>{{ props.label }}
    </label>
    <div class="relative flex items-center">
      <span :class="leftBracketClasses">[</span>
      <input
        ref="inputRef"
        v-model="model"
        :class="inputClasses"
        :style="{ fontFamily: 'var(--font-eva-mono)' }"
        :type="props.type"
        :placeholder="props.placeholder"
        :disabled="props.disabled"
        :readonly="props.readonly"
        :name="props.name"
        :id="props.id"
        :autocomplete="props.autocomplete"
        :maxlength="props.maxlength"
        :minlength="props.minlength"
        :min="props.min"
        :max="props.max"
        :step="props.step"
        :pattern="props.pattern"
        :required="props.required"
        :autofocus="props.autofocus"
        @focus="onFocus($event); $emit('focus', $event)"
        @blur="onBlur($event); $emit('blur', $event)"
      />
      <span :class="rightBracketClasses">]</span>
    </div>
    <span
      v-if="props.error"
      class="text-xs text-eva-red font-mono flex items-center gap-1"
    >
      <span class="text-[10px]">!</span> {{ props.error }}
    </span>
    <span
      v-if="props.hint && !props.error"
      class="text-xs text-eva-mid-gray font-mono"
    >
      {{ props.hint }}
    </span>
  </div>
</template>
