const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const ms = require("ms");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("çekiliş")
        .setDescription("Çekiliş başlatır.")
        .addStringOption(option => option.setName("süre").setDescription("Süre (1m, 1h, 1d)").setRequired(true))
        .addIntegerOption(option => option.setName("kazanan").setDescription("Kazanan sayısı").setRequired(true))
        .addStringOption(option => option.setName("ödül").setDescription("Ödül").setRequired(true)),
    async execute(interaction, client) {
        const config = client.config.ÇekilişSistemi;
        if (config?.durum !== "açık") return interaction.reply({ content: "Çekiliş sistemi kapalı!", ephemeral: true });

        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageMessages)) return interaction.reply({ content: "Yetkiniz yok!", ephemeral: true });

        const duration = interaction.options.getString("süre");
        const winnerCount = interaction.options.getInteger("kazanan");
        const prize = interaction.options.getString("ödül");
        const msDuration = ms(duration);

        if (!msDuration) return interaction.reply({ content: "Geçersiz süre!", ephemeral: true });

        const embed = new EmbedBuilder()
            .setTitle("🎉 Çekiliş Başladı!")
            .setDescription(`Ödül: **${prize}**\nSüre: **${duration}**\nKazanan Sayısı: **${winnerCount}**\n\nKatılmak için 🎉 tepkisine tıklayın!`)
            .setColor(client.config.color || "#800080")
            .setTimestamp();

        const msg = await interaction.reply({ embeds: [embed], fetchReply: true });
        await msg.react("🎉");

        setTimeout(async () => {
            const updatedMsg = await interaction.channel.messages.fetch(msg.id);
            const reaction = updatedMsg.reactions.cache.get("🎉");
            const users = await reaction.users.fetch();
            const participants = users.filter(u => !u.bot).map(u => u.id);

            if (participants.length === 0) {
                return interaction.channel.send("Çekilişe kimse katılmadığı için kazanan belirlenemedi.");
            }

            const winners = [];
            for (let i = 0; i < winnerCount; i++) {
                if (participants.length === 0) break;
                const winnerIndex = Math.floor(Math.random() * participants.length);
                winners.push(`<@${participants[winnerIndex]}>`);
                participants.splice(winnerIndex, 1);
            }

            interaction.channel.send(`🎉 Tebrikler ${winners.join(", ")}! **${prize}** ödülünü kazandınız!`);
        }, msDuration);
    },
};
