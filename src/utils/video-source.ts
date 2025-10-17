import type { VideoSource } from '../types.js';

/**
 * Parse a URL to determine if it's a Google Drive link or direct video URL
 */
export function parseVideoSource(url: string): VideoSource {
  // Google Drive patterns:
  // https://drive.google.com/file/d/FILE_ID/view
  // https://drive.google.com/open?id=FILE_ID
  // https://drive.google.com/uc?id=FILE_ID

  const drivePatterns = [
    /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/,
    /drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/,
    /drive\.google\.com\/uc\?id=([a-zA-Z0-9_-]+)/,
  ];

  for (const pattern of drivePatterns) {
    const match = url.match(pattern);
    if (match) {
      return {
        type: 'google-drive',
        url,
        fileId: match[1],
      };
    }
  }

  // If not Google Drive, treat as direct URL
  return {
    type: 'direct-url',
    url,
  };
}

/**
 * Validate if a URL appears to be a video file
 */
export function isVideoUrl(url: string): boolean {
  const videoExtensions = ['.mp4', '.mkv', '.avi', '.mov', '.webm', '.flv', '.wmv'];
  const lowerUrl = url.toLowerCase();

  // Check if URL ends with video extension
  return videoExtensions.some(ext => lowerUrl.includes(ext));
}

/**
 * Get MIME type from file extension
 */
export function getMimeTypeFromUrl(url: string): string {
  const extension = url.toLowerCase().split('.').pop()?.split('?')[0];

  const mimeTypes: Record<string, string> = {
    'mp4': 'video/mp4',
    'mkv': 'video/x-matroska',
    'avi': 'video/x-msvideo',
    'mov': 'video/quicktime',
    'webm': 'video/webm',
    'flv': 'video/x-flv',
    'wmv': 'video/x-ms-wmv',
  };

  return mimeTypes[extension || ''] || 'video/mp4';
}
