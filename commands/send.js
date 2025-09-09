const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { messages } = require('../config');
const { getSystem, getProfile } = require('../utils/dataManager');
const { isAuthorized } = require('../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('send')
        .setDescription('Send a system to a user (admin only)')
        .addUserOption(option =>
            option.setName('member')
                .setDescription('User to send the system to')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('system_name')
                .setDescription('Name of the system to send')
                .setRequired(true)),
    
    async execute(interaction) {
        if (!isAuthorized(interaction.user.id)) {
            return interaction.reply({ content: messages.unauthorized, ephemeral: true });
        }
        
        const user = interaction.options.getUser('member');
        const systemName = interaction.options.getString('system_name');
        
        // Check if the target user has a profile and owns the system
        const userProfile = await getProfile(user.id);
        
        if (!userProfile) {
            return interaction.reply({ 
                content: `❌ ${user.username} אין לו פרופיל במערכת.`, 
                ephemeral: true 
            });
        }
        
        if (!userProfile.systems || !userProfile.systems.includes(systemName)) {
            return interaction.reply({ 
                content: `❌ ל-${user.username} אין את המערכת "${systemName}" בפרופיל שלו.`, 
                ephemeral: true 
            });
        }
        
        const system = await getSystem(systemName);
        
        if (!system) {
            return interaction.reply({ content: messages.systemNotFound, ephemeral: true });
        }
        
        try {
            const embed = new EmbedBuilder()
                .setTitle(`מערכת: ${system.name}`)
                .setDescription(system.description)
                .addFields(
                    { name: 'שם הקובץ', value: system.fileName, inline: true },
                    { name: 'גודל הקובץ', value: `${(system.fileSize / 1024).toFixed(2)} KB`, inline: true }
                )
                .setColor(0x00AE86);
            
            await user.send({
                content: `🎯 קיבלת מערכת חדשה מ-${interaction.user.username}:`,
                embeds: [embed]
            });
            
            // Send file URL separately to ensure it's accessible
            await user.send({
                content: `📎 קישור להורדה: ${system.fileUrl}`
            });
            
            await interaction.reply({ content: `✅ המערכת "${systemName}" נשלחה ל-${user.username}.`, ephemeral: true });
            
        } catch (error) {
            console.error('Error sending system:', error);
            await interaction.reply({ content: `❌ לא ניתן לשלוח הודעה ל-${user.username}. ${messages.dmClosed}`, ephemeral: true });
        }
    }
};
