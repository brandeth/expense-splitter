import { describe, expect, it } from "vitest";
import { allocate, splitEvenly } from "./allocate";

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

describe("splitEvenly", () => {
  it("gives leftover units to the first parts", () => {
    expect(splitEvenly(10000, 3)).toEqual([3334, 3333, 3333]);
    expect(splitEvenly(2450, 4)).toEqual([613, 613, 612, 612]);
    expect(splitEvenly(14237, 3)).toEqual([4746, 4746, 4745]);
    expect(splitEvenly(3499, 5)).toEqual([700, 700, 700, 700, 699]);
    expect(splitEvenly(4850, 4)).toEqual([1213, 1213, 1212, 1212]);
  });
});

describe("allocate", () => {
  it("always sums to the total", () => {
    for (const total of [0, 1, 7, 999, 123457]) {
      for (const weights of [[1], [1, 1, 1], [2, 2, 1, 1], [30, 20, 30, 20], [0, 5, 0, 3], [1, 999999]]) {
        expect(sum(allocate(total, weights))).toBe(total);
      }
    }
  });

  it("gives leftovers to the largest remainders, ties by order", () => {
    // 100 by 1:1:1 -> 33.33 each, one leftover to the first.
    expect(allocate(100, [1, 1, 1])).toEqual([34, 33, 33]);
    // 10 by 1:2 -> 3.33 and 6.67: the leftover goes to the larger remainder.
    expect(allocate(10, [1, 2])).toEqual([3, 7]);
  });

  it("gives zero-weight parts nothing", () => {
    expect(allocate(6540, [0, 1, 1, 1, 1])).toEqual([0, 1635, 1635, 1635, 1635]);
  });

  it("rejects invalid input", () => {
    expect(() => allocate(-1, [1])).toThrow(RangeError);
    expect(() => allocate(1.5, [1])).toThrow(RangeError);
    expect(() => allocate(100, [1.5])).toThrow(RangeError);
    expect(() => allocate(100, [0, 0])).toThrow(RangeError);
    expect(allocate(0, [0, 0])).toEqual([0, 0]);
  });
});
