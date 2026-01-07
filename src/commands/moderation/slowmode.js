const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("yavaş-mod")
        .setDescription("Kanalın yavaş mod süresini ayarlar.")
        .addIntegerOption(opt => opt.setName("saniye").setDescription("Süre (0 = kapalı)").setRequired(true)),
    async execute(interaction, client) {
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageChannels)) return interaction.reply({ content: "Yetkiniz yok!", ephemeral: true });

        const seconds = interaction.options.getInteger("saniye");
        await interaction.channel.setRateLimitPerUser(seconds);

        await interaction.reply({ content: `✅ Kanalın yavaş modu **${seconds}** saniye olarak ayarlandı!` });
    },
};
