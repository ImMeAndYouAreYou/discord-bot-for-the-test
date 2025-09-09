const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { messages } = require('../config');
const { getProfile, removeNoteFromProfile } = require('../utils/dataManager');
const { isAuthorized } = require('../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('removenote')
        .setDescription('Remove a specific note from user profile')
        .addUserOption(option =>
            option.setName('member')
                .setDescription('User to remove note from')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('index')
                .setDescription('Note index to remove (starting from 1)')
                .setRequired(true)
                .setMinValue(1)),
    
    async execute(interaction) {
        // Check if user is authorized (admin only)
        if (!isAuthorized(interaction.user.id)) {
            return interaction.reply({ content: messages.unauthorized, ephemeral: true });
        }
        
        const targetUser = interaction.options.getUser('member');
        const noteIndex = interaction.options.getInteger('index') - 1; // Convert to 0-based index
        const userId = targetUser.id;
        const username = targetUser.username;
        
        // Get user profile
        const profile = await getProfile(userId);
        if (!profile) {
            return interaction.reply({ content: 'לא נמצא פרופיל עבור המשתמש הזה.', ephemeral: true });
        }
        
        // Check if notes exist
        if (!profile.notes || profile.notes.length === 0) {
            return interaction.reply({ content: 'אין הערות עבור המשתמש הזה.', ephemeral: true });
        }
        
        // Check if index is valid
        if (noteIndex < 0 || noteIndex >= profile.notes.length) {
            return interaction.reply({ 
                content: `אינדקס לא תקין. יש ${profile.notes.length} הערות. השתמש באינדקס בין 1 ל-${profile.notes.length}.`, 
                ephemeral: true 
            });
        }
        
        // Remove the note
        const removedNote = profile.notes[noteIndex];
        const success = await removeNoteFromProfile(userId, noteIndex);
        
        if (!success) {
            return interaction.reply({ content: 'אירעה שגיאה בהסרת ההערה.', ephemeral: true });
        }
        
        // Get updated profile to show remaining notes
        const updatedProfile = await getProfile(userId);
        
        const embed = new EmbedBuilder()
            .setTitle(`הערה הוסרה מפרופיל של ${username}`)
            .addFields({ name: 'הערה שהוסרה', value: removedNote.text, inline: false })
            .setColor(0xFF6B6B);
        
        // Show remaining notes if any
        if (updatedProfile.notes && updatedProfile.notes.length > 0) {
            const remainingNotes = updatedProfile.notes
                .map((note, index) => `${index + 1}. ${note.text}`)
                .join('\n');
            
            embed.addFields({ name: 'הערות שנותרו', value: remainingNotes, inline: false });
        } else {
            embed.addFields({ name: 'הערות שנותרו', value: 'אין הערות נוספות', inline: false });
        }
        
        await interaction.reply({ embeds: [embed] });
    }
};
