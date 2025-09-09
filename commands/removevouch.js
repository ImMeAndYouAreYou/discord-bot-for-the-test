const { SlashCommandBuilder } = require('discord.js');
const { messages } = require('../config');
const { removeVouch } = require('../utils/dataManager');
const { isAuthorized } = require('../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('removevouch')
        .setDescription('Remove a vouch (admin only)')
        .addStringOption(option =>
            option.setName('developer')
                .setDescription('Developer name (qw0yz or Shamy)')
                .setRequired(true)
                .addChoices(
                    { name: 'qw0yz', value: '1204103872348557372' },
                    { name: 'Shamy', value: '1055141798630146148' }
                ))
        .addIntegerOption(option =>
            option.setName('index')
                .setDescription('Vouch number to remove')
                .setRequired(true)),
    
    async execute(interaction) {
        if (!isAuthorized(interaction.user.id)) {
            return interaction.reply({ content: messages.unauthorized, ephemeral: true });
        }
        
        const developerId = interaction.options.getString('developer');
        const vouchIndex = interaction.options.getInteger('index') - 1;
        
        const success = await removeVouch(developerId, vouchIndex);
        
        if (success) {
            await interaction.reply({ content: '✅ ההוכחה הוסרה בהצלחה.', ephemeral: true });
        } else {
            await interaction.reply({ content: '❌ לא נמצאה הוכחה עם המספר שצוין.', ephemeral: true });
        }
    }
};
