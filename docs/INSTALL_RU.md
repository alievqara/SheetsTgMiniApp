# Установка проекта

Данное приложение работает на базе:

- Google Apps Script
- Google Sheets
- Google Drive
- Google Slides

Ниже описана полная инструкция установки.

---

# 1. Создание Google Sheets

Создайте новую таблицу.

Название листа:

Catalog

Создайте следующие обязательные столбцы:

ID
IsDeleted
CreatedAt
UpdatedAt

Дополнительно можно добавить любые поля:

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

Названия колонок можно менять.

---

# 2. Создание папок Google Drive

Создайте 2 папки:

Images
PDF

Скопируйте их ID из URL.

Пример:

https://drive.google.com/drive/folders/XXXXXXXX

XXXXXXXX = ID папки

Вставьте ID в Code.gs

FOLDER_IMAGES_ID
FOLDER_PDF_ID

---

# 3. Создание PDF шаблона

Создайте Google Slides презентацию.

Используйте placeholder-ы:

{{TEXT1}}
{{TEXT2}}
{{TEXT3}}
{{NUMBER1}}
{{LONGTEXT1}}
{{CONTACT1}}

{{PHOTO1}}
{{PHOTO2}}
{{PHOTO3}}

Скопируйте ID презентации.

Вставьте его в Code.gs

SLIDES_TEMPLATE_ID

---

# 4. Deploy Web App

Откройте Google Apps Script

Deploy → New Deployment

Тип:

Web App

Настройки:

Execute as: Me  
Who has access: Anyone

Скопируйте Web App URL.

---

# 5. Запуск

Откройте Web App URL.

Приложение готово к работе.