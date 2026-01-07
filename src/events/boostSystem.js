const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
    name: 'ready',
    once: true,
    async execute(client) {
        const boostConfig = client.config.BoostSistemi;
        if (boostConfig.durum !== "açık") return;

        
        setInterval(async () => {
            let boosts = await client.db.get('boostkontrol') || {};
            if (Object.keys(boosts).length <= 0) return;
            
            for (const key of Object.keys(boosts)) {
                let saved = await client.db.get("boostkontrol." + key);
                let remaining = 1209600000 - (Date.now() - saved);
                if (remaining <= 0) {
                    await client.db.delete("boostkontrol." + key);
                }
            }
        }, 60000); 

        
        setInterval(async () => {
            const guild = client.guilds.cache.get(client.config.guildId);
            if (!guild) return;

            const boostKanal = guild.channels.cache.get(boostConfig.kanal);
            if (!boostKanal) return;

            const boosterRole = guild.roles.cache.get(boostConfig.booster_rol);
            if (!boosterRole) return;

            const boosters = boosterRole.members
                .filter(m => !m.user.bot)
                .sort((a, b) => a.premiumSinceTimestamp - b.premiumSinceTimestamp)
                .map(m => `▫️ ${m.user.toString()} <t:${Math.floor(m.premiumSinceTimestamp / 1000)}:f> tarihinden beri boost basıyor.`)
                .slice(0, 15);

            const embed = new EmbedBuilder()
                .setColor("DarkPurple")
                .setAuthor({ name: "Discord Destekçilerimiz", iconURL: client.user.displayAvatarURL() })
                .setDescription("Selam Sunucumuzun boost basanları burada :)")
                .addFields({ name: 'Destekçiler', value: boosters.join("\n") || "Henüz kimse yok." })
                .setTimestamp();

            if (boostConfig.embed.thumbnail) embed.setThumbnail(boostConfig.embed.thumbnail);
            if (boostConfig.embed.image) embed.setImage(boostConfig.embed.image);
            if (boostConfig.embed.footer) embed.setFooter({ text: boostConfig.embed.footer, iconURL: client.user.displayAvatarURL() });

            try {
                let boostMesajId = await client.db.get('boostmesaj.' + guild.id);
                let msg;
                
                if (boostMesajId) {
                    msg = await boostKanal.messages.fetch(boostMesajId).catch(() => null);
                }

                const btnRow = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('boostkontrol').setLabel("Boost Kontrol").setStyle(ButtonStyle.Secondary)
                );

                if (msg) {
                    await msg.edit({ embeds: [embed], components: [btnRow] });
                } else {
                    const newMsg = await boostKanal.send({ embeds: [embed], components: [btnRow] });
                    await client.db.set('boostmesaj.' + guild.id, newMsg.id);
                }
            } catch (e) {
                
            }
        }, 30000); 
    },
};
