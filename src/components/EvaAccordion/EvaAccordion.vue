<script setup lang="ts">
import { provide, reactive, type InjectionKey } from "vue";

interface EvaAccordionProps {
  multiple?: boolean;
  defaultOpen?: string[];
  class?: string;
}

const props = withDefaults(defineProps<EvaAccordionProps>(), {
  multiple: false,
  defaultOpen: () => [],
  class: "",
});

export interface AccordionContext {
  openIds: Set<string>;
  toggle: (id: string) => void;
}

export const accordionKey: InjectionKey<AccordionContext> = Symbol("eva-accordion");

const openIds = reactive(new Set<string>(props.defaultOpen));

function toggle(id: string) {
  if (openIds.has(id)) {
    openIds.delete(id);
  } else {
    if (!props.multiple) {
      openIds.clear();
    }
    openIds.add(id);
  }
}

provide(accordionKey, { openIds, toggle });
</script>

<template>
  <div
    :class="['flex flex-col border border-eva-mid-gray/30', props.class]"
    :style="{ fontFamily: 'var(--font-eva-mono)' }"
  >
    <slot />
  </div>
</template>
