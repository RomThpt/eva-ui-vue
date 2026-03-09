import type { InjectionKey } from "vue";

export interface AccordionContext {
  openIds: Set<string>;
  toggle: (id: string) => void;
}

export const accordionKey: InjectionKey<AccordionContext> = Symbol("eva-accordion");
