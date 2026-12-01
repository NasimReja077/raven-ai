import assert from "node:assert/strict";
import { createServer } from "node:http";
import { test } from "node:test";
import app from "../src/app.js";

test("allows PATCH requests from the local frontend origin", async () => {
     const server = createServer(app);
     await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

     try {
          const { port } = server.address();
          const response = await fetch(`http://127.0.0.1:${port}/api/saves/test-id`, {
               method: "OPTIONS",
               headers: {
                    Origin: "http://localhost:5173",
                    "Access-Control-Request-Method": "PATCH",
                    "Access-Control-Request-Headers": "authorization,content-type",
               },
          });

          assert.equal(response.status, 204);
          assert.match(
               response.headers.get("access-control-allow-methods"),
               /\bPATCH\b/,
          );
     } finally {
          await new Promise((resolve, reject) => {
               server.close((error) => error ? reject(error) : resolve());
          });
     }
});
