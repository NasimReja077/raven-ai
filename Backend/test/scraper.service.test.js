import assert from "node:assert/strict";
import { after, test } from "node:test";
import axios from "axios";
import { YoutubeTranscript } from "youtube-transcript-plus";
import { scrapeYoutube } from "../src/services/scraper.service.js";

const originalFetch = globalThis.fetch;
const originalAxiosGet = axios.get;
const originalFetchTranscript = YoutubeTranscript.fetchTranscript;

after(() => {
  globalThis.fetch = originalFetch;
  axios.get = originalAxiosGet;
  YoutubeTranscript.fetchTranscript = originalFetchTranscript;
});

test("uses YouTube oEmbed metadata when Render-style requests fail", async () => {
  let transcriptConfig;
  axios.get = async () => {
    throw new Error("YouTube watch page unavailable");
  };
  YoutubeTranscript.fetchTranscript = async (_videoId, config) => {
    transcriptConfig = config;
    throw new Error("YouTube transcript unavailable");
  };
  globalThis.fetch = async (url) => {
    assert.match(String(url), /^https:\/\/www\.youtube\.com\/oembed\?/);
    return new Response(JSON.stringify({
      title: "Monolith vs Microservices",
      author_name: "Coder's Gyan",
      thumbnail_url: "https://i.ytimg.com/vi/test/hqdefault.jpg",
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  const result = await scrapeYoutube("https://www.youtube.com/watch?v=yTMURzu2oMM");

  assert.equal(result.title, "Monolith vs Microservices");
  assert.equal(result.author, "Coder's Gyan");
  assert.equal(result.thumbnail, "https://i.ytimg.com/vi/test/hqdefault.jpg");
  assert.equal(result.videoId, "yTMURzu2oMM");
  assert.equal(transcriptConfig.videoDetails, true);
  assert.equal(transcriptConfig.retries, 2);
});
