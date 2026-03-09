import { describe, it, expect, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { defineComponent, ref, nextTick } from "vue";
import { useResizeObserver } from "./useResizeObserver";

describe("useResizeObserver", () => {
  it("initializes with zero dimensions", () => {
    const TestComponent = defineComponent({
      setup() {
        const target = ref<HTMLElement | null>(null);
        const { width, height } = useResizeObserver(target);
        return { width, height };
      },
      template: "<div></div>",
    });

    const wrapper = mount(TestComponent);
    expect(wrapper.vm.width).toBe(0);
    expect(wrapper.vm.height).toBe(0);
  });
});
