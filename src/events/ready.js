const { ActivityType, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const chalk = require('chalk');

module.exports = {
    name: 'ready',
    once: true,
    async execute(client) {
        client.user.setActivity('Volter Moderasyon', { type: ActivityType.Watching });
        
        
        const boostConfig = client.config.BoostSistemi;
        if (boostConfig && boostConfig.durum === "açık") {
            console.log(`${chalk.blue('[BOOST]')} Dinamik boost sistemi başlatıldı.`);
            
            setInterval(async () => {
                try {
                    const guild = client.guilds.cache.get(client.config.guildId);
                    if (!guild) return;

                    const channel = guild.channels.cache.get(boostConfig.log);
                    if (!channel) return;

                    const boosters = guild.members.cache.filter(m => m.premiumSince);
                    const boosterList = boosters.map(m => `• <@${m.id}> - <t:${Math.floor(m.premiumSinceTimestamp / 1000)}:R>`).join('\n') || 'Henüz boost basan yok.';

                    const embed = new EmbedBuilder()
                        .setTitle(boostConfig.Embed.baslik || '🚀 Sunucu Destekçilerimiz')
                        .setDescription(`${boostConfig.Embed.aciklama || ''}\n\n**Aktif Boost Sayısı:** \`${guild.premiumSubscriptionCount}\`\n**Takviye Seviyesi:** \`${guild.premiumTier}\`\n\n**Destekçilerimiz:**\n${boosterList}`)
                        .setColor('#ff73fa')
                        .setThumbnail(guild.iconURL({ dynamic: true }))
                        .setImage(boostConfig.Embed.image || null)
                        .setFooter({ text: `Son Güncelleme: ${new Date().toLocaleTimeString('tr-TR')}` })
                        .setTimestamp();

                    const row = new ActionRowBuilder().addComponents(
                        new ButtonBuilder().setCustomId('boostkontrol').setLabel('Boost Durumunu Kontrol Et').setStyle(ButtonStyle.Primary).setEmoji('💎')
                    );

                    const lastMsgId = await client.db.get(`last_boost_msg_${guild.id}`);
                    let msg;
                    if (lastMsgId) {
                        msg = await channel.messages.fetch(lastMsgId).catch(() => null);
                    }

                    if (msg) {
                        await msg.edit({ embeds: [embed], components: [row] });
                    } else {
                        const newMsg = await channel.send({ embeds: [embed], components: [row] });
                        await client.db.set(`last_boost_msg_${guild.id}`, newMsg.id);
                    }
                } catch (err) {
                    console.error(`${chalk.red('[HATA]')} Boost sistemi güncellenirken hata: ${err.message}`);
                }
            }, 5 * 60 * 1000); 
        }
    },
};
