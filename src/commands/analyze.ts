import type { ChatInputCommandInteraction } from 'discord.js';
import { AttachmentBuilder } from 'discord.js';
import { downloadVideo } from '../utils/downloader.js';
import { processVideo } from '../services/gemini.js';
import { createMarkdownFile, generateFilename, enhanceMarkdown } from '../utils/formatter.js';
import { cleanupTempFiles } from '../utils/cleanup.js';
import { parseVideoSource, isVideoUrl } from '../utils/video-source.js';

export async function handleAnalyzeCommand(interaction: ChatInputCommandInteraction) {
  const link = interaction.options.getString('link', true);

  // Defer reply since this will take time
  await interaction.deferReply();

  let videoPath: string | undefined;
  let englishMarkdownPath: string | undefined;
  let japaneseMarkdownPath: string | undefined;

  try {
    // Validate the link
    const source = parseVideoSource(link);

    if (source.type === 'direct-url' && !isVideoUrl(link)) {
      await interaction.editReply({
        content: '❌ The provided URL does not appear to be a video file. Please provide a direct video URL (e.g., .mp4, .mov) or a Google Drive link.',
      });
      return;
    }

    // Update status: Downloading
    await interaction.editReply({
      content: '📥 **Step 1/4:** Downloading video...\nThis may take a few minutes depending on the file size.',
    });

    // Download the video
    const { path: downloadedPath, mimeType } = await downloadVideo(link);
    videoPath = downloadedPath;

    // Update status: Processing
    await interaction.editReply({
      content: '🤖 **Step 2/4:** Analyzing video with Gemini...\nThis may take several minutes for longer videos.',
    });

    // Process with Gemini (generates both languages based on video content)
    const { primary, secondary, primaryLang, secondaryLang } = await processVideo(videoPath, mimeType);

    // Update status: Formatting
    await interaction.editReply({
      content: '📝 **Step 3/4:** Generating meeting minutes documents (English & Japanese)...',
    });

    // Determine which output is English and which is Japanese
    const englishContent = primaryLang === 'english' ? primary : secondary;
    const japaneseContent = primaryLang === 'japanese' ? primary : secondary;

    // Create English markdown file
    const enhancedEnglish = enhanceMarkdown(englishContent);
    const baseFilename = generateFilename(primary);
    const englishFilename = baseFilename.replace('.md', '-en.md');
    englishMarkdownPath = await createMarkdownFile(enhancedEnglish, englishFilename);

    // Create Japanese markdown file
    const enhancedJapanese = enhanceMarkdown(japaneseContent);
    const japaneseFilename = baseFilename.replace('.md', '-ja.md');
    japaneseMarkdownPath = await createMarkdownFile(enhancedJapanese, japaneseFilename);

    // Send both markdown files as attachments
    const englishAttachment = new AttachmentBuilder(englishMarkdownPath, {
      name: englishFilename,
    });

    const japaneseAttachment = new AttachmentBuilder(japaneseMarkdownPath, {
      name: japaneseFilename,
    });

    // Extract title for the message
    const titleMatch = primary.match(/^#\s+(.+)$/m);
    const title = titleMatch ? titleMatch[1] : 'Meeting Minutes';

    await interaction.editReply({
      content: `✅ **Analysis Complete!**\n\n**${title}**\n\nYour meeting minutes have been generated in both English and Japanese (日本語).`,
      files: [englishAttachment, japaneseAttachment],
    });

    console.log(`✅ Successfully processed meeting for user ${interaction.user.tag}`);
  } catch (error) {
    console.error('Error processing video:', error);

    let errorMessage = '❌ An error occurred while processing your video.';

    if (error instanceof Error) {
      if (error.message.includes('size')) {
        errorMessage += '\n\n**Error:** ' + error.message;
      } else if (error.message.includes('GOOGLE_DRIVE_API_KEY')) {
        errorMessage += '\n\n**Error:** Google Drive links are not supported without API key configuration.';
      } else if (error.message.includes('Failed to download')) {
        errorMessage += '\n\n**Error:** Could not download the video. Please check if the link is accessible and try again.';
      } else {
        errorMessage += '\n\n**Error:** ' + error.message;
      }
    }

    errorMessage += '\n\nPlease try again or contact support if the issue persists.';

    await interaction.editReply({
      content: errorMessage,
    });
  } finally {
    // Clean up temporary files
    if (videoPath || englishMarkdownPath || japaneseMarkdownPath) {
      // Delay cleanup slightly to ensure Discord has time to read the files
      setTimeout(() => {
        cleanupTempFiles(videoPath!, englishMarkdownPath!, japaneseMarkdownPath!);
      }, 5000);
    }
  }
}
