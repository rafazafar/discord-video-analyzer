/**
 * Local test script to verify Gemini API integration
 * Run with: pnpm test <path-to-video-file>
 */

import { processVideo } from './services/gemini.js';
import { createMarkdownFile, generateFilename, enhanceMarkdown } from './utils/formatter.js';

// Validate only GOOGLE_GENAI_API_KEY for local testing
function validateLocalConfig() {
  if (!process.env.GOOGLE_GENAI_API_KEY) {
    throw new Error(
      'Missing GOOGLE_GENAI_API_KEY environment variable.\n' +
      'Please add it to your .env file.'
    );
  }
}
import { mkdir } from 'fs/promises';
import { config } from './config.js';
import * as path from 'path';
import * as fs from 'fs';

async function testLocal() {
  console.log('🧪 Discord Meeting Analyzer - Local Test');
  console.log('========================================\n');

  try {
    // Validate configuration (only Gemini API key needed for local test)
    console.log('🔍 Validating configuration...');
    validateLocalConfig();
    console.log('✅ Configuration valid\n');

    // Get video file path from command line
    const videoPath = process.argv[2];

    if (!videoPath) {
      console.error('❌ Error: Please provide a video file path');
      console.log('\nUsage:');
      console.log('  pnpm test <path-to-video-file>');
      console.log('\nExample:');
      console.log('  pnpm test ./sample-meeting.mp4');
      process.exit(1);
    }

    // Check if file exists
    if (!fs.existsSync(videoPath)) {
      console.error(`❌ Error: File not found: ${videoPath}`);
      process.exit(1);
    }

    // Get file info
    const stats = fs.statSync(videoPath);
    const sizeMB = stats.size / (1024 * 1024);
    console.log(`📁 File: ${path.basename(videoPath)}`);
    console.log(`📊 Size: ${sizeMB.toFixed(2)}MB\n`);

    if (sizeMB > config.bot.maxVideoSizeMB) {
      console.error(`❌ Error: File size exceeds maximum (${config.bot.maxVideoSizeMB}MB)`);
      process.exit(1);
    }

    // Ensure temp directory exists
    await mkdir(config.bot.tempDir, { recursive: true });

    // Determine MIME type from extension
    const ext = path.extname(videoPath).toLowerCase();
    const mimeTypes: Record<string, string> = {
      '.mp4': 'video/mp4',
      '.mkv': 'video/x-matroska',
      '.avi': 'video/x-msvideo',
      '.mov': 'video/quicktime',
      '.webm': 'video/webm',
    };
    const mimeType = mimeTypes[ext] || 'video/mp4';
    console.log(`🎬 MIME Type: ${mimeType}\n`);

    // Process the video
    console.log('🚀 Starting video analysis...\n');
    console.log('📤 Step 1/4: Uploading to Gemini Files API...');
    console.log('   (This may take several minutes depending on file size)\n');

    const startTime = Date.now();
    const { primary, secondary, primaryLang, secondaryLang } = await processVideo(videoPath, mimeType);
    const endTime = Date.now();
    const durationSeconds = ((endTime - startTime) / 1000).toFixed(1);

    console.log(`\n✅ Analysis complete in ${durationSeconds}s\n`);

    // Determine which output is English and which is Japanese
    const englishContent = primaryLang === 'english' ? primary : secondary;
    const japaneseContent = primaryLang === 'japanese' ? primary : secondary;

    // Save the English output
    console.log('💾 Saving meeting minutes (English & Japanese)...');
    const enhancedEnglish = enhanceMarkdown(englishContent);
    const baseFilename = generateFilename(primary);
    const englishFilename = baseFilename.replace('.md', '-en.md');
    const englishOutputPath = await createMarkdownFile(enhancedEnglish, englishFilename);

    // Save the Japanese output
    const enhancedJapanese = enhanceMarkdown(japaneseContent);
    const japaneseFilename = baseFilename.replace('.md', '-ja.md');
    const japaneseOutputPath = await createMarkdownFile(enhancedJapanese, japaneseFilename);

    console.log(`✅ English saved to: ${englishOutputPath}`);
    console.log(`✅ Japanese saved to: ${japaneseOutputPath}\n`);

    // Display language detection info
    console.log(`🔍 Detected primary language: ${primaryLang === 'japanese' ? 'Japanese (日本語)' : 'English'}`);
    console.log(`🌐 Generated translation: ${secondaryLang === 'japanese' ? 'Japanese (日本語)' : 'English'}\n`);

    // Display preview (primary language)
    console.log(`📄 Preview (${primaryLang === 'japanese' ? 'Japanese' : 'English'}):`);
    console.log('─'.repeat(80));
    const lines = primary.split('\n');
    const preview = lines.slice(0, 30).join('\n');
    console.log(preview);
    if (lines.length > 30) {
      console.log('\n... (truncated, see full output in files)');
    }
    console.log('─'.repeat(80));

    console.log('\n🎉 Test completed successfully!');
    console.log(`📝 English meeting minutes: ${englishOutputPath}`);
    console.log(`📝 Japanese meeting minutes (日本語): ${japaneseOutputPath}`);

  } catch (error) {
    console.error('\n❌ Test failed:', error);
    if (error instanceof Error) {
      console.error('Error details:', error.message);
      if (error.stack) {
        console.error('\nStack trace:');
        console.error(error.stack);
      }
    }
    process.exit(1);
  }
}

testLocal();
