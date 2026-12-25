import { createServer } from "node:http"
import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { dirname, join, normalize } from "node:path"

const root = dirname(fileURLToPath(import.meta.url))
const project = join(root, "../..")
const files = {
  "/turbo.js": join(project, "node_modules/@hotwired/turbo/dist/turbo.es2017-esm.js"),
  "/turbo-a11y.js": join(project, "app/assets/javascripts/turbo-a11y.js")
}

const streams = {
  "/announce": '<turbo-stream action="announce"><template>Saved &amp; sent</template></turbo-stream>',
  "/announce-assertive": '<turbo-stream action="announce" politeness="assertive"><template>Payment failed</template></turbo-stream>'
}

function page(name) {
  return readFile(join(root, "pages", normalize(name).replace(/^(\.\.[/\\])+/, "")), "utf8")
}

function send(response, status, type, body) {
  response.writeHead(status, { "content-type": type })
  response.end(body)
}

async function respond(request, response) {
  const url = new URL(request.url, "http://localhost")
  if (files[url.pathname]) return send(response, 200, "text/javascript", await readFile(files[url.pathname]))
  if (request.method === "POST" && streams[url.pathname]) return send(response, 200, "text/vnd.turbo-stream.html", streams[url.pathname])
  if (request.method === "POST" && url.pathname === "/invalid") return send(response, 422, "text/html", await page("invalid.html"))

  const name = url.pathname === "/" ? "index.html" : `${url.pathname.slice(1)}.html`
  send(response, 200, "text/html", await page(name))
}

createServer((request, response) => {
  respond(request, response).catch(() => send(response, 404, "text/html", "<!doctype html><title>Not found</title><h1>Not found</h1>"))
}).listen(Number(process.env.PORT || 4410))
