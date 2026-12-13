import { useState } from "react";
import { getFaqs } from "../../services/faqService";
import { submitFaqQuestion } from "../../services/enquiryService";
import { useAsyncData } from "../../hooks/useAsyncData";
import AsyncState from "../common/AsyncState";
import PageHero from "../common/PageHero";

export default function FaqsPage({ onNavigate }) {
  const { data: faqs, loading, error, retry } = useAsyncData(getFaqs, []);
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
        crumb="FAQs"
        title="Frequently Asked Questions"
        subtitle="Quick answers for parents, students, and coaches—plus an option to submit any other question."
        bgImage="/assets/athlete-emerald.webp"
        onNavigate={onNavigate}
      />

      <section
        className="section section--bg"
        style={{ backgroundImage: "url('/assets/hero-wushu.webp')" }}
      >
        <div className="container">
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

          <div
            className="panel"
            style={{ maxWidth: "820px", margin: "1.75rem auto 0" }}
          >
            <span className="eyebrow">Any Other Question?</span>
            <h3 style={{ marginBottom: "0.4rem" }}>
              Didn&apos;t find what you were looking for?
            </h3>
            <p
              style={{
                fontSize: "0.88rem",
                color: "var(--text-muted)",
                marginBottom: "0.85rem",
              }}
            >
              Type your question below and our Khurda HQ desk will respond or
              add it to our district FAQ.
            </p>
            <form className="form-stack" onSubmit={handleSubmit}>
              <input
                type="text"
                className="input"
                required
                maxLength={240}
                placeholder="e.g., What uniform is required for Sub-Junior Taolu?"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
              <div
                style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}
              >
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
              {statusMsg && (
                <p
                  style={{
                    fontSize: "0.84rem",
                    color: "var(--gold)",
                    fontWeight: 600,
                  }}
                >
                  {statusMsg}
                </p>
              )}
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
