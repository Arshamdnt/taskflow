import { renderHook, act } from "@testing-library/react";
import { useLocalStorage } from "./useLocalStorage";

describe("useLocalStorage", () => {
  beforeEach(() => localStorage.clear());

  it("falls back to the initial value", () => {
    const { result } = renderHook(() => useLocalStorage("k", 5));
    expect(result.current[0]).toBe(5);
  });

  it("persists updates and restores them", () => {
    const first = renderHook(() => useLocalStorage("k", 0));
    act(() => first.result.current[1](42));
    expect(JSON.parse(localStorage.getItem("k"))).toBe(42);
    const second = renderHook(() => useLocalStorage("k", 0));
    expect(second.result.current[0]).toBe(42);
  });

  it("survives corrupted storage", () => {
    localStorage.setItem("k", "{oops");
    const { result } = renderHook(() => useLocalStorage("k", "safe"));
    expect(result.current[0]).toBe("safe");
  });
});
