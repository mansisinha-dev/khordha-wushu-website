export function notFoundHandler(_req, res) {
  res.status(404).json({ error: "Not found" });
}

export function errorHandler(err, _req, res, _next) {
  if (err?.status === 503) {
    return res.status(503).json({ error: "Database unavailable" });
  }
  console.error("Unhandled server error:", err);
  return res.status(500).json({ error: "Something went wrong" });
}
