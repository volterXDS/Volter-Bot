const { SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ticket-setup')
        .setDescription('Destek sistemi mesajını gönderir.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction, client) {
        if (client.config.Destek.durum !== "açık") return interaction.reply({ content: 'Destek sistemi kapalı!', ephemeral: true });

        const embed = new EmbedBuilder()
            .setTitle(client.config.Destek.EmbedMesaj.title)
            .setDescription(client.config.Destek.EmbedMesaj.description)
            .setColor(client.config.Destek.EmbedMesaj.color || client.config.color);
        
        if (client.config.Destek.EmbedMesaj.thumbnail) embed.setThumbnail(client.config.Destek.EmbedMesaj.thumbnail);
        if (client.config.Destek.EmbedMesaj.image) embed.setImage(client.config.Destek.EmbedMesaj.image);
        if (client.config.Destek.EmbedMesaj.footer.text) embed.setFooter({ text: client.config.Destek.EmbedMesaj.footer.text, iconURL: client.config.Destek.EmbedMesaj.footer.url });
        if (client.config.Destek.EmbedMesaj.author.name) embed.setAuthor({ name: client.config.Destek.EmbedMesaj.author.name, iconURL: client.config.Destek.EmbedMesaj.author.url });

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('create_ticket')
                    .setLabel('Destek Talebi Oluştur')
                    .setStyle(ButtonStyle.Primary)
                    .setEmoji('🎫')
            );

        await interaction.reply({ content: 'Destek sistemi kuruldu!', ephemeral: true });
        await interaction.channel.send({ embeds: [embed], components: [row] });
    },
};
