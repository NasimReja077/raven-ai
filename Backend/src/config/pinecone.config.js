
// src/config/pinecone.config.js
import { Pinecone } from "@pinecone-database/pinecone";

let pineconeClient;
let pineconeIndex;
let pineconeHost;

export async function getPineconeIndex() {
  if (pineconeIndex) return pineconeIndex
  pineconeClient = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
  pineconeIndex = pineconeClient.index(process.env.PINECONE_INDEX);
  return pineconeIndex
}

export const pineconeDocumentFields = {
  embedding: process.env.PINECONE_EMBEDDING_FIELD || "embedding",
  text: process.env.PINECONE_TEXT_FIELD || "text",
  userId: "userId",
  itemId: "itemId",
  title: "title",
  type: "type",
  platform: "platform",
  createdAt: "createdAt",
  clusterId: "clusterId",
  isArchived: "isArchived",
  isFavorite: "isFavorite",
  difficulty: "difficulty",
};

const requestDocumentsApi = async (operation, body) => {
  if (!process.env.PINECONE_API_KEY || !process.env.PINECONE_INDEX) {
    throw new Error("PINECONE_API_KEY and PINECONE_INDEX must be configured");
  }

  if (!pineconeHost) {
    const configuredHost = process.env.PINECONE_INDEX_HOST;
    if (configuredHost) {
      pineconeHost = configuredHost.replace(/^https?:\/\//, "").replace(/\/+$/, "");
    } else {
      if (!pineconeClient) {
        pineconeClient = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
      }
      const index = await pineconeClient.describeIndex(process.env.PINECONE_INDEX);
      pineconeHost = index.host;
    }
  }

  const namespace = process.env.PINECONE_NAMESPACE || "__default__";
  const url = `https://${pineconeHost}/namespaces/${encodeURIComponent(namespace)}/documents/${operation}`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Api-Key": process.env.PINECONE_API_KEY,
      "Content-Type": "application/json",
      "X-Pinecone-Api-Version": "2026-07",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    const responseBody = await response.text();
    let detail;
    if (responseBody) {
      try {
        const parsed = JSON.parse(responseBody);
        detail = parsed?.error?.message || parsed?.message;
      } catch {
        detail = undefined;
      }
    }
    const error = new Error(
      `Pinecone document ${operation} failed with HTTP ${response.status}` +
        (detail ? `: ${String(detail).slice(0, 400)}` : ""),
    );
    error.statusCode = 502;
    error.pineconeStatus = response.status;
    throw error;
  }

  return response.json();
};

export const searchPineconeDocuments = (body) =>
  requestDocumentsApi("search", body);

export const upsertPineconeDocuments = (documents) =>
  requestDocumentsApi("upsert", { documents });

export const deletePineconeDocuments = (filter) =>
  requestDocumentsApi("delete", { filter });
