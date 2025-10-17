import * as fs from 'fs';
import * as path from 'path';
import { config } from '../config.js';

/**
 * Delete a file if it exists
 */
export function deleteFile(filePath: string): void {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`🗑️  Deleted file: ${path.basename(filePath)}`);
    }
  } catch (error) {
    console.error(`Error deleting file ${filePath}:`, error);
  }
}

/**
 * Clean up temporary files
 */
export function cleanupTempFiles(...filePaths: string[]): void {
  for (const filePath of filePaths) {
    deleteFile(filePath);
  }
}

/**
 * Clean up all files in temp directory older than specified hours
 */
export async function cleanupOldTempFiles(hoursOld: number = 24): Promise<void> {
  try {
    const tempDir = config.bot.tempDir;

    if (!fs.existsSync(tempDir)) {
      return;
    }

    const files = fs.readdirSync(tempDir);
    const now = Date.now();
    const maxAge = hoursOld * 60 * 60 * 1000;

    let deletedCount = 0;

    for (const file of files) {
      const filePath = path.join(tempDir, file);
      const stats = fs.statSync(filePath);

      if (now - stats.mtimeMs > maxAge) {
        deleteFile(filePath);
        deletedCount++;
      }
    }

    if (deletedCount > 0) {
      console.log(`🧹 Cleaned up ${deletedCount} old temporary file(s)`);
    }
  } catch (error) {
    console.error('Error cleaning up old temp files:', error);
  }
}

/**
 * Setup periodic cleanup of temp files
 */
export function startPeriodicCleanup(intervalHours: number = 6): void {
  const intervalMs = intervalHours * 60 * 60 * 1000;

  setInterval(() => {
    cleanupOldTempFiles(24);
  }, intervalMs);

  console.log(`🧹 Periodic cleanup scheduled every ${intervalHours} hours`);
}
