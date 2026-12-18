// Exercise the repository's netlify.toml and publish directory together.
import assert from "node:assert/strict";
import { NetlifyDev } from "@netlify/dev";

async function test() {
  const off = { enabled: false };
  const server = new NetlifyDev({
    projectRoot: process.cwd(),
    blobs: off,
    edgeFunctions: off,
    functions: off,
    environmentVariables: off,
    database: off,
    imageCDN: off,
    aiGateway: off,
    server: off,
    redirects: { enabled: true },
    staticFiles: { enabled: true, directories: ["public"] },
  });
  await server.start();
  try {
    for (const [path, content] of [
      ["/merch/", "Merch is currently unavailable"],
      ["/merch/product/?slug=test", "Merch details"],
      ["/merch/store.js", "export async function start"],
      ["/merch/config.json", '"approved": false'],
      ["/merch/old-shirt", null],
      ["/merch/product/old-shirt", null],
    ]) {
      const response = await server.handle(
        new Request("http://localhost:8888" + path),
      );
      assert.equal(response.status, content ? 200 : 301, path);
      if (content) assert((await response.text()).includes(content), path);
      else
        assert.equal(
          new URL(response.headers.get("location")).href,
          "https://epsilonrecords.bandcamp.com/",
        );
      console.log(path, response.status);
    }
  } finally {
    await server.stop();
  }
}
await test();
