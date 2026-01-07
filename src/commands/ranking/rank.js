const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("rank")
        .setDescription("Seviye bilginizi gösterir.")
        .addUserOption(option => option.setName("target").setDescription("Kullanıcı")),
    async execute(interaction, client) {
        const target = interaction.options.getUser("target") || interaction.user;
        const xp = await client.db.get(`xp_${target.id}`) || 0;
        const level = await client.db.get(`level_${target.id}`) || 0;
        const nextLevelXp = (level + 1) * 1000;

        const embed = new EmbedBuilder()
            .setTitle(`${target.tag} - Rank Bilgisi`)
            .setColor(client.config.color || "#800080")
            .setThumbnail(target.displayAvatarURL())
            .addFields(
                { name: "Seviye", value: `${level}`, inline: true },
                { name: "XP", value: `${xp} / ${nextLevelXp}`, inline: true }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
};
