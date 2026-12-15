import { useEffect, useState } from "react";

export default function SectionDots({ activeRoute, sections }) {
  const [activeId, setActiveId] = useState(sections[0]?.id || "");
  const currentActive = sections.some((s) => s.id === activeId)
    ? activeId
    : sections[0]?.id || "";

  useEffect(() => {
    if (sections.length < 2) return undefined;

    const updateActive = () => {
      if (window.scrollY < 40) {
        setActiveId(sections[0].id);
        return;
      }
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24;
      if (nearBottom) {
        setActiveId(sections[sections.length - 1].id);
        return;
      }

      let picked = sections[0].id;
      for (const sec of sections) {
        const el = document.getElementById(sec.id);
        if (el && el.getBoundingClientRect().top <= 160) {
          picked = sec.id;
        }
      }
      setActiveId(picked);
    };

    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive, { passive: true });

    const mainEl = document.getElementById("main");
    const mutationObserver = mainEl ? new MutationObserver(updateActive) : null;
    if (mainEl && mutationObserver) {
      mutationObserver.observe(mainEl, { childList: true, subtree: true });
    }

    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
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
