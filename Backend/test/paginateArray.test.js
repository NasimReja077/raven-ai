import assert from "node:assert/strict";
import { test } from "node:test";
import { paginateArray } from "../src/utils/paginateArray.js";

test("paginates results into 12-item pages with correct metadata", () => {
  const results = Array.from({ length: 25 }, (_, index) => index + 1);
  const firstPage = paginateArray(results, 1, 12);

  assert.deepEqual(firstPage.items, results.slice(0, 12));
  assert.deepEqual(firstPage.pagination, {
    total: 25,
    page: 1,
    limit: 12,
    totalPages: 3,
    hasMore: true,
  });
});

test("reports the final partial page without a next page", () => {
  const results = Array.from({ length: 25 }, (_, index) => index + 1);
  const lastPage = paginateArray(results, 3, 12);

  assert.deepEqual(lastPage.items, [25]);
  assert.equal(lastPage.pagination.hasMore, false);
});
