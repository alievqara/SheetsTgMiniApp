# Layihənin quraşdırılması

Bu tətbiq aşağıdakı xidmətlər üzərində işləyir:

- Google Apps Script
- Google Sheets
- Google Drive
- Google Slides

Aşağıda quraşdırma addımları göstərilmişdir.

---

# 1. Google Sheets yaradın

Yeni Google Sheets faylı yaradın.

Sheet adı:

Catalog

Aşağıdakı sistem sütunları olmalıdır:

ID
IsDeleted
CreatedAt
UpdatedAt

Digər sahələr istəyə görə əlavə edilə bilər:

Text1
Text2
Text3
Number1
LongText1
Contact1
Photo1
Photo2
Photo3
Photo4

Sütun adlarını dəyişmək mümkündür.

---

# 2. Google Drive qovluqları yaradın

2 qovluq yaradın:

Images
PDF

Qovluqların ID-lərini URL-dən götürün.

Məsələn:

https://drive.google.com/drive/folders/XXXXXXXX

XXXXXXXX hissəsi qovluğun ID-sidir.

Bu ID-ləri Code.gs faylına əlavə edin.

---

# 3. PDF template yaradın

Google Slides təqdimatı yaradın.

Placeholder nümunəsi:

{{TEXT1}}
{{TEXT2}}
{{TEXT3}}

{{NUMBER1}}

{{PHOTO1}}
{{PHOTO2}}
{{PHOTO3}}

Slides ID-ni Code.gs faylına əlavə edin.

---

# 4. Deploy edin

Google Apps Script → Deploy

Deployment type:

Web App

Parametrlər:

Execute as: Me  
Access: Anyone

---

# 5. İstifadə

Web App URL-ni açın və tətbiq istifadəyə hazırdır.