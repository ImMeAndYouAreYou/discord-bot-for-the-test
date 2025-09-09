module.exports = {
    // Bot configuration
    token: process.env.DISCORD_TOKEN || 'your_bot_token_here',
    clientId: process.env.CLIENT_ID || 'your_client_id_here',
    guildId: process.env.GUILD_ID || null, // Set to null for global commands, or guild ID for guild-specific

    // Authorized users (admins)
    authorizedUsers: [
        '1204103872348557372', // qw0yz
        '1055141798630146148'  // Shamy
    ],

    // Developer IDs and names
    developers: {
        '1204103872348557372': 'qw0yz',
        '1055141798630146148': 'Shamy'
    },

    // Webhook URLs
    webhooks: {
        profileCreated: process.env.PROFILE_WEBHOOK || '',
        profileEdited: process.env.PROFILE_EDIT_WEBHOOK || '',
        vouchAdded: process.env.VOUCH_WEBHOOK || ''
    },

    // Role configuration for system tiers
    roleConfig: {
        tiers: [
            { min: 1, max: 4, roleId: '1318650036997431328', tierName: 'Tier 1', discount: 10 },
            { min: 5, max: 9, roleId: '1318650036997431327', tierName: 'Tier 2', discount: 15 },
            { min: 10, max: 14, roleId: '1318650036997431326', tierName: 'Tier 3', discount: 20 },
            { min: 15, max: 19, roleId: '1318650036997431325', tierName: 'Tier 4', discount: 25 },
            { min: 20, max: Infinity, roleId: '1318650036997431324', tierName: 'Tier 5', discount: 30 }
        ]
    },

    // Messages in Hebrew
    messages: {
        unauthorized: '❌ אין לך הרשאה להשתמש בפקודה זו.',
        blacklisted: '❌ אתה חסום ואינך יכול להשתמש בפקודות הבוט.',
        dmClosed: '❌ לא ניתן לשלוח לך הודעה פרטית. אנא ודא שההודעות הפרטיות פתוחות.',
        timeout: '⏰ הזמן נגמר. אנא נסה שוב.',
        systemNotFound: '❌ המערכת לא נמצאה.',
        profileNotFound: '❌ לא נמצא פרופיל עבור המשתמש הזה.',
        confirmYes: 'כן',
        confirmNo: 'לא',
        cancel: 'ביטול',
        selectDeveloper: 'בחר את המפתח שברצונך להוכיח עבורו:',
        vouchSuccess: '✅ ההוכחה נוספה בהצלחה!',
        vouchCancelled: '❌ ההוכחה בוטלה.',
        invalidRating: '❌ דירוג לא תקין. אנא הכנס מספר בין 1 ל-5.',
        ratingPrompt: 'איך היית מדרג את השירות? (1-5 כוכבים)',
        robloxNamePrompt: 'מה השם שלך ברובלוקס?',
        orderPrompt: 'מה הזמנת?',
        paymentMethodPrompt: 'איך שילמת? (ביט/פייפאל/קריפטו/אחר)',
        profileCreated: '✅ הפרופיל נוצר בהצלחה!',
        profileDeleted: '✅ הפרופיל נמחק בהצלחה.',
        systemAdded: '✅ המערכת נוספה בהצלחה!',
        systemRemoved: '✅ המערכת הוסרה בהצלחה.',
        noteAdded: '✅ ההערה נוספה בהצלחה.',
        noteRemoved: '✅ ההערה הוסרה בהצלחה.'
    },

    // BitPay configuration
    bitpay: {
        profileId: 'D862597B-603F-4BB0-9F17-A8902FCB4DE1',
        baseUrl: 'https://www.bitpay.co.il/app/me/'
    }
};
