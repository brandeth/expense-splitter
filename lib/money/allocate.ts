/**
 * Splits an integer total into integer parts proportional to `weights`, so the
 * parts always add up to the total exactly.
 *
 * Rounding rule (the project's leftover-cent rule): every part gets the floor
 * of its exact share; the leftover units then go one at a time to the parts
 * with the largest fractional remainder, ties going to the earliest index.
 * Callers pass weights in group member order, so for equal weights the
 * leftovers go to the first members: allocate(2450, [1, 1, 1, 1]) ->
 * [613, 613, 612, 612].
 *
 * Weights must be non-negative safe integers (scale decimal percentages or
 * shares first). BigInt keeps total * weight exact for any realistic amount.
 */
export function allocate(total: number, weights: readonly number[]): number[] {
  if (!Number.isSafeInteger(total) || total < 0) {
    throw new RangeError(`allocate: total must be a non-negative integer, got ${total}`);
  }
  for (const weight of weights) {
    if (!Number.isSafeInteger(weight) || weight < 0) {
      throw new RangeError(`allocate: weights must be non-negative integers, got ${weight}`);
    }
  }

  const weightSum = weights.reduce((sum, weight) => sum + BigInt(weight), BigInt(0));
  if (weightSum === BigInt(0)) {
    if (total === 0) return weights.map(() => 0);
    throw new RangeError("allocate: at least one weight must be positive");
  }

  const bigTotal = BigInt(total);
  const parts = weights.map((weight) => {
    const exact = bigTotal * BigInt(weight);
    return { floor: exact / weightSum, remainder: exact % weightSum };
  });

  let leftover = bigTotal - parts.reduce((sum, part) => sum + part.floor, BigInt(0));
  const order = parts
    .map((part, index) => ({ index, remainder: part.remainder }))
    .filter((part) => part.remainder > BigInt(0))
    .sort((a, b) => (a.remainder === b.remainder ? a.index - b.index : a.remainder > b.remainder ? -1 : 1));

  const result = parts.map((part) => part.floor);
  for (const { index } of order) {
    if (leftover === BigInt(0)) break;
    result[index] += BigInt(1);
    leftover -= BigInt(1);
  }

  return result.map(Number);
}

/** Splits a total into `count` near-equal parts, leftovers to the first parts. */
export function splitEvenly(total: number, count: number): number[] {
  return allocate(total, Array.from({ length: count }, () => 1));
}
