import { GALLERY_ALBUMS, HIGHLIGHT_VIDEOS } from "../data/landingShowcase";
import { prepareList } from "./serviceUtils";

export async function getGalleryAlbums() {
  return prepareList(GALLERY_ALBUMS);
}

export async function getHighlightVideos() {
  return prepareList(HIGHLIGHT_VIDEOS);
}

export async function getGalleryData() {
  return {
    albums: prepareList(GALLERY_ALBUMS),
    videos: prepareList(HIGHLIGHT_VIDEOS),
  };
}
