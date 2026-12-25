import { useState } from "react";
import { getFaqs } from "../../services/faqService";
import {
  PREVIEW_NOTICE,
  PRIVACY_RETENTION_NOTE,
  submitFaqQuestion,
} from "../../services/enquiryService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import AsyncState from "../common/AsyncState";
import EmptyState from "../common/EmptyState";
import Icon from "../common/Icon";
import PageHero from "../common/PageHero";
import SectionBackground from "../common/SectionBackground";

const TOPICS = [
  "all",
  "Admissions",
  "Training & Gear",
  "Competitions",
  "Safety & Rules",
];

export default function FaqsPage({ onNavigate }) {
  const { data: faqs, loading, error, retry } = useAsyncData(getFaqs, []);
  const { data: content } = usePageContent("faqs");
  const hero = content?.hero;
  const sections = content?.sections || {};
  const [openId, setOpenId] = useState("");
  const [topic, setTopic] = useState("all");
  const [search, setSearch] = useState("");
  const [question, setQuestion] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [statusError, setStatusError] = useState(false);

  const q = search.trim().toLowerCase();
  const filteredFaqs = faqs.filter((faq) => {
    if (topic !== "all" && faq.topic !== topic) return false;
    if (q && !`${faq.q} ${faq.a} ${faq.topic || ""}`.toLowerCase().includes(q))
      return false;
    return true;
  });
  const activeId = openId || filteredFaqs[0]?.id || "";

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleaned = question.trim();
    if (!cleaned) return;
    const result = await submitFaqQuestion(cleaned);
    setStatusMsg(result.message);
    setStatusError(Boolean(result.error));
    if (result.delivered) {
      setQuestion("");
    }
  };

  return (
    <>
      <PageHero
        id="sec-faqs-top"
        crumb={hero?.crumb}
        title={hero?.title}
        subtitle={hero?.subtitle}
        bgImage={hero?.bgImage}
        onNavigate={onNavigate}
      />

      <SectionBackground id="sec-faqs-list" bgImage={sections.list?.bgImage}>
        <div className="faq-controls mb-lg">
          <input
            type="search"
            className="input"
            aria-label="Search frequently asked questions"
            placeholder="Search questions..."
            maxLength={80}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setOpenId("");
            }}
          />
          <div className="flex-row">
            {TOPICS.map((item) => (
              <button
                key={item}
                type="button"
                className={`tab-btn${topic === item ? " is-active" : ""}`}
                onClick={() => {
                  setTopic(item);
                  setOpenId("");
                }}
              >
                {item === "all" ? "All Topics" : item}
              </button>
            ))}
          </div>
        </div>

        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={retry} />
        ) : filteredFaqs.length ? (
          <div className="faq-list">
            {filteredFaqs.map((faq) => {
              const isOpen = activeId === faq.id;
              return (
                <div
                  key={faq.id}
                  className={`faq-item${isOpen ? " is-open" : ""}`}
                >
                  <button
                    type="button"
                    className="faq-q"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? "__none__" : faq.id)}
                  >
                    <span>
                      {faq.topic && (
                        <span className="pill pill--gold faq-topic-pill">
                          {faq.topic}
                        </span>
                      )}
                      {faq.q}
                    </span>
                    <span>{isOpen ? "−" : "+"}</span>
                  </button>
                  {isOpen && <div className="faq-a">{faq.a}</div>}
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={<Icon name="helpCircle" size={28} />}
            title="No Matching Questions"
            message="Try another keyword or switch back to All Topics."
          />
        )}

        <div id="sec-faqs-ask" className="panel panel--faq-submit">
          {sections.ask?.eyebrow && (
            <span className="eyebrow">{sections.ask.eyebrow}</span>
          )}
          {sections.ask?.title && (
            <h3 className="mb-xs">{sections.ask.title}</h3>
          )}
          <p className="form-status-note mb-md" role="note">
            {PREVIEW_NOTICE}
          </p>
          <form className="form-stack" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="faqQuestion" className="form-label">
                Your Question <span className="req-star">*</span>
              </label>
              <input
                id="faqQuestion"
                type="text"
                className="input"
                required
                maxLength={240}
                placeholder="e.g., What uniform is required for Sub-Junior Taolu?"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </div>
            <div className="flex-row--md">
              <button type="submit" className="btn btn--primary btn--sm">
                Submit Question
              </button>
              <a
                href="#/contact"
                className="btn btn--outline btn--sm"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("/contact");
                }}
              >
                Go to Full Contact Page
              </a>
            </div>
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
      </SectionBackground>
    </>
  );
}
