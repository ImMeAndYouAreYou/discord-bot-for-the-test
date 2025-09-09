const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { messages } = require('../config');
const { getSystem, getProfile } = require('../utils/dataManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('get')
        .setDescription('Get a system you own')
        .addStringOption(option =>
            option.setName('system_name')
                .setDescription('Name of the system to get')
                .setRequired(true)),
    
    async execute(interaction) {
        const systemName = interaction.options.getString('system_name');
        const userId = interaction.user.id;
        
        // Get user's profile to check if they own the system
        const profile = await getProfile(userId);
        
        if (!profile) {
            return interaction.reply({ 
                content: 'אין לך פרופיל. צור פרופיל תחילה באמצעות /createprofile.', 
                ephemeral: true 
            });
        }
        
        // Check if user has the system in their profile
        if (!profile.systems || !profile.systems.includes(systemName)) {
            return interaction.reply({ 
                content: 'אין לך את המערכת הזאת', 
                ephemeral: true 
            });
        }
        
        const system = await getSystem(systemName);
        
        if (!system) {
            return interaction.reply({ 
                content: messages.systemNotFound, 
                ephemeral: true 
            });
        }
        
        try {
            const embed = new EmbedBuilder()
                .setTitle(`מערכת: ${systemName}`)
                .setDescription(system.description)
                .addFields(
                    { name: 'שם הקובץ', value: system.fileName, inline: true },
                    { name: 'גודל הקובץ', value: `${(system.fileSize / 1024).toFixed(2)} KB`, inline: true }
                )
                .setColor(0x00AE86);
            
            await interaction.user.send({
                content: `🎯 המערכת שביקשת:`,
                embeds: [embed]
            });
            
            // Send file URL separately to ensure it's accessible
            await interaction.user.send({
                content: `📎 קישור להורדה: ${system.fileUrl}`
            });
            
            await interaction.reply({ 
                content: `✅ המערכת "${systemName}" נשלחה אליך בהודעה פרטית.`, 
                ephemeral: true 
            });
            
        } catch (error) {
            console.error('Error sending system:', error);
            await interaction.reply({ 
                content: messages.dmClosed, 
                ephemeral: true 
            });
        }
    }
};
