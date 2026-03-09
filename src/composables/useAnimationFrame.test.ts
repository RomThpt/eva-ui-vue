import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { mount } from "@vue/test-utils";
import { defineComponent, ref } from "vue";
import { useAnimationFrame } from "./useAnimationFrame";

describe("useAnimationFrame", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("calls callback on each animation frame", () => {
    const callback = vi.fn();
    let rafCallbacks: ((t: number) => void)[] = [];

    vi.stubGlobal("requestAnimationFrame", (cb: (t: number) => void) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.stubGlobal("cancelAnimationFrame", vi.fn());

    const TestComponent = defineComponent({
      setup() {
        useAnimationFrame(callback);
        return () => null;
      },
    });

    mount(TestComponent);

    // Simulate two frames
    if (rafCallbacks.length > 0) rafCallbacks[0](0);
    if (rafCallbacks.length > 1) rafCallbacks[1](16);

    expect(callback).toHaveBeenCalled();
  });
});
