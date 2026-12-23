// Process liveness only: provider readiness remains a separate submission gate.
export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Allow", "GET, HEAD");
  if (req.method !== "GET" && req.method !== "HEAD")
    return res.status(405).end();
  if (req.method === "HEAD") return res.status(200).end();
  return res.status(200).json({ status: "ok" });
}
