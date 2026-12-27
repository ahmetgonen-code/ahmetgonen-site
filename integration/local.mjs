import { service } from "./server.mjs";
import { startQueue } from "../feedback-mail.mjs";
import { feedback } from "../feedback-server.ts";
const port = 4176;
const origin = "http://127.0.0.1:" + port;
const server = service();
const [handler] = server.listeners("request");
server.removeListener("request", handler);
server.on("request", (req, res) => {
  if (req.headers.host !== "127.0.0.1:" + port) {
    res.writeHead(403);
    res.end();
    return;
  }
  if (req.url === "/api/feedback") return feedback(req, res, () => {});
  return handler(req, res);
});
server.listen(port, "127.0.0.1", () => {
  startQueue(server);
  console.log(origin);
});
