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
  const safeMapEmbed = info.mapEmbedUrl ? safeUrl(info.mapEmbedUrl, "") : "";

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
        subtitle="Reach state contact channels listed on wushuodisha.com, inquire about a dojo, or request a centre listing."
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
              <h2 className="mb-md">Direct Inquiry Form</h2>
              <form className="form-stack" onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="contactTopic" className="form-label">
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
                {statusMsg && <p className="form-status-note">{statusMsg}</p>}
              </form>
            </div>

            <div className="panel">
              <span className="eyebrow">WAO &amp; District Channels</span>
              <h2 className="mb-md">Contact Details &amp; Location</h2>
              {loading || error || !settings ? (
                <AsyncState loading={loading} error={error} onRetry={retry} />
              ) : (
                <>
                  <div className="flex-col text-md">
                    {opts.office && (
                      <>
                        <div>
                          <strong>
                            📍 WAO State Training Centre (per wushuodisha.com):
                          </strong>{" "}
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
                    <div className="text-xs text-muted">
                      District-specific desk number &amp; WhatsApp contact will
                      appear once provided by Khurda District Association.
                    </div>
                  </div>

                  {opts.maps && safeMapEmbed && (
                    <div className="map-card">
                      <iframe
                        className="map-frame"
                        title="WAO State Training Centre Google Map"
                        loading="lazy"
                        referrerPolicy="strict-origin-when-cross-origin"
                        src={safeMapEmbed}
                      />
                      <div className="map-card__bar">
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
