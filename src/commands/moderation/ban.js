const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Bir kullanıcıyı sunucudan yasaklar.')
        .addUserOption(option => option.setName('target').setDescription('Yasaklanacak kullanıcı').setRequired(true))
        .addStringOption(option => option.setName('reason').setDescription('Yasaklama sebebi')),
    async execute(interaction, client) {
        if (client.config.ModerasyonSistemi.durum !== "açık") return interaction.reply({ content: 'Moderasyon sistemi kapalı!', ephemeral: true });
        
        const target = interaction.options.getMember('target');
        const reason = interaction.options.getString('reason') || 'Sebep belirtilmedi';

        const hasRole = client.config.ModerasyonSistemi.yetkili_roller.some(roleId => interaction.member.roles.cache.has(roleId));
        if (!interaction.member.permissions.has(PermissionFlagsBits.BanMembers) && !hasRole) return interaction.reply({ content: 'Bu komutu kullanmak için yetkiniz yok!', ephemeral: true });
        if (!target) return interaction.reply({ content: 'Kullanıcı bulunamadı!', ephemeral: true });
        if (!target.bannable) return interaction.reply({ content: 'Bu kullanıcıyı yasaklayamam!', ephemeral: true });

        const dmEmbed = new EmbedBuilder()
            .setTitle('Sunucudan Yasaklandınız!')
            .setDescription(`**${interaction.guild.name}** sunucusundan yasaklandınız.`)
            .addFields(
                { name: 'Sebep', value: reason },
                { name: 'Yetkili', value: interaction.user.tag }
            )
            .setColor("#ff0000")
            .setTimestamp();

        await target.send({ embeds: [dmEmbed] }).catch(() => {});
        await target.ban({ reason });
        
        await client.db.push(`sicil_${target.id}`, { type: 'BAN', reason, staff: interaction.user.id, date: Date.now() });

        const embed = new EmbedBuilder()
            .setAuthor({ name: 'Adalet Yerini Buldu!', iconURL: 'https://i.imgur.com/8v9v9v9.png' })
            .setTitle('🔨 Kullanıcı Yasaklandı')
            .setColor("#ff0000")
            .setThumbnail(target.user.displayAvatarURL())
            .addFields(
                { name: '👤 Kullanıcı', value: `**${target.user.tag}**\n(${target.id})`, inline: true },
                { name: '👮 Yetkili', value: `**${interaction.user.tag}**\n(${interaction.user.id})`, inline: true },
                { name: '📝 Sebep', value: `\`\`\`${reason}\`\`\`` }
            )
            .setFooter({ text: 'Volter Moderasyon Sistemi' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
        
        const logChannel = interaction.guild.channels.cache.get(client.config.ModerasyonSistemi?.ban_log);
        if (logChannel) logChannel.send({ embeds: [embed] });
    },
};
