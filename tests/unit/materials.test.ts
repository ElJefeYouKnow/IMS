import { describe, expect, it } from "vitest";
import { roundQty, normalizeJobMaterialRow } from "../../src/materials";

describe("material quantities", () => {
  it.each([
    [1.237, 1.24],
    ["2.50", 2.5],
    [undefined, 0],
    [Infinity, 0],
    ["invalid", 0],
  ])("rounds %s", (value, expected) => {
    expect(roundQty(value)).toBe(expected);
  });
  it.each([
    [0, 0, 0, 10, "not_ordered"],
    [3, 0, 0, 7, "partially_ordered"],
    [10, 0, 0, 0, "ordered"],
    [4, 2, 0, 4, "partially_received"],
    [0, 0, 10, 10, "ready"],
    [5, 5, 0, 0, "ready"],
    [12, 0, 0, 0, "ordered"],
  ])(
    "ordered %i, allocated %i, received %i",
    (qtyOrdered, qtyAllocated, qtyReceived, outstandingQty, status) => {
      expect(
        normalizeJobMaterialRow({
          qtyRequired: 10,
          qtyOrdered,
          qtyAllocated,
          qtyReceived,
        }),
      ).toMatchObject({ outstandingQty, status });
    },
  );
  it("normalizes PostgreSQL field names and decimal strings", () => {
    expect(
      normalizeJobMaterialRow({
        qtyrequired: "1.2",
        qtyordered: "0.3",
        qtyallocated: "0.1",
      }).outstandingQty,
    ).toBe(0.8);
  });
});
