import { existsSync } from "node:fs";
import { join } from "node:path";
import type { TrekImageCreditInfo, TrekPhotoInfo } from "@yompi/shared";
import { API_URL } from "@/lib/config";

const TREK_IMAGE_DIRECTORY = "treks";
const FALLBACK_IMAGE_NAME = "hero";

export type ImageCredit = Omit<TrekImageCreditInfo, "trekSlug">;

export interface TrekImage {
  src: string;
  credit: ImageCredit | null;
  uploaded: boolean;
}

function publicImagePath(name: string): string | null {
  const file = `${name}.jpg`;
  const exists = existsSync(join(process.cwd(), "public", TREK_IMAGE_DIRECTORY, file));

  return exists ? `/${TREK_IMAGE_DIRECTORY}/${file}` : null;
}

function uploadedImage(photo: TrekPhotoInfo): TrekImage {
  const { fileName, author, license, licenseUrl, sourceUrl } = photo;

  return {
    src: `${API_URL}/trek-photos/files/${fileName}`,
    credit: { author, license, licenseUrl, sourceUrl },
    uploaded: true,
  };
}

export function findTrekImage(
  slug: string,
  uploads: TrekPhotoInfo[],
  credits: TrekImageCreditInfo[],
): TrekImage | null {
  const upload = uploads.find((photo) => photo.trekSlug === slug);
  if (upload) return uploadedImage(upload);

  const own = publicImagePath(slug);
  if (own)
    return {
      src: own,
      credit: credits.find((credit) => credit.trekSlug === slug) ?? null,
      uploaded: false,
    };

  const fallback = publicImagePath(FALLBACK_IMAGE_NAME);

  return fallback ? { src: fallback, credit: null, uploaded: false } : null;
}
