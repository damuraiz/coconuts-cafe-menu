# coconuts-cafe-menu

Меню Coconuts Café на Пхукете. [Загрузить оригиналы фотографий](https://github.com/damuraiz/coconuts-cafe-menu/upload/main/originals) в папку [originals](originals/).

Демонстрационное меню на английском и русском. Перед публикацией согласуйте с кафе блюда, состав, цены и фотографии.

## Запуск

Откройте `site/index.html` или из корня проекта запустите `python3 -m http.server 3000 --directory site` и перейдите на http://localhost:3000. Для статического хостинга используйте каталог `site`. Сборка не нужна.

## Как обновлять меню

В `site/menu.js` у каждой позиции есть уникальный `id`, раздел (`breakfast`, `thai` или `drinks`), цена в батах, имя фотографии без .jpg и пары «название, описание» на двух языках. Фотографии хранятся в `site/photos`. Сохраняйте id при изменении цен, чтобы блюдо осталось в избранном. Язык и избранное хранятся в браузере, если доступно локальное хранилище.

## Демонстрационные фотографии

Источники на [Unsplash](https://unsplash.com/license)
- https://images.unsplash.com/photo-1461023058943-07fcbe16d735
- https://images.unsplash.com/photo-1511690743698-d9d85f2fbf38
- https://images.unsplash.com/photo-1515823064-d6e0c04616a7
- https://images.unsplash.com/photo-1525351484163-7529414344d8
- https://images.unsplash.com/photo-1528207776546-365bb710ee93
- https://images.unsplash.com/photo-1546173159-315724a31696
- https://images.unsplash.com/photo-1559314809-0d155014e29e
- https://images.unsplash.com/photo-1569562211093-4ed0d0758f12
- https://images.unsplash.com/photo-1603133872878-684f208fb84b
