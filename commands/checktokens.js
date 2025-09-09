const { SlashCommandBuilder } = require('discord.js');
const { getTokens } = require('../utils/dataManager');
const { RoleManager } = require('../utils/roleManager');
const { messages } = require('../config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('checktokens')
        .setDescription('Check your token balance and discount percentage'),
    
    async execute(interaction) {
        const userId = interaction.user.id;
        
        try {
            // Get user's token count
            const tokenCount = await getTokens(userId);
            
            // Get user's discount percentage
            const discountPercent = await RoleManager.getUserDiscount(userId);
            
            // Send DM to the user
            try {
                await interaction.user.send(
                    `כמות טוקנים שלך: ${tokenCount}\n` +
                    `אחוזי הנחה: ${discountPercent}%`
                );
                
                await interaction.reply({
                    content: '✅ פרטי הטוקנים שלך נשלחו אליך בהודעה פרטית.',
                    ephemeral: true
                });
                
            } catch (dmError) {
                // If DM fails, show the info in ephemeral reply
                await interaction.reply({
                    content: 
                        `כמות טוקנים שלך: ${tokenCount}\n` +
                        `אחוזי הנחה: ${discountPercent}%`,
                    ephemeral: true
                });
            }
            
        } catch (error) {
            console.error('Error checking tokens:', error);
            await interaction.reply({
                content: '❌ אירעה שגיאה בבדיקת הטוקנים.',
                ephemeral: true
            });
        }
    }
};