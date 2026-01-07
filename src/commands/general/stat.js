const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('stat')
        .setDescription('Detaylı istatistiklerinizi gösterir.')
        .addUserOption(option => option.setName('target').setDescription('Kullanıcı')),
    async execute(interaction, client) {
        const target = interaction.options.getUser('target') || interaction.user;
        const msgCount = await client.db.get(`stat_msg_${target.id}`) || 0;
        const voiceMinutes = await client.db.get(`stat_voice_${target.id}`) || 0;
        const xp = await client.db.get(`xp_${target.id}`) || 0;
        const level = await client.db.get(`level_${target.id}`) || 0;

        const embed = new EmbedBuilder()
            .setTitle(`${target.tag} - İstatistikler`)
            .setColor(client.config.color || "#800080")
            .setThumbnail(target.displayAvatarURL())
            .addFields(
                { name: '💬 Toplam Mesaj', value: `${msgCount} mesaj`, inline: true },
                { name: '🔊 Ses Aktifliği', value: `${voiceMinutes} dakika`, inline: true },
                { name: '📊 Seviye / XP', value: `Lvl ${level} (${xp} XP)`, inline: true }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
};
