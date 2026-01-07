const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('sss')
        .setDescription('Sıkça Sorulan Soruları listeler.'),
    async execute(interaction, client) {
        const config = client.config.SıkçaSorulanSorularSistemi;
        if (config.durum !== "açık") return interaction.reply({ content: 'SSS sistemi kapalı!', ephemeral: true });

        const embed = new EmbedBuilder()
            .setTitle(config.EmbedMesaj.title)
            .setDescription(config.EmbedMesaj.description)
            .setColor(config.EmbedMesaj.color || client.config.color)
            .setTimestamp();

        if (config.EmbedMesaj.thumbnail) embed.setThumbnail(config.EmbedMesaj.thumbnail);
        if (config.EmbedMesaj.footer) embed.setFooter({ text: config.EmbedMesaj.footer.text, iconURL: config.EmbedMesaj.footer.url });

        config.Sorular.forEach(item => {
            embed.addFields({ name: item.değer.soru, value: item.değer.cevap });
        });

        await interaction.reply({ embeds: [embed] });
    },
};
