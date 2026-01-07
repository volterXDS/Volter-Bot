const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("kullanıcı-bilgi")
        .setDescription("Bir kullanıcının detaylı bilgilerini gösterir.")
        .addUserOption(opt => opt.setName("target").setDescription("Kullanıcı")),
    async execute(interaction, client) {
        const member = interaction.options.getMember("target") || interaction.member;
        const user = member.user;

        const embed = new EmbedBuilder()
            .setTitle(`${user.tag} - Kullanıcı Bilgileri`)
            .setThumbnail(user.displayAvatarURL({ dynamic: true }))
            .setColor(client.config.color || "#800080")
            .addFields(
                { name: "🆔 ID", value: user.id, inline: true },
                { name: "📅 Katılım Tarihi", value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`, inline: true },
                { name: "🚀 Kayıt Tarihi", value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true },
                { name: "🎭 Roller", value: member.roles.cache.map(r => r).join(" ").replace("@everyone", "") || "Yok" }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
};
