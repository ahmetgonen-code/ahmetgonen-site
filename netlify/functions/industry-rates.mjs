import {parseRates} from "../../src/fx.ts";
export const config = {
  path: "/api/industry-rates",
  rateLimit: {windowLimit: 60, windowSize: 60, aggregateBy: ["ip", "domain"]}
};
export async function rates(req, load = fetch) {
  if (req.method !== "GET") return new Response(null, {status: 405});
  try {
    const res = await load("https://api.frankfurter.dev/v2/rates?base=USD&quotes=TRY,EUR,CNY,INR,AED,GBP,MAD",
      {signal: AbortSignal.timeout(7500), redirect: "error"});
    if (!res.ok) throw Error();
    const rows = await res.json();
    parseRates(rows);
    if (rows.length !== 7 || rows.some(r => !Number.isFinite(Date.parse(r.date)) ||
        !Number.isFinite(r.rate) || r.rate <= 0)) throw Error();
    return Response.json(rows, {headers: {"Netlify-CDN-Cache-Control":"public, s-maxage=1800"}});
  } catch {return Response.json([], {status: 503, headers: {"Cache-Control":"no-store"}});}
}
export default req => rates(req);
