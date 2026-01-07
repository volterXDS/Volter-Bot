const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("yardım")
        .setDescription("Botun tüm komutlarını listeler."),
    async execute(interaction, client) {
        const embed = new EmbedBuilder()
            .setTitle("Volter Bot - Yardım Menüsü")
            .setDescription("Aşağıda botun tüm komutları kategorize edilmiştir.")
            .setColor(client.config.color || "#800080")
            .addFields(
                { name: "🛡️ Moderasyon", value: "`/ban`, `/kick`, `/timeout`, `/warn`, `/sicil`" },
                { name: "📊 Sıralama & Stat", value: "`/rank`, `/leaderboard`, `/stat`" },
                { name: "🎫 Destek & Sistemler", value: "`/ticket-setup`, `/öneri`, `/sss`, `/çekiliş`" },
                { name: "⚙️ Genel", value: "`/yardım`, `/ping`" }
            )
            .setFooter({ text: "Volter Bot Gelişmiş Sistemler" })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
};
