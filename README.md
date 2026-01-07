# 🤖 Volter Bot - Gelişmiş Discord Moderasyon ve Kayıt Botu

<div align="center">

![Discord](https://img.shields.io/badge/Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

**Modern, Hızlı ve Tamamen Yapılandırılabilir Discord Bot altyapısı.**

</div>

---

## 🌟 Hakkında

**Volter Bot**, sunucunuzu yönetmenizi kolaylaştıran, moderasyon, destek talebi (ticket), kayıt, istatistik ve eğlence sistemlerini tek bir çatı altında toplayan gelişmiş bir Discord botudur. Tamamen **config.yml** üzerinden yönetilebilir yapısı ile kod bilgisi gerektirmeden özelleştirilebilir.

## 🔥 Özellikler

| Sistem | Açıklama |
| :--- | :--- |
| 🛡️ **Gelişmiş Moderasyon** | Ban, Kick, Mute, Warn ve Sicil sistemi ile sunucunuzu güvende tutun. |
| 🎫 **Destek (Ticket) Sistemi** | Butonlu ve kategorili (Genel, Teknik, Şikayet) profesyonel destek sistemi. |
| 📊 **Sıralama (Rank)** | Mesaj ve ses aktivitelerine göre XP kazanın ve seviye atlayın. |
| 🔒 **Koruma (Guard)** | Küfür, Reklam, Spam ve Capslock korumaları. |
| 🔊 **Özel Oda** | Kullanıcıların kendi geçici sesli odalarını oluşturup yönetebilmesi. |
| 💡 **Öneri Sistemi** | Kullanıcıların öneri sunabileceği ve oylayabileceği sistem. |
| 🎉 **Çekiliş** | Basit ve hızlı çekiliş başlatma sistemi. |
| ❓ **SSS (FAQ)** | Sıkça sorulan sorular için interaktif menü. |

**BEST** LEADEROS SİTENİZDEN API ÇEKEBİLİRSİNİZ :) 
## 🚀 Kurulum

Botu kendi bilgisayarınızda veya VDS'inizde kurmak için aşağıdaki adımları takip edin.

### Gereksinimler
- [Node.js](https://nodejs.org/) (v16.9.0 veya üzeri)
- Bir Discord Bot Tokeni ([Discord Developer Portal](https://discord.com/developers/applications))

### Adım 1: Projeyi İndirin
Bu reponun sağ üst köşesindeki `Code` butonuna tıklayıp `Download ZIP` diyerek indirin veya git ile klonlayın:
```bash
git clone https://github.com/KULLANICI_ADINIZ/volter-bot.git
```

### Adım 2: Modülleri Yükleyin
Klasörün içine girin ve terminali açarak gerekli paketleri yükleyin:
```bash
npm install
```

### Adım 3: Yapılandırma
`config.yml` dosyasını bir metin editörü (VS Code, Notepad++ vb.) ile açın ve gerekli alanları doldurun.
```yaml
token: "DISCORD_BOT_TOKEN"
clientId: "BOT_ID"
guildId: "SUNUCU_ID"
```
> **Not:** `config.yml` dosyasındaki diğer ID'leri (Kanal ID, Rol ID) kendi sunucunuza göre ayarlamayı unutmayın!

### Adım 4: Başlatma
Botu başlatmak için şu komutu kullanın:
```bash
node index.js
```

## 📝 Komutlar

Botun slash komutlarını kullanabilirsiniz.

## 🤝 Katkıda Bulunma
1. Bu repoyu fork'layın.
2. Yeni bir branch oluşturun (`git checkout -b feature/yeni-ozellik`).
3. Değişikliklerinizi commit'leyin (`git commit -m 'Yeni özellik eklendi'`).
4. Branch'inizi push'layın (`git push origin feature/yeni-ozellik`).
5. Bir Pull Request oluşturun.

## 📄 Lisans
Bu proje [MIT](LICENSE) lisansı ile lisanslanmıştır.

---
<div align="center">
Made with ❤️ by Volter
</div>
