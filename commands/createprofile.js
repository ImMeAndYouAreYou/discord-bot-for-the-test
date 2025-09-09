const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');
const { messages } = require('../config');
const { saveProfile, getProfile, isBlacklisted } = require('../utils/dataManager');
const { sendProfileWebhook } = require('../utils/webhooks');
const robloxValidator = require('../utils/robloxValidator');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('createprofile')
        .setDescription('Create your profile'),
    
    async execute(interaction) {
        // Check if user is blacklisted
        if (await isBlacklisted(interaction.user.id)) {
            return interaction.reply({ content: messages.blacklisted, ephemeral: true });
        }
        
        try {
            // Check if user already has a profile
            const existingProfile = await getProfile(interaction.user.id);
            if (existingProfile) {
                return await interaction.reply({ content: 'כבר יש לך פרופיל.', ephemeral: true });
            }
            
            // Send initial DM
            await interaction.user.send({ content: 'בבקשה שלח את ה-UserID של הרובלוקס שלך (מספר בלבד)' });
            await interaction.reply({ content: 'נשלחה אליך הודעה פרטית ליצירת הפרופיל.', ephemeral: true });
            
            // Start profile creation flow
            const channel = interaction.user.dmChannel || await interaction.user.createDM();
            await this.startProfileFlow(interaction.user, channel);
            
        } catch (error) {
            console.error('Error creating profile:', error);
            await interaction.reply({ content: messages.dmClosed, ephemeral: true });
        }
    },
    
    async startProfileFlow(user, channel) {
        const profileData = {};
        
        try {
            // Question 1: Roblox UserID
            const userIdCollector = channel.createMessageCollector({
                filter: m => m.author.id === user.id,
                max: 1,
                time: 300000 // 5 minutes
            });
            
            userIdCollector.on('collect', async (message) => {
                const userId = message.content.trim();
                
                // Validate UserID format
                if (!robloxValidator.isValidUserIdFormat(userId)) {
                    await channel.send('❌ UserID לא תקין. אנא שלח מספר בלבד (לדוגמה: 2904240556)');
                    return this.startProfileFlow(user, channel);
                }
                
                // Validate with Roblox API
                await channel.send('🔍 בודק את פרטי המשתמש ברובלוקס...');
                const robloxData = await robloxValidator.validateUser(userId);
                
                if (!robloxData) {
                    await channel.send('❌ לא נמצא משתמש עם UserID זה ברובלוקס. אנא בדוק שהמספר נכון ונסה שוב.');
                    return this.startProfileFlow(user, channel);
                }
                
                if (robloxData.isBanned) {
                    await channel.send('❌ המשתמש הזה חסום ברובלוקס. לא ניתן ליצור פרופיל עבור משתמש חסום.');
                    return;
                }
                
                profileData.robloxData = robloxData;
                await channel.send('✅ המשתמש נמצא! עכשיו בבקשה שלח את השם האמיתי שלך:');
                
                // Question 2: Real name
                const realNameCollector = channel.createMessageCollector({
                    filter: m => m.author.id === user.id,
                    max: 1,
                    time: 300000
                });
                
                realNameCollector.on('collect', async (message) => {
                    profileData.realName = message.content.trim();
                    
                    // Show confirmation with Roblox user details
                    const confirmRow = new ActionRowBuilder()
                        .addComponents(
                            new ButtonBuilder()
                                .setCustomId('profile_confirm_yes')
                                .setLabel(messages.confirmYes)
                                .setStyle(ButtonStyle.Success),
                            new ButtonBuilder()
                                .setCustomId('profile_confirm_no')
                                .setLabel(messages.confirmNo)
                                .setStyle(ButtonStyle.Danger)
                        );
                    
                    const embed = new EmbedBuilder()
                        .setTitle('🎮 אישור פרופיל רובלוקס')
                        .setDescription('אנא וודא שפרטי הרובלוקס נכונים:')
                        .addFields(
                            { name: '👤 שם משתמש', value: robloxData.username, inline: true },
                            { name: '✨ שם תצוגה', value: robloxData.displayName || robloxData.username, inline: true },
                            { name: '🆔 UserID', value: robloxData.id.toString(), inline: true },
                            { name: '📝 תיאור', value: robloxData.description || 'אין תיאור', inline: false },
                            { name: '🌟 שם אמיתי', value: profileData.realName, inline: true },
                            { name: '🔗 קישור לפרופיל', value: robloxData.profileUrl, inline: false }
                        )
                        .setThumbnail(robloxData.avatarUrl)
                        .setColor(0x00AE86)
                        .setFooter({ text: 'האם הפרטים נכונים?' });
                    
                    await channel.send({
                        embeds: [embed],
                        components: [confirmRow]
                    });
                    
                    // Store profile data for confirmation handler
                    global.pendingProfiles = global.pendingProfiles || {};
                    global.pendingProfiles[user.id] = {
                        discordId: user.id,
                        discordName: user.username,
                        robloxUserId: robloxData.id,
                        robloxUsername: robloxData.username,
                        robloxDisplayName: robloxData.displayName || robloxData.username,
                        realName: profileData.realName,
                        profileLink: robloxData.profileUrl,
                        avatarUrl: robloxData.avatarUrl,
                        createdAt: new Date().toISOString(),
                        systems: []
                    };
                });
                
                realNameCollector.on('end', async (collected) => {
                    if (collected.size === 0) {
                        await channel.send(messages.timeout);
                    }
                });
            });
            
            userIdCollector.on('end', async (collected) => {
                if (collected.size === 0) {
                    await channel.send(messages.timeout);
                }
            });
            
        } catch (error) {
            console.error('Error in profile flow:', error);
            await channel.send('❌ אירעה שגיאה ביצירת הפרופיל.');
        }
    }
};
