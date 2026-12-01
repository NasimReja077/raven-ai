import assert from "node:assert/strict";
import mongoose from "mongoose";
import { test } from "node:test";
import { answerFromVault } from "../src/services/chat.service.js";

const user = { _id: new mongoose.Types.ObjectId(), username: "Raven user" };

test("rejects questions shorter than three characters", async () => {
  await assert.rejects(
    answerFromVault({ user, question: "AI" }),
    { statusCode: 400, message: "Question must be at least 3 characters long" }
  );
});

test("rejects invalid result limits before retrieval", async () => {
  await assert.rejects(
    answerFromVault({ user, question: "What did I save?", limit: 9 }),
    { statusCode: 400, message: "limit must be an integer between 1 and 8" }
  );
});

test("rejects questions over 500 characters", async () => {
  await assert.rejects(
    answerFromVault({ user, question: "a".repeat(501) }),
    { statusCode: 400, message: "Question cannot exceed 500 characters" }
  );
});
