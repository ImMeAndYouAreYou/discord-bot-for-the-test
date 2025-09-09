const { SlashCommandBuilder } = require('discord.js');
const { saveTokens, getTokens, resetAllTokens } = require('../utils/dataManager');
const { RoleManager } = require('../utils/roleManager');
const { isAuthorized } = require('../utils/permissions');
const { messages } = require('../config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('resettokens')
        .setDescription('Reset tokens for a member or all role members')
        .addSubcommand(subcommand =>
            subcommand
                .setName('member')
                .setDescription('Reset tokens for a specific member')
                .addUserOption(option =>
                    option.setName('user')
                        .setDescription('The member to reset tokens for')
                        .setRequired(true))
                .addIntegerOption(option =>
                    option.setName('amount')
                        .setDescription('New token amount')
                        .setRequired(true)
                        .setMinValue(0)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('allroles')
                .setDescription('Reset tokens for all members with system roles')
                .addIntegerOption(option =>
                    option.setName('amount')
                        .setDescription('New token amount for all role members')
                        .setRequired(true)
                        .setMinValue(0))),
    
    async execute(interaction) {
        if (!isAuthorized(interaction.user.id)) {
            return interaction.reply({ content: messages.unauthorized, ephemeral: true });
        }
        
        const subcommand = interaction.options.getSubcommand();
        const newAmount = interaction.options.getInteger('amount');
        
        try {
            if (subcommand === 'member') {
                // Reset tokens for specific member
                const targetUser = interaction.options.getUser('user');
                
                await saveTokens(targetUser.id, newAmount);
                
                // Send DM to the user
                try {
                    await targetUser.send(
                        `הטוקנים שלך להנחות בשרת אופסו.\n` +
                        `כמות נוכחית: ${newAmount}`
                    );
                } catch (dmError) {
                    console.error('Failed to send DM to user:', dmError);
                }
                
                await interaction.reply({
                    content: `✅ הטוקנים של ${targetUser.username} אופסו לכמות: ${newAmount}`,
                    ephemeral: true
                });
                
            } else if (subcommand === 'allroles') {
                // Reset tokens for all members with system roles
                const guild = interaction.guild;
                const membersWithRoles = await RoleManager.getMembersWithSystemRoles(guild);
                
                let successCount = 0;
                let dmFailCount = 0;
                
                for (const user of membersWithRoles) {
                    try {
                        await saveTokens(user.id, newAmount);
                        successCount++;
                        
                        // Send DM to each user
                        try {
                            await user.send(
                                `הטוקנים שלך להנחות בשרת אופסו.\n` +
                                `כמות נוכחית: ${newAmount}`
                            );
                        } catch (dmError) {
                            console.error(`Failed to send DM to ${user.username}:`, dmError);
                            dmFailCount++;
                        }
                        
                    } catch (error) {
                        console.error(`Error resetting tokens for ${user.username}:`, error);
                    }
                }
                
                let response = `✅ הטוקנים אופסו עבור ${successCount} חברים עם תפקידי מערכות.`;
                if (dmFailCount > 0) {
                    response += `\n⚠️ ${dmFailCount} הודעות פרטיות נכשלו.`;
                }
                
                await interaction.reply({
                    content: response,
                    ephemeral: true
                });
            }
            
        } catch (error) {
            console.error('Error resetting tokens:', error);
            await interaction.reply({
                content: '❌ אירעה שגיאה באיפוס הטוקנים.',
                ephemeral: true
            });
        }
    }
};
