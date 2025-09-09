const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { bitpay } = require('../config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('bit')
        .setDescription('Send BitPay payment link')
        .addUserOption(option =>
            option.setName('member')
                .setDescription('Member to send the BitPay link to')
                .setRequired(false)),
    
    async execute(interaction) {
        const targetUser = interaction.options.getUser('member') || interaction.user;
        const bitPayLink = `${bitpay.baseUrl}${bitpay.profileId}`;
        
        const embed = new EmbedBuilder()
            .setTitle('💳 קישור תשלום BitPay')
            .setDescription(`קישור לתשלום עבור ${targetUser.username}:\n\n[לחץ כאן לתשלום](${bitPayLink})`)
            .setColor(0x0099FF)
            .addFields(
                { name: '💰 פרטי תשלום', value: 'BitPay - תשלום מאובטח', inline: true },
                { name: '🔗 קישור', value: `[${bitPayLink}](${bitPayLink})`, inline: false }
            )
            .setFooter({ text: 'BitPay Payment System | תשלום מאובטח' })
            .setTimestamp();
        
        // Send the payment link to the target user via DM
        try {
            await targetUser.send({
                content: `🏦 **קישור תשלום BitPay**\n\nשלום ${targetUser.username}, הנה קישור התשלום שלך:`,
                embeds: [embed]
            });
            
            await interaction.reply({ 
                content: `✅ קישור התשלום נשלח ל-${targetUser.username} בהודעה פרטית.`,
                ephemeral: true
            });
            
        } catch (error) {
            console.error('Failed to send DM:', error);
            
            // If DM fails, send publicly
            await interaction.reply({ 
                content: `${targetUser}, הנה קישור התשלום שלך:`,
                embeds: [embed] 
            });
        }
    }
};
