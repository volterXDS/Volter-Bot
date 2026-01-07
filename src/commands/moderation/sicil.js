const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("sicil")
        .setDescription("Bir kullanıcının ceza geçmişini gösterir.")
        .addUserOption(option => option.setName("target").setDescription("Kullanıcı").setRequired(true)),
    async execute(interaction, client) {
        const target = interaction.options.getUser("target");
        const sicil = await client.db.get(`sicil_${target.id}`) || [];

        const embed = new EmbedBuilder()
            .setTitle(`${target.tag} - Sicil Geçmişi`)
            .setColor(client.config.color || "#800080")
            .setTimestamp();

        if (sicil.length === 0) {
            embed.setDescription("Bu kullanıcının temiz bir sicili var.");
        } else {
            const history = sicil.reverse().slice(0, 10).map((entry, index) => {
                return `\`#${index + 1}\` **[${entry.type}]** - <t:${Math.floor(entry.date / 1000)}:d>\n└ *Sebep:* ${entry.reason}\n└ *Yetkili:* <@${entry.staff}>`;
            }).join("\n\n");

            embed.setDescription(`**${target.tag}** kullanıcısının son 10 ceza kaydı aşağıdadır:\n\n${history}`);
            embed.setThumbnail(target.displayAvatarURL());
            embed.setFooter({ text: `Toplam Ceza: ${sicil.length}` });
        }

        await interaction.reply({ embeds: [embed] });
    },
};
