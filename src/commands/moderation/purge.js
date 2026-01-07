const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("sil")
        .setDescription("Belirtilen miktarda mesajı temizler.")
        .addIntegerOption(opt => opt.setName("miktar").setDescription("Silinecek mesaj sayısı (1-100)").setRequired(true).setMinValue(1)),
    async execute(interaction, client) {
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageMessages)) return interaction.reply({ content: "Yetkiniz yok!", ephemeral: true });

        const amount = interaction.options.getInteger("miktar");
        await interaction.channel.bulkDelete(amount, true);

        const embed = new EmbedBuilder()
            .setDescription(`✅ **${amount}** adet mesaj başarıyla silindi!`)
            .setColor(client.config.color || "#800080");

        await interaction.reply({ embeds: [embed] }).then(() => {
            setTimeout(() => interaction.deleteReply(), 5000);
        });
    },
};
