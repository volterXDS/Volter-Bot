const voiceTimers = new Map();

module.exports = {
    name: 'voiceStateUpdate',
    async execute(oldState, newState, client) {
        if (client.config.SıralamaSistemi.durum !== "açık") return;
        if (newState.member.user.bot) return;

        const userId = newState.member.id;

        
        if (!oldState.channelId && newState.channelId) {
            voiceTimers.set(userId, Date.now());
        }

        
        if (oldState.channelId && !newState.channelId) {
            const startTime = voiceTimers.get(userId);
            if (startTime) {
                const durationMinutes = Math.floor((Date.now() - startTime) / 60000);
                if (durationMinutes > 0) {
                    let xpToAdd = durationMinutes * client.config.SıralamaSistemi.sesXp;

                    
                    const multipliers = client.config.SıralamaSistemi.çarpanlar || [];
                    for (const mult of multipliers) {
                        if (newState.member.roles.cache.has(mult.rol)) {
                            xpToAdd *= mult.değer;
                            break;
                        }
                    }

                    await client.db.add(`xp_${userId}`, xpToAdd);
                    
                    
                    if (client.config.IstatistikSistemi.durum === "açık") {
                        await client.db.add(`stat_voice_${userId}`, durationMinutes);
                    }
                }
                voiceTimers.delete(userId);
            }
        }
    }
};
