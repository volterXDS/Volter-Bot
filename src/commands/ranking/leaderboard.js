const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("leaderboard")
        .setDescription("Sunucudaki en aktif kullanıcıları listeler."),
    async execute(interaction, client) {
        const allData = await client.db.all();
        const xpData = allData
            .filter(data => data.id.startsWith("xp_"))
            .sort((a, b) => b.value - a.value)
            .slice(0, 10);

        if (xpData.length === 0) {
            return interaction.reply({ content: "Henüz sıralama verisi yok!", ephemeral: true });
        }

        const embed = new EmbedBuilder()
            .setTitle("🏆 Seviye Sıralaması")
            .setColor(client.config.color || "#800080")
            .setTimestamp();

        let description = "";
        for (let i = 0; i < xpData.length; i++) {
            const userId = xpData[i].id.replace("xp_", "");
            const user = await client.users.fetch(userId).catch(() => null);
            const tag = user ? user.tag : "Bilinmeyen Kullanıcı";
            description += `**${i + 1}.** ${tag} - ${xpData[i].value} XP\n`;
        }

        embed.setDescription(description);
        await interaction.reply({ embeds: [embed] });
    },
};
