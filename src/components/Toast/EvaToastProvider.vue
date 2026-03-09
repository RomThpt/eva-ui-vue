<script setup lang="ts">
import { ref, provide } from "vue";
import EvaToastContainer from "./EvaToastContainer.vue";
import {
  TOAST_INJECTION_KEY,
  type Toast,
  type AddToastPayload,
  type ToastContext,
} from "./useToast";

const toasts = ref<Toast[]>([]);

let counter = 0;

function generateId(): string {
  counter++;
  return `toast-${Date.now()}-${counter}`;
}

function addToast(payload: AddToastPayload) {
  const toast: Toast = {
    id: generateId(),
    message: payload.message,
    variant: payload.variant,
    duration: payload.duration ?? 3000,
  };
  toasts.value = [...toasts.value, toast];
}

function removeToast(id: string) {
  toasts.value = toasts.value.filter((t) => t.id !== id);
}

const context: ToastContext = {
  toasts,
  addToast,
  removeToast,
};

provide(TOAST_INJECTION_KEY, context);
</script>

<template>
  <slot />
  <EvaToastContainer />
</template>
