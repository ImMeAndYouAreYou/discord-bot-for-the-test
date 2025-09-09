const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');
const { messages, authorizedUsers } = require('../config');
const { saveProfile, getProfile, isBlacklisted, getTokens } = require('../utils/dataManager');
const { isAuthorized } = require('../utils/permissions');
const { sendProfileWebhook } = require('../utils/webhooks');
const { RoleManager } = require('../utils/roleManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('profile')
        .setDescription('View a profile')
        .addUserOption(option =>
            option.setName('member')
                .setDescription('User to view profile of (admin only)')
                .setRequired(false)),
    
    async execute(interaction) {
        // Check if user is blacklisted (only if viewing own profile)
        if (!interaction.options.getUser('member') && await isBlacklisted(interaction.user.id)) {
            return interaction.reply({ content: messages.blacklisted, ephemeral: true });
        }
        
        const targetUser = interaction.options.getUser('member');
        
        // If targeting another user, check permissions
        if (targetUser && !isAuthorized(interaction.user.id)) {
            return interaction.reply({ content: messages.unauthorized, ephemeral: true });
        }
        
        const userId = targetUser ? targetUser.id : interaction.user.id;
        const profile = await getProfile(userId);
        
        if (!profile) {
            return interaction.reply({ content: 'לא נמצא פרופיל עבור המשתמש הזה.', ephemeral: true });
        }
        
        const embed = new EmbedBuilder()
            .setTitle(`פרופיל של ${profile.discordName}`)
            .addFields(
                { name: 'שם ברובלוקס', value: profile.robloxUsername || profile.robloxName || 'לא זמין', inline: true },
                { name: 'שם אמיתי', value: profile.realName || 'לא זמין', inline: true },
                { name: 'קישור לפרופיל', value: profile.profileLink || 'לא זמין', inline: false }
            )
            .setColor(0x00AE86);
        
        // Add role and discount information if user has systems
        if (profile.systems && profile.systems.length > 0) {
            const systemCount = profile.systems.length;
            const roleInfo = RoleManager.getRoleDisplayInfo(systemCount);
            const tokenCount = await getTokens(userId);
            
            if (roleInfo) {
                embed.addFields(
                    { name: 'תפקיד', value: roleInfo.tierName, inline: true },
                    { name: 'אחוז הנחה', value: `${roleInfo.discount}%`, inline: true },
                    { name: 'טוקנים', value: tokenCount.toString(), inline: true }
                );
            } else {
                embed.addFields(
                    { name: 'טוקנים', value: tokenCount.toString(), inline: true }
                );
            }
        }
        
        if (profile.systems && profile.systems.length > 0) {
            const systemsList = profile.systems
                .map((system, index) => `${index + 1}. ${system}`)
                .join('\n');
            
            embed.addFields({
                name: 'מערכות',
                value: systemsList,
                inline: false
            });
        }
        
        if (profile.notes && profile.notes.length > 0) {
            const notesList = profile.notes.map((note, index) => {
                return `${index + 1}. ${note.text}`;
            }).join('\n');
            
            embed.addFields({
                name: 'הערות',
                value: notesList,
                inline: false
            });
        }
        
        await interaction.reply({ embeds: [embed] });
    }
};
