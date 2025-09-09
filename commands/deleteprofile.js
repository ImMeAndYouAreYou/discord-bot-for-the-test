const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { messages } = require('../config');
const { deleteProfile, getProfile } = require('../utils/dataManager');
const { isAuthorized } = require('../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('deleteprofile')
        .setDescription('Delete a profile')
        .addUserOption(option =>
            option.setName('member')
                .setDescription('User to delete profile of (admin only)')
                .setRequired(false)),
    
    async execute(interaction) {
        const targetUser = interaction.options.getUser('member');
        
        // If targeting another user, check permissions
        if (targetUser && !isAuthorized(interaction.user.id)) {
            return interaction.reply({ content: messages.unauthorized, ephemeral: true });
        }
        
        const userId = targetUser ? targetUser.id : interaction.user.id;
        const username = targetUser ? targetUser.username : interaction.user.username;
        
        // Check if profile exists
        const profile = await getProfile(userId);
        if (!profile) {
            return interaction.reply({ content: 'לא נמצא פרופיל עבור המשתמש הזה.', ephemeral: true });
        }
        
        try {
            // Send DM for confirmation
            const dm = await interaction.user.createDM();
            
            const confirmRow = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId(`delete_profile_confirm_${userId}`)
                        .setLabel('אישור')
                        .setStyle(ButtonStyle.Danger),
                    new ButtonBuilder()
                        .setCustomId('delete_profile_cancel')
                        .setLabel('ביטול')
                        .setStyle(ButtonStyle.Secondary)
                );
            
            await dm.send({
                content: `האם אתה בטוח שאתה רוצה למחוק את הפרופיל של ${username}? כל המערכות שלו ששמורות על הפרופיל ימחקו. לא ניתן לשחזר פרופיל שנמחק.`,
                components: [confirmRow]
            });
            
            await interaction.reply({ content: 'נשלחה אליך הודעה פרטית לאישור מחיקת הפרופיל.', ephemeral: true });
            
        } catch (error) {
            console.error('Error sending DM:', error);
            await interaction.reply({ content: messages.dmClosed, ephemeral: true });
        }
    }
};
