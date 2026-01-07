# GitHub'a Yükleme Rehberi

Bilgisayarınızda `git` komutunu çalıştıramadığım için (yüklü değil veya erişilemiyor), bu işlemi manuel yapmanız gerekecek. Endişelenmeyin, çok basit!

## 1. Hazırlık
Öncelikle bilgisayarınızda **Git** yüklü olduğundan emin olun.
- Yüklü değilse: [git-scm.com](https://git-scm.com/downloads) adresinden indirip kurun (kurarken "Next" diyerek geçebilirsiniz).
- Kurulumdan sonra açık olan tüm terminalleri/CMD'leri kapatıp yeniden açın.

## 2. GitHub Deposu (Repository) Oluşturma
1. [GitHub](https://github.com) hesabınıza giriş yapın.
2. Sağ üstteki **+** ikonuna tıklayıp **New repository** seçeneğini seçin.
3. **Repository name** kısmına `volter-bot` (veya istediğiniz bir isim) yazın.
4. **Public** (herkes görebilir) veya **Private** (sadece siz) seçeneğini seçin.
5. "Add a README file" veya ".gitignore" seçeneklerini **İŞARETLEMEYİN** (biz zaten oluşturduk).
6. **Create repository** butonuna tıklayın.

## 3. Projeyi Yükleme
Proje klasörünüzde terminali açın ve aşağıdaki komutları sırasıyla yazın:

```bash
# 1. Git'i başlat
git init

# 2. Tüm dosyaları ekle
git add .

# 3. İlk kaydı oluştur
git commit -m "İlk kurulum: Bot dosyaları eklendi"

# 4. Ana dal ismini ayarla
git branch -M main

# 5. GitHub deponuzu bağlayın
# (Aşağıdaki URL'yi GitHub'da oluşturduğunuz sayfanın en üstünden kopyalayın)
git remote add origin https://github.com/KULLANICI_ADINIZ/volter-bot.git

# 6. Dosyaları yükle
git push -u origin main
```

> **Not:** Eğer `git push` sırasında şifre sorarsa ve kabul etmezse, GitHub şifreniz yerine "Personal Access Token" kullanmanız gerekebilir. Veya GitHub Desktop uygulamasını kullanarak daha kolay yükleyebilirsiniz.
