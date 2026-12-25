import { useState } from "react";
import Icon from "../common/Icon";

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
        <div className="demo-dock__header">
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
          <label htmlFor="demoPartnerPos">Partner Strip Slot:</label>
          <select
            id="demoPartnerPos"
            className="select select--compact"
            value={partnerPos}
            onChange={(e) => onChangePartnerPos(e.target.value)}
          >
            <option value="top">Top (White Strip)</option>
            <option value="bottom">Bottom</option>
          </select>
        </div>

        <div className="demo-row">
          <label htmlFor="demoNewsLimit">News Card Count:</label>
          <select
            id="demoNewsLimit"
            className="select select--compact"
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
        className="btn btn--sm btn--outline demo-dock__toggle"
        onClick={() => setOpen((prev) => !prev)}
      >
        <Icon name="settings" size={14} /> Preview Settings
      </button>
    </div>
  );
}
