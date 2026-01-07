const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('öneri')
        .setDescription('Sunucu için bir öneride bulunur.')
        .addStringOption(option => option.setName('content').setDescription('Öneriniz').setRequired(true)),
    async execute(interaction, client) {
        const config = client.config.ÖneriSistemi;
        if (config.durum !== "açık") return interaction.reply({ content: 'Öneri sistemi kapalı!', ephemeral: true });

        if (interaction.channelId !== config.kullanabilir_kanal) {
            return interaction.reply({ content: `Bu komutu sadece <#${config.kullanabilir_kanal}> kanalında kullanabilirsiniz!`, ephemeral: true });
        }

        const content = interaction.options.getString('content');
        const channel = client.channels.cache.get(config.log);

        if (!channel) return interaction.reply({ content: 'Öneri log kanalı ayarlanmamış!', ephemeral: true });

        const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
        const embed = new EmbedBuilder()
            .setTitle('💡 Yeni Öneri')
            .setDescription(content)
            .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() })
            .setColor(client.config.color || "#800080")
            .addFields(
                { name: '✅ Destekleyenler', value: '0 (0%)', inline: true },
                { name: '❌ Desteklemeyenler', value: '0 (0%)', inline: true }
            )
            .setTimestamp();

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('suggest_up').setLabel('Destekle').setStyle(ButtonStyle.Success).setEmoji('✅'),
            new ButtonBuilder().setCustomId('suggest_down').setLabel('Destekleme').setStyle(ButtonStyle.Danger).setEmoji('❌')
        );

        const msg = await channel.send({ embeds: [embed], components: [row] });

        await interaction.reply({ content: 'Öneriniz başarıyla gönderildi!', ephemeral: true });
    },
};
