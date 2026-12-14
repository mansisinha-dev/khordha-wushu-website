import { useEffect, useState } from "react";

export default function SectionDots({ activeRoute, sections }) {
  const [activeId, setActiveId] = useState(sections[0]?.id || "");

  useEffect(() => {
    if (activeRoute !== "/" || sections.length < 2) return undefined;

    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter(Boolean);

    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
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
    return () => observer.disconnect();
  }, [activeRoute, sections]);

  if (activeRoute !== "/" || sections.length < 2) return null;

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
          className={`s-dot${activeId === sec.id ? " is-active" : ""}`}
          aria-label={`Jump to ${sec.label}`}
          onClick={() => jumpTo(sec.id)}
        >
          <span className="s-dot__tip">{sec.label}</span>
        </button>
      ))}
    </aside>
  );
}
