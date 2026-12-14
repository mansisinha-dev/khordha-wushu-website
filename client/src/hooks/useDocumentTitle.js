import { useEffect } from "react";

const PAGE_TITLES = {
  "/": "Home",
  "/about": "About Us",
  "/news": "News & Announcements",
  "/events": "Events & Calendar",
  "/gallery": "Gallery & Videos",
  "/achievements": "Achievements",
  "/dojos": "Explore Dojos",
  "/members": "Association Members",
  "/recognitions": "Official Recognitions",
  "/faqs": "FAQs",
  "/contact": "Contact Us",
};

const BASE_TITLE = "Khurda District Wushu Association";

export function useDocumentTitle(path) {
  useEffect(() => {
    const label = PAGE_TITLES[path] || "Page Not Found";
    document.title =
      path === "/"
        ? `${BASE_TITLE} — Odisha State HQ`
        : `${label} · ${BASE_TITLE}`;
  }, [path]);
}
