# Kervan

MMORPG oyuncuları için item karşılığı item takas ilanları. Kervan item tutmaz, takas oyunun içinde yapılır. Gerçek para veya oyun parası alışverişi yoktur ve oyun şifresi asla istenmez.

React, Vite, Tailwind CSS ve Supabase ile yazılmıştır.

## Kurulum

Gerekenler: Node.js 22.12 veya üstü ve ücretsiz bir [Supabase](https://supabase.com) hesabı.

1. **Supabase projesi oluşturun.** Panelde *New project* deyin.

2. **Tabloları kurun.** *SQL Editor*'ü açın. `supabase/migrations` klasöründeki dosyaların içeriğini numara sırasıyla yapıştırıp çalıştırın. Her dosya yalnızca bir kez çalıştırılır.

3. **Giriş ayarlarını yapın.** *Authentication* bölümünde:
   - *URL Configuration*: *Site URL* `http://localhost:5173`, *Redirect URLs* listesine `http://localhost:5173/**` ekleyin.
   - *Sign In / Providers > Email*: en kısa parola uzunluğunu 8 yapın. Yerelde denerken *Confirm email* seçeneğini kapatın.

4. **Anahtarları girin.** `.env.example` dosyasını `.env` adıyla kopyalayıp proje adresini ve *publishable* anahtarı yazın. `secret` / `service_role` anahtarını bu projede hiçbir yere yazmayın.

5. **Çalıştırın.**

   ```sh
   npm install
   npm run dev
   ```

   Tarayıcıda http://localhost:5173 adresini açın.

## Yayına almadan önce

- *Confirm email* seçeneğini yeniden açın.
- Supabase'in hazır e-posta servisi yalnızca deneme içindir ve çok az e-posta gönderir. Doğrulama ve parola yenileme e-postaları için kendi SMTP ayarınızı girin.
- *Site URL* ve *Redirect URLs* değerlerine sitenin gerçek adresini ekleyin.
- `npm run build` çıktısı `dist` klasörüne yazılır. Barındırma servisinde tüm adresleri `index.html` dosyasına yönlendirin.

## Yol haritası

- [x] 1. İskelet ve giriş
- [ ] 2. İlanlar
- [ ] 3. Eşleşme
- [ ] 4. Takas ve mesaj
- [ ] 5. Puanlama ve şikâyet
- [ ] 6. Windows için .exe kurulum dosyası, telefon için PWA ve verileri JSON olarak indirme
