const { SlashCommandBuilder } = require('discord.js');
const { messages } = require('../config');
const { removeSystemFromProfile } = require('../utils/dataManager');
const { isAuthorized } = require('../utils/permissions');
const { RoleManager } = require('../utils/roleManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('removesystem')
        .setDescription('Remove a system from a member\'s profile (admin only)')
        .addUserOption(option =>
            option.setName('member')
                .setDescription('User to remove system from')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('system')
                .setDescription('System name to remove')
                .setRequired(true)),
    
    async execute(interaction) {
        if (!isAuthorized(interaction.user.id)) {
            return interaction.reply({ content: messages.unauthorized, ephemeral: true });
        }
        
        const user = interaction.options.getUser('member');
        const systemName = interaction.options.getString('system');
        
        const success = await removeSystemFromProfile(user.id, systemName);
        
        if (success) {
            // Update user's role after removing system
            await RoleManager.updateUserRole(interaction.guild, user.id);
            
            await interaction.reply({ content: `✅ המערכת "${systemName}" הוסרה מהפרופיל של ${user.username}.`, ephemeral: true });
        } else {
            await interaction.reply({ content: '❌ לא נמצא פרופיל או המערכת לא קיימת בפרופיל.', ephemeral: true });
        }
    }
};
