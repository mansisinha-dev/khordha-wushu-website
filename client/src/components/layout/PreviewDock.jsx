import { useState } from "react";

export default function PreviewDock({
  partnerPos,
  onChangePartnerPos,
  newsLimit,
  onChangeNewsLimit,
  hideIntl,
  onChangeHideIntl,
  onReset,
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`demo-dock${open ? " is-open" : ""}`}>
      <div className="demo-dock__panel">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontWeight: 800,
            marginBottom: "0.4rem",
          }}
        >
          <span>Khurda Design Controls</span>
          <button
            type="button"
            className="btn btn--sm btn--outline"
            onClick={onReset}
          >
            Reset
          </button>
        </div>

        <div className="demo-row">
          <span>Partner Strip Slot:</span>
          <select
            className="select"
            style={{ padding: "0.25rem 0.5rem", fontSize: "0.74rem" }}
            value={partnerPos}
            onChange={(e) => onChangePartnerPos(e.target.value)}
          >
            <option value="top">Top (White Strip)</option>
            <option value="bottom">Bottom</option>
          </select>
        </div>

        <div className="demo-row">
          <span>News Card Count:</span>
          <select
            className="select"
            style={{ padding: "0.25rem 0.5rem", fontSize: "0.74rem" }}
            value={newsLimit}
            onChange={(e) => onChangeNewsLimit(e.target.value)}
          >
            <option value="all">Normal (Top 3)</option>
            <option value="2">2 Cards (Flex)</option>
            <option value="1">1 Card (Flex)</option>
            <option value="0">0 (Empty State)</option>
          </select>
        </div>

        <div className="demo-row">
          <label htmlFor="demoHideIntl">Simulate 0 International:</label>
          <input
            type="checkbox"
            id="demoHideIntl"
            checked={hideIntl}
            onChange={(e) => onChangeHideIntl(e.target.checked)}
          />
        </div>
      </div>

      <button
        type="button"
        className="btn btn--sm btn--outline"
        style={{
          backdropFilter: "blur(10px)",
          boxShadow: "var(--shadow-md)",
        }}
        onClick={() => setOpen((prev) => !prev)}
      >
        ⚙ Preview Settings
      </button>
    </div>
  );
}
