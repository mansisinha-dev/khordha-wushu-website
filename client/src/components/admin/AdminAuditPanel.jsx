import { useCallback, useState } from "react";
import { useAsyncData } from "../../hooks/useAsyncData";
import { listAuditLogs } from "../../services/adminApi";
import AsyncState from "../common/AsyncState";
import Icon from "../common/Icon";

const SECTION_OPTIONS = [
  { value: "all", label: "All Sections" },
  { value: "Account", label: "Account" },
  { value: "Users", label: "Users" },
  { value: "Roles & Permissions", label: "Roles & Permissions" },
  { value: "announcements", label: "Announcements" },
  { value: "news", label: "News" },
  { value: "events", label: "Events & Sub Events" },
  { value: "partners", label: "Sponsors & Partners" },
  { value: "albums", label: "Gallery Albums" },
  { value: "photos", label: "Gallery Photos" },
  { value: "videos", label: "Highlight Videos" },
  { value: "achievements", label: "Achievements" },
  { value: "dojos", label: "Affiliated Dojos" },
  { value: "members", label: "Association Members" },
  { value: "recognitions", label: "Recognitions" },
  { value: "faqs", label: "FAQs" },
  { value: "hero", label: "Hero Banner" },
  { value: "about", label: "About & Vision" },
  { value: "values", label: "Core Values" },
  { value: "testimonials", label: "Testimonials" },
  { value: "stats", label: "Track Record Stats" },
  { value: "contact", label: "Contact Details" },
  { value: "look", label: "Site Settings (Full)" },
  { value: "appearance", label: "Site Settings" },
  { value: "Visitor Inbox", label: "Visitor Inbox" },
];

const SECTION_LABEL_MAP = new Map(
  SECTION_OPTIONS.map((opt) => [opt.value, opt.label]),
);

function formatSectionLabel(val) {
  if (!val) return "—";
  return SECTION_LABEL_MAP.get(val) || val[0].toUpperCase() + val.slice(1);
}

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
          {SECTION_OPTIONS.map((sec) => (
            <option key={sec.value} value={sec.value}>
              {sec.label}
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
                  <td className="text-sm">{formatSectionLabel(row.section)}</td>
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
