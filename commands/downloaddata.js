const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const { messages } = require('../config');
const { getProfile } = require('../utils/dataManager');
const { isAuthorized } = require('../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('downloaddata')
        .setDescription('Download user profile data as a text file')
        .addUserOption(option =>
            option.setName('member')
                .setDescription('User to download data for')
                .setRequired(true)),
    
    async execute(interaction) {
        // Check if user is authorized (admin only)
        if (!isAuthorized(interaction.user.id)) {
            return interaction.reply({ content: messages.unauthorized, ephemeral: true });
        }
        
        const targetUser = interaction.options.getUser('member');
        const userId = targetUser.id;
        const username = targetUser.username;
        
        // Get user profile
        const profile = await getProfile(userId);
        if (!profile) {
            return interaction.reply({ content: 'לא נמצא פרופיל עבור המשתמש הזה.', ephemeral: true });
        }
        
        // Format the data
        const formattedData = this.formatUserData(profile, username);
        
        // Create text file
        const buffer = Buffer.from(formattedData, 'utf8');
        const attachment = new AttachmentBuilder(buffer, { 
            name: `${username}_profile_data.txt` 
        });
        
        await interaction.reply({
            content: `נתוני הפרופיל של ${username}:`,
            files: [attachment],
            ephemeral: true
        });
    },
    
    formatUserData(profile, discordName) {
        const systemsList = profile.systems && profile.systems.length > 0 
            ? profile.systems.join(', ') 
            : 'אין מערכות';
            
        const notesList = profile.notes && profile.notes.length > 0
            ? profile.notes.map((note, index) => `${index + 1}. ${note.text}`).join('\n')
            : 'אין הערות';
            
        const createdDate = profile.createdAt ? new Date(profile.createdAt).toLocaleString('he-IL') : 'לא זמין';
        const deletedDate = profile.deletedAt ? new Date(profile.deletedAt).toLocaleString('he-IL') : 'לא נמחק';
        
        return `discord name: ${discordName}
Real name: ${profile.realName || 'לא זמין'}
Roblox user: ${profile.robloxUsername || 'לא זמין'}
roblox profile: ${profile.profileLink || 'לא זמין'}

Systems: ${systemsList}

Notes: 
${notesList}

deleted Date: ${deletedDate}
Created Date: ${createdDate}`;
    }
};
