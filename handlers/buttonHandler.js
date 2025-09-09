const { saveProfile, deleteProfile, removeSystem, getProfile, addVouch, removeVouch } = require('../utils/dataManager');
const { sendProfileWebhook, sendProfileEditWebhook, sendVouchWebhook } = require('../utils/webhooks');
const { RoleManager } = require('../utils/roleManager');
const { developers, messages } = require('../config');
const axios = require('axios');

class ButtonHandler {
    constructor(client) {
        this.client = client;
    }

    async handle(interaction) {
        const customId = interaction.customId;

        // Profile creation confirmation
        if (customId === 'profile_confirm_yes') {
            await this.handleProfileConfirm(interaction, true);
        } else if (customId === 'profile_confirm_no') {
            await this.handleProfileConfirm(interaction, false);
        }

        // Profile deletion
        else if (customId.startsWith('delete_profile_confirm_')) {
            const userId = customId.replace('delete_profile_confirm_', '');
            await this.handleProfileDeletion(interaction, userId);
        } else if (customId === 'delete_profile_cancel') {
            await interaction.update({ content: '❌ מחיקת הפרופיל בוטלה.', components: [] });
        }

        // Profile editing
        else if (customId.startsWith('profile_edit_confirm_')) {
            const targetUserId = customId.replace('profile_edit_confirm_', '');
            await this.handleProfileEdit(interaction, targetUserId);
        } else if (customId === 'profile_edit_cancel') {
            await interaction.update({ content: '❌ עריכת הפרופיל בוטלה.', components: [] });
        }

        // System removal
        else if (customId.startsWith('remove_system_confirm_')) {
            const systemName = customId.replace('remove_system_confirm_', '');
            await this.handleSystemRemoval(interaction, systemName);
        } else if (customId === 'remove_system_cancel') {
            await interaction.update({ content: '❌ מחיקת המערכת בוטלה.', components: [] });
        }

        // Vouch system
        else if (customId === 'vouch_qw0yz') {
            await this.handleVouchStart(interaction, '1204103872348557372');
        } else if (customId === 'vouch_shamy') {
            await this.handleVouchStart(interaction, '1055141798630146148');
        } else if (customId === 'vouch_cancel') {
            await interaction.update({ content: messages.vouchCancelled, components: [] });
        }

        // Vouch pagination
        else if (customId.startsWith('vouches_page_') || customId.startsWith('vouches_direct_')) {
            await this.handleVouchPagination(interaction);
        }

        // Payment method selection
        else if (customId.startsWith('payment_select_')) {
            await this.handlePaymentSelection(interaction);
        }
    }

    async handleProfileConfirm(interaction, confirmed) {
        if (!global.pendingProfiles || !global.pendingProfiles[interaction.user.id]) {
            return interaction.update({ content: '❌ לא נמצא פרופיל ממתין לאישור.', components: [] });
        }

        if (confirmed) {
            const profileData = global.pendingProfiles[interaction.user.id];
            await saveProfile(interaction.user.id, profileData);
            
            // Send webhook notification
            await sendProfileWebhook(profileData);
            
            // Update user role
            if (interaction.guild) {
                await RoleManager.updateUserRole(interaction.guild, interaction.user.id);
            }
            
            await interaction.update({ 
                content: messages.profileCreated, 
                embeds: [], 
                components: [] 
            });
            
            // Clean up
            delete global.pendingProfiles[interaction.user.id];
        } else {
            await interaction.update({ 
                content: '❌ יצירת הפרופיל בוטלה.', 
                embeds: [], 
                components: [] 
            });
            delete global.pendingProfiles[interaction.user.id];
        }
    }

    async handleProfileDeletion(interaction, userId) {
        const success = await deleteProfile(userId);
        
        if (success) {
            // Update user role
            if (interaction.guild) {
                await RoleManager.updateUserRole(interaction.guild, userId);
            }
            
            await interaction.update({ 
                content: messages.profileDeleted, 
                embeds: [], 
                components: [] 
            });
        } else {
            await interaction.update({ 
                content: '❌ אירעה שגיאה במחיקת הפרופיל.', 
                components: [] 
            });
        }
    }

    async handleProfileEdit(interaction, targetUserId) {
        const editData = global.profileEdits && global.profileEdits[interaction.user.id];
        
        if (!editData) {
            return interaction.update({ content: '❌ לא נמצא מידע עריכה.', components: [] });
        }

        const currentProfile = await getProfile(targetUserId);
        if (!currentProfile) {
            return interaction.update({ content: '❌ לא נמצא פרופיל לעריכה.', components: [] });
        }

        // Update profile with new data
        const updatedProfile = { ...currentProfile };
        if (editData.newRobloxName) updatedProfile.robloxUsername = editData.newRobloxName;
        if (editData.newRealName) updatedProfile.realName = editData.newRealName;
        if (editData.newProfileLink) updatedProfile.profileLink = editData.newProfileLink;

        await saveProfile(targetUserId, updatedProfile);
        
        // Send webhook notification
        await sendProfileEditWebhook(currentProfile, updatedProfile, interaction.user.username);
        
        await interaction.update({ 
            content: '✅ הפרופיל עודכן בהצלחה!', 
            embeds: [], 
            components: [] 
        });
        
        // Clean up
        delete global.profileEdits[interaction.user.id];
    }

    async handleSystemRemoval(interaction, systemName) {
        const success = await removeSystem(systemName);
        
        if (success) {
            await interaction.update({ 
                content: `✅ המערכת "${systemName}" נמחקה בהצלחה.`, 
                embeds: [], 
                components: [] 
            });
        } else {
            await interaction.update({ 
                content: '❌ אירעה שגיאה במחיקת המערכת.', 
                components: [] 
            });
        }
    }

    async handleVouchStart(interaction, developerId) {
        await interaction.update({ 
            content: `בחרת להוכיח עבור ${developers[developerId]}.\n\nכמה אתם מדרגים את השירות? (1-5):`, 
            components: [] 
        });

        // Store vouch data
        global.vouchData = global.vouchData || {};
        global.vouchData[interaction.user.id] = {
            developerId: developerId,
            discordName: interaction.user.username,
            step: 'rating'
        };

        // Start vouch collection process
        this.startVouchCollection(interaction.user, interaction.channel);
    }

    async startVouchCollection(user, channel) {
        const vouchData = global.vouchData[user.id];
        if (!vouchData) return;

        const collector = channel.createMessageCollector({
            filter: m => m.author.id === user.id,
            max: 1,
            time: 300000 // 5 minutes
        });

        collector.on('collect', async (message) => {
            const response = message.content.trim();

            if (vouchData.step === 'rating') {
                const rating = parseInt(response);
                if (isNaN(rating) || rating < 1 || rating > 5) {
                    await channel.send('אנא הזן מספר בין 1 ל5 בהתאם לדירוג שלך של השירות שקיבלת');
                    return this.startVouchCollection(user, channel);
                }
                
                vouchData.rating = rating;
                vouchData.step = 'robloxName';
                await channel.send('שם ברובלוקס:');
                return this.startVouchCollection(user, channel);

            } else if (vouchData.step === 'robloxName') {
                vouchData.robloxName = response;
                vouchData.step = 'robloxUserId';
                await channel.send('איידי של המשתמש רובלוקס:');
                return this.startVouchCollection(user, channel);
                
            } else if (vouchData.step === 'robloxUserId') {
                const userId = response;
                if (!/^\d+$/.test(userId)) {
                    await channel.send('❌ אנא הכנס מספר תקין של איידי רובלוקס.');
                    return this.startVouchCollection(user, channel);
                }
                
                vouchData.robloxUserId = userId;
                vouchData.step = 'profileLink';
                await channel.send('קישור לפרופיל:');
                return this.startVouchCollection(user, channel);
                
            } else if (vouchData.step === 'profileLink') {
                const profileLink = response;
                
                // Validate profile link format
                const expectedLink = `https://www.roblox.com/users/${vouchData.robloxUserId}/profile`;
                if (profileLink !== expectedLink) {
                    await channel.send(`❌ הקישור לא תקין. הקישור הצפוי הוא: ${expectedLink}`);
                    return this.startVouchCollection(user, channel);
                }
                
                // Validate that the Roblox profile exists
                try {
                    const robloxResponse = await axios.get(`https://users.roblox.com/v1/users/${vouchData.robloxUserId}`);
                    if (!robloxResponse.data || !robloxResponse.data.id) {
                        await channel.send('❌ פרופיל הרובלוקס לא נמצא או לא תקין.');
                        return this.startVouchCollection(user, channel);
                    }
                    
                    vouchData.profileLink = profileLink;
                    vouchData.step = 'paymentMethod';
                    
                    // Create payment method dropdown
                    const { ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
                    const selectMenu = new StringSelectMenuBuilder()
                        .setCustomId(`payment_select_${user.id}`)
                        .setPlaceholder('בחר שיטת תשלום')
                        .addOptions([
                            {
                                label: 'ביט',
                                value: 'ביט',
                                description: 'תשלום באמצעות ביט'
                            },
                            {
                                label: 'רובקס',
                                value: 'רובקס',
                                description: 'תשלום באמצעות רובקס'
                            },
                            {
                                label: 'דברים במשחקים',
                                value: 'דברים במשחקים',
                                description: 'תשלום באמצעות פריטים במשחק'
                            }
                        ]);

                    const row = new ActionRowBuilder().addComponents(selectMenu);
                    await channel.send({
                        content: 'איך שילמת?',
                        components: [row]
                    });
                    
                    return; // Don't continue collection, wait for dropdown selection
                    
                } catch (error) {
                    console.error('Error validating Roblox profile:', error);
                    await channel.send('❌ שגיאה בבדיקת פרופיל הרובלוקס. אנא נסה שוב.');
                    return this.startVouchCollection(user, channel);
                }
                
            } else if (vouchData.step === 'additionalNotes') {
                vouchData.additionalNotes = response;
                vouchData.step = 'confirm';
                
                await channel.send(`אישור הפרטים:\n• דירוג: ${vouchData.rating}/5\n• שם ברובלוקס: ${vouchData.robloxName}\n• איידי רובלוקס: ${vouchData.robloxUserId}\n• קישור לפרופיל: ${vouchData.profileLink}\n• שיטת תשלום: ${vouchData.paymentMethod}\n• הערות נוספות: ${vouchData.additionalNotes}\n\nהאם הפרטים נכונים? (כתוב "כן" לאישור או "לא" לביטול)`);
                return this.startVouchCollection(user, channel);
                
            } else if (vouchData.step === 'confirm') {
                if (response.toLowerCase() === 'כן' || response.toLowerCase() === 'yes') {
                    // Save vouch
                    const vouch = {
                        discordName: vouchData.discordName,
                        robloxName: vouchData.robloxName,
                        robloxUserId: vouchData.robloxUserId,
                        profileLink: vouchData.profileLink,
                        rating: vouchData.rating,
                        paymentMethod: vouchData.paymentMethod,
                        additionalNotes: vouchData.additionalNotes
                    };
                    
                    await addVouch(vouchData.developerId, vouch);
                    await sendVouchWebhook(vouch, developers[vouchData.developerId]);
                    
                    await channel.send(messages.vouchSuccess);
                    
                    // Clean up
                    delete global.vouchData[user.id];
                } else {
                    await channel.send(messages.vouchCancelled);
                    delete global.vouchData[user.id];
                }
            }
        });

        collector.on('end', async (collected) => {
            if (collected.size === 0) {
                await channel.send(messages.timeout);
                delete global.vouchData[user.id];
            }
        });
    }

    async handleVouchPagination(interaction) {
        try {
            const command = this.client.commands.get('listvouches');
            if (!command) return;

            const parts = interaction.customId.split('_');
            const page = parseInt(parts[2]);
            const userId = parts[3];

            // Check if this user can use the pagination
            if (userId !== interaction.user.id) {
                return interaction.reply({ content: '❌ אתה לא יכול להשתמש בכפתורים אלה.', ephemeral: true });
            }

            const { getVouches } = require('../utils/dataManager');
            const qw0yzVouches = await getVouches('1204103872348557372') || [];
            const shamyVouches = await getVouches('1055141798630146148') || [];

            const { embed, components } = command.createVouchesPage(qw0yzVouches, shamyVouches, page, userId);

            await interaction.update({ embeds: [embed], components });
        } catch (error) {
            console.error('Error in vouch pagination:', error);
            await interaction.reply({ content: '❌ אירעה שגיאה בטעינת העמוד.', ephemeral: true });
        }
    }

    async handlePaymentSelection(interaction) {
        try {
            const userId = interaction.customId.replace('payment_select_', '');
            
            if (userId !== interaction.user.id) {
                return interaction.reply({ content: '❌ אתה לא יכול להשתמש בתפריט זה.', ephemeral: true });
            }

            const vouchData = global.vouchData && global.vouchData[interaction.user.id];
            if (!vouchData) {
                return interaction.reply({ content: '❌ לא נמצא מידע הוכחה.', ephemeral: true });
            }

            vouchData.paymentMethod = interaction.values[0];
            vouchData.step = 'additionalNotes';

            await interaction.update({
                content: 'יש לך משהו להוסיף?',
                components: []
            });

            // Continue with message collection
            this.startVouchCollection(interaction.user, interaction.channel);
        } catch (error) {
            console.error('Error handling payment selection:', error);
            await interaction.reply({ content: '❌ אירעה שגיאה בבחירת שיטת התשלום.', ephemeral: true });
        }
    }
}

module.exports = ButtonHandler;
