import express from "express";
import { safeRecordAudit } from "../services/auditService.js";
import { CMS_MODULES } from "../validation/cmsSchemas.js";

function groupPublicRecords(records) {
  const grouped = {};
  for (const key of Object.keys(CMS_MODULES)) {
    const def = CMS_MODULES[key];
    const matched = records.filter((r) => r.moduleKey === key);
    grouped[key] = def.kind === "one" ? matched[0] || null : matched;
  }
  return grouped;
}

function getModuleConfig(req, res) {
  const cfg = CMS_MODULES[req.params.module];
  if (!cfg) {
    res.status(404).json({ error: "Unknown CMS module" });
    return null;
  }
  return cfg;
}

function parseModulePayload(schema, body, res) {
  const displayOrder =
    typeof body?.displayOrder === "number" ? body.displayOrder : undefined;
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const msg = parsed.error.issues?.[0]?.message || "Invalid CMS payload";
    res.status(400).json({ error: msg });
    return null;
  }
  return { data: parsed.data, displayOrder };
}

function describeCmsTarget(data, fallback) {
  return (
    data?.title ||
    data?.docTitle ||
    data?.name ||
    data?.tournament ||
    data?.heading ||
    data?.shortName ||
    data?.body ||
    data?.q ||
    fallback
  );
}

export function createCmsRouter(store, middleware, auditStore) {
  const router = express.Router();

  router.get("/public", async (_req, res, next) => {
    try {
      res.setHeader("Cache-Control", "no-store");
      const records = await store.listPublicAll();
      return res.json({ data: groupPublicRecords(records) });
    } catch (err) {
      return next(err);
    }
  });

  router.use(middleware.requireAuth);

  router.get("/:module", async (req, res, next) => {
    try {
      const cfg = getModuleConfig(req, res);
      if (!cfg) return undefined;
      return middleware.requirePermission(`${cfg.permPrefix}.view`)(
        req,
        res,
        async () => {
          const items = await store.listByModule(req.params.module);
          if (req.params.module === "appearance" && items.length === 0) {
            const lookItems = await store.listByModule("look");
            return res.json({ items: lookItems, kind: cfg.kind });
          }
          return res.json({ items, kind: cfg.kind });
        },
      );
    } catch (err) {
      return next(err);
    }
  });

  router.post("/:module", async (req, res, next) => {
    try {
      const cfg = getModuleConfig(req, res);
      if (!cfg) return undefined;
      if (cfg.kind === "one") {
        return middleware.requirePermission(`${cfg.permPrefix}.edit`)(
          req,
          res,
          async () => {
            const currentRows = await store.listByModule(req.params.module);
            const fallbackRows =
              req.params.module === "appearance" && currentRows.length === 0
                ? await store.listByModule("look")
                : [];
            const baseData = currentRows[0] || fallbackRows[0] || {};
            const mergedInput = { ...baseData, ...(req.body || {}) };
            const payload = parseModulePayload(cfg.schema, mergedInput, res);
            if (!payload) return undefined;
            const item = await store.upsertSingleton(
              req.params.module,
              payload.data,
            );
            await safeRecordAudit(auditStore, req.auth, {
              action: "Updated",
              section: req.params.module,
              target: describeCmsTarget(payload.data, req.params.module),
              summary: `Updated ${req.params.module} settings/content.`,
            });
            return res.json({ item });
          },
        );
      }
      return middleware.requirePermission(`${cfg.permPrefix}.create`)(
        req,
        res,
        async () => {
          const payload = parseModulePayload(cfg.schema, req.body, res);
          if (!payload) return undefined;
          const existing = await store.listByModule(req.params.module);
          const order = payload.displayOrder ?? existing.length + 1;
          const item = await store.createRecord(
            req.params.module,
            payload.data,
            order,
          );
          await safeRecordAudit(auditStore, req.auth, {
            action: "Created",
            section: req.params.module,
            target: describeCmsTarget(payload.data, req.params.module),
            summary: `Added new entry in ${req.params.module}.`,
          });
          return res.status(201).json({ item });
        },
      );
    } catch (err) {
      return next(err);
    }
  });

  router.patch("/:module/:id", async (req, res, next) => {
    try {
      const cfg = getModuleConfig(req, res);
      if (!cfg) return undefined;
      return middleware.requirePermission(`${cfg.permPrefix}.edit`)(
        req,
        res,
        async () => {
          const payload = parseModulePayload(cfg.schema, req.body, res);
          if (!payload) return undefined;
          const item = await store.updateRecord(
            req.params.module,
            req.params.id,
            payload.data,
            payload.displayOrder,
          );
          if (!item) return res.status(404).json({ error: "Item not found" });
          await safeRecordAudit(auditStore, req.auth, {
            action: "Updated",
            section: req.params.module,
            target: describeCmsTarget(payload.data, req.params.id),
            summary: `Edited entry in ${req.params.module}.`,
          });
          return res.json({ item });
        },
      );
    } catch (err) {
      return next(err);
    }
  });

  router.patch("/:module/:id/toggle", async (req, res, next) => {
    try {
      const cfg = getModuleConfig(req, res);
      if (!cfg) return undefined;
      if (cfg.kind !== "many") {
        return res.status(400).json({ error: "Singletons cannot be hidden" });
      }
      return middleware.requirePermission(`${cfg.permPrefix}.hide`)(
        req,
        res,
        async () => {
          const item = await store.toggleRecordVisibility(
            req.params.module,
            req.params.id,
          );
          if (!item) return res.status(404).json({ error: "Item not found" });
          await safeRecordAudit(auditStore, req.auth, {
            action: item.visible ? "Shown" : "Hidden",
            section: req.params.module,
            target: describeCmsTarget(item, req.params.id),
            summary: `${item.visible ? "Published" : "Hid"} item in ${req.params.module}.`,
          });
          return res.json({ item });
        },
      );
    } catch (err) {
      return next(err);
    }
  });

  router.delete("/:module/:id", async (req, res, next) => {
    try {
      const cfg = getModuleConfig(req, res);
      if (!cfg) return undefined;
      if (cfg.kind !== "many") {
        return res.status(400).json({ error: "Singletons cannot be deleted" });
      }
      return middleware.requirePermission(`${cfg.permPrefix}.delete`)(
        req,
        res,
        async () => {
          const ok = await store.deleteRecord(req.params.module, req.params.id);
          if (!ok) return res.status(404).json({ error: "Item not found" });
          await safeRecordAudit(auditStore, req.auth, {
            action: "Deleted",
            section: req.params.module,
            target: req.params.id,
            summary: `Deleted item from ${req.params.module}.`,
          });
          return res.json({ ok: true });
        },
      );
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
