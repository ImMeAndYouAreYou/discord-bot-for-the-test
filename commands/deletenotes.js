const { SlashCommandBuilder } = require('discord.js');
const { messages } = require('../config');
const { deleteProfileNotes, getProfile } = require('../utils/dataManager');
const { isAuthorized } = require('../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('deletenotes')
        .setDescription('Delete notes from a profile (admin only)')
        .addUserOption(option =>
            option.setName('member')
                .setDescription('User to delete notes from')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('type')
                .setDescription('Delete all notes or specific note by index')
                .setRequired(true)
                .addChoices(
                    { name: 'All Notes', value: 'all' },
                    { name: 'Specific Note', value: 'specific' }
                ))
        .addIntegerOption(option =>
            option.setName('index')
                .setDescription('Note index to delete (required if type is specific)')
                .setRequired(false)),
    
    async execute(interaction) {
        if (!isAuthorized(interaction.user.id)) {
            return interaction.reply({ content: messages.unauthorized, ephemeral: true });
        }
        
        const user = interaction.options.getUser('member');
        const type = interaction.options.getString('type');
        const noteIndex = interaction.options.getInteger('index');
        
        const profile = await getProfile(user.id);
        if (!profile) {
            return interaction.reply({ content: 'לא נמצא פרופיל עבור המשתמש הזה.', ephemeral: true });
        }
        
        if (!profile.notes || profile.notes.length === 0) {
            return interaction.reply({ content: 'אין הערות בפרופיל של המשתמש הזה.', ephemeral: true });
        }
        
        if (type === 'specific') {
            if (noteIndex === null || noteIndex < 1 || noteIndex > profile.notes.length) {
                return interaction.reply({ content: `❌ אינדקס לא תקין. אנא בחר מספר בין 1 ל-${profile.notes.length}.`, ephemeral: true });
            }
            
            const success = await deleteProfileNotes(user.id, noteIndex - 1);
            
            if (success) {
                await interaction.reply({ content: `✅ הערה מספר ${noteIndex} נמחקה מהפרופיל של ${user.username}.`, ephemeral: true });
            } else {
                await interaction.reply({ content: '❌ אירעה שגיאה במחיקת הההערה.', ephemeral: true });
            }
        } else {
            // Delete all notes
            const success = await deleteProfileNotes(user.id, null);
            
            if (success) {
                await interaction.reply({ content: `✅ כל ההערות נמחקו מהפרופיל של ${user.username}.`, ephemeral: true });
            } else {
                await interaction.reply({ content: '❌ אירעה שגיאה במחיקת ההערות.', ephemeral: true });
            }
        }
    }
};