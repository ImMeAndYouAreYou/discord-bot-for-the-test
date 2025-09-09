const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { developers, messages } = require('../config');
const { isBlacklisted } = require('../utils/dataManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('vouch')
        .setDescription('Add a vouch for a developer'),
    
    async execute(interaction) {
        // Check if user is blacklisted
        if (await isBlacklisted(interaction.user.id)) {
            return interaction.reply({ content: messages.blacklisted, ephemeral: true });
        }
        
        try {
            // Create developer selection buttons
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('vouch_qw0yz')
                        .setLabel('qw0yz')
                        .setStyle(ButtonStyle.Primary),
                    new ButtonBuilder()
                        .setCustomId('vouch_shamy')
                        .setLabel('Shamy')
                        .setStyle(ButtonStyle.Primary),
                    new ButtonBuilder()
                        .setCustomId('vouch_cancel')
                        .setLabel(messages.cancel)
                        .setStyle(ButtonStyle.Danger)
                );
            
            // Send DM to user
            await interaction.user.send({
                content: messages.selectDeveloper,
                components: [row]
            });
            
            await interaction.reply({ content: 'נשלחה אליך הודעה פרטית לביצוע ההוכחה.', ephemeral: true });
            
        } catch (error) {
            console.error('Error sending DM:', error);
            await interaction.reply({ content: messages.dmClosed, ephemeral: true });
        }
    }
};
