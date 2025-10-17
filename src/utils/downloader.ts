import { google } from 'googleapis';
import { config } from '../config.js';
import { parseVideoSource, getMimeTypeFromUrl } from './video-source.js';
import type { VideoSource } from '../types.js';
import * as fs from 'fs';
import * as path from 'path';
import { mkdir, writeFile } from 'fs/promises';

/**
 * Download a video from Google Drive
 */
async function downloadFromGoogleDrive(fileId: string, destPath: string): Promise<void> {
  const drive = google.drive({
    version: 'v3',
    auth: config.google.driveApiKey,
  });

  const dest = fs.createWriteStream(destPath);

  const response = await drive.files.get(
    {
      fileId: fileId,
      alt: 'media',
    },
    { responseType: 'stream' }
  );

  return new Promise((resolve, reject) => {
    response.data
      .on('end', () => {
        console.log('✅ Google Drive download complete');
        resolve();
      })
      .on('error', (err: Error) => {
        console.error('❌ Error downloading from Google Drive:', err);
        reject(err);
      })
      .pipe(dest);
  });
}

/**
 * Download a video from a direct URL
 */
async function downloadFromDirectUrl(url: string, destPath: string): Promise<void> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to download video: ${response.statusText}`);
  }

  const contentLength = response.headers.get('content-length');
  if (contentLength) {
    const sizeMB = parseInt(contentLength) / (1024 * 1024);
    if (sizeMB > config.bot.maxVideoSizeMB) {
      throw new Error(`Video size (${sizeMB.toFixed(2)}MB) exceeds maximum allowed size (${config.bot.maxVideoSizeMB}MB)`);
    }
  }

  const arrayBuffer = await response.arrayBuffer();
  await writeFile(destPath, Buffer.from(arrayBuffer));

  console.log('✅ Direct URL download complete');
}

/**
 * Download a video from either Google Drive or direct URL
 */
export async function downloadVideo(url: string): Promise<{ path: string; mimeType: string }> {
  // Ensure temp directory exists
  await mkdir(config.bot.tempDir, { recursive: true });

  const source: VideoSource = parseVideoSource(url);
  const timestamp = Date.now();
  const filename = `video_${timestamp}.mp4`;
  const destPath = path.join(config.bot.tempDir, filename);

  try {
    if (source.type === 'google-drive' && source.fileId) {
      if (!config.google.driveApiKey) {
        throw new Error('Google Drive API key not configured. Please set GOOGLE_DRIVE_API_KEY in .env');
      }
      await downloadFromGoogleDrive(source.fileId, destPath);
    } else {
      await downloadFromDirectUrl(source.url, destPath);
    }

    // Verify file exists and has content
    const stats = fs.statSync(destPath);
    if (stats.size === 0) {
      throw new Error('Downloaded file is empty');
    }

    const sizeMB = stats.size / (1024 * 1024);
    console.log(`📊 Video size: ${sizeMB.toFixed(2)}MB`);

    const mimeType = getMimeTypeFromUrl(url);
    return { path: destPath, mimeType };
  } catch (error) {
    // Clean up on error
    if (fs.existsSync(destPath)) {
      fs.unlinkSync(destPath);
    }
    throw error;
  }
}
