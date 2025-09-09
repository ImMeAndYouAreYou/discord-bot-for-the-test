const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { messages } = require('../config');
const { getAllSystems } = require('../utils/dataManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('checksystems')
        .setDescription('List all saved systems'),
    
    async execute(interaction) {
        const systems = await getAllSystems();
        
        if (Object.keys(systems).length === 0) {
            return interaction.reply({ content: 'אין מערכות שמורות כרגע.', ephemeral: true });
        }
        
        const systemEntries = Object.entries(systems);
        const totalPages = Math.ceil(systemEntries.length / 10);
        const currentPage = 0;
        
        const { embed, components } = this.createSystemsPage(systemEntries, currentPage, totalPages, interaction.user.id);
        
        await interaction.reply({ embeds: [embed], components });
    },
    
    createSystemsPage(systemEntries, page, totalPages, userId) {
        const startIndex = page * 10;
        const endIndex = Math.min(startIndex + 10, systemEntries.length);
        const pageEntries = systemEntries.slice(startIndex, endIndex);
        
        const embed = new EmbedBuilder()
            .setTitle('📋 רשימת המערכות')
            .setColor(0x00AE86)
            .setFooter({ text: `עמוד ${page + 1} מתוך ${totalPages}` });
        
        for (let i = 0; i < pageEntries.length; i++) {
            const [name, system] = pageEntries[i];
            const globalIndex = startIndex + i + 1;
            
            embed.addFields({
                name: `${globalIndex}. ${name}`,
                value: `${system.description}\n📎 ${system.fileName} (${(system.fileSize / 1024).toFixed(2)} KB)`,
                inline: false
            });
        }
        
        // Create navigation buttons
        const components = [];
        if (totalPages > 1) {
            const row = new ActionRowBuilder();
            
            if (page > 0) {
                row.addComponents(
                    new ButtonBuilder()
                        .setCustomId(`systems_page_${page - 1}_${userId}`)
                        .setLabel('◀️ עמוד קודם')
                        .setStyle(ButtonStyle.Primary)
                );
            }
            
            if (page < totalPages - 1) {
                row.addComponents(
                    new ButtonBuilder()
                        .setCustomId(`systems_page_${page + 1}_${userId}`)
                        .setLabel('עמוד הבא ▶️')
                        .setStyle(ButtonStyle.Primary)
                );
            }
            
            if (row.components.length > 0) {
                components.push(row);
            }
        }
        
        return { embed, components };
    }
};