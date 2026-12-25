import { useState } from "react";
import { getSiteSettings } from "../../services/siteService";
import {
  PREVIEW_NOTICE,
  PRIVACY_RETENTION_NOTE,
  submitEnquiry,
} from "../../services/enquiryService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import { safeUrl } from "../../utils/safeUrl";
import AsyncState from "../common/AsyncState";
import Icon from "../common/Icon";
import PageHero from "../common/PageHero";
import SectionBackground from "../common/SectionBackground";

export default function ContactPage({ onNavigate }) {
  const {
    data: settings,
    loading,
    error,
    retry,
  } = useAsyncData(getSiteSettings);
  const { data: content } = usePageContent("contact");
  const hero = content?.hero;
  const sections = content?.sections || {};
  const topics = settings?.contactTopics || ["General Inquiry"];
  const [selectedTopic, setSelectedTopic] = useState("");
  const topic = selectedTopic || topics[0];
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [statusError, setStatusError] = useState(false);

  const opts = settings?.contactOptions || {};
  const info = settings?.contactInfo || {};
  const safeMapEmbed = info.mapEmbedUrl ? safeUrl(info.mapEmbedUrl, "") : "";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || !message.trim())
      return;
    const result = await submitEnquiry({
      topic,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      message: message.trim(),
    });
    setStatusMsg(result.message);
    setStatusError(Boolean(result.error));
    if (result.delivered) {
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    }
  };

  return (
    <>
      <PageHero
        id="sec-contact-top"
        crumb={hero?.crumb}
        title={hero?.title}
        subtitle={hero?.subtitle}
        bgImage={hero?.bgImage}
        onNavigate={onNavigate}
      />

      <SectionBackground bgImage={sections.main?.bgImage}>
        <div className="contact-grid">
          <div id="sec-contact-form" className="panel">
            {sections.form?.eyebrow && (
              <span className="eyebrow">{sections.form.eyebrow}</span>
            )}
            {sections.form?.title && (
              <h2 className="mb-sm">{sections.form.title}</h2>
            )}
            <p className="form-status-note mb-md" role="note">
              {PREVIEW_NOTICE}
            </p>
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

              <div>
                <label htmlFor="contactName" className="form-label">
                  Full Name <span className="req-star">*</span>
                </label>
                <input
                  id="contactName"
                  type="text"
                  className="input"
                  required
                  maxLength={80}
                  placeholder="Your Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="contactEmail" className="form-label">
                  Email Address <span className="req-star">*</span>
                </label>
                <input
                  id="contactEmail"
                  type="email"
                  className="input"
                  required
                  maxLength={120}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="contactPhone" className="form-label">
                  Phone / WhatsApp Number <span className="req-star">*</span>
                </label>
                <input
                  id="contactPhone"
                  type="tel"
                  className="input"
                  required
                  minLength={10}
                  maxLength={phone.trim().startsWith("+") ? 14 : 10}
                  pattern="^(\+[1-9][0-9]{0,2}[\s-]?)?[0-9]{10}$"
                  title="Enter exact 10 digits, or +country code (e.g. +91) followed by 10 digits"
                  placeholder="10 digits or +91 10 digits"
                  value={phone}
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/[^\d+\s-]/g, "");
                    const digits = cleaned.replace(/\D/g, "");
                    if (!cleaned.startsWith("+") && digits.length > 10) return;
                    if (cleaned.startsWith("+") && digits.length > 13) return;
                    setPhone(cleaned);
                  }}
                />
              </div>

              <div>
                <label htmlFor="contactMessage" className="form-label">
                  Message <span className="req-star">*</span>
                </label>
                <textarea
                  id="contactMessage"
                  className="textarea"
                  required
                  maxLength={800}
                  placeholder="Write your message, dojo location, or inquiry details..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn--primary">
                Send Inquiry
              </button>
              <p className="text-xs text-muted">{PRIVACY_RETENTION_NOTE}</p>
              {statusMsg && (
                <p
                  className={statusError ? "admin-alert" : "form-status-note"}
                  role={statusError ? "alert" : "status"}
                >
                  {statusMsg}
                </p>
              )}
            </form>
          </div>

          <div id="sec-contact-info" className="panel">
            {sections.info?.eyebrow && (
              <span className="eyebrow">{sections.info.eyebrow}</span>
            )}
            {sections.info?.title && (
              <h2 className="mb-md">{sections.info.title}</h2>
            )}
            {loading || error || !settings ? (
              <AsyncState loading={loading} error={error} onRetry={retry} />
            ) : (
              <>
                <div className="flex-col text-md">
                  {opts.office && (
                    <>
                      <div>
                        <strong>
                          <Icon name="mapPin" size={14} /> WAO State Training
                          Centre (per wushuodisha.com):
                        </strong>{" "}
                        {info.stateTrainingHq}
                      </div>
                      <div>
                        <strong>
                          <Icon name="building" size={14} /> WAO State Office:
                        </strong>{" "}
                        {info.stateOffice}
                      </div>
                      <div>
                        <strong>
                          <Icon name="mail" size={14} /> Correspondence Office:
                        </strong>{" "}
                        {info.correspondence}
                      </div>
                    </>
                  )}
                  {opts.phone && info.statePhones?.length > 0 && (
                    <div>
                      <strong>
                        <Icon name="phone" size={14} /> WAO State Phone:
                      </strong>{" "}
                      {info.statePhones.join(", ")}
                    </div>
                  )}
                  {info.districtPhone && (
                    <div>
                      <strong>
                        <Icon name="phone" size={14} /> Khurda District Phone:
                      </strong>{" "}
                      <a
                        href={safeUrl(`tel:${info.districtPhone}`)}
                        className="news-link"
                      >
                        {info.districtPhone}
                      </a>
                    </div>
                  )}
                  {opts.email && info.email && (
                    <div className="flex-between">
                      <div>
                        <strong>
                          <Icon name="mail" size={14} /> WAO Email:
                        </strong>{" "}
                        <a
                          href={safeUrl(`mailto:${info.email}`)}
                          className="news-link"
                        >
                          {info.email}
                        </a>
                      </div>
                      <a
                        href={safeUrl(`mailto:${info.email}`)}
                        className="btn btn--sm btn--outline"
                      >
                        Email WAO ↗
                      </a>
                    </div>
                  )}
                  {sections.info?.pendingNote && (
                    <div className="text-xs text-muted">
                      {sections.info.pendingNote}
                    </div>
                  )}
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
                        <strong>Google Maps Pin:</strong> {info.stateTrainingHq}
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
      </SectionBackground>
    </>
  );
}
