const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("warn")
        .setDescription("Bir kullanıcıyı uyarır.")
        .addUserOption(option => option.setName("target").setDescription("Kullanıcı").setRequired(true))
        .addStringOption(option => option.setName("reason").setDescription("Sebep").setRequired(true)),
    async execute(interaction, client) {
        const config = client.config.ModerasyonSistemi;
        if (config?.durum !== "açık") return interaction.reply({ content: "Moderasyon sistemi kapalı!", ephemeral: true });
        
        const target = interaction.options.getUser("target");
        const reason = interaction.options.getString("reason");

        const hasRole = config.yetkili_rol?.some(roleId => interaction.member.roles.cache.has(roleId));
        if (!interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers) && !hasRole) return interaction.reply({ content: "Bu komutu kullanmak için yetkiniz yok!", ephemeral: true });

        await client.db.push(`sicil_${target.id}`, { type: "WARN", reason, staff: interaction.user.id, date: Date.now() });
        await client.db.add(`warns_${target.id}`, 1);

        const totalWarns = await client.db.get(`warns_${target.id}`);

        const embed = new EmbedBuilder()
            .setTitle("⚠️ Kullanıcı Uyarıldı")
            .setColor(client.config.color || "#800080")
            .addFields(
                { name: "👤 Kullanıcı", value: `${target.tag}`, inline: true },
                { name: "🔢 Toplam Uyarı", value: `${totalWarns}`, inline: true },
                { name: "👮 Yetkili", value: `${interaction.user.tag}`, inline: true },
                { name: "📝 Sebep", value: reason }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
};
