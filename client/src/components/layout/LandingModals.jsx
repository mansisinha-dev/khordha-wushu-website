import { useState } from "react";
import { SITE_SETTINGS } from "../../data/siteConfig";
import { ANNOUNCEMENTS, EVENTS_LIST, NEWS_ITEMS } from "../../data/landingNewsEvents";
import { DOJOS, GALLERY_ALBUMS, HIGHLIGHT_VIDEOS } from "../../data/landingShowcase";
import { MEMBERS_HIERARCHY } from "../../data/aboutGovernance";
import { safeUrl } from "../../utils/safeUrl";
import SampleBadge from "../common/SampleBadge";
import Modal from "./Modal";

export default function LandingModals({ modal, setModal, onNavigate }) {
  const [shareNote, setShareNote] = useState("");
  if (!modal) return null;

  const close = () => {
    setShareNote("");
    setModal(null);
  };

  if (modal.type === "announcement") {
    const ann = ANNOUNCEMENTS.find((a) => a.id === modal.id) || ANNOUNCEMENTS[0];
    return (
      <Modal isOpen eyebrow={ann.badge} title={ann.docTitle} onClose={close}>
        <div className="cert-sheet" style={{ textAlign: "left" }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.65rem" }}>
            <span className="pill pill--crimson">Ref: {ann.docCode}</span>
            <SampleBadge show={ann.sample} />
            <span className="pill">{ann.date}</span>
          </div>
          <p style={{ fontWeight: 700, marginBottom: "0.5rem" }}>{ann.text}</p>
          <p style={{ fontSize: "0.92rem", color: "var(--text-muted)", lineHeight: 1.6 }}>{ann.details}</p>
        </div>
      </Modal>
    );
  }

  if (modal.type === "news") {
    const item = NEWS_ITEMS.find((n) => n.id === modal.id) || NEWS_ITEMS[0];
    return (
      <Modal isOpen eyebrow={item.isRecent ? "Most Recent News" : "District News"} title={item.title} onClose={close}>
        <img src={item.image} alt={item.title} className="modal__img" />
        <div className="card__meta" style={{ marginBottom: "0.7rem" }}>
          <span className="pill pill--gold">Published: {item.date}</span>
          <SampleBadge show={item.sample} />
          <span className="pill">Khurda District Wushu</span>
        </div>
        <p style={{ lineHeight: 1.65, color: "var(--text)" }}>{item.body}</p>
      </Modal>
    );
  }

  if (modal.type === "circular" || modal.type === "subEvents") {
    const ev = EVENTS_LIST.find((e) => e.id === modal.id) || EVENTS_LIST[0];
    const eyebrow = modal.type === "circular" ? "Official Circular Document" : "Event & Sub-Events Schedule";
    return (
      <Modal isOpen eyebrow={eyebrow} title={ev.title} onClose={close}>
        <div className="cert-sheet" style={{ textAlign: "left" }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.75rem" }}>
            <span className="pill pill--gold">{ev.circularCode}</span>
            <SampleBadge show={ev.sample} />
            <span className="pill pill--crimson">{ev.type} · {ev.status.toUpperCase()}</span>
          </div>
          <p style={{ marginBottom: "0.45rem" }}><strong>Dates:</strong> {ev.date}</p>
          <p style={{ marginBottom: "0.65rem" }}><strong>Venue:</strong> {ev.venue}</p>
          <p style={{ fontSize: "0.92rem", color: "var(--text-muted)", lineHeight: 1.6 }}>{ev.circularNotes}</p>
          <hr style={{ border: "none", borderTop: "1px solid var(--border)", margin: "0.9rem 0" }} />
          <strong style={{ fontSize: "0.86rem" }}>Included Sub Events ({ev.subEvents.length}):</strong>
          <ul style={{ margin: "0.45rem 0 0 1.1rem", fontSize: "0.88rem", color: "var(--text-muted)" }}>
            {ev.subEvents.map((sub) => (
              <li key={sub.name} style={{ marginBottom: "0.3rem" }}>
                <strong>{sub.name}</strong> — {sub.division} ({sub.schedule} · {sub.mat})
              </li>
            ))}
          </ul>
        </div>
      </Modal>
    );
  }

  if (modal.type === "photo") {
    const album = GALLERY_ALBUMS.find((a) => a.id === modal.albumId) || GALLERY_ALBUMS[0];
    const idx = modal.photoIdx ?? 0;
    const photo = album.photos[idx] || album.photos[0];
    return (
      <Modal isOpen eyebrow={`Sub Gallery · ${album.title}`} title={photo.title} onClose={close}>
        <img src={photo.src} alt={photo.title} className="modal__img" />
        <div className="card__meta" style={{ marginBottom: "0.55rem" }}>
          <span className="pill pill--gold">{photo.event}</span>
          <span className="pill">{photo.date}</span>
        </div>
        <p style={{ color: "var(--text-muted)", fontSize: "0.94rem" }}>{photo.caption}</p>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "1rem" }}>
          <button type="button" className="btn btn--sm btn--outline" disabled={idx === 0} onClick={() => setModal({ type: "photo", albumId: album.id, photoIdx: idx - 1 })}>← Previous Photo</button>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", alignSelf: "center" }}>{idx + 1} / {album.photos.length}</span>
          <button type="button" className="btn btn--sm btn--outline" disabled={idx >= album.photos.length - 1} onClick={() => setModal({ type: "photo", albumId: album.id, photoIdx: idx + 1 })}>Next Photo →</button>
        </div>
      </Modal>
    );
  }

  if (modal.type === "video") {
    const vid = HIGHLIGHT_VIDEOS.find((v) => v.id === modal.id) || HIGHLIGHT_VIDEOS[0];
    const safeVideo = vid.videoUrl ? safeUrl(vid.videoUrl, "") : "";
    return (
      <Modal isOpen eyebrow="Championship Video" title={vid.title} onClose={close}>
        <div style={{ position: "relative", borderRadius: "var(--r-box)", overflow: "hidden", marginBottom: "0.9rem", background: "#000" }}>
          {safeVideo ? (
            <iframe
              title={vid.title}
              src={safeVideo}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={{ width: "100%", height: "320px", border: 0, display: "block" }}
            />
          ) : (
            <>
              <img src={vid.thumb} alt={vid.title} loading="lazy" style={{ width: "100%", maxHeight: "300px", objectFit: "cover", opacity: 0.72 }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "0.5rem", color: "#fff", textAlign: "center", padding: "1rem" }}>
                <span className="pill" style={{ background: "rgba(0,0,0,0.72)", color: "#fff", borderColor: "rgba(255,255,255,0.28)" }}>Video coming soon</span>
              </div>
            </>
          )}
        </div>
        <div style={{ display: "flex", gap: "0.4rem", marginBottom: "0.5rem", flexWrap: "wrap" }}>
          <SampleBadge show={vid.sample} />
        </div>
        <p style={{ fontSize: "0.94rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>{vid.description}</p>
        <div className="panel" style={{ padding: "0.85rem" }}>
          <strong style={{ fontSize: "0.84rem" }}>Video Highlights &amp; Timestamps</strong>
          <ul style={{ margin: "0.4rem 0 0 1.1rem", fontSize: "0.86rem", color: "var(--text-muted)" }}>
            {vid.highlights.map((h) => <li key={h}>{h}</li>)}
          </ul>
        </div>
      </Modal>
    );
  }

  if (modal.type === "dojo") {
    const dojo = DOJOS.find((d) => d.id === modal.id) || DOJOS[0];
    return (
      <Modal isOpen eyebrow={dojo.area} title={dojo.name} onClose={close}>
        <img src={dojo.image} alt={dojo.name} className="modal__img" loading="lazy" />
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "0.75rem" }}>
          {dojo.disciplines.map((x) => <span key={x} className="pill pill--crimson">{x}</span>)}
          <span className="pill pill--gold">{dojo.ageGroup}</span>
          <SampleBadge show={dojo.sample} />
        </div>
        <p style={{ fontSize: "0.92rem", marginBottom: "0.35rem" }}><strong>Head Coach:</strong> {dojo.coach}</p>
        <p style={{ fontSize: "0.92rem", marginBottom: "0.35rem" }}><strong>Batch Timings:</strong> {dojo.timings}</p>
        <p style={{ fontSize: "0.92rem", marginBottom: "0.35rem" }}><strong>Address:</strong> {dojo.address}</p>
        {dojo.phone && (
          <p style={{ fontSize: "0.92rem", marginBottom: "0.95rem" }}><strong>Contact Phone:</strong> {dojo.phone}</p>
        )}
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", marginTop: "0.75rem" }}>
          {dojo.mapUrl && (
            <a href={safeUrl(dojo.mapUrl)} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--sm">📍 Open in Google Maps</a>
          )}
          <button type="button" className="btn btn--outline btn--sm" onClick={() => { close(); onNavigate("/contact"); }}>Inquire About Joining</button>
        </div>
      </Modal>
    );
  }

  if (modal.type === "member") {
    const all = [...MEMBERS_HIERARCHY.tier1, ...MEMBERS_HIERARCHY.tier2, ...MEMBERS_HIERARCHY.tier3];
    const m = all.find((x) => x.id === modal.id) || all[0];
    return (
      <Modal isOpen eyebrow={m.role} title={m.name} onClose={close}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem", flexWrap: "wrap" }}>
          <div className="member-avatar" style={{ margin: 0, width: "68px", height: "68px", fontSize: "1.25rem" }}>{m.initials}</div>
          <div>
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "0.35rem" }}>
              <span className="pill pill--gold">Tenure: {m.tenure}</span>
              <SampleBadge show={m.sample} />
            </div>
            <div style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>📍 {m.location}</div>
          </div>
        </div>
        <p style={{ marginBottom: "0.85rem", lineHeight: 1.6 }}>{m.bio}</p>
        <div className="panel" style={{ padding: "0.85rem", background: "var(--surface-soft)" }}>
          <strong style={{ fontSize: "0.82rem", color: "var(--gold)" }}>Credentials &amp; Standing</strong>
          <p style={{ fontSize: "0.88rem", marginTop: "0.25rem" }}>{m.credentials}</p>
        </div>
      </Modal>
    );
  }

  const shareUrl = window.location.href;
  const copyShareUrl = () => {
    navigator.clipboard?.writeText(shareUrl);
    setShareNote("✓ Link copied to clipboard!");
  };
  const nativeShare = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: SITE_SETTINGS.districtName, url: shareUrl }); return; } catch { /* ignore */ }
    }
    copyShareUrl();
  };

  return (
    <Modal isOpen eyebrow="Share Website" title={SITE_SETTINGS.districtName} onClose={close}>
      <p style={{ fontSize: "0.92rem", color: "var(--text-muted)", marginBottom: "0.9rem" }}>
        Share Khurda&apos;s official Wushu portal with students, parents, coaches, and sports officials.
      </p>
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.9rem", flexWrap: "wrap" }}>
        <input type="text" className="input" value={shareUrl} readOnly style={{ flex: "1 1 180px", minWidth: 0, borderRadius: "var(--r-box)" }} />
        <button type="button" className="btn btn--primary" onClick={copyShareUrl}>Copy Link</button>
      </div>
      <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
        <a className="btn btn--outline btn--sm" target="_blank" rel="noopener noreferrer" href={safeUrl(`https://wa.me/?text=${encodeURIComponent(`Explore Khurda District Wushu Association (Odisha State HQ): ${shareUrl}`)}`)}>Share on WhatsApp</a>
        <button type="button" className="btn btn--outline btn--sm" onClick={nativeShare}>Device Share Sheet</button>
      </div>
      {shareNote && <p style={{ fontSize: "0.82rem", color: "var(--success)", marginTop: "0.65rem", fontWeight: 600 }}>{shareNote}</p>}
    </Modal>
  );
}
