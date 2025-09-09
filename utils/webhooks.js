const axios = require('axios');
const { webhooks } = require('../config');

async function sendWebhook(webhookUrl, data) {
    if (!webhookUrl) return;
    
    try {
        await axios.post(webhookUrl, data);
    } catch (error) {
        console.error('Webhook error:', error.message);
    }
}

async function sendProfileWebhook(profile) {
    const embed = {
        title: '🆕 פרופיל חדש נוצר',
        color: 0x00AE86,
        fields: [
            { name: 'שם בדיסקורד', value: profile.discordName, inline: true },
            { name: 'שם ברובלוקס', value: profile.robloxUsername, inline: true },
            { name: 'שם אמיתי', value: profile.realName, inline: true },
            { name: 'קישור לפרופיל', value: profile.profileLink, inline: false }
        ],
        timestamp: new Date().toISOString()
    };

    await sendWebhook(webhooks.profileCreated, { embeds: [embed] });
}

async function sendProfileEditWebhook(oldProfile, newProfile, editorName) {
    const changes = [];
    if (oldProfile.robloxUsername !== newProfile.robloxUsername) {
        changes.push(`שם ברובלוקס: ${oldProfile.robloxUsername} → ${newProfile.robloxUsername}`);
    }
    if (oldProfile.realName !== newProfile.realName) {
        changes.push(`שם אמיתי: ${oldProfile.realName} → ${newProfile.realName}`);
    }
    if (oldProfile.profileLink !== newProfile.profileLink) {
        changes.push(`קישור לפרופיל: ${oldProfile.profileLink} → ${newProfile.profileLink}`);
    }

    const embed = {
        title: '✏️ פרופיל עודכן',
        color: 0xFFA500,
        fields: [
            { name: 'משתמש', value: newProfile.discordName, inline: true },
            { name: 'עורך', value: editorName, inline: true },
            { name: 'שינויים', value: changes.join('\n') || 'אין שינויים', inline: false }
        ],
        timestamp: new Date().toISOString()
    };

    await sendWebhook(webhooks.profileEdited, { embeds: [embed] });
}

async function sendVouchWebhook(vouch, developerName) {
    const stars = '⭐'.repeat(Math.min(5, Math.max(1, parseInt(vouch.rating) || 1)));
    
    const embed = {
        title: '🌟 הוכחה חדשה',
        color: 0x00AE86,
        fields: [
            { name: 'מפתח', value: developerName, inline: true },
            { name: 'לקוח', value: vouch.discordName, inline: true },
            { name: 'דירוג', value: stars, inline: true },
            { name: 'שם ברובלוקס', value: vouch.robloxName, inline: true },
            { name: 'הזמנה', value: vouch.ordered, inline: true },
            { name: 'שיטת תשלום', value: vouch.paymentMethod, inline: true }
        ],
        timestamp: new Date().toISOString()
    };

    await sendWebhook(webhooks.vouchAdded, { embeds: [embed] });
}

module.exports = {
    sendProfileWebhook,
    sendProfileEditWebhook,
    sendVouchWebhook
};
