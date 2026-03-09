import { inject, type InjectionKey, type Ref } from "vue";

export type ToastVariant = "info" | "success" | "warning" | "error" | "critical";

export interface Toast {
  id: string;
  message: string;
  variant: ToastVariant;
  duration: number;
}

export type AddToastPayload = Omit<Toast, "id" | "duration"> & {
  duration?: number;
};

export interface ToastContext {
  toasts: Ref<Toast[]>;
  addToast: (payload: AddToastPayload) => void;
  removeToast: (id: string) => void;
}

export const TOAST_INJECTION_KEY: InjectionKey<ToastContext> = Symbol("eva-toast");

export function useToast(): ToastContext {
  const context = inject(TOAST_INJECTION_KEY);
  if (!context) {
    throw new Error("useToast() must be used within an <EvaToastProvider>");
  }
  return context;
}
