/** The next/image `src` for a stored image. The loader (image-loader.ts) adds the width. */
export function mediaSrc(storageKey: string): string {
  if (!/^[a-f0-9]{64}$/.test(storageKey)) throw new Error('Unexpected storage key');
  return `/api/v1/media/${storageKey}`;
}

/**
 * Whether a photo is close enough to a frame's shape to fill it (D-086, D-087): its width-to-height ratio is within
 * 1/12 of the frame's, so filling the frame trims at most about 4% at each edge. For a 3:2 frame that is 11:8 to 13:8,
 * the same bounds the API uses to pick a group's photo (GROUP_PHOTO_FITS). Integer arithmetic, so the bounds are exact.
 */
export function fillsFrame({ width, height }: { width: number; height: number }, [frameW, frameH]: readonly [number, number]): boolean {
  const photo = 12 * width * frameH;
  return photo >= 11 * height * frameW && photo <= 13 * height * frameW;
}

/** Licence deed for the allow-listed licences (CC0, PDM, CC BY, CC BY-SA). Unknown text gets no link. */
export function licenceUrl(licence: string): string | null {
  const n = licence.trim().toUpperCase().replace(/[\s_]+/g, '-');
  if (/^CC0(-1\.0)?$/.test(n)) return 'https://creativecommons.org/publicdomain/zero/1.0/';
  if (/^(PDM|PUBLIC-DOMAIN-MARK)(-1\.0)?$/.test(n)) return 'https://creativecommons.org/publicdomain/mark/1.0/';
  const m = /^CC-BY(-SA)?-(\d\.\d)$/.exec(n);
  if (m) return `https://creativecommons.org/licenses/${m[1] ? 'by-sa' : 'by'}/${m[2]}/`;
  return null;
}
