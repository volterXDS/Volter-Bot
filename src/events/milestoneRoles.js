const ms = require('ms');

module.exports = {
    name: 'ready',
    once: true,
    async execute(client) {
        const config = client.config.OtomatikRolSistemi;
        if (config.durum !== "açık") return;

        
        setInterval(async () => {
            const guild = client.guilds.cache.get(client.config.guildId);
            if (!guild) return;

            const members = await guild.members.fetch();
            const now = Date.now();

            members.forEach(async member => {
                if (member.user.bot) return;

                const joinTime = member.joinedTimestamp;
                const stayDuration = now - joinTime;

                for (const item of config.roller) {
                    
                    let durationStr = item.sure
                        .replace('gun', 'd')
                        .replace('ay', '30d')
                        .replace('yil', '365d')
                        .replace(' ', '');
                    
                    const requiredDuration = ms(durationStr);
                    
                    if (stayDuration >= requiredDuration) {
                        if (!member.roles.cache.has(item.rol)) {
                            await member.roles.add(item.rol).catch(() => {});
                            
                        }
                    }
                }
            });
        }, 3600000); 
    }
};
