# Quick Setup Guide

## 1. Install Dependencies

```bash
pnpm install
```

## 2. Setup Environment Variables

```bash
cp .env.example .env
```

Then edit `.env` with your credentials.

## 3. Register Discord Commands

```bash
pnpm run register-commands
```

## 4. Start the Bot

```bash
pnpm run dev
```

## Required Environment Variables

```env
DISCORD_TOKEN=your_discord_bot_token
DISCORD_CLIENT_ID=your_discord_client_id
GOOGLE_GENAI_API_KEY=your_google_genai_api_key
```

## Optional (for Google Drive support)

```env
GOOGLE_DRIVE_API_KEY=your_google_drive_api_key
```

## Getting API Keys

### Discord Bot Token
1. Go to https://discord.com/developers/applications
2. Create a new application
3. Go to "Bot" section → "Add Bot"
4. Copy the token

### Google Generative AI API Key
1. Go to https://aistudio.google.com/app/apikey
2. Click "Create API Key"
3. Copy the key

### Google Drive API Key (Optional)
1. Go to https://console.cloud.google.com/
2. Create a new project
3. Enable Google Drive API
4. Create credentials (API Key)

## Invite Bot to Your Server

1. Go to Discord Developer Portal
2. Select your application
3. Go to "OAuth2" → "URL Generator"
4. Select scopes: `bot`, `applications.commands`
5. Select permissions: `Send Messages`, `Attach Files`, `Use Slash Commands`
6. Copy and use the generated URL

## Usage

In Discord, use:

```
/analyze link: <video-url-or-google-drive-link>
```

## Troubleshooting

**Commands not showing?**
- Run `pnpm run register-commands`
- Wait a few minutes for Discord to sync

**Bot not responding?**
- Check that the bot is online
- Verify environment variables are set correctly
- Check bot has correct permissions in the channel

**Video processing fails?**
- Ensure video is publicly accessible
- Check video size is under 500MB
- For Google Drive, ensure file is shared with "Anyone with the link"
