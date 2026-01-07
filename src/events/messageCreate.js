module.exports = {
    name: 'messageCreate',
    async execute(message, client) {
        if (message.author.bot || !message.guild) return;
        if (client.config.SıralamaSistemi.durum !== "açık") return;

        const userId = message.author.id;
        let xpToAdd = client.config.SıralamaSistemi.mesajXp;

        
        const multipliers = client.config.SıralamaSistemi.çarpanlar || [];
        for (const mult of multipliers) {
            if (message.member.roles.cache.has(mult.rol)) {
                xpToAdd *= mult.değer;
                break;
            }
        }

        await client.db.add(`xp_${userId}`, xpToAdd);
        
        
        if (client.config.IstatistikSistemi.durum === "açık") {
            await client.db.add(`stat_msg_${userId}`, 1);
            await client.db.add(`stat_msg_channel_${userId}_${message.channelId}`, 1);
        }
        
        
        const currentXp = await client.db.get(`xp_${userId}`);
        const currentLevel = Math.floor(currentXp / 1000);
        const oldLevel = await client.db.get(`level_${userId}`) || 0;

        if (currentLevel > oldLevel) {
            await client.db.set(`level_${userId}`, currentLevel);
            message.reply(`Tebrikler ${message.author}! Seviye atladın! Yeni seviyen: **${currentLevel}**`);
        }
    },
};
