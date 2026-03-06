🇦🇿 Azərbaycan versiyası
Universal Catalog Mini App (Google Sheets + Drive + PDF)

Bu open-source layihə Google Sheets üzərində işləyən universal kataloq sistemidir.

Müxtəlif məqsədlər üçün istifadə edilə bilər:

daşınmaz əmlak kataloqu

məhsul kataloqu

müştəri bazası

sənəd toplama sistemi

inventar sistemi

anket və formalar

Məlumatlar Google Sheets-də saxlanılır.
Şəkillər Google Drive-da saxlanılır.
PDF sənədlər Google Slides vasitəsilə avtomatik yaradılır.

İmkanlar

Google Sheets məlumat bazası

Google Drive şəkil saxlama

avtomatik PDF yaratma

soft delete sistemi

sahələri istəyə görə dəyişmək imkanı

Telegram Mini App dəstəyi

mobil interfeys

Layihə strukturu
Code.gs
index.html
app.html
styles.html
README.md
docs/
Məcburi sütunlar

Google Sheets-də aşağıdakı sütunlar olmalıdır:

ID
IsDeleted
CreatedAt
UpdatedAt

Bu sütunlar sistem tərəfindən istifadə olunur və silinməməlidir.

Dəyişdirilə bilən sahələr

Digər bütün sahələri dəyişə bilərsiniz.

Məsələn:

Text1
Text2
Text3
Text4
Text5
Text6

Number1
Number2

LongText1
LongText2

Contact1
Contact2

Photo1
Photo2
Photo3
Photo4

İstifadəçi bunları:

silə bilər

əlavə edə bilər

fərqli məqsədlər üçün istifadə edə bilər

Nümunə istifadə
Daşınmaz əmlak kataloqu
Text1 = obyekt adı
Text2 = növ
Text3 = ünvan

Number1 = qiymət
Number2 = sahə

Contact1 = broker adı
Contact2 = telefon

Photo1 = əsas şəkil
Photo2 = interyer
Photo3 = plan
Sənəd toplama sistemi
Text1 = ad
Text2 = soyad

Photo1 = pasport ön
Photo2 = pasport arxa
Photo3 = şəkil
Google Drive qovluqları

2 qovluq yaradın:

Images
PDF

Sonra onların ID-lərini Code.gs faylında yerləşdirin.

Google Slides template

Slides şablonunda aşağıdakı placeholderlardan istifadə edin:

{{TEXT1}}
{{TEXT2}}
{{TEXT3}}
{{TEXT4}}

{{NUMBER1}}
{{NUMBER2}}

{{LONGTEXT1}}
{{LONGTEXT2}}

{{CONTACT1}}
{{CONTACT2}}

{{PHOTO1}}
{{PHOTO2}}
{{PHOTO3}}
{{PHOTO4}}
Deploy

Google Apps Script yaradın

kodu yerləşdirin

Deploy → Web App

access:

Anyone
Telegram Mini App

BotFather vasitəsilə WebApp URL əlavə edə bilərsiniz.

License

MIT License

Tövsiyəm

Repo strukturunu belə et:

catalog-mini-app
│
├ Code.gs
├ index.html
├ app.html
├ styles.html
│
├ README.md
│
└ docs
    ├ INSTALL_RU.md
    ├ INSTALL_AZ.md
    ├ CUSTOMIZATION_RU.md
    └ CUSTOMIZATION_AZ.md