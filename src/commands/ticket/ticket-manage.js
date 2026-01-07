const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("ticket")
        .setDescription("Destek talebi yönetim komutları.")
        .addSubcommand(sub => 
            sub.setName("ekle")
               .setDescription("Talebe bir kullanıcı ekler.")
               .addUserOption(opt => opt.setName("user").setDescription("Eklenecek kullanıcı").setRequired(true)))
        .addSubcommand(sub => 
            sub.setName("çıkar")
               .setDescription("Talepten bir kullanıcı çıkarır.")
               .addUserOption(opt => opt.setName("user").setDescription("Çıkarılacak kullanıcı").setRequired(true)))
        .addSubcommand(sub => 
            sub.setName("devret")
               .setDescription("Talebi başka bir yetkiliye devreder.")
               .addUserOption(opt => opt.setName("yetkili").setDescription("Devredilecek yetkili").setRequired(true))),
    async execute(interaction, client) {
        const isStaff = client.config.Destek.yetkili_rol.some(roleId => interaction.member.roles.cache.has(roleId));
        if (!isStaff) return interaction.reply({ content: "Bu komutu sadece yetkililer kullanabilir!", ephemeral: true });

        if (!interaction.channel.name.startsWith("ticket-")) {
            return interaction.reply({ content: "Bu komut sadece destek talebi kanallarında kullanılabilir!", ephemeral: true });
        }

        const subcommand = interaction.options.getSubcommand();
        const target = interaction.options.getMember("user") || interaction.options.getMember("yetkili");

        if (subcommand === "ekle") {
            await interaction.channel.permissionOverwrites.edit(target.id, { ViewChannel: true, SendMessages: true });
            await interaction.reply({ content: `✅ ${target} başarıyla talebe eklendi!` });
        } else if (subcommand === "çıkar") {
            await interaction.channel.permissionOverwrites.edit(target.id, { ViewChannel: false, SendMessages: false });
            await interaction.reply({ content: `❌ ${target} başarıyla talepten çıkarıldı!` });
        } else if (subcommand === "devret") {
            await interaction.reply({ content: `🔄 Bu talep ${interaction.user} tarafından ${target} yetkilisine devredildi!` });
        }
    },
};
