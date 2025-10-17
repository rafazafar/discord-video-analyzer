# Discord Meeting Analyzer Bot

A powerful Discord bot that automatically analyzes meeting recordings and generates professional meeting minutes using Google's Gemini 2.5 Pro AI model.

## Features

- **Multiple Video Sources:** Supports both Google Drive links and direct video URLs
- **AI-Powered Analysis:** Uses Gemini 2.5 Pro for intelligent meeting transcription and analysis
- **Professional Output:** Generates structured meeting minutes in Markdown format
- **Discord Integration:** Simple slash command interface (`/analyze`)
- **Automatic Cleanup:** Manages temporary files automatically
- **Progress Updates:** Real-time status updates during processing

## Meeting Minutes Format

The bot generates comprehensive meeting minutes including:

- Meeting title and date
- List of participants
- Meeting overview
- Key discussion points
- Decisions made
- Action items with assignees and deadlines
- Next steps
- Additional notes

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [pnpm](https://pnpm.io/) package manager
- Discord Bot Token and Client ID
- Google Generative AI API Key
- (Optional) Google Drive API Key for Drive link support

## Setup

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and fill in your credentials:

```env
# Required
DISCORD_TOKEN=your_discord_bot_token_here
DISCORD_CLIENT_ID=your_discord_client_id_here
GOOGLE_GENAI_API_KEY=your_google_genai_api_key_here

# Optional (only needed for Google Drive links)
GOOGLE_DRIVE_API_KEY=your_google_drive_api_key_here
```

### 3. Create a Discord Bot

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and give it a name
3. Go to the "Bot" section and click "Add Bot"
4. Copy the bot token and add it to `.env` as `DISCORD_TOKEN`
5. Copy the Application ID and add it to `.env` as `DISCORD_CLIENT_ID`
6. Enable the following **Privileged Gateway Intents**:
   - Server Members Intent (optional, for better participant detection)
7. Go to "OAuth2" > "URL Generator"
   - Select scopes: `bot`, `applications.commands`
   - Select permissions: `Send Messages`, `Attach Files`, `Use Slash Commands`
   - Copy the generated URL and use it to invite the bot to your server

### 4. Get Google Generative AI API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create an API key
3. Add it to `.env` as `GOOGLE_GENAI_API_KEY`

### 5. (Optional) Setup Google Drive API

Only needed if you want to support Google Drive links:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google Drive API
4. Create an API key (Credentials > Create Credentials > API Key)
5. Add it to `.env` as `GOOGLE_DRIVE_API_KEY`

### 6. Register Slash Commands

Run this command to register the `/analyze` command with Discord:

```bash
pnpm run register-commands
```

### 7. Start the Bot

```bash
pnpm run dev
```

Or for production:

```bash
pnpm run start
```

## Usage

1. In any Discord channel where the bot has access, use the command:

   ```
   /analyze link: <your-video-url-or-drive-link>
   ```

2. The bot will:
   - Download the video
   - Upload it to Gemini for analysis
   - Generate professional meeting minutes
   - Send you a Markdown file with the results

3. The bot provides progress updates throughout the process.

## Supported Video Formats

- MP4 (`.mp4`)
- MOV (`.mov`)
- AVI (`.avi`)
- MKV (`.mkv`)
- WebM (`.webm`)
- FLV (`.flv`)
- WMV (`.wmv`)

## Limitations

- Maximum video size: 500MB (configurable in `.env`)
- Processing time depends on video length and size
- Google Drive links require API key configuration

## Project Structure

```
discord-meeting-analyzer/
├── src/
│   ├── commands/
│   │   └── analyze.ts          # Slash command handler
│   ├── services/
│   │   └── gemini.ts           # Gemini API integration
│   ├── utils/
│   │   ├── downloader.ts       # Video download utilities
│   │   ├── video-source.ts     # URL parsing utilities
│   │   ├── formatter.ts        # Markdown formatting
│   │   └── cleanup.ts          # File cleanup utilities
│   ├── bot.ts                  # Discord bot setup
│   ├── config.ts               # Configuration management
│   ├── types.ts                # TypeScript type definitions
│   ├── index.ts                # Main entry point
│   └── register-commands.ts    # Command registration script
├── temp/                       # Temporary files (auto-created)
├── .env.example               # Environment variables template
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Development

### Running in Development Mode

```bash
pnpm run dev
```

This starts the bot with hot-reloading enabled.

### Scripts

- `pnpm run dev` - Start with hot-reloading
- `pnpm run start` - Start in production mode
- `pnpm run register-commands` - Register Discord slash commands

## Troubleshooting

### "Missing required environment variables" error

Make sure you've created a `.env` file with all required variables from `.env.example`.

### "Google Drive links are not supported" error

You need to add `GOOGLE_DRIVE_API_KEY` to your `.env` file. See setup instructions above.

### Video download fails

- Check that the URL is publicly accessible
- Verify the file size is under the maximum limit
- For Google Drive links, ensure the file is shared with "Anyone with the link"

### Commands not showing in Discord

Run `pnpm run register-commands` to register the slash commands.

## Technologies Used

- **Runtime:** Node.js
- **Package Manager:** pnpm
- **Language:** TypeScript
- **Discord Library:** discord.js v14
- **AI Model:** Google Gemini 2.5 Pro
- **AI SDK:** @google/genai
- **Video Sources:** Google Drive API, Direct URLs

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

If you encounter any issues or have questions, please open an issue on the GitHub repository.
