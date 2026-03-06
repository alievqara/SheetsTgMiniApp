README.md
🇷🇺 Русская версия
Universal Catalog Mini App (Google Sheets + Drive + PDF)

Универсальное open-source приложение для создания каталога или базы данных на основе Google Sheets.

Подходит для разных задач:

каталог недвижимости

каталог товаров

анкеты и формы

база клиентов

инвентаризация

сбор документов

любое приложение, где нужны текстовые поля и фотографии

Данные хранятся в Google Sheets, фотографии — в Google Drive, PDF создаётся автоматически через Google Slides.

Интерфейс оптимизирован для:

Telegram Mini App

мобильных устройств

веб-браузера

Возможности

хранение данных в Google Sheets

загрузка фотографий в Google Drive

автоматическая генерация PDF

удаление без потери данных (Soft Delete)

адаптация под любые поля

Telegram Mini App поддержка

мобильный интерфейс

Структура проекта
Code.gs
index.html
app.html
styles.html
README.md
docs/
Обязательные поля таблицы

В Google Sheets должны существовать следующие системные поля:

ID
IsDeleted
CreatedAt
UpdatedAt

Эти поля используются системой и не должны удаляться.

Настраиваемые поля

Все остальные поля можно изменять.

Пример стандартной структуры:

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

Вы можете:

удалить ненужные поля

добавить новые

изменить назначение

Пример использования
Пример 1 — Недвижимость
Text1 = Название объекта
Text2 = Тип недвижимости
Text3 = Адрес

Number1 = Цена
Number2 = Площадь

Contact1 = Имя брокера
Contact2 = Телефон

Photo1 = Главное фото
Photo2 = Интерьер
Photo3 = Планировка
Пример 2 — Документы
Text1 = Имя
Text2 = Фамилия

Photo1 = Паспорт (лицевая)
Photo2 = Паспорт (обратная)
Photo3 = Фото
Настройка Google Drive

Создайте 2 папки:

Images
PDF

Скопируйте их ID и вставьте в Code.gs

const FOLDER_IMAGES_ID
const FOLDER_PDF_ID
Настройка Google Slides

Создайте шаблон Google Slides.

Используйте placeholder-ы:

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

ID презентации вставляется в:

const SLIDES_TEMPLATE_ID
Развертывание

Создайте Google Apps Script

Вставьте код

Deploy → Web App

Укажите доступ:

Anyone

Используйте URL

Telegram Mini App

Можно использовать как Telegram Mini App.

Добавьте WebApp URL в BotFather.

Лицензия

MIT License