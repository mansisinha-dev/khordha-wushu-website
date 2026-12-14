import { useState } from "react";
import { getFaqs } from "../../services/faqService";
import {
  PREVIEW_NOTICE,
  submitFaqQuestion,
} from "../../services/enquiryService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import AsyncState from "../common/AsyncState";
import PageHero from "../common/PageHero";
import SectionBackground from "../common/SectionBackground";

export default function FaqsPage({ onNavigate }) {
  const { data: faqs, loading, error, retry } = useAsyncData(getFaqs, []);
  const { data: content } = usePageContent("faqs");
  const hero = content?.hero;
  const sections = content?.sections || {};
  const [openIdx, setOpenIdx] = useState(0);
  const [question, setQuestion] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleaned = question.trim();
    if (!cleaned) return;
    const result = await submitFaqQuestion(cleaned);
    setStatusMsg(result.message);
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
        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={retry} />
        ) : (
          <div className="faq-list">
            {faqs.map((faq, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={faq.id}
                  className={`faq-item${isOpen ? " is-open" : ""}`}
                >
                  <button
                    type="button"
                    className="faq-q"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  >
                    <span>{faq.q}</span>
                    <span>{isOpen ? "−" : "+"}</span>
                  </button>
                  {isOpen && <div className="faq-a">{faq.a}</div>}
                </div>
              );
            })}
          </div>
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
                Your Question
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
                Submit Question (Preview)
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
            {statusMsg && <p className="form-status-note">{statusMsg}</p>}
          </form>
        </div>
      </SectionBackground>
    </>
  );
}
