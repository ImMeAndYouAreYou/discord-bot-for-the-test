const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { messages } = require('../config');
const { addNoteToProfile, getProfile } = require('../utils/dataManager');
const { isAuthorized } = require('../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('addnote')
        .setDescription('Add a note to user profile (admin only)')
        .addUserOption(option =>
            option.setName('member')
                .setDescription('User to add note to')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('note')
                .setDescription('Note text')
                .setRequired(true)),
    
    async execute(interaction) {
        // Check if user is authorized (admin only)
        if (!isAuthorized(interaction.user.id)) {
            return interaction.reply({ content: messages.unauthorized, ephemeral: true });
        }
        
        const targetUser = interaction.options.getUser('member');
        const noteText = interaction.options.getString('note');
        const userId = targetUser.id;
        const username = targetUser.username;
        
        // Check if user has a profile
        const profile = await getProfile(userId);
        if (!profile) {
            return interaction.reply({ content: 'לא נמצא פרופיל עבור המשתמש הזה.', ephemeral: true });
        }
        
        // Add note to profile
        const success = await addNoteToProfile(userId, noteText, interaction.user.id);
        
        if (!success) {
            return interaction.reply({ content: 'אירעה שגיאה בהוספת ההערה.', ephemeral: true });
        }
        
        // Get updated profile to show current notes
        const updatedProfile = await getProfile(userId);
        
        const embed = new EmbedBuilder()
            .setTitle(`הערה נוספה לפרופיל של ${username}`)
            .addFields({ name: 'הערה חדשה', value: noteText, inline: false })
            .setColor(0x00AE86);
        
        // Show all notes
        if (updatedProfile.notes && updatedProfile.notes.length > 0) {
            const allNotes = updatedProfile.notes
                .map((note, index) => `${index + 1}. ${note.text}`)
                .join('\n');
            
            embed.addFields({ name: 'כל ההערות', value: allNotes, inline: false });
        }
        
        await interaction.reply({ embeds: [embed] });
    }
};
