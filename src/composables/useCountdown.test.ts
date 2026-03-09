import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { mount } from "@vue/test-utils";
import { defineComponent } from "vue";
import { useCountdown } from "./useCountdown";

describe("useCountdown", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("counts down from initial value", () => {
    let remainingValue = 0;

    const TestComponent = defineComponent({
      setup() {
        const { remaining } = useCountdown(() => 1000, { interval: 100 });
        remainingValue = remaining.value;
        return { remaining };
      },
      render() {
        remainingValue = this.remaining;
        return null;
      },
    });

    mount(TestComponent);
    expect(remainingValue).toBe(1000);

    vi.advanceTimersByTime(100);
    expect(remainingValue).toBeLessThanOrEqual(1000);
  });

  it("calls onComplete when reaching zero", () => {
    const onComplete = vi.fn();

    const TestComponent = defineComponent({
      setup() {
        useCountdown(() => 200, { interval: 100, onComplete });
        return () => null;
      },
    });

    mount(TestComponent);
    vi.advanceTimersByTime(300);

    expect(onComplete).toHaveBeenCalledOnce();
  });
});
