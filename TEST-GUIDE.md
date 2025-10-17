# Testing Guide

This guide explains how to test the Gemini API integration locally without setting up Discord.

## Prerequisites

1. You must have `GOOGLE_GENAI_API_KEY` set in your `.env` file
2. You need a sample video file to test with

## Running the Test

### Basic Usage

```bash
pnpm test <path-to-video-file>
```

### Example

```bash
pnpm test ./sample-meeting.mp4
```

## What the Test Does

The test script will:

1. ✅ Validate your environment configuration (API keys)
2. 📁 Check that the video file exists
3. 📊 Display file size and MIME type
4. 📤 Upload the video to Gemini Files API
5. ⏳ Wait for processing (polls every 2 seconds)
6. 🤖 Generate meeting minutes using Gemini 2.5 Pro
7. 💾 Save the output as a Markdown file in `./temp/`
8. 📄 Display a preview of the generated minutes

## Expected Output

```
🧪 Discord Meeting Analyzer - Local Test
========================================

🔍 Validating configuration...
✅ Configuration valid

📁 File: sample-meeting.mp4
📊 Size: 45.23MB

🎬 MIME Type: video/mp4

🚀 Starting video analysis...

📤 Step 1/3: Uploading to Gemini Files API...
   (This may take several minutes depending on file size)

📤 Uploading video to Gemini Files API...
✅ Video uploaded: files/abc123xyz
📊 File URI: https://generativelanguage.googleapis.com/v1beta/files/abc123xyz
⏳ Waiting for file processing...
   File state: PROCESSING
   File state: PROCESSING
   File state: ACTIVE
✅ File processing complete
🤖 Generating meeting minutes with Gemini 2.5 Pro...
✅ Meeting minutes generated
📊 Output length: 2543 characters

✅ Analysis complete in 127.3s

💾 Saving meeting minutes...
✅ Saved to: ./temp/meeting-title-2025-10-18.md

📄 Preview:
────────────────────────────────────────────────────────────────────────────────
# Meeting Title

**Date:** October 18, 2025

## Participants
- John Doe
- Jane Smith
...

🎉 Test completed successfully!
📝 Full meeting minutes saved to: ./temp/meeting-title-2025-10-18.md
```

## Test Video Sources

You can test with:

1. **Your own video file**: Any video file on your local machine
2. **Sample meeting recordings**: Record a quick test meeting
3. **Downloaded videos**: Any publicly available meeting video

## Supported Formats

- MP4 (`.mp4`)
- MOV (`.mov`)
- AVI (`.avi`)
- MKV (`.mkv`)
- WebM (`.webm`)

## Troubleshooting

### "Missing required environment variables" error

Make sure you have created a `.env` file with your Google API key:

```bash
cp .env.example .env
# Edit .env and add your GOOGLE_GENAI_API_KEY
```

### "File not found" error

Check the file path is correct. Use:
- Relative path: `./videos/meeting.mp4`
- Absolute path: `/Users/username/videos/meeting.mp4`

### "File size exceeds maximum" error

The default maximum is 500MB. You can increase it in `.env`:

```env
MAX_VIDEO_SIZE_MB=1000
```

### API errors

If you get authentication errors:
1. Verify your API key is correct in `.env`
2. Check the key has access to Gemini API
3. Ensure you haven't exceeded API quotas

### "File processing failed" error

This can happen if:
- The video format is not supported
- The video is corrupted
- There was a temporary API issue

Try with a different video file.

## Next Steps

Once the test passes successfully:

1. Set up your Discord bot credentials in `.env`
2. Register Discord commands: `pnpm run register-commands`
3. Start the bot: `pnpm run dev`
4. Use `/analyze` command in Discord

## Output Location

Generated meeting minutes are saved to `./temp/` directory with filenames like:
- `meeting-title-2025-10-18.md`
- `project-kickoff-2025-10-18.md`

The filename is automatically generated from the meeting title detected in the content.
