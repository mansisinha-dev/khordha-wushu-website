import { useCallback, useState } from "react";
import { useAsyncData } from "../../hooks/useAsyncData";
import { listAuditLogs } from "../../services/adminApi";
import AsyncState from "../common/AsyncState";
import Icon from "../common/Icon";

export default function AdminAuditPanel() {
  const [section, setSection] = useState("all");
  const [search, setSearch] = useState("");
  const fetchLogs = useCallback(
    () => listAuditLogs({ section, search }).then((r) => r.logs || []),
    [section, search],
  );
  const {
    data: logs,
    loading,
    error,
    retry: reload,
  } = useAsyncData(fetchLogs, []);

  const sections = [
    "all",
    "Account",
    "Users",
    "Roles & Permissions",
    "news",
    "announcements",
    "events",
    "partners",
    "albums",
    "photos",
    "videos",
    "achievements",
    "dojos",
    "members",
    "recognitions",
    "faqs",
    "look",
    "appearance",
    "Visitor Inbox",
  ];

  return (
    <div className="panel">
      <div className="flex-between mb-sm">
        <div>
          <span className="eyebrow">Accountability &amp; History</span>
          <h2>Activity &amp; Audit Log</h2>
        </div>
        <button
          type="button"
          className="btn btn--sm btn--outline"
          onClick={reload}
        >
          <Icon name="search" size={13} /> Refresh Log
        </button>
      </div>
      <p className="text-sm text-muted mb-md">
        Tracks account sign-ins, user/role updates, website content edits, and
        settings changes automatically.
      </p>

      <div className="toolbar mb-md">
        <input
          type="search"
          className="input input--search-wide"
          placeholder="Search by person, item, or action..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="select"
          aria-label="Filter by area"
          value={section}
          onChange={(e) => setSection(e.target.value)}
        >
          {sections.map((sec) => (
            <option key={sec} value={sec}>
              {sec === "all" ? "All Sections" : sec}
            </option>
          ))}
        </select>
      </div>

      {loading || error ? (
        <AsyncState loading={loading} error={error} onRetry={reload} />
      ) : logs.length === 0 ? (
        <p className="text-sm text-muted">No recorded activity matches yet.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="medal-table admin-nowrap-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Person</th>
                <th>Action</th>
                <th>Section</th>
                <th>Item</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((row) => (
                <tr key={row.id}>
                  <td className="text-xs text-muted">
                    {row.createdAt
                      ? new Date(row.createdAt).toLocaleString()
                      : "—"}
                  </td>
                  <td>
                    <div className="fw-bold">{row.actorName}</div>
                    <div className="text-xs text-muted">{row.actorRole}</div>
                  </td>
                  <td>
                    <span className="pill pill--gold">{row.action}</span>
                  </td>
                  <td className="text-sm">{row.section}</td>
                  <td className="text-sm fw-bold">{row.target || "—"}</td>
                  <td className="text-sm text-muted">{row.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
