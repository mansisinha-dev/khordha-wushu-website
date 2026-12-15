import { RECOGNITIONS } from "../data/aboutGovernance.js";
import { getPublicCmsSlice } from "./publicCmsCache.js";
import { cachedService, prepareList } from "./serviceUtils.js";

export async function getRecognitions() {
  return cachedService("recognitions", async () => {
    const live = await getPublicCmsSlice("recognitions");
    if (!Array.isArray(live)) return prepareList(RECOGNITIONS);
    return prepareList(live).map((rec) => ({
      ...rec,
      certificatePlaceholder: rec.certificatePlaceholder || {
        eyebrow: rec.sample
          ? "Sample Certificate Layout"
          : "Affiliation Document",
        title: `${rec.body} Recognition`,
        refLabel: rec.refLabel || "",
        validityLabel: rec.validityLabel || "",
        signatoryLabel: rec.signatoryLabel || "",
        note: rec.note || "",
        certificateImage: rec.certificateImage || "",
      },
    }));
  });
}
