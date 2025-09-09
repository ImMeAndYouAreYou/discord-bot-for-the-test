const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');
const { messages } = require('../config');
const { getSystem } = require('../utils/dataManager');
const { isAuthorized } = require('../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('remove')
        .setDescription('Remove a system (admin only)')
        .addStringOption(option =>
            option.setName('system_name')
                .setDescription('Name of the system to remove')
                .setRequired(true)),
    
    async execute(interaction) {
        if (!isAuthorized(interaction.user.id)) {
            return interaction.reply({ content: messages.unauthorized, ephemeral: true });
        }
        
        const systemName = interaction.options.getString('system_name');
        const system = await getSystem(systemName);
        
        if (!system) {
            return interaction.reply({ content: messages.systemNotFound, ephemeral: true });
        }
        
        // Show confirmation
        const confirmRow = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`remove_system_confirm_${systemName}`)
                    .setLabel(messages.confirmYes)
                    .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                    .setCustomId('remove_system_cancel')
                    .setLabel(messages.confirmNo)
                    .setStyle(ButtonStyle.Secondary)
            );
        
        const embed = new EmbedBuilder()
            .setTitle('אישור מחיקת מערכת')
            .setDescription(`האם אתה בטוח שברצונך למחוק את המערכת "${systemName}"?`)
            .addFields(
                { name: 'תיאור', value: system.description, inline: false }
            )
            .setColor(0xFF0000);
        
        await interaction.reply({
            embeds: [embed],
            components: [confirmRow],
            ephemeral: true
        });
    }
};
