import { backendReady } from "../../../../backend/frontend-adapter/backend-readiness.mjs";
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ready: false });
  }
  try {
    const ready = await backendReady(process.env.MBA_API_BASE_URL || "http://127.0.0.1:4100");
    return res.status(ready ? 200 : 503).json({ ready });
  } catch {
    return res.status(503).json({ ready: false });
  }
}
