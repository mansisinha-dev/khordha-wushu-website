import { GALLERY_ALBUMS, HIGHLIGHT_VIDEOS } from "../data/landingShowcase.js";
import { loadPublicCmsData } from "./publicCmsCache.js";
import { cachedService, prepareList } from "./serviceUtils.js";

export async function getGalleryAlbums() {
  return cachedService("galleryAlbums", async () => {
    const cms = await loadPublicCmsData();
    if (!Array.isArray(cms?.albums)) {
      return prepareList(GALLERY_ALBUMS);
    }
    const livePhotos = prepareList(Array.isArray(cms.photos) ? cms.photos : []);
    return prepareList(cms.albums).map((alb) => {
      const photos = livePhotos.filter((ph) => ph.albumId === alb.id);
      return {
        ...alb,
        photos,
        count: photos.length,
      };
    });
  });
}

export async function getHighlightVideos() {
  return cachedService("highlightVideos", async () => {
    const cms = await loadPublicCmsData();
    const source = Array.isArray(cms?.videos) ? cms.videos : HIGHLIGHT_VIDEOS;
    return prepareList(source);
  });
}

export async function getGalleryData() {
  const [albums, videos] = await Promise.all([
    getGalleryAlbums(),
    getHighlightVideos(),
  ]);
  return { albums, videos };
}
