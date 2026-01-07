const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const ms = require("ms");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("timeout")
        .setDescription("Bir kullanıcıya zaman aşımı uygular.")
        .addUserOption(option => option.setName("target").setDescription("Kullanıcı").setRequired(true))
        .addStringOption(option => option.setName("duration").setDescription("Süre (1m, 1h, 1d)").setRequired(true))
        .addStringOption(option => option.setName("reason").setDescription("Sebep")),
    async execute(interaction, client) {
        const config = client.config.ModerasyonSistemi;
        if (config?.durum !== "açık") return interaction.reply({ content: "Moderasyon sistemi kapalı!", ephemeral: true });

        const target = interaction.options.getMember("target");
        const duration = interaction.options.getString("duration");
        const reason = interaction.options.getString("reason") || "Sebep belirtilmedi";

        const hasRole = config.yetkili_rol?.some(roleId => interaction.member.roles.cache.has(roleId));
        if (!interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers) && !hasRole) return interaction.reply({ content: "Bu komutu kullanmak için yetkiniz yok!", ephemeral: true });

        if (!target) return interaction.reply({ content: "Kullanıcı bulunamadı!", ephemeral: true });
        
        const msDuration = ms(duration);
        if (!msDuration) return interaction.reply({ content: "Geçersiz süre formatı!", ephemeral: true });

        await target.timeout(msDuration, reason);
        
        await client.db.push(`sicil_${target.id}`, { type: "TIMEOUT", reason, staff: interaction.user.id, date: Date.now() });

        const embed = new EmbedBuilder()
            .setTitle("⏳ Zaman Aşımı Uygulandı")
            .setColor(client.config.color || "#800080")
            .addFields(
                { name: "👤 Kullanıcı", value: `${target.user.tag}`, inline: true },
                { name: "👮 Yetkili", value: `${interaction.user.tag}`, inline: true },
                { name: "⏱️ Süre", value: duration, inline: true },
                { name: "📝 Sebep", value: reason }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
};
