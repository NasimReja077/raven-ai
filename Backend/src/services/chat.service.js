import mongoose from "mongoose";
import {
  pineconeDocumentFields,
  searchPineconeDocuments,
} from "../config/pinecone.config.js";
import { SaveItem } from "../models/SaveItem.models.js";
import { generateEmbedding, generateRAGAnswer } from "./ai.service.js";
import ApiError from "../utils/ApiError.js";

const MIN_SCORE = 0.35;
const MAX_LIMIT = 8;
const NO_MATCH_ANSWER = "I couldn't find an answer to that in your saved knowledge.";

export const searchVaultDocuments = async ({ userId, question, embedding, limit }) => {
  const fields = pineconeDocumentFields;
  const searchOptions = {
    top_k: limit,
    filter: { [fields.userId]: { $eq: userId } },
    include_fields: ["*"],
  };

  try {
    return await searchPineconeDocuments({
      ...searchOptions,
      score_by: [{
        type: "dense_vector",
        fields: [fields.embedding],
        values: embedding,
      }],
    });
  } catch (error) {
    if (error.pineconeStatus !== 400) throw error;

    console.warn(
      "Pinecone rejected dense-vector chat search; retrying with text search:",
      error.message,
    );
    try {
      return await searchPineconeDocuments({
        ...searchOptions,
        score_by: [{
          type: "text",
          fields: [fields.text],
          query: question,
        }],
      });
    } catch (textSearchError) {
      if (textSearchError.pineconeStatus !== 400) throw textSearchError;

      console.warn(
        "Pinecone rejected full-text chat search; retrying with its configured embedding:",
        textSearchError.message,
      );
      return searchPineconeDocuments({
        ...searchOptions,
        score_by: [{
          type: "embed",
          fields: [fields.text],
          query: question,
        }],
      });
    }
  }
};

export const answerFromVault = async ({
  user,
  question,
  limit = 6,
}) => {
  if (typeof question !== "string" || question.trim().length < 3) {
    throw new ApiError(400, "Question must be at least 3 characters long");
  }
  const normalizedQuestion = question.trim();
  if (normalizedQuestion.length > 500) {
    throw new ApiError(400, "Question cannot exceed 500 characters");
  }

  const resultLimit = Number(limit);
  if (!Number.isInteger(resultLimit) || resultLimit < 1 || resultLimit > MAX_LIMIT) {
    throw new ApiError(400, `limit must be an integer between 1 and ${MAX_LIMIT}`);
  }
  const userId = user._id.toString();
  const vaultCount = await SaveItem.countDocuments({
    user: user._id,
    isArchived: false,
  });
  if (vaultCount === 0) {
    return {
      answer: "Save something first so I have knowledge to search.",
      sources: [],
      provider: null,
      emptyVault: true,
    };
  }

  const queryEmbedding = await generateEmbedding(normalizedQuestion);
  if (!queryEmbedding) {
    throw new ApiError(503, "Unable to create a search embedding for this question");
  }

  const fields = pineconeDocumentFields;
  const queryResponse = await searchVaultDocuments({
    userId,
    question: normalizedQuestion,
    embedding: queryEmbedding,
    limit: Math.min(resultLimit * 10, 100),
  });

  const matches = (queryResponse.matches || []).map((match) => {
    const document = match.fields || match;
    return {
      itemId: document[fields.itemId],
      text: document[fields.text],
      score: Number(match._score ?? match.score),
    };
  }).filter(
    (match) =>
      match.score >= MIN_SCORE &&
      typeof match.itemId === "string"
  );
  const itemIds = [
    ...new Set(
      matches
        .map((match) => match.itemId)
        .filter((itemId) => mongoose.Types.ObjectId.isValid(itemId)),
    ),
  ];

  if (itemIds.length === 0) {
    return { answer: NO_MATCH_ANSWER, sources: [], provider: null, emptyVault: false };
  }

  const saves = await SaveItem.find({
    user: user._id,
    isArchived: false,
    _id: { $in: itemIds },
  })
    .select("title type url description summary shortNote userNote keyPoints highlights")
    .lean();
  const savesById = new Map(saves.map((save) => [save._id.toString(), save]));

  const sourcesById = new Map();
  for (const match of matches) {
    const itemId = match.itemId;
    const save = savesById.get(itemId);
    if (!save || sourcesById.has(itemId)) continue;

    const savedText = [
      save.summary,
      save.description,
      save.shortNote,
      save.userNote,
      ...(save.keyPoints || []),
      ...(save.highlights || []).map((highlight) => highlight.text),
    ].filter(Boolean).join("\n\n");
    const pineconeText = typeof match.text === "string" ? match.text : "";
    const snippet = (pineconeText || savedText).slice(0, 1200);
    if (!snippet) continue;

    sourcesById.set(itemId, {
      saveId: itemId,
      title: save.title,
      type: save.type,
      url: save.url,
      score: match.score,
      snippet,
    });
  }
  const sources = [...sourcesById.values()].slice(0, resultLimit);

  if (sources.length === 0) {
    return { answer: NO_MATCH_ANSWER, sources: [], provider: null, emptyVault: false };
  }

  const context = sources.map((source) => ({
    title: source.title,
    text: source.snippet,
    score: source.score,
  }));
  const answer = await generateRAGAnswer({
    question: normalizedQuestion,
    context,
    userName: user.username || "there",
  });

  return {
    answer: answer.answer,
    sources,
    provider: answer.provider,
    emptyVault: false,
  };
};
