const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const axios = require('axios');

const API_KEY = '';
const BASE_URL = '';

const api = axios.create({
    baseURL: BASE_URL,
    headers: { 'X-API-KEY': API_KEY, 'Accept': 'application/json' },
    timeout: 15000 
});

const cacheNames = new Map();
async function getUsername(id) {
    if (cacheNames.has(id)) return cacheNames.get(id);
    try {
        const res = await api.get(`/users/${id}`);
        const name = res.data?.username || `ID:${id}`;
        cacheNames.set(id, name);
        return name;
    } catch { return `ID:${id}`; }
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('bilgiçek')
        .setDescription('RoxMC Yönetim ve Bilgi Sistemi')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand(sc => sc.setName('personel').setDescription('Personel performansını gösterir').addStringOption(o => o.setName('isim').setDescription('Sorgulanacak yetkili adı')))
        .addSubcommand(sc => sc.setName('kullanici').setDescription('Oyuncu profili ve siparişleri').addStringOption(o => o.setName('isim').setDescription('Kullanıcı adı').setRequired(true)))
        .addSubcommand(sc => sc.setName('credits').setDescription('Kredi bakiyesi sorgula').addStringOption(o => o.setName('isim').setDescription('Kullanıcı adı').setRequired(true)))
        .addSubcommand(sc => sc.setName('destek').setDescription('Son açılan destek taleplerini listeler'))
        .addSubcommand(sc => sc.setName('magaza').setDescription('Ürün detaylarını gör').addStringOption(o => o.setName('urun').setDescription('Ürün adı').setRequired(true).setAutocomplete(true)))
        .addSubcommand(sc => sc.setName('session').setDescription('Oyuncunun aktif oturumlarını ve giriş bilgilerini gösterir').addStringOption(o => o.setName('isim').setDescription('Kullanıcı adı').setRequired(true))),

    async autocomplete(interaction) {
        if (interaction.commandName !== 'bilgiçek') return;
        const focusedValue = interaction.options.getFocused().toLowerCase();
        try {
            const res = await api.get('/store/listing');
            let products = [];
            const scan = (cats) => {
                cats?.forEach(c => {
                    if (c.products) products.push(...c.products);
                    if (c.subcategories) scan(c.subcategories);
                });
            };
            scan(res.data.categories);
            const filtered = products.filter(p => p.name.toLowerCase().includes(focusedValue)).slice(0, 25);
            await interaction.respond(filtered.map(p => ({ name: `🛒 ${p.name}`, value: p.name })));
        } catch (err) {}
    },

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: false }).catch(() => {});

        if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
            return interaction.editReply({ content: ' Bu komutu kullanmak için **Yönetici** yetkisine sahip olmalısınız!' });
        }

        const sub = interaction.options.getSubcommand();
        const embed = new EmbedBuilder().setColor('#9b59b6').setTimestamp().setFooter({ text: 'RoxMC Yönetim Paneli' });

        try {
            if (sub === 'session') {
                const username = interaction.options.getString('isim');
                const userRes = await api.get(`/users/?username=${encodeURIComponent(username)}`);
                const userData = userRes.data;

                if (!userData || userData.status === false) {
                    return interaction.editReply({ content: ` Oyuncu bulunamadı.` });
                }

                const sessionRes = await api.get(`/auth/sessions?userId=${userData.id}`);
                const sessions = Array.isArray(sessionRes.data) ? sessionRes.data : [];

                embed.setTitle(` Oturum Bilgileri: ${userData.username}`)
                     .setThumbnail(`https://minotar.net/bust/${username}/128.png`);

                if (sessions.length === 0) {
                    embed.setDescription("Bu kullanıcıya ait aktif bir web oturumu bulunamadı.");
                } else {
                    let sessionText = "";
                    sessions.slice(0, 5).forEach((s, index) => {
                        sessionText += `**${index + 1}. Oturum**\n`;
                        sessionText += `└ **IP:** \`${s.ipAddress || 'Bilinmiyor'}\`\n`;
                        sessionText += `└ **Cihaz:** \`${s.userAgent?.substring(0, 40) || 'Bilinmiyor'}...\`\n`;
                        sessionText += `└ **Son Aktivite:** \`${s.lastActivity || 'Belirtilmemiş'}\`\n\n`;
                    });
                    embed.setDescription(sessionText);
                }
                return interaction.editReply({ embeds: [embed] });
            }

            if (sub === 'personel') {
                const targetName = interaction.options.getString('isim');
                const ticketRes = await api.get('/support/tickets');
                const tickets = Array.isArray(ticketRes.data) ? ticketRes.data : [];
                const stats = {};
                
                tickets.forEach(t => {
                    t.messages?.forEach(m => {
                        if (m.writeLocation === "2") {
                            if (!stats[m.accountID]) stats[m.accountID] = { count: 0, closed: 0 };
                            stats[m.accountID].count++;
                            if (t.statusID === "3") stats[m.accountID].closed++;
                        }
                    });
                });

                if (targetName) {
                    const userCheck = await api.get(`/users/?username=${encodeURIComponent(targetName)}`);
                    const staffStats = stats[userCheck.data?.id];
                    if (!staffStats) return interaction.editReply({ content: ` Yetkili kaydı bulunamadı.` });

                    embed.setTitle(`<:siralama:1453285679684390936> Yetkili Detay: ${targetName}`)
                        .setThumbnail(`https://minotar.net/avatar/${targetName}/128`)
                        .addFields(
                            { name: 'Toplam Yanıt', value: `\`${staffStats.count}\``, inline: true },
                            { name: 'Kapatılan Bilet', value: `\`${staffStats.closed}\``, inline: true }
                        );
                } else {
                    embed.setTitle('<:siralama:1453285679684390936> Personel Liderlik Tablosu');
                    const sorted = Object.entries(stats).sort((a,b) => b[1].count - a[1].count).slice(0, 10);
                    let description = "";
                    for (const [id, s] of sorted) {
                        const name = await getUsername(id);
                        description += ` **${name}**\n└ Yanıt: \`${s.count}\` | ✅ Kapatılan: \`${s.closed}\` \n\n`;
                    }
                    embed.setDescription(description || "Henüz aktif personel bulunmuyor.");
                }
                return interaction.editReply({ embeds: [embed] });
            }

            if (sub === 'credits') {
                const username = interaction.options.getString('isim');
                const res = await api.get(`/users/?username=${encodeURIComponent(username)}`);
                if (!res.data || res.data.status === false) return interaction.editReply({ content: ` Oyuncu bulunamadı.` });
                embed.setTitle(`<:bakiye:1453277874952863866> Kredi Bilgisi: ${res.data.username}`)
                    .setThumbnail(`https://minotar.net/avatar/${username}/128`)
                    .setDescription(`Oyuncunun hesabındaki toplam bakiye:\n## **${res.data.credit ?? '0'} <:kredi:1453277289239417021>**`);
                return interaction.editReply({ embeds: [embed] });
            }

            if (sub === 'destek') {
                const ticketRes = await api.get('/support/tickets');
                const tickets = Array.isArray(ticketRes.data) ? ticketRes.data.slice(0, 5) : [];
                embed.setTitle(' Son 5 Destek Talebi');
                tickets.forEach(t => {
                    const statusEmoji = t.statusID === "1" ? " " : (t.statusID === "2" ? "🔵" : "✅");
                    embed.addFields({ name: `${statusEmoji} #${t.id} - ${t.title}`, value: `**Kategori:** \`${t.categoryName}\` | **Gün:** \`${t.updateDate}\``, inline: false });
                });
                return interaction.editReply({ embeds: [embed] });
            }

            if (sub === 'kullanici') {
                const username = interaction.options.getString('isim');
                const userRes = await api.get(`/users/?username=${encodeURIComponent(username)}`);
                if (!userRes.data || userRes.data.status === false) return interaction.editReply({ content: ` Oyuncu bulunamadı.` });
                const orderRes = await api.get(`/users/${userRes.data.id}/orders`);
                const orders = Array.isArray(orderRes.data) ? orderRes.data : [];
                embed.setTitle(`Profil: ${userRes.data.username}`)
                    .setThumbnail(`https://minotar.net/bust/${username}/128.png`)
                    .addFields(
                        { name: ' ID', value: `\`${userRes.data.id}\``, inline: true },
                        { name: ' Bakiye', value: `\`${userRes.data.credit} RC\``, inline: true },
                        { name: ' Kayıt', value: `\`${userRes.data.creationDate}\``, inline: true }
                    );
                let orderText = orders.length > 0 ? orders.slice(0, 3).map(o => `• **#${o.id}** | ${o.total} TL`).join('\n') : "Sipariş bulunmuyor.";
                embed.addFields({ name: ' Son Siparişler', value: orderText, inline: false });
                return interaction.editReply({ embeds: [embed] });
            }

            if (sub === 'magaza') {
                const urunAdi = interaction.options.getString('urun').toLowerCase();
                const res = await api.get('/store/listing');
                let products = [];
                const scan = (cats) => cats?.forEach(c => { if (c.products) products.push(...c.products); if (c.subcategories) scan(c.subcategories); });
                scan(res.data.categories);
                const p = products.find(p => p.name.toLowerCase().includes(urunAdi));
                if (!p) return interaction.editReply({ content: ' Ürün bulunamadı.' });
                embed.setTitle(`🛒 Ürün: ${p.name}`)
                    .addFields(
                        { name: ' Fiyat', value: `**${p.price} TL**`, inline: true },
                        { name: ' Stok', value: p.stock === "-1" ? '∞' : `${p.stock}`, inline: true }
                    );
                return interaction.editReply({ embeds: [embed] });
            }
        } catch (err) {
            console.error(err);
            const errorMsg = { content: ' Bir hata oluştu.' };
            if (interaction.deferred) return interaction.editReply(errorMsg);
            return interaction.reply(errorMsg);
        }
    }
};
