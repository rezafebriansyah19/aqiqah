import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { fileTypeFromBuffer } from 'file-type';
import { badRequest } from './errors.js';

export const ALLOWED_IMAGE_MIME = Object.freeze(['image/jpeg', 'image/png', 'image/webp']);

/**
 * Membaca file multipart ke buffer dengan batas ukuran, lalu memvalidasi
 * MIME dari header DAN dari magic bytes (bukan dari ekstensi nama file).
 */
export async function readValidatedImage(file, maxBytes) {
  if (!file) throw badRequest('File gambar wajib diunggah.');
  if (!ALLOWED_IMAGE_MIME.includes(file.mimetype)) {
    throw badRequest('Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.');
  }
  const buffer = await file.toBuffer();
  if (file.file?.truncated || buffer.length > maxBytes) {
    throw badRequest(`Ukuran file maksimal ${Math.round(maxBytes / 1024 / 1024)} MB.`);
  }
  if (buffer.length === 0) throw badRequest('File kosong.');
  const detected = await fileTypeFromBuffer(buffer);
  if (!detected || !ALLOWED_IMAGE_MIME.includes(detected.mime)) {
    throw badRequest('Isi file bukan gambar yang valid.');
  }
  return buffer;
}

/**
 * Re-encode gambar ke WebP (menghapus metadata EXIF/GPS dan payload tersembunyi),
 * menyimpan dengan nama acak di direktori target.
 */
export async function saveImageAsWebp(buffer, directory, { maxWidth = 1600, quality = 82, thumbWidth } = {}) {
  await fs.mkdir(directory, { recursive: true });
  const name = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
  const pipeline = sharp(buffer, { failOn: 'error' }).rotate().resize({ width: maxWidth, withoutEnlargement: true });
  const { data, info } = await pipeline.webp({ quality }).toBuffer({ resolveWithObject: true });
  const fileName = `${name}.webp`;
  await fs.writeFile(path.join(directory, fileName), data);

  let thumbName = null;
  if (thumbWidth) {
    thumbName = `${name}-thumb.webp`;
    const thumb = await sharp(buffer).rotate().resize({ width: thumbWidth, withoutEnlargement: true }).webp({ quality: 75 }).toBuffer();
    await fs.writeFile(path.join(directory, thumbName), thumb);
  }

  return { fileName, thumbName, width: info.width, height: info.height, size: data.length };
}

export async function removeFileQuietly(filePath) {
  try {
    await fs.unlink(filePath);
  } catch {
    // file mungkin sudah tidak ada
  }
}
