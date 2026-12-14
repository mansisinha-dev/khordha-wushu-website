import { useEffect, useState } from "react";

export default function SectionDots({ activeRoute, sections }) {
  const [activeId, setActiveId] = useState(sections[0]?.id || "");
  const currentActive = sections.some((s) => s.id === activeId)
    ? activeId
    : sections[0]?.id || "";

  useEffect(() => {
    if (sections.length < 2) return undefined;

    let observer = null;
    const attach = () => {
      observer?.disconnect();
      const elements = sections
        .map((s) => document.getElementById(s.id))
        .filter(Boolean);
      if (!elements.length) return;

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setActiveId(entry.target.id);
            }
          }
        },
        { rootMargin: "-35% 0px -45% 0px", threshold: 0.01 },
      );
      elements.forEach((el) => observer.observe(el));
    };

    attach();
    const mainEl = document.getElementById("main");
    const mutationObserver = mainEl ? new MutationObserver(attach) : null;
    if (mainEl && mutationObserver) {
      mutationObserver.observe(mainEl, { childList: true, subtree: true });
    }

    return () => {
      observer?.disconnect();
      mutationObserver?.disconnect();
    };
  }, [activeRoute, sections]);

  if (sections.length < 2) return null;

  const jumpTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      const reduced = Boolean(
        window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,
      );
      el.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "start",
      });
      setActiveId(id);
    }
  };

  return (
    <aside className="section-dots" aria-label="Section Indicator">
      {sections.map((sec) => (
        <button
          key={sec.id}
          type="button"
          className={`s-dot${currentActive === sec.id ? " is-active" : ""}`}
          aria-label={`Jump to ${sec.label}`}
          onClick={() => jumpTo(sec.id)}
        >
          <span className="s-dot__tip">{sec.label}</span>
        </button>
      ))}
    </aside>
  );
}
