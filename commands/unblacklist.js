const { SlashCommandBuilder } = require('discord.js');
const { messages } = require('../config');
const { blacklistUser } = require('../utils/dataManager');
const { isAuthorized } = require('../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unblacklist')
        .setDescription('Remove a user from blacklist (admin only)')
        .addUserOption(option =>
            option.setName('member')
                .setDescription('User to remove from blacklist')
                .setRequired(true)),
    
    async execute(interaction) {
        if (!isAuthorized(interaction.user.id)) {
            return interaction.reply({ content: messages.unauthorized, ephemeral: true });
        }
        
        const user = interaction.options.getUser('member');
        
        // Remove from blacklist (passing false to blacklistUser function)
        const success = await blacklistUser(user.id, false);
        
        if (success) {
            await interaction.reply({ content: `✅ המשתמש ${user.username} הוסר מהרשימה השחורה.` });
        } else {
            await interaction.reply({ content: '❌ אירעה שגיאה בהסרת המשתמש מהרשימה השחורה.', ephemeral: true });
        }
    }
};
