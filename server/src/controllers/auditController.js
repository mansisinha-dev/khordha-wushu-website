export function createAuditController(auditStore) {
  return {
    async list(req, res) {
      const logs = await auditStore.list({
        section: String(req.query.section || "all"),
        search: String(req.query.search || ""),
        limit: req.query.limit,
      });
      return res.json({ logs });
    },
  };
}
