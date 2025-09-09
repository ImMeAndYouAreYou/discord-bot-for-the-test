const { SlashCommandBuilder } = require('discord.js');
const { removeTokens, getTokens } = require('../utils/dataManager');
const { isAuthorized } = require('../utils/permissions');
const { messages } = require('../config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('tokenused')
        .setDescription('Remove one token from a member (when they use a discount)')
        .addUserOption(option =>
            option.setName('member')
                .setDescription('The member who used a token')
                .setRequired(true)),
    
    async execute(interaction) {
        if (!isAuthorized(interaction.user.id)) {
            return interaction.reply({ content: messages.unauthorized, ephemeral: true });
        }
        
        const targetUser = interaction.options.getUser('member');
        
        try {
            // Check if user has any tokens
            const currentTokens = await getTokens(targetUser.id);
            
            if (currentTokens <= 0) {
                return interaction.reply({
                    content: `❌ ל-${targetUser.username} אין טוקנים זמינים.`,
                    ephemeral: true
                });
            }
            
            // Remove one token
            await removeTokens(targetUser.id, 1);
            const remainingTokens = await getTokens(targetUser.id);
            
            // Send DM to the user
            try {
                await targetUser.send(
                    `השתמשת בטוקן אחד\n` +
                    `כמות טוקנים שנשארה: ${remainingTokens}`
                );
            } catch (dmError) {
                console.error('Failed to send DM to user:', dmError);
            }
            
            await interaction.reply({
                content: `✅ הוסר טוקן אחד מ-${targetUser.username}.\nטוקנים שנשארו: ${remainingTokens}`,
                ephemeral: true
            });
            
        } catch (error) {
            console.error('Error removing token:', error);
            await interaction.reply({
                content: '❌ אירעה שגיאה בהסרת הטוקן.',
                ephemeral: true
            });
        }
    }
};
