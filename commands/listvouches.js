const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { developers } = require('../config');
const { getVouches } = require('../utils/dataManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('listvouches')
        .setDescription('List all vouches with separate pages for each developer'),
    
    async execute(interaction) {
        const qw0yzVouches = await getVouches('1204103872348557372');
        const shamyVouches = await getVouches('1055141798630146148');
        
        // Ensure we have arrays (fix for the TypeError)
        const qw0yzArray = Array.isArray(qw0yzVouches) ? qw0yzVouches : [];
        const shamyArray = Array.isArray(shamyVouches) ? shamyVouches : [];
        
        if (qw0yzArray.length === 0 && shamyArray.length === 0) {
            return interaction.reply({ content: 'לא נוספו הוכחות עדיין.', ephemeral: true });
        }
        
        const currentPage = 1; // Start with qw0yz page
        const { embed, components } = this.createVouchesPage(qw0yzArray, shamyArray, currentPage, interaction.user.id);
        
        await interaction.reply({ embeds: [embed], components });
    },
    
    createVouchesPage(qw0yzVouches, shamyVouches, page, userId) {
        let embed, vouches, developerName, developerId;
        
        if (page === 1) {
            // qw0yz page
            vouches = qw0yzVouches;
            developerName = 'qw0yz';
            developerId = '1204103872348557372';
        } else {
            // Shamy page
            vouches = shamyVouches;
            developerName = 'Shamy';
            developerId = '1055141798630146148';
        }
        
        embed = new EmbedBuilder()
            .setTitle(`🌟 רשימת הוכחות - ${developerName}`)
            .setColor(0x00AE86)
            .setFooter({ text: `עמוד ${page} מתוך 2 | ${vouches.length} הוכחות` });
        
        if (vouches.length === 0) {
            embed.setDescription('לא נוספו הוכחות עדיין.');
        } else {
            let description = '';
            
            vouches.forEach((vouch, index) => {
                const stars = '⭐'.repeat(Math.min(5, Math.max(1, parseInt(vouch.rating) || 1)));
                const vouchNumber = index + 1;
                
                let vouchText = `**${vouchNumber}. ${vouch.discordName}**\n${stars}\n**שם בדיסקורד:** ${vouch.discordName}\n**שם ברובלוקס:** ${vouch.robloxName}`;
                
                // Add new fields if they exist (for newer vouches)
                if (vouch.robloxUserId) {
                    vouchText += `\n**איידי רובלוקס:** ${vouch.robloxUserId}`;
                }
                if (vouch.profileLink) {
                    vouchText += `\n**קישור לפרופיל:** [פרופיל רובלוקס](${vouch.profileLink})`;
                }
                if (vouch.paymentMethod) {
                    vouchText += `\n**שיטת תשלום:** ${vouch.paymentMethod}`;
                }
                if (vouch.additionalNotes) {
                    vouchText += `\n**הערות נוספות:** ${vouch.additionalNotes}`;
                }
                
                // Add legacy fields if they exist (for older vouches)
                if (vouch.ordered) {
                    vouchText += `\n**הלקוח הזמין:** ${vouch.ordered}`;
                }
                
                vouchText += `\n━━━━━━━━━━━━━━━━━━━━\n`;
                
                // Check if adding this vouch would exceed Discord's 4096 character limit
                if (description.length + vouchText.length > 4000) {
                    description += `\n... ועוד ${vouches.length - index} הוכחות נוספות`;
                    return;
                }
                
                description += vouchText;
            });
            
            embed.setDescription(description);
        }
        
        // Create navigation buttons
        const components = [];
        const row = new ActionRowBuilder();
        
        // Direct page buttons only (remove duplicate navigation)
        row.addComponents(
            new ButtonBuilder()
                .setCustomId(`vouches_direct_1_${userId}`)
                .setLabel('qw0yz')
                .setStyle(page === 1 ? ButtonStyle.Success : ButtonStyle.Secondary),
            new ButtonBuilder()
                .setCustomId(`vouches_direct_2_${userId}`)
                .setLabel('Shamy')
                .setStyle(page === 2 ? ButtonStyle.Success : ButtonStyle.Secondary)
        );
        
        if (row.components.length > 0) {
            components.push(row);
        }
        
        return { embed, components };
    }
};
