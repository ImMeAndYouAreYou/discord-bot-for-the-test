const { SlashCommandBuilder } = require('discord.js');
const { addTokens, getTokens } = require('../utils/dataManager');
const { RoleManager } = require('../utils/roleManager');
const { isAuthorized } = require('../utils/permissions');
const { messages } = require('../config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('addtoken')
        .setDescription('Add tokens to a member')
        .addUserOption(option =>
            option.setName('member')
                .setDescription('The member to give tokens to')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('amount')
                .setDescription('Number of tokens to add')
                .setRequired(true)
                .setMinValue(1)),
    
    async execute(interaction) {
        if (!isAuthorized(interaction.user.id)) {
            return interaction.reply({ content: messages.unauthorized, ephemeral: true });
        }
        
        const targetUser = interaction.options.getUser('member');
        const amount = interaction.options.getInteger('amount');
        
        try {
            // Add tokens to the user
            await addTokens(targetUser.id, amount);
            
            // Get their discount percentage
            const discountPercent = await RoleManager.getUserDiscount(targetUser.id);
            
            // Send DM to the user
            try {
                await targetUser.send(
                    `קיבלת טוקנים להנחות בשרת.\n` +
                    `אחוזי ההנחה שלך: ${discountPercent}%`
                );
            } catch (dmError) {
                console.error('Failed to send DM to user:', dmError);
            }
            
            // Get new token count for confirmation
            const newTokenCount = await getTokens(targetUser.id);
            
            await interaction.reply({
                content: `✅ נוספו ${amount} טוקנים ל-${targetUser.username}.\nכמות טוקנים חדשה: ${newTokenCount}`,
                ephemeral: true
            });
            
        } catch (error) {
            console.error('Error adding tokens:', error);
            await interaction.reply({
                content: '❌ אירעה שגיאה בהוספת הטוקנים.',
                ephemeral: true
            });
        }
    }
};