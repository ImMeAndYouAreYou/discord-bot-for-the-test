const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { messages } = require('../config');
const { getProfile, saveProfile } = require('../utils/dataManager');
const { sendProfileEditWebhook } = require('../utils/webhooks');
const { isAuthorized } = require('../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('editprofile')
        .setDescription('Edit a member\'s profile information (admin only)')
        .addUserOption(option =>
            option.setName('member')
                .setDescription('User to edit profile of')
                .setRequired(true)),
    
    async execute(interaction) {
        if (!isAuthorized(interaction.user.id)) {
            return interaction.reply({ content: messages.unauthorized, ephemeral: true });
        }
        
        const user = interaction.options.getUser('member');
        const profile = await getProfile(user.id);
        
        if (!profile) {
            return interaction.reply({ content: 'לא נמצא פרופיל עבור המשתמש הזה.', ephemeral: true });
        }
        
        try {
            // Send DM to start edit flow
            const dm = await interaction.user.createDM();
            await dm.send(`עריכת פרופיל עבור ${user.username}\n\nמה השם החדש ברובלוקס? (נוכחי: ${profile.robloxUsername || profile.robloxName})`);
            
            await interaction.reply({ content: `נשלחה אליך הודעה פרטית לעריכת הפרופיל של ${user.username}.`, ephemeral: true });
            
            // Store edit data
            global.profileEdits = global.profileEdits || {};
            global.profileEdits[interaction.user.id] = {
                targetUserId: user.id,
                targetUsername: user.username,
                currentProfile: { ...profile }
            };
            
            // Start edit flow
            await this.startEditFlow(interaction.user, dm);
            
        } catch (error) {
            console.error('Error starting edit flow:', error);
            await interaction.reply({ content: messages.dmClosed, ephemeral: true });
        }
    },
    
    async startEditFlow(user, channel) {
        const editData = global.profileEdits[user.id];
        const questions = [
            { key: 'robloxName', text: `מה השם החדש ברובלוקס? (נוכחי: ${editData.currentProfile.robloxUsername || editData.currentProfile.robloxName})` },
            { key: 'realName', text: `מה השם האמיתי החדש? (נוכחי: ${editData.currentProfile.realName})` },
            { key: 'profileLink', text: `מה הקישור החדש לפרופיל? (נוכחי: ${editData.currentProfile.profileLink})` }
        ];
        
        try {
            await this.askEditQuestions(user, channel, questions, 0, editData);
        } catch (error) {
            console.error('Error in edit flow:', error);
            await channel.send('❌ אירעה שגיאה בעריכת הפרופיל.');
        }
    },
    
    async askEditQuestions(user, channel, questions, questionIndex, editData) {
        if (questionIndex >= questions.length) {
            // All questions answered, show confirmation
            const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
            
            const changes = [];
            if (editData.newRobloxName && editData.newRobloxName !== (editData.currentProfile.robloxUsername || editData.currentProfile.robloxName)) {
                changes.push(`שם ברובלוקס: ${editData.currentProfile.robloxUsername || editData.currentProfile.robloxName} → ${editData.newRobloxName}`);
            }
            if (editData.newRealName && editData.newRealName !== editData.currentProfile.realName) {
                changes.push(`שם אמיתי: ${editData.currentProfile.realName} → ${editData.newRealName}`);
            }
            if (editData.newProfileLink && editData.newProfileLink !== editData.currentProfile.profileLink) {
                changes.push(`קישור לפרופיל: ${editData.currentProfile.profileLink} → ${editData.newProfileLink}`);
            }
            
            const embed = new EmbedBuilder()
                .setTitle('אישור עריכת פרופיל')
                .addFields(
                    { name: 'משתמש', value: editData.targetUsername, inline: true },
                    { name: 'שינויים', value: changes.length > 0 ? changes.join('\n') : 'אין שינויים', inline: false }
                )
                .setColor(0xFFA500);
            
            const confirmRow = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId(`profile_edit_confirm_${editData.targetUserId}`)
                        .setLabel('אישור')
                        .setStyle(ButtonStyle.Success),
                    new ButtonBuilder()
                        .setCustomId('profile_edit_cancel')
                        .setLabel('ביטול')
                        .setStyle(ButtonStyle.Danger)
                );
            
            await channel.send({
                content: 'אנא אשר את השינויים:',
                embeds: [embed],
                components: [confirmRow]
            });
            
            return;
        }
        
        const question = questions[questionIndex];
        if (questionIndex > 0) {
            await channel.send(question.text);
        }
        
        const collector = channel.createMessageCollector({
            filter: m => m.author.id === user.id,
            max: 1,
            time: 300000 // 5 minutes
        });
        
        collector.on('collect', async (message) => {
            const newValue = message.content.trim();
            
            if (question.key === 'robloxName') {
                editData.newRobloxName = newValue;
            } else if (question.key === 'realName') {
                editData.newRealName = newValue;
            } else if (question.key === 'profileLink') {
                editData.newProfileLink = newValue;
            }
            
            await this.askEditQuestions(user, channel, questions, questionIndex + 1, editData);
        });
        
        collector.on('end', async (collected) => {
            if (collected.size === 0) {
                await channel.send(messages.timeout);
                delete global.profileEdits[user.id];
            }
        });
    }
};
