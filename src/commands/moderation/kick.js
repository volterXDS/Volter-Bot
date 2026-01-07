const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Bir kullanıcıyı sunucudan atar.')
        .addUserOption(option => option.setName('target').setDescription('Atılacak kullanıcı').setRequired(true))
        .addStringOption(option => option.setName('reason').setDescription('Atılma sebebi')),
    async execute(interaction, client) {
        const config = client.config.ModerasyonSistemi;
        if (config?.durum !== "açık") return interaction.reply({ content: 'Moderasyon sistemi kapalı!', ephemeral: true });
        
        const target = interaction.options.getMember('target');
        const reason = interaction.options.getString('reason') || 'Sebep belirtilmedi';

        const hasRole = config.yetkili_rol?.some(roleId => interaction.member.roles.cache.has(roleId));
        if (!interaction.member.permissions.has(PermissionFlagsBits.KickMembers) && !hasRole) return interaction.reply({ content: 'Bu komutu kullanmak için yetkiniz yok!', ephemeral: true });
        
        if (!target) return interaction.reply({ content: 'Kullanıcı bulunamadı!', ephemeral: true });
        if (!target.kickable) return interaction.reply({ content: 'Bu kullanıcıyı atamam!', ephemeral: true });

        await target.kick(reason);
        
        await client.db.push(`sicil_${target.id}`, { type: 'KICK', reason, staff: interaction.user.id, date: Date.now() });

        const embed = new EmbedBuilder()
            .setTitle('🔨 Kullanıcı Atıldı')
            .setColor(client.config.color || "#800080")
            .setThumbnail(target.user.displayAvatarURL())
            .addFields(
                { name: '👤 Kullanıcı', value: `${target.user.tag}`, inline: true },
                { name: '👮 Yetkili', value: `${interaction.user.tag}`, inline: true },
                { name: '📝 Sebep', value: reason }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
};
