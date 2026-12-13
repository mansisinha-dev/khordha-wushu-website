import { useState } from "react";
import { getSiteSettings } from "../../services/siteService";
import { submitEnquiry } from "../../services/enquiryService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { safeUrl } from "../../utils/safeUrl";
import AsyncState from "../common/AsyncState";
import PageHero from "../common/PageHero";

export default function ContactPage({ onNavigate }) {
  const {
    data: settings,
    loading,
    error,
    retry,
  } = useAsyncData(getSiteSettings);
  const topics = settings?.contactTopics || ["General Inquiry"];
  const [selectedTopic, setSelectedTopic] = useState("");
  const topic = selectedTopic || topics[0];
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const opts = settings?.contactOptions || {};
  const info = settings?.contactInfo || {};

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    const result = await submitEnquiry({
      topic,
      name: name.trim(),
      phone: phone.trim(),
      message: message.trim(),
    });
    setStatusMsg(result.message);
  };

  return (
    <>
      <PageHero
        crumb="Contact Us"
        title="Contact Khurda District Wushu"
        subtitle="Reach official state channels, inquire about joining a dojo, or request to feature a training centre."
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
                    style={{
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      display: "block",
                      marginBottom: "0.25rem",
                    }}
                  >
                    Topic
                  </label>
                  <select
                    id="contactTopic"
                    className="select"
                    required
                    value={topic}
                    onChange={(e) => setSelectedTopic(e.target.value)}
                  >
                    {topics.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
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
                <button type="submit" className="btn btn--primary">
                  Send Inquiry (Preview)
                </button>
                {statusMsg && (
                  <p
                    style={{
                      fontSize: "0.86rem",
                      color: "var(--gold)",
                      fontWeight: 600,
                    }}
                  >
                    {statusMsg}
                  </p>
                )}
              </form>
            </div>

            <div className="panel">
              <span className="eyebrow">WAO &amp; District Channels</span>
              <h2 style={{ marginBottom: "0.75rem" }}>
                Official Contact &amp; Location
              </h2>
              {loading || error || !settings ? (
                <AsyncState loading={loading} error={error} onRetry={retry} />
              ) : (
                <>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.55rem",
                      fontSize: "0.9rem",
                    }}
                  >
                    {opts.office && (
                      <>
                        <div>
                          <strong>📍 WAO State Training HQ:</strong>{" "}
                          {info.stateTrainingHq}
                        </div>
                        <div>
                          <strong>🏛️ WAO State Office:</strong>{" "}
                          {info.stateOffice}
                        </div>
                        <div>
                          <strong>📮 Correspondence Office:</strong>{" "}
                          {info.correspondence}
                        </div>
                      </>
                    )}
                    {opts.phone && info.statePhones?.length > 0 && (
                      <div>
                        <strong>📞 WAO State Phone:</strong>{" "}
                        {info.statePhones.join(", ")}
                      </div>
                    )}
                    {opts.email && info.email && (
                      <div>
                        <strong>✉️ WAO Email:</strong> {info.email}
                      </div>
                    )}
                    <div
                      style={{
                        fontSize: "0.82rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      District-specific desk number &amp; WhatsApp contact will
                      be added once confirmed by Khurda District Association.
                    </div>
                  </div>

                  {opts.maps && (
                    <div
                      style={{
                        position: "relative",
                        marginTop: "0.85rem",
                        borderRadius: "var(--r-box)",
                        overflow: "hidden",
                        border: "1px solid var(--border)",
                        background: "var(--surface-soft)",
                      }}
                    >
                      <iframe
                        className="map-frame"
                        title="WAO State Training HQ Google Map"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        src={info.mapEmbedUrl}
                      />
                      <div
                        style={{
                          padding: "0.65rem 0.85rem",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: "0.5rem",
                          borderTop: "1px solid var(--border)",
                          fontSize: "0.8rem",
                        }}
                      >
                        <span>
                          <strong>Google Maps Pin:</strong>{" "}
                          {info.stateTrainingHq}
                        </span>
                        <a
                          href={safeUrl(info.mapQueryUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn--sm btn--outline"
                        >
                          Open Google Maps ↗
                        </a>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
