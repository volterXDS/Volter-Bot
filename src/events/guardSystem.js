const spamMap = new Map();

module.exports = {
    name: 'messageCreate',
    async execute(message, client) {
        if (message.author.bot || !message.guild) return;
        const config = client.config.KorumaSistemi;
        if (config.durum !== "açık") return;

        
        const isStaff = config.muaf_roller.some(roleId => message.member.roles.cache.has(roleId));
        if (isStaff || config.muaf_kanallar.includes(message.channelId)) return;

        const content = message.content.toLowerCase();

        
        if (config.reklam_engel) {
            const ads = ["discord.gg/", "discord.com/invite/", "http://", "https://", ".com", ".net", ".org", ".xyz"];
            if (ads.some(ad => content.includes(ad))) {
                await message.delete().catch(() => {});
                return message.channel.send(config.uyari_mesaji.replace('{kullanıcı}', `<@${message.author.id}>`).replace('{tur}', 'Reklam')).then(m => setTimeout(() => m.delete(), 5000));
            }
        }

        
        if (config.kufur_engel) {
            const badWords = ["amk", "aq", "piç", "oç", "sik", "yarrak", "göt"]; 
            if (badWords.some(word => content.includes(word))) {
                await message.delete().catch(() => {});
                return message.channel.send(config.uyari_mesaji.replace('{kullanıcı}', `<@${message.author.id}>`).replace('{tur}', 'Küfür')).then(m => setTimeout(() => m.delete(), 5000));
            }
        }

        
        if (config.capslock_engel && message.content.length > 5) {
            const capsCount = message.content.replace(/[^A-Z]/g, "").length;
            if (capsCount > message.content.length * 0.7) {
                await message.delete().catch(() => {});
                return message.channel.send(config.uyari_mesaji.replace('{kullanıcı}', `<@${message.author.id}>`).replace('{tur}', 'Büyük Harf')).then(m => setTimeout(() => m.delete(), 5000));
            }
        }

        
        if (config.spam_engel) {
            const userData = spamMap.get(message.author.id) || { count: 0, lastMessage: Date.now() };
            const now = Date.now();
            
            if (now - userData.lastMessage < 5000) {
                userData.count++;
            } else {
                userData.count = 1;
            }
            userData.lastMessage = now;
            spamMap.set(message.author.id, userData);

            if (userData.count > config.spam_limit) {
                await message.delete().catch(() => {});
                return message.channel.send(config.uyari_mesaji.replace('{kullanıcı}', `<@${message.author.id}>`).replace('{tur}', 'Spam')).then(m => setTimeout(() => m.delete(), 5000));
            }
        }
    }
};
