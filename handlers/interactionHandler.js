const ButtonHandler = require('./buttonHandler');

class InteractionHandler {
    constructor(client) {
        this.client = client;
        this.buttonHandler = new ButtonHandler(client);
    }

    async handle(interaction) {
        try {
            if (interaction.isChatInputCommand()) {
                await this.handleCommand(interaction);
            } else if (interaction.isButton() || interaction.isStringSelectMenu()) {
                await this.buttonHandler.handle(interaction);
            }
        } catch (error) {
            console.error('Error handling interaction:', error);
            
            const errorMessage = '❌ אירעה שגיאה בעיבוד הפקודה.';
            
            if (interaction.replied || interaction.deferred) {
                await interaction.followUp({ content: errorMessage, ephemeral: true });
            } else {
                await interaction.reply({ content: errorMessage, ephemeral: true });
            }
        }
    }

    async handleCommand(interaction) {
        const command = this.client.commands.get(interaction.commandName);
        
        if (!command) {
            console.error(`No command matching ${interaction.commandName} was found.`);
            return;
        }

        try {
            await command.execute(interaction);
        } catch (error) {
            console.error(`Error executing command ${interaction.commandName}:`, error);
            throw error;
        }
    }
}

module.exports = InteractionHandler;
