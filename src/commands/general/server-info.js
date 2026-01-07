const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("sunucu-bilgi")
        .setDescription("Sunucunun detaylı bilgilerini gösterir."),
    async execute(interaction, client) {
        const { guild } = interaction;

        const embed = new EmbedBuilder()
            .setTitle(`${guild.name} - Sunucu Bilgileri`)
            .setThumbnail(guild.iconURL({ dynamic: true }))
            .setColor(client.config.color || "#800080")
            .addFields(
                { name: "🆔 ID", value: guild.id, inline: true },
                { name: "👑 Sahibi", value: `<@${guild.ownerId}>`, inline: true },
                { name: "👥 Üyeler", value: `${guild.memberCount}`, inline: true },
                { name: "💬 Kanallar", value: `${guild.channels.cache.size}`, inline: true },
                { name: "🎭 Roller", value: `${guild.roles.cache.size}`, inline: true },
                { name: "🚀 Boost", value: `${guild.premiumSubscriptionCount} (Seviye ${guild.premiumTier})`, inline: true }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
};
