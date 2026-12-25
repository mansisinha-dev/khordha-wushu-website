export function mergeServerFields(serverFields, fieldMeta = {}) {
  return (serverFields || []).map((sf) => {
    const ui = fieldMeta[sf.name] || {};
    return {
      ...sf,
      type: ui.widget || sf.type,
      label: ui.label || sf.name,
      helpText: ui.helpText || "",
    };
  });
}

export function toFormValues(fields, item, relationItems) {
  const values = {};
  fields.forEach((f) => {
    const raw = item?.[f.name];
    if (f.type === "checkbox") {
      values[f.name] =
        raw !== undefined ? Boolean(raw) : Boolean(f.defaultValue);
    } else if (f.type === "subEvents") {
      values[f.name] = Array.isArray(raw) ? raw : [];
    } else if (f.type === "csv") {
      const def = Array.isArray(f.defaultValue)
        ? f.defaultValue.join(", ")
        : f.defaultValue;
      values[f.name] = Array.isArray(raw)
        ? raw.join(", ")
        : String(raw ?? def ?? "");
    } else if (f.type === "relation") {
      values[f.name] = raw ?? relationItems[0]?.id ?? "";
    } else if (f.type === "select") {
      values[f.name] = raw ?? f.defaultValue ?? f.options?.[0] ?? "";
    } else {
      values[f.name] = raw ?? f.defaultValue ?? "";
    }
  });
  return values;
}

export function toPayload(fields, formState, editingItem) {
  const payload = {};
  if (editingItem?.subEvents) payload.subEvents = editingItem.subEvents;
  fields.forEach((f) => {
    const val = formState[f.name];
    if (f.type === "checkbox") {
      payload[f.name] = Boolean(val);
    } else if (f.type === "subEvents") {
      payload[f.name] = Array.isArray(val)
        ? val
            .filter((s) => s && (s.name || "").trim())
            .map((s) => ({
              id: s.id || `sub-${Date.now()}`,
              name: String(s.name || "").trim(),
              division: String(s.division || "").trim() || "Open Division",
              schedule: String(s.schedule || "").trim() || "Schedule TBA",
              mat: String(s.mat || "").trim() || "Mat TBA",
            }))
        : [];
    } else if (f.type === "csv") {
      payload[f.name] = String(val || "")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
    } else {
      payload[f.name] = typeof val === "string" ? val.trim() : val;
    }
  });
  return payload;
}
