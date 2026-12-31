import { httpError } from "../utils/httpError.js";
import { getModuleFieldsMeta } from "../validation/cmsSchemaMeta.js";
import { CMS_MODULES } from "../validation/cmsSchemas.js";
import { safeRecordAudit } from "./auditService.js";

function groupPublicRecords(records) {
  const grouped = {};
  for (const key of Object.keys(CMS_MODULES)) {
    const def = CMS_MODULES[key];
    const matched = records.filter((r) => r.moduleKey === key);
    grouped[key] = def.kind === "one" ? matched[0] || null : matched;
  }
  return grouped;
}

function parseModulePayload(schema, body) {
  const displayOrder =
    typeof body?.displayOrder === "number" ? body.displayOrder : undefined;
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw httpError(
      400,
      parsed.error.issues?.[0]?.message || "Invalid CMS payload",
    );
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

export async function listPublicContent(store) {
  const records = await store.listPublicAll();
  return groupPublicRecords(records);
}

export async function getModuleContent(store, moduleKey, cfg) {
  const items = await store.listByModule(moduleKey);
  return {
    items,
    kind: cfg.kind,
    permPrefix: cfg.permPrefix,
    fields: getModuleFieldsMeta(moduleKey),
  };
}

export async function saveModuleContent(
  store,
  auditStore,
  actor,
  moduleKey,
  cfg,
  rawBody,
) {
  if (cfg.kind === "one") {
    const currentRows = await store.listByModule(moduleKey);
    const mergedInput = { ...(currentRows[0] || {}), ...(rawBody || {}) };
    const payload = parseModulePayload(cfg.schema, mergedInput);
    const item = await store.upsertSingleton(moduleKey, payload.data);
    await safeRecordAudit(auditStore, actor, {
      action: "Updated",
      section: moduleKey,
      target: describeCmsTarget(payload.data, moduleKey),
      summary: `Updated ${moduleKey} settings/content.`,
    });
    return { status: 200, item };
  }

  const payload = parseModulePayload(cfg.schema, rawBody);
  const existing = await store.listByModule(moduleKey);
  const order = payload.displayOrder ?? existing.length + 1;
  const item = await store.createRecord(moduleKey, payload.data, order);
  await safeRecordAudit(auditStore, actor, {
    action: "Created",
    section: moduleKey,
    target: describeCmsTarget(payload.data, moduleKey),
    summary: `Added new entry in ${moduleKey}.`,
  });
  return { status: 201, item };
}

export async function updateModuleContent(
  store,
  auditStore,
  actor,
  moduleKey,
  cfg,
  id,
  rawBody,
) {
  const payload = parseModulePayload(cfg.schema, rawBody);
  const item = await store.updateRecord(
    moduleKey,
    id,
    payload.data,
    payload.displayOrder,
  );
  if (!item) throw httpError(404, "Item not found");
  await safeRecordAudit(auditStore, actor, {
    action: "Updated",
    section: moduleKey,
    target: describeCmsTarget(payload.data, id),
    summary: `Edited entry in ${moduleKey}.`,
  });
  return item;
}

export async function toggleModuleContent(
  store,
  auditStore,
  actor,
  moduleKey,
  cfg,
  id,
) {
  if (cfg.kind !== "many") {
    throw httpError(400, "Singletons cannot be hidden");
  }
  const item = await store.toggleRecordVisibility(moduleKey, id);
  if (!item) throw httpError(404, "Item not found");
  await safeRecordAudit(auditStore, actor, {
    action: item.visible ? "Shown" : "Hidden",
    section: moduleKey,
    target: describeCmsTarget(item, id),
    summary: `${item.visible ? "Published" : "Hid"} item in ${moduleKey}.`,
  });
  return item;
}

export async function deleteModuleContent(
  store,
  auditStore,
  actor,
  moduleKey,
  cfg,
  id,
) {
  if (cfg.kind !== "many") {
    throw httpError(400, "Singletons cannot be deleted");
  }
  const ok = await store.deleteRecord(moduleKey, id);
  if (!ok) throw httpError(404, "Item not found");
  await safeRecordAudit(auditStore, actor, {
    action: "Deleted",
    section: moduleKey,
    target: id,
    summary: `Deleted item from ${moduleKey}.`,
  });
}
