import { Client, GatewayIntentBits, Events } from 'discord.js';
import { config } from './config.js';
import { handleAnalyzeCommand } from './commands/analyze.js';

export function createBot() {
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.DirectMessages,
    ],
  });

  client.once(Events.ClientReady, (readyClient) => {
    console.log(`✅ Bot is ready! Logged in as ${readyClient.user.tag}`);
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === 'analyze') {
      await handleAnalyzeCommand(interaction);
    }
  });

  return client;
}

export async function startBot() {
  const client = createBot();
  await client.login(config.discord.token);
  return client;
}
