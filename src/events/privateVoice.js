const { ChannelType, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

module.exports = {
    name: "voiceStateUpdate",
    async execute(oldState, newState, client) {
        const config = client.config.ÖzelOdaSistemi;
        if (config?.durum !== "açık") return;

        const member = newState.member;
        const guild = newState.guild;

        if (newState.channelId === config.oluştur_kanal) {
            const channel = await guild.channels.create({
                name: config.oda_isim.replace("{kullanıcı}", member.user.username),
                type: ChannelType.GuildVoice,
                parent: config.kategori,
                permissionOverwrites: [
                    { id: guild.id, allow: [PermissionFlagsBits.ViewChannel] },
                    { id: member.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect, PermissionFlagsBits.MoveMembers] }
                ]
            });

            await member.voice.setChannel(channel);

            const embed = new EmbedBuilder()
                .setTitle(config.Embed.baslik)
                .setDescription(config.Embed.aciklama)
                .setColor(config.Embed.renk || client.config.color || "#800080");

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId("voice_lock").setLabel("Kilitle/Aç").setStyle(ButtonStyle.Secondary).setEmoji("🔒"),
                new ButtonBuilder().setCustomId("voice_rename").setLabel("İsim Değiştir").setStyle(ButtonStyle.Secondary).setEmoji("📝"),
                new ButtonBuilder().setCustomId("voice_invite").setLabel("Kullanıcı Ekle").setStyle(ButtonStyle.Success).setEmoji("➕"),
                new ButtonBuilder().setCustomId("voice_kick").setLabel("Kullanıcı At").setStyle(ButtonStyle.Danger).setEmoji("➖")
            );

            await channel.send({ content: `<@${member.id}>`, embeds: [embed], components: [row] });
        }

        if (oldState.channel && oldState.channel.parentId === config.kategori && oldState.channelId !== config.oluştur_kanal) {
            if (oldState.channel.members.size === 0) {
                await oldState.channel.delete().catch(() => {});
            }
        }
    }
};
