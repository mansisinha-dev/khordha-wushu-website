import { useCallback, useState } from "react";
import toast from "react-hot-toast";
import { CMS_UI_MODULES } from "../../config/cmsModules";
import { useAsyncData } from "../../hooks/useAsyncData";
import {
  createCmsItem,
  deleteCmsItem,
  listCmsItems,
  toggleCmsItem,
  updateCmsItem,
} from "../../services/adminApi";
import { clearServiceCache } from "../../services/serviceUtils";
import AsyncState from "../common/AsyncState";
import Icon from "../common/Icon";
import AdminCmsForm from "./AdminCmsForm";

function toFormValues(fields, item, relationItems) {
  const values = {};
  fields.forEach((f) => {
    const raw = item?.[f.name];
    if (f.type === "checkbox") {
      values[f.name] =
        raw !== undefined ? Boolean(raw) : Boolean(f.defaultValue);
    } else if (f.type === "subEvents") {
      values[f.name] = Array.isArray(raw) ? raw : [];
    } else if (f.type === "csv") {
      values[f.name] = Array.isArray(raw)
        ? raw.join(", ")
        : String(raw ?? f.defaultValue ?? "");
    } else if (f.type === "relation") {
      values[f.name] = raw ?? relationItems[0]?.id ?? "";
    } else {
      values[f.name] = raw ?? f.defaultValue ?? "";
    }
  });
  return values;
}

function toPayload(fields, formState, editingItem) {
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

export default function AdminCmsModulePanel({
  moduleKey,
  currentUser,
  onPublished,
}) {
  const cfg = CMS_UI_MODULES[moduleKey];
  const relationModule = cfg?.relationModule || "";
  const fetchModuleData = useCallback(async () => {
    const main = await listCmsItems(moduleKey);
    const rel = relationModule
      ? await listCmsItems(relationModule)
      : { items: [] };
    return { items: main.items || [], relations: rel.items || [] };
  }, [moduleKey, relationModule]);

  const {
    data: loaded,
    loading,
    error,
    retry: reload,
  } = useAsyncData(fetchModuleData, { items: [], relations: [] });

  const items = loaded.items;
  const relations = loaded.relations;
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState(null);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [actionErr, setActionErr] = useState("");

  if (!cfg) return null;
  const can = (act) =>
    currentUser.isPlatformAdmin ||
    (currentUser.permissions || []).includes(`${cfg.permPrefix}.${act}`);

  const activeForm =
    formState ||
    (cfg.kind === "one" ? toFormValues(cfg.fields, items[0], relations) : null);

  const openNew = () => {
    setEditingId(null);
    setFormState(toFormValues(cfg.fields, null, relations));
    setStatusMsg("");
    setActionErr("");
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setFormState(toFormValues(cfg.fields, item, relations));
    setStatusMsg("");
    setActionErr("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setActionErr("");
    setStatusMsg("");
    try {
      const targetItem =
        cfg.kind === "one"
          ? items[0]
          : items.find((i) => i.id === editingId) || null;
      const payload = toPayload(cfg.fields, activeForm, targetItem);
      if (cfg.kind === "one" || !editingId) {
        await createCmsItem(moduleKey, payload);
      } else {
        await updateCmsItem(moduleKey, editingId, payload);
      }
      clearServiceCache();
      onPublished?.();
      toast.success(`${cfg.label} saved & published to visitor site!`);
      setStatusMsg("Saved! Changes are now live on the visitor website.");
      if (cfg.kind === "many") {
        setFormState(null);
        setEditingId(null);
      }
      reload();
    } catch (err) {
      setActionErr(err.message || "Could not save changes");
      toast.error(err.message || "Could not save changes");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item) => {
    setActionErr("");
    setStatusMsg("");
    try {
      await toggleCmsItem(moduleKey, item.id);
      clearServiceCache();
      onPublished?.();
      toast.success(
        item.visible !== false
          ? `${cfg.label} entry hidden from visitors`
          : `${cfg.label} entry published to visitors`,
      );
      reload();
    } catch (err) {
      setActionErr(err.message || "Unable to change visibility");
      toast.error(err.message || "Unable to change visibility");
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm("Delete this item? This can't be undone.")) return;
    setActionErr("");
    setStatusMsg("");
    try {
      await deleteCmsItem(moduleKey, item.id);
      clearServiceCache();
      onPublished?.();
      toast.success(`${cfg.label} entry deleted`);
      if (editingId === item.id) {
        setEditingId(null);
        setFormState(null);
      }
      reload();
    } catch (err) {
      setActionErr(err.message || "Unable to delete item");
    }
  };

  const q = search.trim().toLowerCase();
  const visibleRows = items.filter(
    (it) => !q || JSON.stringify(it).toLowerCase().includes(q),
  );

  return (
    <div className="form-stack">
      <div className="panel">
        <div className="flex-between mb-sm">
          <div>
            <span className="eyebrow">
              {cfg.kind === "one" ? "Page Section" : "Website List"}
            </span>
            <h2>{cfg.label}</h2>
          </div>
          {cfg.kind === "many" && can("create") && (
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={openNew}
            >
              <Icon name="plus" size={14} /> Add New
            </button>
          )}
        </div>

        {actionErr && (
          <div className="admin-alert mb-md" role="alert">
            {actionErr}
          </div>
        )}
        {statusMsg && (
          <p className="form-status-note mb-md" role="status">
            {statusMsg}
          </p>
        )}

        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={reload} />
        ) : cfg.kind === "many" ? (
          <>
            <div className="toolbar mb-md">
              <input
                type="search"
                className="input input--search-wide"
                aria-label={`Search ${cfg.label}`}
                placeholder={`Search ${cfg.label.toLowerCase()}...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="admin-table-wrap">
              <table className="medal-table admin-nowrap-table">
                <thead>
                  <tr>
                    {(cfg.columns || []).map((col) => (
                      <th key={col}>{col}</th>
                    ))}
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((item) => (
                    <tr key={item.id}>
                      {(cfg.columns || []).map((col) => (
                        <td key={col}>{String(item[col] ?? "—")}</td>
                      ))}
                      <td>
                        <span
                          className={`pill ${item.visible !== false ? "pill--gold" : "pill--crimson"}`}
                        >
                          {item.visible !== false ? "Shown" : "Hidden"}
                        </span>
                      </td>
                      <td>
                        <div className="admin-actions-row">
                          {can("edit") && (
                            <button
                              type="button"
                              className="btn btn--sm btn--outline"
                              onClick={() => openEdit(item)}
                            >
                              <Icon name="edit" size={13} /> Edit
                            </button>
                          )}
                          {can("hide") && (
                            <button
                              type="button"
                              className="btn btn--sm btn--outline"
                              onClick={() => handleToggle(item)}
                            >
                              <Icon
                                name={item.visible !== false ? "eyeOff" : "eye"}
                                size={13}
                              />{" "}
                              {item.visible !== false ? "Hide" : "Show"}
                            </button>
                          )}
                          {can("delete") && (
                            <button
                              type="button"
                              className="btn btn--sm btn--outline"
                              onClick={() => handleDelete(item)}
                            >
                              <Icon name="trash" size={13} /> Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : null}
      </div>

      {!loading &&
        !error &&
        activeForm &&
        (cfg.kind === "one" ? can("edit") : true) && (
          <AdminCmsForm
            moduleKey={moduleKey}
            cfg={cfg}
            activeForm={activeForm}
            editingId={editingId}
            relations={relations}
            saving={saving}
            onChangeField={(name, value) =>
              setFormState((prev) => ({
                ...(prev || activeForm),
                [name]: value,
              }))
            }
            onClose={() => {
              setFormState(null);
              setEditingId(null);
            }}
            onSave={handleSave}
          />
        )}
    </div>
  );
}
