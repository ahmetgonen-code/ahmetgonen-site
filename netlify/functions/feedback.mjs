import nodemailer from "nodemailer";
export const config = {
  path: "/api/feedback",
  rateLimit: {windowLimit: 3, windowSize: 60, aggregateBy: ["ip", "domain"]}
};

async function mail(text) {
  const user = process.env.IND55_MAIL_USER;
  const pass = process.env.IND55_MAIL_PASSWORD;
  if (!/^[a-z0-9._+-]+@gmail\.com$/i.test(user || "") || !pass) return false;
  const smtp = nodemailer.createTransport({
    host: "smtp.gmail.com", port: 465, secure: true,
    auth: {user, pass}, connectionTimeout: 3500, greetingTimeout: 2500,
    socketTimeout: 5000, disableFileAccess: true, disableUrlAccess: true
  });
  const result = await smtp.sendMail({
    from: user, to: user, subject: "INDUSTRY 5.5 | Kullanıcı görüşü", text
  });
  return result.accepted.includes(user);
}

export async function feedback(req, send = mail) {
  const reply = status => Response.json({saved: status === 200},
    {status, headers: {"Cache-Control": "no-store"}});
  if (req.method !== "POST") return reply(405);
  if (req.headers.get("origin") !== "https://ahmetgonen.com") return reply(403);
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json") return reply(415);
  if (Number(req.headers.get("content-length")) > 8192) return reply(413);
  let data;
  try {
    const body = await req.arrayBuffer();
    if (body.byteLength > 8192) return reply(413);
    data = JSON.parse(new TextDecoder().decode(body));
  } catch { return reply(400); }
  if (!data || Object.keys(data).length !== 2 ||
    !Number.isInteger(data.rating) || data.rating < 1 || data.rating > 5 ||
    typeof data.comment !== "string" || data.comment.length > 1000) return reply(400);
  try {
    return reply(await send("Puan: " + data.rating + "/5\n\n" + data.comment.trim()) ? 200 : 503);
  } catch { return reply(503); }
}
export default req => feedback(req);
