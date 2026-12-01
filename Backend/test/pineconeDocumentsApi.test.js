import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";

process.env.PINECONE_API_KEY = "pinecone-test-key";
process.env.PINECONE_INDEX = "test-index";
process.env.PINECONE_INDEX_HOST = "test-index.svc.example.pinecone.io";
process.env.PINECONE_NAMESPACE = "test namespace";

const originalFetch = globalThis.fetch;
let fetchHandler;
globalThis.fetch = (...args) => fetchHandler(...args);

const {
  deletePineconeDocuments,
  searchPineconeDocuments,
  upsertPineconeDocuments,
} = await import("../src/config/pinecone.config.js");

after(() => {
  globalThis.fetch = originalFetch;
});

beforeEach(() => {
  fetchHandler = async () => new Response("{}", { status: 200 });
});

test("searches the documents endpoint with the required API version and vector payload", async () => {
  let request;
  fetchHandler = async (url, options) => {
    request = { url: String(url), options };
    return new Response(JSON.stringify({ matches: [] }), { status: 200 });
  };

  await searchPineconeDocuments({
    top_k: 6,
    score_by: [{ type: "dense_vector", fields: ["embedding"], values: [0.2, 0.4] }],
  });

  assert.equal(
    request.url,
    "https://test-index.svc.example.pinecone.io/namespaces/test%20namespace/documents/search",
  );
  assert.equal(new Headers(request.options.headers).get("x-pinecone-api-version"), "2026-07");
  assert.deepEqual(JSON.parse(request.options.body).score_by[0].values, [0.2, 0.4]);
});

test("upserts and deletes using document API payloads", async () => {
  const requests = [];
  fetchHandler = async (url, options) => {
    requests.push({ url: String(url), body: JSON.parse(options.body) });
    return new Response("{}", { status: 200 });
  };

  await upsertPineconeDocuments([{ _id: "chunk-1", embedding: [0.2], text: "saved text" }]);
  await deletePineconeDocuments({ itemId: { $eq: "save-1" } });

  assert.match(requests[0].url, /documents\/upsert$/);
  assert.equal(requests[0].body.documents[0]._id, "chunk-1");
  assert.match(requests[1].url, /documents\/delete$/);
  assert.deepEqual(requests[1].body.filter, { itemId: { $eq: "save-1" } });
});

test("surfaces Pinecone document API failures", async () => {
  fetchHandler = async () =>
    new Response(JSON.stringify({ error: { message: "Invalid vector field" } }), {
      status: 400,
    });

  await assert.rejects(searchPineconeDocuments({}), {
    message: "Pinecone document search failed with HTTP 400: Invalid vector field",
    statusCode: 502,
  });
});
