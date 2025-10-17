import { config as dotenvConfig } from 'dotenv';

// Load environment variables from .env file
dotenvConfig();

export const config = {
  discord: {
    token: process.env.DISCORD_TOKEN!,
    clientId: process.env.DISCORD_CLIENT_ID!,
  },
  google: {
    genaiApiKey: process.env.GOOGLE_GENAI_API_KEY!,
    driveApiKey: process.env.GOOGLE_DRIVE_API_KEY,
  },
  bot: {
    maxVideoSizeMB: parseInt(process.env.MAX_VIDEO_SIZE_MB || '500'),
    tempDir: process.env.TEMP_DIR || './temp',
  },
} as const;

// Validate required environment variables
export function validateConfig() {
  const required = [
    'DISCORD_TOKEN',
    'DISCORD_CLIENT_ID',
    'GOOGLE_GENAI_API_KEY',
  ];

  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
      'Please copy .env.example to .env and fill in the values.'
    );
  }
}
