# 🌌 Glassmorphism To-Do List (React Native Expo + Supabase)

React Native, Expo ve Supabase kullanılarak geliştirilmiş, **Glassmorphism (Buzlu Cam Görünümü)** tasarım estetiğine sahip tam yığın (full-stack) Yapılacaklar Listesi uygulaması.

---

## ✨ Özellikler

- **Supabase Backend & PostgreSQL 17**:
  - `profiles` ve `tasks` tabloları.
  - Güvenli **Row Level Security (RLS)** mimarisi: Her kullanıcı yalnızca kendi görev ve profil verisine erişebilir.
  - Otomatik `on_auth_user_created` profil tetikleyicisi.
- **Kullanıcı Giriş & Kayıt Ol (Glassmorphic Auth Modal)**:
  - E-posta ve şifre ile güvenli giriş ve kayıt.
  - Oturumun `AsyncStorage` ile cihazda kalıcı olarak saklanması.
  - Misafir modu (oturum açmadan da yerel görev yönetimi desteği).
- **Glassmorphic Alt Navigasyon (Bottom Tab Bar)**:
  - **Görevler Sekmesi**: İlerleme çubuğu, görev kartları, kategori filtreleri ve canlı arama.
  - **Profil Sekmesi**: Kullanıcı bilgileri, toplam tamamlanan/bekleyen görevler, başarı oranı rozetleri, bulut durumu ve oturum kapatma/giriş yapma butonları.
- **Buzlu Cam (Frosted Glass) Arayüzü**:
  - `expo-blur` (`BlurView`) ve `expo-linear-gradient` ile gerçek zamanlı cam yansımaları.
  - Canlı Kozmik Aurora (Mor, Camgöbeği, Pembe) ortam aydınlatması.
- **Dokunsal Geri Bildirim (Haptics)**:
  - `expo-haptics` ile görev tamamlama, silme ve sekme değişiminde mikro titreşim desteği.

---

## 🚀 Çalıştırma

Projeyi başlatmak için aşağıdaki komutlardan birini kullanabilirsiniz:

```bash
# Web tarayıcısında anında aç ve test et
npx expo start --web

# Expo Go (mobil cihaz) ile test et
npx expo start
```
