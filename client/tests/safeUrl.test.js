import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  getDirectVideoUrl,
  getYouTubeEmbedUrl,
  safeUrl,
} from "../src/utils/safeUrl.js";
import { getImageUrl } from "../src/services/mediaService.js";

describe("safeUrl", () => {
  it("allows https, mailto, and tel links", () => {
    assert.equal(
      safeUrl("https://wushuodisha.com/contact"),
      "https://wushuodisha.com/contact",
    );
    assert.equal(
      safeUrl("mailto:wushuodisha@gmail.com"),
      "mailto:wushuodisha@gmail.com",
    );
    assert.equal(safeUrl("tel:+919437032264"), "tel:+919437032264");
  });

  it("blocks plain http and protocol-relative links", () => {
    assert.equal(safeUrl("http://example.com/page"), "#");
    assert.equal(safeUrl("//evil.example/redirect"), "#");
  });

  it("allows relative and hash links", () => {
    assert.equal(safeUrl("/news"), "/news");
    assert.equal(safeUrl("#sec-events"), "#sec-events");
  });

  it("blocks javascript: and invalid URLs", () => {
    assert.equal(safeUrl("javascript:alert(1)"), "#");
    assert.equal(safeUrl("DATA:text/html,<script>alert(1)</script>"), "#");
  });

  it("returns fallback for empty or non-string inputs", () => {
    assert.equal(safeUrl(""), "#");
    assert.equal(safeUrl("   "), "#");
    assert.equal(safeUrl(null), "#");
    assert.equal(safeUrl(undefined), "#");
    assert.equal(safeUrl(123, "/safe"), "/safe");
  });
});

describe("getYouTubeEmbedUrl", () => {
  it("builds youtube-nocookie embed URLs from valid YouTube links", () => {
    assert.equal(
      getYouTubeEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0",
    );
    assert.equal(
      getYouTubeEmbedUrl("https://youtu.be/dQw4w9WgXcQ"),
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0",
    );
    assert.equal(
      getYouTubeEmbedUrl("https://www.youtube.com/shorts/dQw4w9WgXcQ"),
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0",
    );
  });

  it("rejects non-YouTube URLs, http links, and invalid video IDs", () => {
    assert.equal(
      getYouTubeEmbedUrl("https://evil.example/watch?v=dQw4w9WgXcQ"),
      "",
    );
    assert.equal(
      getYouTubeEmbedUrl("http://www.youtube.com/watch?v=dQw4w9WgXcQ"),
      "",
    );
    assert.equal(getYouTubeEmbedUrl("https://www.youtube.com/watch?v=bad"), "");
    assert.equal(getYouTubeEmbedUrl(""), "");
  });
});

describe("getDirectVideoUrl", () => {
  it("allows https Cloudinary video and direct MP4 URLs", () => {
    assert.equal(
      getDirectVideoUrl(
        "https://res.cloudinary.com/demo/video/upload/v1/sample.mp4",
      ),
      "https://res.cloudinary.com/demo/video/upload/v1/sample.mp4",
    );
    assert.equal(
      getDirectVideoUrl("https://cdn.example.org/wushu/bout.webm"),
      "https://cdn.example.org/wushu/bout.webm",
    );
  });

  it("blocks plain http and non-video URLs", () => {
    assert.equal(
      getDirectVideoUrl("http://res.cloudinary.com/demo/video/upload/v1/a.mp4"),
      "",
    );
    assert.equal(getDirectVideoUrl("https://example.com/page.html"), "");
  });
});

describe("getImageUrl", () => {
  it("allows /assets paths and https links while blocking // and /\\ bypasses", () => {
    assert.equal(
      getImageUrl("/assets/hero-wushu.webp"),
      "/assets/hero-wushu.webp",
    );
    assert.equal(
      getImageUrl("https://res.cloudinary.com/demo/image/upload/v1/a.png"),
      "https://res.cloudinary.com/demo/image/upload/v1/a.png",
    );
    assert.equal(
      getImageUrl("//other-site/x.png", "/assets/fallback.webp"),
      "/assets/fallback.webp",
    );
    assert.equal(
      getImageUrl("/\\other-site/x.png", "/assets/fallback.webp"),
      "/assets/fallback.webp",
    );
  });
});
