import { useState } from "react";
import { SITE_SETTINGS } from "../../data/siteConfig";
import { safeUrl } from "../../utils/safeUrl";
import PageHero from "../common/PageHero";

const TOPICS = [
  "General Inquiry",
  "Join a Dojo / Beginner Batch",
  "Get your dojo featured",
  "Championship & Camp Information",
  "Sponsorship & Partners",
  "Other",
];

export default function ContactPage({ onNavigate }) {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const opts = SITE_SETTINGS.contactOptions;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    setStatusMsg(
      `✓ Inquiry received under "${topic}". Khurda HQ will contact you within 24 hours.`
    );
    setName("");
    setPhone("");
    setMessage("");
    setTopic(TOPICS[0]);
  };

  return (
    <>
      <PageHero
        crumb="Contact Us"
        title="Contact Khurda District Wushu HQ"
        subtitle="Reach association officials, ask to get your dojo featured, or locate our Kalinga Stadium headquarters."
        bgImage="/assets/taolu-action.webp"
        onNavigate={onNavigate}
      />

      <section
        className="section section--bg"
        style={{ backgroundImage: "url('/assets/athlete-emerald.webp')" }}
      >
        <div className="container">
          <div className="contact-grid">
            <div className="panel">
              <span className="eyebrow">Send a Message</span>
              <h2 style={{ marginBottom: "0.85rem" }}>Direct Inquiry Form</h2>
              <form className="form-stack" onSubmit={handleSubmit}>
                <div>
                  <label
                    htmlFor="contactTopic"
                    style={{ fontSize: "0.82rem", fontWeight: 700, display: "block", marginBottom: "0.25rem" }}
                  >
                    Topic
                  </label>
                  <select
                    id="contactTopic"
                    className="select"
                    required
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  >
                    {TOPICS.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <input
                  type="text"
                  className="input"
                  required
                  maxLength={80}
                  placeholder="Your Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <input
                  type="tel"
                  className="input"
                  required
                  maxLength={20}
                  placeholder="Phone / WhatsApp Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <textarea
                  className="textarea"
                  required
                  maxLength={800}
                  placeholder="Write your message, dojo location, or inquiry details..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <button type="submit" className="btn btn--primary">Send Inquiry</button>
                {statusMsg && (
                  <p style={{ fontSize: "0.86rem", color: "var(--success)", fontWeight: 600 }}>
                    {statusMsg}
                  </p>
                )}
              </form>
            </div>

            <div className="panel">
              <span className="eyebrow">HQ Channels</span>
              <h2 style={{ marginBottom: "0.75rem" }}>Khurda HQ Office &amp; Map</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem", fontSize: "0.9rem" }}>
                {opts.office && (
                  <>
                    <div>
                      <strong>📍 Khurda HQ / Training Centre:</strong> Pumas Sports Complex, Road 4, Unit 6, Ganga Nagar, Bhubaneswar, Odisha 751001
                    </div>
                    <div>
                      <strong>🏛️ WAO State Office:</strong> B-2/4, Kharvel Nagar, Unit-3, Bhubaneswar, Odisha 751001
                    </div>
                  </>
                )}
                {opts.phone && (
                  <div>
                    <strong>📞 Phone:</strong> +91 94370 11204 (Sample Desk · Mon–Sat, 9 AM – 6 PM)
                  </div>
                )}
                {opts.whatsapp && (
                  <div>
                    <strong>💬 WhatsApp Desk:</strong> +91 94370 11204 (Sample)
                  </div>
                )}
                {opts.email && (
                  <div>
                    <strong>✉️ Email:</strong> wushuodisha@gmail.com (WAO Official)
                  </div>
                )}
              </div>

              {opts.maps && (
                <div style={{ position: "relative", marginTop: "0.85rem", borderRadius: "var(--r-box)", overflow: "hidden", border: "1px solid var(--border)", background: "var(--surface-soft)" }}>
                  <iframe
                    className="map-frame"
                    title="Khurda District Wushu HQ Google Map"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    src="https://maps.google.com/maps?q=Unit%206%20Ganga%20Nagar%20Bhubaneswar&t=&z=14&ie=UTF8&iwloc=&output=embed"
                  />
                  <div style={{ padding: "0.65rem 0.85rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", borderTop: "1px solid var(--border)", fontSize: "0.8rem" }}>
                    <span>
                      <strong>Google Maps Pin:</strong> Pumas Sports Complex, Unit 6, Ganga Nagar, Bhubaneswar
                    </span>
                    <a
                      href={safeUrl("https://maps.google.com/?q=Ganga+Nagar+Unit+6+Bhubaneswar")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--sm btn--outline"
                    >
                      Open Google Maps ↗
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
