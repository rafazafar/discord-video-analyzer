import { REST, Routes, SlashCommandBuilder } from 'discord.js';
import { config, validateConfig } from './config.js';

// Validate environment variables
validateConfig();

const commands = [
  new SlashCommandBuilder()
    .setName('analyze')
    .setDescription('Analyze a meeting recording and generate meeting minutes in English & Japanese')
    .addStringOption(option =>
      option
        .setName('link')
        .setDescription('Direct video URL (.mp4, .mov, etc.) or Google Drive link (must be public/viewable)')
        .setRequired(true)
    )
    .toJSON(),
];

const rest = new REST({ version: '10' }).setToken(config.discord.token);

try {
  console.log('Started refreshing application (/) commands.');

  await rest.put(
    Routes.applicationCommands(config.discord.clientId),
    { body: commands }
  );

  console.log('Successfully reloaded application (/) commands.');
} catch (error) {
  console.error('Error registering commands:', error);
  process.exit(1);
}
