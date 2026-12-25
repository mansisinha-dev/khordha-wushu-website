import express from "express";

export function createAuditRouter(auditStore, middleware) {
  const router = express.Router();
  router.use(middleware.requireAuth);

  router.get(
    "/",
    middleware.requirePermission("admin.audit.view"),
    async (req, res, next) => {
      try {
        const logs = await auditStore.list({
          section: String(req.query.section || "all"),
          search: String(req.query.search || ""),
          limit: req.query.limit,
        });
        return res.json({ logs });
      } catch (err) {
        return next(err);
      }
    },
  );

  return router;
}
