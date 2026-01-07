const { 
    EmbedBuilder, 
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle, 
    ModalBuilder, 
    TextInputBuilder, 
    TextInputStyle, 
    ChannelType, 
    PermissionFlagsBits, 
    MessageFlags,
    StringSelectMenuBuilder,
    StringSelectMenuOptionBuilder
} = require('discord.js');

module.exports = {
    name: 'interactionCreate',
    async execute(interaction, client) {
        if (interaction.isChatInputCommand()) {
            const command = client.commands.get(interaction.commandName);
            if (!command) return;

            try {
                await command.execute(interaction, client);
            } catch (error) {
                console.error(`\x1b[31m[HATA]\x1b[0m Komut çalıştırılırken hata oluştu: ${error.message}`);
                await interaction.reply({ content: 'Bu komutu çalıştırırken bir hata oluştu!', flags: [MessageFlags.Ephemeral] });
            }
        } else if (interaction.isButton()) {
            if (interaction.customId === 'create_ticket') {
                const select = new StringSelectMenuBuilder()
                    .setCustomId('ticket_category_select')
                    .setPlaceholder('Bir kategori seçin...')
                    .addOptions(
                        client.config.Destek.Kategoriler.map(cat => 
                            new StringSelectMenuOptionBuilder()
                                .setLabel(cat.kategori.isim)
                                .setValue(cat.kategori.isim)
                                .setEmoji(cat.kategori.emoji || '🎫')
                                .setDescription(cat.kategori.açıklama || '')
                        )
                    );

                const row = new ActionRowBuilder().addComponents(select);
                await interaction.reply({ content: 'Lütfen destek talebiniz için bir kategori seçin:', components: [row], flags: [MessageFlags.Ephemeral] });
            } else if (interaction.customId === 'close_ticket') {
                const transcript = require('discord-html-transcripts');
                await interaction.reply('📁 Transcript oluşturuluyor ve kanal kapatılıyor...');
                
                const file = await transcript.createTranscript(interaction.channel, {
                    limit: -1,
                    fileName: `${interaction.channel.name}.html`,
                    returnBuffer: false
                });

                const logChannel = interaction.guild.channels.cache.get(client.config.Destek.log);
                if (logChannel) {
                    const logEmbed = new EmbedBuilder()
                        .setTitle('📑 Talep Kapatıldı (Transcript)')
                        .setColor('#ff0000')
                        .addFields(
                            { name: '🎫 Kanal Bilgisi', value: `\`\`\`json\n{\n  "kanal": "${interaction.channel.name}",\n  "id": "${interaction.channel.id}"\n}\n\`\`\`` },
                            { name: '👤 Kapatan Yetkili', value: `\`\`\`json\n{\n  "kullanıcı": "${interaction.user.tag}",\n  "id": "${interaction.user.id}"\n}\n\`\`\`` },
                            { name: '🕒 Kapatılma Tarihi', value: `<t:${Math.floor(Date.now() / 1000)}:F>` }
                        )
                        .setFooter({ text: 'Volter Bot Transcript Sistemi' })
                        .setTimestamp();

                    await logChannel.send({
                        embeds: [logEmbed],
                        files: [file]
                    });
                }

                setTimeout(() => interaction.channel.delete(), 5000);
            } else if (interaction.customId === 'claim_ticket') {
                const isStaff = client.config.Destek.yetkili_rol.some(roleId => interaction.member.roles.cache.has(roleId));
                if (!isStaff) return interaction.reply({ content: 'Bu işlemi sadece yetkililer yapabilir!', flags: [MessageFlags.Ephemeral] });

                const row = new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder().setCustomId('close_ticket').setLabel('Talebi Kapat').setStyle(ButtonStyle.Danger).setEmoji('🔒'),
                        new ButtonBuilder().setCustomId('unclaim_ticket').setLabel('Talebi Bırak').setStyle(ButtonStyle.Secondary).setEmoji('👋')
                    );

                await interaction.reply({ content: `✅ Bu destek talebi <@${interaction.user.id}> tarafından devralındı!` });
                await interaction.message.edit({ components: [row] });
            } else if (interaction.customId === 'unclaim_ticket') {
                const isStaff = client.config.Destek.yetkili_rol.some(roleId => interaction.member.roles.cache.has(roleId));
                if (!isStaff) return interaction.reply({ content: 'Bu işlemi sadece yetkililer yapabilir!', flags: [MessageFlags.Ephemeral] });

                const row = new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder().setCustomId('close_ticket').setLabel('Talebi Kapat').setStyle(ButtonStyle.Danger).setEmoji('🔒'),
                        new ButtonBuilder().setCustomId('claim_ticket').setLabel('Talebi Devral').setStyle(ButtonStyle.Success).setEmoji('🙋‍♂️')
                    );

                await interaction.reply({ content: `⚠️ Bu destek talebi <@${interaction.user.id}> tarafından bırakıldı!` });
                await interaction.message.edit({ components: [row] });
            } else if (interaction.customId === 'boostkontrol') {
                const isBooster = interaction.member.roles.cache.has(client.config.BoostSistemi.booster_rol);
                if (isBooster) {
                    await interaction.reply({ content: "✅ Harikasın! Sunucumuza boost bastığın için teşekkürler. Avantajların tanımlandı!", flags: [MessageFlags.Ephemeral] });
                } else {
                    await interaction.reply({ content: "❌ Üzgünüm, henüz sunucumuza boost basmamışsın. Boost basarak bize destek olabilirsin!", flags: [MessageFlags.Ephemeral] });
                }
            } else if (interaction.customId === 'voice_lock') {
                const channel = interaction.channel;
                const isLocked = !channel.permissionsFor(interaction.guild.id).has(PermissionFlagsBits.Connect);
                await channel.permissionOverwrites.edit(interaction.guild.id, { Connect: isLocked });
                await interaction.reply({ content: isLocked ? '🔓 Kanal kilidi açıldı!' : '🔒 Kanal kilitlendi!', flags: [MessageFlags.Ephemeral] });
            } else if (interaction.customId === 'voice_rename') {
                const modal = new ModalBuilder().setCustomId('voice_rename_modal').setTitle('Kanal İsmi Değiştir');
                const input = new TextInputBuilder().setCustomId('new_name').setLabel('Yeni Kanal İsmi').setStyle(TextInputStyle.Short).setRequired(true);
                modal.addComponents(new ActionRowBuilder().addComponents(input));
                await interaction.showModal(modal);
            } else if (interaction.customId === 'voice_invite') {
                const modal = new ModalBuilder().setCustomId('voice_invite_modal').setTitle('Kullanıcı Ekle');
                const input = new TextInputBuilder().setCustomId('user_id').setLabel('Kullanıcı ID').setStyle(TextInputStyle.Short).setRequired(true);
                modal.addComponents(new ActionRowBuilder().addComponents(input));
                await interaction.showModal(modal);
            } else if (interaction.customId === 'voice_kick') {
                const modal = new ModalBuilder().setCustomId('voice_kick_modal').setTitle('Kullanıcı At');
                const input = new TextInputBuilder().setCustomId('user_id').setLabel('Kullanıcı ID').setStyle(TextInputStyle.Short).setRequired(true);
                modal.addComponents(new ActionRowBuilder().addComponents(input));
                await interaction.showModal(modal);
            } else if (interaction.customId === 'suggest_up' || interaction.customId === 'suggest_down') {
                const msg = interaction.message;
                const embed = EmbedBuilder.from(msg.embeds[0]);
                
                let upVotes = await client.db.get(`suggest_up_${msg.id}`) || [];
                let downVotes = await client.db.get(`suggest_down_${msg.id}`) || [];

                if (interaction.customId === 'suggest_up') {
                    if (upVotes.includes(interaction.user.id)) return interaction.reply({ content: 'Zaten desteklemişsin!', flags: [MessageFlags.Ephemeral] });
                    if (downVotes.includes(interaction.user.id)) downVotes = downVotes.filter(id => id !== interaction.user.id);
                    upVotes.push(interaction.user.id);
                } else {
                    if (downVotes.includes(interaction.user.id)) return interaction.reply({ content: 'Zaten desteklememişsin!', flags: [MessageFlags.Ephemeral] });
                    if (upVotes.includes(interaction.user.id)) upVotes = upVotes.filter(id => id !== interaction.user.id);
                    downVotes.push(interaction.user.id);
                }

                await client.db.set(`suggest_up_${msg.id}`, upVotes);
                await client.db.set(`suggest_down_${msg.id}`, downVotes);

                const total = upVotes.length + downVotes.length;
                const upPercent = total === 0 ? 0 : Math.round((upVotes.length / total) * 100);
                const downPercent = total === 0 ? 0 : Math.round((downVotes.length / total) * 100);

                embed.setFields(
                    { name: '✅ Destekleyenler', value: `${upVotes.length} (%${upPercent})`, inline: true },
                    { name: '❌ Desteklemeyenler', value: `${downVotes.length} (%${downPercent})`, inline: true }
                );

                await interaction.update({ embeds: [embed] });
            }
        } else if (interaction.isStringSelectMenu()) {
            if (interaction.customId === 'ticket_category_select') {
                const category = interaction.values[0];
                const modal = new ModalBuilder()
                    .setCustomId(`ticket_modal_${category}`)
                    .setTitle(`${category} - Destek Formu`);

                const reasonInput = new TextInputBuilder()
                    .setCustomId('ticket_reason')
                    .setLabel('Sorununuzu detaylıca açıklayın:')
                    .setStyle(TextInputStyle.Paragraph)
                    .setRequired(true);

                modal.addComponents(new ActionRowBuilder().addComponents(reasonInput));
                await interaction.showModal(modal);
            }
        } else if (interaction.isModalSubmit()) {
            if (interaction.customId.startsWith('ticket_modal_')) {
                const category = interaction.customId.replace('ticket_modal_', '');
                const reason = interaction.fields.getTextInputValue('ticket_reason');
                
                const channel = await interaction.guild.channels.create({
                    name: `ticket-${interaction.user.username}`,
                    type: ChannelType.GuildText,
                    parent: client.config.Destek.kategori,
                    permissionOverwrites: [
                        { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                        { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
                        ...client.config.Destek.yetkili_rol.map(roleId => ({ id: roleId, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }))
                    ]
                });

                const embed = new EmbedBuilder()
                    .setTitle(client.config.Destek.TalepAçılışEmbedMesaj.title)
                    .setDescription(client.config.Destek.TalepAçılışEmbedMesaj.description.replace('{kategori}', category))
                    .addFields({ name: 'Kullanıcı Açıklaması', value: reason })
                    .setColor(client.config.Destek.TalepAçılışEmbedMesaj.color || client.config.color)
                    .setTimestamp();

                const row = new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder().setCustomId('close_ticket').setLabel('Talebi Kapat').setStyle(ButtonStyle.Danger).setEmoji('🔒'),
                        new ButtonBuilder().setCustomId('claim_ticket').setLabel('Talebi Devral').setStyle(ButtonStyle.Success).setEmoji('🙋‍♂️')
                    );

                await channel.send({ content: `${interaction.user} | ${client.config.Destek.yetkili_rol.map(r => `<@&${r}>`).join(' ')}`, embeds: [embed], components: [row] });
                await interaction.reply({ content: `✅ Destek talebiniz oluşturuldu: ${channel}`, flags: [MessageFlags.Ephemeral] });
            } else if (interaction.customId === 'voice_rename_modal') {
                const newName = interaction.fields.getTextInputValue('new_name');
                await interaction.channel.setName(newName);
                await interaction.reply({ content: `✅ Kanal ismi **${newName}** olarak değiştirildi!`, flags: [MessageFlags.Ephemeral] });
            } else if (interaction.customId === 'voice_invite_modal') {
                const userId = interaction.fields.getTextInputValue('user_id');
                const user = await interaction.guild.members.fetch(userId).catch(() => null);
                if (!user) return interaction.reply({ content: 'Kullanıcı bulunamadı!', flags: [MessageFlags.Ephemeral] });
                await interaction.channel.permissionOverwrites.edit(user.id, { ViewChannel: true, Connect: true });
                await interaction.reply({ content: `✅ ${user} kanala davet edildi!`, flags: [MessageFlags.Ephemeral] });
            } else if (interaction.customId === 'voice_kick_modal') {
                const userId = interaction.fields.getTextInputValue('user_id');
                const user = await interaction.guild.members.fetch(userId).catch(() => null);
                if (!user) return interaction.reply({ content: 'Kullanıcı bulunamadı!', flags: [MessageFlags.Ephemeral] });
                await interaction.channel.permissionOverwrites.edit(user.id, { ViewChannel: false, Connect: false });
                if (user.voice.channelId === interaction.channelId) await user.voice.disconnect();
                await interaction.reply({ content: `❌ ${user} kanaldan atıldı!`, flags: [MessageFlags.Ephemeral] });
            }
        }
    },
};
