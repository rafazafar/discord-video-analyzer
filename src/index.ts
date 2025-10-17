import { validateConfig } from './config.js';
import { startBot } from './bot.js';
import { startPeriodicCleanup, cleanupTempFiles } from './utils/cleanup.js';
import { mkdir } from 'fs/promises';
import { config } from './config.js';

async function main() {
  console.log('🤖 Discord Meeting Analyzer Bot');
  console.log('================================\n');

  try {
    // Validate environment variables
    console.log('🔍 Validating configuration...');
    validateConfig();
    console.log('✅ Configuration valid\n');

    // Create temp directory if it doesn't exist
    await mkdir(config.bot.tempDir, { recursive: true });
    console.log(`📁 Temp directory ready: ${config.bot.tempDir}\n`);

    // Start periodic cleanup
    startPeriodicCleanup(6); // Clean up every 6 hours

    // Start the bot
    console.log('🚀 Starting Discord bot...');
    await startBot();

    // Handle graceful shutdown
    const cleanup = () => {
      console.log('\n\n🛑 Shutting down...');
      process.exit(0);
    };

    process.on('SIGINT', cleanup);
    process.on('SIGTERM', cleanup);

  } catch (error) {
    console.error('❌ Failed to start bot:', error);
    process.exit(1);
  }
}

main();
