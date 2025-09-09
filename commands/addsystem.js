const { SlashCommandBuilder } = require('discord.js');
const { messages } = require('../config');
const { saveSystem, addSystemToProfile } = require('../utils/dataManager');
const { isAuthorized } = require('../utils/permissions');
const { RoleManager } = require('../utils/roleManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('addsystem')
        .setDescription('Add a new system (admin only)')
        .addStringOption(option =>
            option.setName('name')
                .setDescription('System name')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('description')
                .setDescription('System description')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('file_url')
                .setDescription('File download URL')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('filename')
                .setDescription('Original filename')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('filesize')
                .setDescription('File size in bytes')
                .setRequired(true))
        .addUserOption(option =>
            option.setName('member')
                .setDescription('User to add system to (optional)')
                .setRequired(false)),
    
    async execute(interaction) {
        if (!isAuthorized(interaction.user.id)) {
            return interaction.reply({ content: messages.unauthorized, ephemeral: true });
        }
        
        const systemName = interaction.options.getString('name');
        const description = interaction.options.getString('description');
        const fileUrl = interaction.options.getString('file_url');
        const fileName = interaction.options.getString('filename');
        const fileSize = interaction.options.getInteger('filesize');
        const targetUser = interaction.options.getUser('member');
        
        // Create system object
        const system = {
            name: systemName,
            description: description,
            fileUrl: fileUrl,
            fileName: fileName,
            fileSize: fileSize,
            createdAt: new Date().toISOString(),
            createdBy: interaction.user.id
        };
        
        try {
            // Save the system
            await saveSystem(systemName, system);
            
            let response = `✅ המערכת "${systemName}" נוספה בהצלחה!`;
            
            // If a user was specified, add the system to their profile
            if (targetUser) {
                const success = await addSystemToProfile(targetUser.id, systemName);
                if (success) {
                    // Update user's role after adding system
                    await RoleManager.updateUserRole(interaction.guild, targetUser.id);
                    response += `\n✅ המערכת נוספה לפרופיל של ${targetUser.username}.`;
                } else {
                    response += `\n❌ לא ניתן להוסיף את המערכת לפרופיל של ${targetUser.username} (ייתכן שאין לו פרופיל).`;
                }
            }
            
            await interaction.reply({ content: response, ephemeral: true });
            
        } catch (error) {
            console.error('Error adding system:', error);
            await interaction.reply({ content: '❌ אירעה שגיאה בהוספת המערכת.', ephemeral: true });
        }
    }
};
