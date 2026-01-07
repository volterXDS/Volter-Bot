const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "guildMemberUpdate",
    async execute(oldMember, newMember, client) {
        const config = client.config.BoostSistemi;
        if (config?.durum !== "açık") return;

        const oldStatus = oldMember.premiumSince;
        const newStatus = newMember.premiumSince;

        if (!oldStatus && newStatus) {
            const logChannel = newMember.guild.channels.cache.get(config.log);
            if (logChannel) {
                const embed = new EmbedBuilder()
                    .setTitle("🎉 Yeni Bir Boost!")
                    .setDescription(`${newMember.user.tag} sunucumuza boost bastı! Teşekkürler! 💜`)
                    .setColor("#ff73fa")
                    .setThumbnail(newMember.user.displayAvatarURL())
                    .setTimestamp();
                
                logChannel.send({ embeds: [embed] });
            }
        }
    },
};
