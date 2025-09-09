const { SlashCommandBuilder } = require('discord.js');
const { messages } = require('../config');
const { blacklistUser } = require('../utils/dataManager');
const { isAuthorized } = require('../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('blacklist')
        .setDescription('Blacklist a user from all commands (admin only)')
        .addUserOption(option =>
            option.setName('member')
                .setDescription('User to blacklist')
                .setRequired(true)),
    
    async execute(interaction) {
        if (!isAuthorized(interaction.user.id)) {
            return interaction.reply({ content: messages.unauthorized, ephemeral: true });
        }
        
        const user = interaction.options.getUser('member');
        await blacklistUser(user.id);
        
        await interaction.reply({ content: `✅ המשתמש ${user.username} נחסם מכל הפקודות.` });
    }
};
