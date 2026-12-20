import { act, renderHook } from "@testing-library/react";
import { useSelection } from "./useSelection";

describe("useSelection()", () => {
  it("toggles one row on and off", () => {
    const { result } = renderHook(() => useSelection());
    act(() => result.current.toggle("a"));
    expect(result.current.selected.has("a")).toBe(true);
    act(() => result.current.toggle("a"));
    expect(result.current.selected.has("a")).toBe(false);
  });

  it("ticks and unticks several rows", () => {
    const { result } = renderHook(() => useSelection());
    act(() => result.current.setMany(["a", "b", "c"], true));
    expect([...result.current.selected]).toEqual(["a", "b", "c"]);
    act(() => result.current.setMany(["a", "b"], false));
    expect([...result.current.selected]).toEqual(["c"]);
  });

  it("clears everything", () => {
    const { result } = renderHook(() => useSelection());
    act(() => result.current.setMany(["a", "b"], true));
    act(() => result.current.clear());
    expect(result.current.selected.size).toBe(0);
  });
});
