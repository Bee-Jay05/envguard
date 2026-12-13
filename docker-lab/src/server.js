const http = require("node:http");

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ ok: true, path: req.url }) + "\n");
});

// Bind to 0.0.0.0, not localhost: inside a container, localhost is only
// reachable from the container itself, so a published port would get nothing.
server.listen(PORT, "0.0.0.0", () => {
  console.log(`listening on ${PORT}`);
});

// node is PID 1 in the container and gets no default signal handling,
// so exit explicitly on `docker stop` instead of waiting for the 10s SIGKILL.
for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => server.close(() => process.exit(0)));
}
