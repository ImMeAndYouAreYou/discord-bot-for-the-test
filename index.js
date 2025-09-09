const { Client, GatewayIntentBits, Collection, REST, Routes, ActivityType } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { token, clientId, guildId } = require('./config');
const InteractionHandler = require('./handlers/interactionHandler');

// Create Discord client
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.MessageContent
    ],
    partials: ['CHANNEL']
});

// Initialize commands collection
client.commands = new Collection();

// Load commands
async function loadCommands() {
    const commands = [];
    const commandsPath = path.join(__dirname, 'commands');
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        const command = require(filePath);
        
        if ('data' in command && 'execute' in command) {
            client.commands.set(command.data.name, command);
            commands.push(command.data.toJSON());
            console.log(`✅ Loaded command: ${command.data.name}`);
        } else {
            console.log(`⚠️ Command at ${filePath} is missing required "data" or "execute" property.`);
        }
    }

    return commands;
}

// Register commands
async function registerCommands() {
    try {
        const commands = await loadCommands();
        const rest = new REST().setToken(token);

        console.log(`🔄 Started refreshing ${commands.length} application (/) commands.`);

        if (guildId) {
            // Register commands for specific guild (faster for development)
            const data = await rest.put(
                Routes.applicationGuildCommands(clientId, guildId),
                { body: commands }
            );
            console.log(`✅ Successfully reloaded ${data.length} guild application (/) commands.`);
        } else {
            // Register commands globally
            const data = await rest.put(
                Routes.applicationCommands(clientId),
                { body: commands }
            );
            console.log(`✅ Successfully reloaded ${data.length} application (/) commands.`);
        }
    } catch (error) {
        console.error('❌ Error registering commands:', error);
    }
}

// Initialize interaction handler
const interactionHandler = new InteractionHandler(client);

// Bot events
client.once('ready', async () => {
    console.log(`🤖 Bot is ready! Logged in as ${client.user.tag}`);
    
    // Set bot status
    client.user.setActivity('Blatant Sales', { type: ActivityType.Playing });
    
    // Register commands when bot is ready
    await registerCommands();
    
    console.log('🎯 Bot is fully operational!');
});

client.on('interactionCreate', async (interaction) => {
    await interactionHandler.handle(interaction);
});

// Error handling
client.on('error', error => {
    console.error('❌ Discord client error:', error);
});

process.on('unhandledRejection', error => {
    console.error('❌ Unhandled promise rejection:', error);
});

process.on('uncaughtException', error => {
    console.error('❌ Uncaught exception:', error);
    process.exit(1);
});

// Login to Discord
client.login(token);
