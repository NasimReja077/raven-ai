import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";

process.env.PINECONE_API_KEY = "pinecone-test-key";
process.env.PINECONE_INDEX = "test-index";
process.env.PINECONE_INDEX_HOST = "test-index.svc.example.pinecone.io";
process.env.PINECONE_EMBEDDING_FIELD = "embedding";
process.env.PINECONE_TEXT_FIELD = "content";

const originalFetch = globalThis.fetch;
const requests = [];
let responses = [];
globalThis.fetch = async (url, options) => {
  requests.push({ url: String(url), body: JSON.parse(options.body) });
  return responses.shift();
};

const { searchVaultDocuments } = await import("../src/services/chat.service.js");

after(() => {
  globalThis.fetch = originalFetch;
});

beforeEach(() => {
  requests.length = 0;
  responses = [
    new Response(JSON.stringify({ error: { message: "Dense vector field not found" } }), {
      status: 400,
    }),
    new Response(JSON.stringify({ matches: [{ _id: "chunk-1", _score: 2.4 }] }), {
      status: 200,
    }),
  ];
});

test("retries a rejected dense search with Pinecone document text search", async () => {
  const result = await searchVaultDocuments({
    userId: "user-1",
    question: "What did I save about attention?",
    embedding: [0.1, 0.2],
    limit: 6,
  });

  assert.equal(result.matches.length, 1);
  assert.equal(requests.length, 2);
  assert.deepEqual(requests[0].body.include_fields, ["*"]);
  assert.deepEqual(requests[1].body.score_by, [{
    type: "text",
    fields: ["content"],
    query: "What did I save about attention?",
  }]);
  assert.deepEqual(requests[1].body.filter, { userId: { $eq: "user-1" } });
});

test("retries with the index embedding model if BM25 is unsupported", async () => {
  responses = [
    new Response(JSON.stringify({ error: { message: "Dense field not found" } }), {
      status: 400,
    }),
    new Response(JSON.stringify({ error: { message: "Text field is not searchable" } }), {
      status: 400,
    }),
    new Response(JSON.stringify({ matches: [] }), { status: 200 }),
  ];

  await searchVaultDocuments({
    userId: "user-1",
    question: "What did I save about attention?",
    embedding: [0.1, 0.2],
    limit: 6,
  });

  assert.equal(requests.length, 3);
  assert.deepEqual(requests[2].body.score_by, [{
    type: "embed",
    fields: ["content"],
    query: "What did I save about attention?",
  }]);
});
