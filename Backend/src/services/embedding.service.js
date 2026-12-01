// src/services/embedding.service.js
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { generateEmbeddingsBatch, generateEmbedding } from "./ai.service.js";
import {
  deletePineconeDocuments,
  pineconeDocumentFields,
  upsertPineconeDocuments,
} from "../config/pinecone.config.js";
import { SaveItem } from "../models/SaveItem.models.js";
export { generateEmbedding as embedText };

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 800,
  chunkOverlap: 150,
  separators: ["\n\n", "\n", ". ", "! ", "? ", " ", ""],
});

const PINECONE_BATCH_SIZE = 96;

export const chunkText = async (text) => {
  if (!text || !text.trim()) return [];
  const chunks = await splitter.splitText(text.trim());
  return chunks.map((c) => c.trim()).filter((c) => c.length > 20);
};

// ─── Mean-pool a list of equal-length vectors
const meanPool = (vectors) => {
  if (!vectors.length) return null;
  const dim = vectors[0].length;
  const sum = new Array(dim).fill(0);
  for (const v of vectors) {
    for (let i = 0; i < dim; i++) sum[i] += v[i];
  }
  return sum.map((x) => x / vectors.length);
};

/**
 * processAndStoreEmbedding(itemId)
 *
 * Full embedding pipeline:
 *   1. Fetch item from MongoDB
 *   2. Build fullText (title + description + summary + highlights + keyPoints)
 *   3. Chunk with RecursiveCharacterTextSplitter
 *   4. Batch-embed all chunks via Gemini
 *   5. Upsert documents to Pinecone (for RAG search)
 *   6. Compute mean-pool embedding → save to SaveItem.embedding (for local cosine similarity)
 */
export const processAndStoreEmbedding = async (itemId) => {
  const item = await SaveItem.findById(itemId).lean();
  if (!item) throw new Error(`SaveItem not found: ${itemId}`);

  // Build rich text blob
  let fullText = [
    item.title,
    item.description,
    item.summary,
    item.shortNote,
    item.userNote,
  ]
    .filter(Boolean)
    .join("\n\n");

  if (item.highlights?.length > 0)
    fullText +=
      "\n\nHighlights:\n" + item.highlights.map((h) => h.text).join("\n");

  if (item.keyPoints?.length > 0)
    fullText += "\n\nKey Points:\n" + item.keyPoints.join("\n");

  if (!fullText.trim()) {
    console.warn(`⚠️ No embeddable text for item ${itemId}`);
    await SaveItem.updateOne(
      { _id: itemId },
      {
        $set: {
          hasEmbedding: false,
          processingStatus: "failed",
          processingError: "No embeddable text",
        },
      }
    );
    return [];
  }

  // Chunk
  const chunks = await chunkText(fullText);
  if (chunks.length === 0) {
    console.warn(`⚠️ Text splitter produced 0 chunks for item ${itemId}`);
    return [];
  }
  console.log(`📄 ${chunks.length} chunks for item ${itemId}`);

  // Batch embed
  const embeddings = await generateEmbeddingsBatch(chunks);

  // Build Pinecone documents with Gemini embeddings for the document index.
  const documents = [];
  const vectorIds = [];
  const validEmbeddings = []; // only the embeddings paired with a valid chunk
  const fields = pineconeDocumentFields;

  for (let i = 0; i < chunks.length; i++) {
    if (!embeddings[i]) continue;

    const vectorId = `${item.user.toString()}_${item._id.toString()}_${i}`;
    documents.push({
      _id: vectorId,
      [fields.embedding]: embeddings[i],
      [fields.userId]: item.user.toString(),
      [fields.itemId]: item._id.toString(),
      chunkIndex: i,
      [fields.text]: chunks[i].slice(0, 500),
      [fields.type]: item.type || "link",
      [fields.title]: (item.title || "Untitled").slice(0, 150),
      [fields.platform]: item.sourceMeta?.platform || "website",
      [fields.createdAt]: item.createdAt?.toISOString() || new Date().toISOString(),
      [fields.clusterId]: item.clusterId || "",
      [fields.isArchived]: Boolean(item.isArchived),
      [fields.isFavorite]: Boolean(item.isFavorite),
      [fields.difficulty]: item.difficulty || "intermediate",
    });
    vectorIds.push(vectorId);
    validEmbeddings.push(embeddings[i]);
  }

  if (documents.length === 0) {
    console.warn(`⚠️ No valid vectors built for item ${itemId}`);
    return [];
  }

  // Persist local embeddings first so semantic search and clustering don't
  // depend on Pinecone availability.
  const meanEmbedding = meanPool(validEmbeddings);
  await SaveItem.updateOne(
    { _id: itemId },
    {
      $set: {
        embeddingId: vectorIds[0] || null,
        hasEmbedding: vectorIds.length > 0,
        embeddingVersion: (item.embeddingVersion || 0) + 1,
        processedAt: new Date(),
        ...(meanEmbedding ? { embedding: meanEmbedding } : {}),
      },
    }
  );

  // Upsert document records in batches supported by Pinecone's Documents API.
  let upsertedCount = 0;
  for (let i = 0; i < documents.length; i += PINECONE_BATCH_SIZE) {
    const batch = documents.slice(i, i + PINECONE_BATCH_SIZE);
    await upsertPineconeDocuments(batch);
    upsertedCount += batch.length;
    console.log(
      `📌 Pinecone upsert: ${upsertedCount}/${documents.length} documents for item ${itemId}`
    );
  }

  console.log(`✅ Stored ${documents.length} Pinecone documents + mean embedding for item ${itemId}`);
  return vectorIds;
};

// Delete embeddings from Pinecone + clear MongoDB fields
export const deleteEmbeddings = async (itemId, userId) => {
  if (!itemId || !userId) return;
  const fields = pineconeDocumentFields;
  await deletePineconeDocuments({
    [fields.itemId]: { $eq: itemId.toString() },
    [fields.userId]: { $eq: userId.toString() },
  });
  console.log(`🗑 Deleted Pinecone documents for item ${itemId}`);
};

export const reEmbedItem = async (itemId) => {
  const item = await SaveItem.findById(itemId);
  if (!item) throw new Error(`Item not found: ${itemId}`);
  await SaveItem.updateOne(
    { _id: itemId },
    { $set: { processingStatus: "processing", hasEmbedding: false } }
  );
  await deleteEmbeddings(itemId, item.user.toString());
  return processAndStoreEmbedding(itemId);
};

export const cosineSimilarity = (a, b) => {
  if (!a || !b || a.length !== b.length)
    throw new Error("Vectors must exist and have equal dimensions");
  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  const d = Math.sqrt(magA) * Math.sqrt(magB);
  return d === 0 ? 0 : dot / d;
};