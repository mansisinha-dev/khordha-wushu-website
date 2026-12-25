import { CMS_MODULES } from "./cmsSchemas.js";
import { optionalHttpsOrAsset, optionalVideoUrl } from "./cmsUrlRules.js";

function unwrapSchema(schema) {
  let cur = schema;
  let isOptional = false;
  let hasDefault = false;
  let defaultValue;

  while (cur?.def) {
    const { type } = cur.def;
    if (type === "default") {
      hasDefault = true;
      defaultValue = cur.def.defaultValue;
      cur = cur.def.innerType;
      continue;
    }
    if (type === "optional" || type === "nullable") {
      isOptional = true;
      cur = cur.def.innerType;
      continue;
    }
    if (type === "union") {
      const opts = cur.def.options || [];
      const allowsEmpty = opts.some(
        (o) =>
          o?.def?.type === "optional" ||
          (o?.def?.type === "literal" && o.def.values?.includes("")),
      );
      if (allowsEmpty) isOptional = true;
      const primary = opts.find((o) => o?.def?.type !== "literal");
      if (primary) {
        cur = primary;
        continue;
      }
    }
    break;
  }

  return { inner: cur, isOptional, hasDefault, defaultValue };
}

function readStringChecks(checks = []) {
  let minLength;
  let maxLength;
  let isDate = false;
  let isEmail = false;

  for (const check of checks) {
    const def = check?._zod?.def;
    if (!def) continue;
    if (def.check === "min_length") minLength = def.minimum;
    if (def.check === "max_length") maxLength = def.maximum;
    if (def.check === "string_format") {
      if (def.format === "email") isEmail = true;
      if (
        def.format === "regex" &&
        def.pattern?.source === "^\\d{4}-\\d{2}-\\d{2}$"
      ) {
        isDate = true;
      }
    }
  }
  return { minLength, maxLength, isDate, isEmail };
}

function readArrayChecks(checks = []) {
  let minLength;
  let maxLength;
  for (const check of checks) {
    const def = check?._zod?.def;
    if (!def) continue;
    if (def.check === "min_length") minLength = def.minimum;
    if (def.check === "max_length") maxLength = def.maximum;
  }
  return { minLength, maxLength };
}

function extractFieldMeta(name, fieldSchema) {
  const { inner, isOptional, hasDefault, defaultValue } =
    unwrapSchema(fieldSchema);
  const meta = { name, type: "text", required: false };
  if (hasDefault && defaultValue !== undefined && defaultValue !== "") {
    meta.defaultValue = defaultValue;
  }

  const innerType = inner?.def?.type;
  if (innerType === "boolean") {
    meta.type = "checkbox";
    meta.defaultValue = hasDefault ? Boolean(defaultValue) : false;
    return meta;
  }

  if (innerType === "enum") {
    meta.type = "select";
    meta.options = Object.values(inner.def.entries || {});
    meta.required = !isOptional && !hasDefault;
    return meta;
  }

  if (innerType === "array") {
    const elemType = inner.def.element?.def?.type;
    const { minLength, maxLength } = readArrayChecks(inner.def.checks);
    if (elemType === "object") {
      meta.type = "subEvents";
      if (typeof maxLength === "number") meta.maxItems = maxLength;
      return meta;
    }
    meta.type = "csv";
    meta.required = !isOptional && !hasDefault && (minLength || 0) > 0;
    return meta;
  }

  if (innerType === "string") {
    const { minLength, maxLength, isDate, isEmail } = readStringChecks(
      inner.def.checks,
    );
    if (inner === optionalVideoUrl) meta.type = "video";
    else if (inner === optionalHttpsOrAsset) meta.type = "image";
    else if (isDate) meta.type = "date";

    if (typeof minLength === "number") meta.minLength = minLength;
    if (typeof maxLength === "number") meta.maxLength = maxLength;
    meta.required =
      !isOptional &&
      !hasDefault &&
      (Boolean(isDate) || Boolean(isEmail) || (minLength || 0) > 0);
    return meta;
  }

  return meta;
}

export function getModuleFieldsMeta(moduleKey) {
  const cfg = CMS_MODULES[moduleKey];
  if (!cfg?.schema) return [];
  const baseSchema = cfg.schema.def?.shape ? cfg.schema : cfg.schema.def?.in;
  const shape = baseSchema?.def?.shape || baseSchema?.shape || {};
  return Object.entries(shape).map(([name, fieldSchema]) =>
    extractFieldMeta(name, fieldSchema),
  );
}
