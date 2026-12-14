import { GALLERY_ALBUMS, HIGHLIGHT_VIDEOS } from "../data/landingShowcase.js";
import { cachedService, prepareList } from "./serviceUtils.js";

export async function getGalleryAlbums() {
  return cachedService("galleryAlbums", () => prepareList(GALLERY_ALBUMS));
}

export async function getHighlightVideos() {
  return cachedService("highlightVideos", () => prepareList(HIGHLIGHT_VIDEOS));
}

export async function getGalleryData() {
  const [albums, videos] = await Promise.all([
    getGalleryAlbums(),
    getHighlightVideos(),
  ]);
  return { albums, videos };
}
