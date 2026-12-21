/**
 * TV Plugin v1.0.0
 * Переработка карточки фильма и сериала для Lampa с встроенным Filmix,
 * выбором сезонов/озвучек, новым рейтингом по реакциям, поддержкой Shikimori
 * и фоновым воспроизведением трейлера.
 *
 * ES5 — совместимость со старыми WebOS, Tizen и Android WebView.
 */
(function () {
    'use strict';

    var PLUGIN_ID = 'tv_plugin';
    var VERSION = '1.0.0';
    var FILMIX_COMPONENT = 'tv_filmix';
    var FILMIX_API_URLS = [
        'http://filmixapp.cyou/api/v2/',
        'http://filmixapp.vip/api/v2/'
    ];
    var DEFAULT_PROXY = 'https://cors.jacred.stream/';

    /* ------------------------------------------------------------------ *
     * Локализация
     * ------------------------------------------------------------------ */

    var TRANSLATIONS = {
        tv_settings_title: {
            ru: 'TV интерфейс',
            uk: 'TV інтерфейс',
            en: 'TV Interface',
            be: 'TV інтэрфейс'
        },
        tv_manifest_descr: {
            ru: 'Новый дизайн карточки фильма и сериала с встроенным Filmix, рейтингом реакций и фоновым трейлером',
            uk: 'Новий дизайн картки фільму та серіалу з вбудованим Filmix, рейтингом реакцій та фоновим трейлером',
            en: 'Redesigned movie and TV card with built-in Filmix, reaction rating bar, and background trailer',
            be: 'Новы дызайн карткі фільма і серыяла з убудаваным Filmix, рэйтынгам рэакцый і фонавым трэйлерам'
        },
        tv_sub_filmix_title: {
            ru: 'Привязка Filmix',
            uk: 'Прив’язка Filmix',
            en: 'Filmix Account',
            be: 'Прывязка Filmix'
        },
        tv_sub_filmix_descr: {
            ru: 'Авторизация устройства, токен, профиль подписки и CORS-прокси',
            uk: 'Авторизація пристрою, токен, профіль підписки та CORS-проксі',
            en: 'Device pairing, token, subscription profile, and CORS proxy',
            be: 'Аўтарызацыя прылады, токен, профіль падпіскі і CORS-проксі'
        },
        tv_sub_ratings_title: {
            ru: 'Рейтинги и бейджи',
            uk: 'Рейтинги та бейджі',
            en: 'Ratings & Badges',
            be: 'Рэйтынгі і бэйджы'
        },
        tv_sub_ratings_descr: {
            ru: 'Отображение и скрытие IMDB, Shikimori, рейтинга реакций, PG и статуса',
            uk: 'Відображення та приховування IMDB, Shikimori, рейтингу реакцій, PG та статусу',
            en: 'Show or hide IMDB, Shikimori, reaction rating bar, PG, and status',
            be: 'Адлюстраванне і ўтойванне IMDB, Shikimori, рэйтынгу рэакцый, PG і статусу'
        },
        tv_setting_show_imdb: {
            ru: 'Рейтинг IMDB',
            uk: 'Рейтинг IMDB',
            en: 'IMDB rating',
            be: 'Рэйтынг IMDB'
        },
        tv_setting_show_imdb_descr: {
            ru: 'Показывать рейтинг IMDB в правой колонке фильмов и сериалов',
            uk: 'Показувати рейтинг IMDB у правій колонці фільмів і серіалів',
            en: 'Show IMDB rating in the right column for movies and series',
            be: 'Паказваць рэйтынг IMDB у правай калонцы фільмаў і серыялаў'
        },
        tv_setting_show_shikimori: {
            ru: 'Рейтинг Shikimori (для аниме)',
            uk: 'Рейтинг Shikimori (для аніме)',
            en: 'Shikimori rating (for anime)',
            be: 'Рэйтынг Shikimori (для анімэ)'
        },
        tv_setting_show_shikimori_descr: {
            ru: 'Брать рейтинг из плагина shikimori-catalog.js, если он установлен',
            uk: 'Брати рейтинг із плагіна shikimori-catalog.js, якщо він встановлений',
            en: 'Pull anime score from shikimori-catalog.js when installed',
            be: 'Браць рэйтынг з плагіна shikimori-catalog.js, калі ён усталяваны'
        },
        tv_setting_show_new_rating: {
            ru: 'Рейтинг реакций (лайки / дизлайки)',
            uk: 'Рейтинг реакцій (лайки / дизлайки)',
            en: 'Reactions rating bar',
            be: 'Рэйтынг рэакцый (лайкі / дызлайкі)'
        },
        tv_setting_show_new_rating_descr: {
            ru: 'Шкала положительных и отрицательных оценок на основе реакций',
            uk: 'Шкала позитивних і негативних оцінок на основі реакцій',
            en: 'Weighted positive/negative bar calculated from Lampa reactions',
            be: 'Шкала станоўчых і адмоўных ацэнак на аснове рэакцый'
        },
        tv_setting_show_badges: {
            ru: 'Возрастной рейтинг (PG) и статус',
            uk: 'Віковий рейтинг (PG) і статус',
            en: 'Age rating (PG) and status',
            be: 'Узроставы рэйтынг (PG) і статус'
        },
        tv_setting_bg_trailer: {
            ru: 'Фоновый трейлер в карточке',
            uk: 'Фоновий трейлер у картці',
            en: 'Background trailer on card',
            be: 'Фонавы трэйлер у картцы'
        },
        tv_setting_bg_trailer_descr: {
            ru: 'Автозапуск последнего трейлера из TMDB на фоне после загрузки карточки',
            uk: 'Автозапуск останнього трейлера з TMDB на фоні після завантаження картки',
            en: 'Auto-play the latest TMDB trailer in the background after page load',
            be: 'Аўтазапуск апошняга трэйлера з TMDB на фоне пасля загрузкі карткі'
        },
        tv_setting_bg_trailer_volume: {
            ru: 'Громкость фонового трейлера',
            uk: 'Гучність фонового трейлера',
            en: 'Background trailer volume',
            be: 'Гучнасць фонавага трэйлера'
        },
        tv_setting_bg_trailer_volume_descr: {
            ru: 'Уровень звука при автозапуске трейлера на странице фильма (0% — без звука)',
            uk: 'Рівень звуку при автозапуску трейлера на сторінці фільму (0% — без звуку)',
            en: 'Audio volume for background trailer playback (0% — muted)',
            be: 'Узровень гуку пры аўтазапуску трэйлера на старонцы фільма (0% — без гуку)'
        },
        tv_setting_card_bg_mode: {
            ru: 'Размер фона карточки',
            uk: 'Розмір фону картки',
            en: 'Card background size',
            be: 'Памер фону карткі'
        },
        tv_setting_card_bg_mode_descr: {
            ru: 'На весь экран или компактный в правом верхнем углу (карточки и Hero-блоки)',
            uk: 'На весь екран або компактний у правому верхньому куті (картки та Hero-блоки)',
            en: 'Full screen or compact in the top-right corner (cards and Hero blocks)',
            be: 'На ўвесь экран або кампактны ў правым верхнім куце (карткі і Hero-блокі)'
        },
        tv_card_bg_full: {
            ru: 'На весь экран',
            uk: 'На весь екран',
            en: 'Full screen',
            be: 'На ўвесь экран'
        },
        tv_card_bg_compact: {
            ru: 'Компактный',
            uk: 'Компактний',
            en: 'Compact',
            be: 'Кампактны'
        },
        tv_setting_show_logo: {
            ru: 'Логотип вместо названия',
            uk: 'Логотип замість назви',
            en: 'Logo instead of title',
            be: 'Лагатып замест назвы'
        },
        tv_setting_show_logo_descr: {
            ru: 'Показывать название текстом и заменять на логотип из TMDB после загрузки',
            uk: 'Показувати назву текстом і замінювати на логотип з TMDB після завантаження',
            en: 'Show text title first and swap with TMDB logo once loaded',
            be: 'Паказваць назву тэкстам і замяняць на лагатып з TMDB пасля загрузкі'
        },
        tv_settings_cub_sync_title: {
            ru: 'Синхронизация настроек через CUB',
            uk: 'Синхронізація налаштувань через CUB',
            en: 'Sync settings via CUB',
            be: 'Сінхранізацыя налад праз CUB'
        },
        tv_settings_cub_sync_descr: {
            ru: 'Синхронизировать настройки шапки, главной, карточки, рейтингов и Shikimori между устройствами (нужен CUB Premium)',
            uk: 'Синхронізувати налаштування шапки, головної, картки, рейтингів і Shikimori між пристроями (потрібен CUB Premium)',
            en: 'Sync header, home, card, ratings, and Shikimori settings across devices (requires CUB Premium)',
            be: 'Сінхранізаваць налады шапкі, галоўнай, карткі, рэйтынгаў і Shikimori паміж прыладамі (патрэбен CUB Premium)'
        },
        tv_settings_cub_push_title: {
            ru: 'Выгрузить настройки в CUB',
            uk: 'Вивантажити налаштування в CUB',
            en: 'Upload settings to CUB',
            be: 'Выгрузіць налады ў CUB'
        },
        tv_settings_cub_push_descr: {
            ru: 'Принудительно отправить все текущие настройки плагина в облако CUB',
            uk: 'Примусово відправити всі поточні налаштування плагіна у хмару CUB',
            en: 'Force upload all current plugin settings to CUB cloud',
            be: 'Прымусова адправіць усе бягучыя налады плагіна ў воблака CUB'
        },
        tv_settings_cub_push_ok: {
            ru: 'Настройки отправлены в CUB',
            uk: 'Налаштування відправлено в CUB',
            en: 'Settings uploaded to CUB',
            be: 'Налады адпраўлены ў CUB'
        },
        tv_settings_cub_disabled: {
            ru: 'Сначала включите синхронизацию настроек через CUB',
            uk: 'Спочатку увімкніть синхронізацію налаштувань через CUB',
            en: 'Enable CUB settings sync first',
            be: 'Спачатку ўключыце сінхранізацыю налад праз CUB'
        },
        tv_section_general: {
            ru: 'Основные',
            uk: 'Основні',
            en: 'General',
            be: 'Асноўныя'
        },
        tv_section_submenus: {
            ru: 'Подразделы',
            uk: 'Підрозділи',
            en: 'Subsections',
            be: 'Падраздзелы'
        },
        card_sections_title: {
            ru: 'Разделы карточки',
            uk: 'Розділи картки',
            en: 'Card sections',
            be: 'Раздзелы карткі'
        },
        card_sections_sub_descr: {
            ru: 'Включение, отключение и настройка порядка разделов в карточке',
            uk: 'Увімкнення, вимкнення та зміна порядку розділів у картці',
            en: 'Toggle visibility and reorder movie/series card sections',
            be: 'Уключэнне, адключэнне і парадак раздзелаў у картцы'
        },
        card_sections_enabled: {
            ru: 'Управление разделами',
            uk: 'Керування розділами',
            en: 'Manage sections',
            be: 'Кіраванне раздзеламі'
        },
        card_sections_enabled_descr: {
            ru: 'Применять настройки видимости и порядка разделов в карточке фильма и сериала',
            uk: 'Застосовувати налаштування видимості та порядку розділів у картці фільму та серіалу',
            en: 'Apply section visibility and order settings on movie and TV show cards',
            be: 'Ужываць налады бачнасці і парадку раздзелаў у картцы фільма і серыяла'
        },
        card_sections_order: {
            ru: 'Порядок разделов',
            uk: 'Порядок розділів',
            en: 'Section order',
            be: 'Парадак раздзелаў'
        },
        card_sections_order_descr: {
            ru: 'Изменить порядок отображения разделов в карточке',
            uk: 'Змінити порядок відображення розділів у картці',
            en: 'Change the display order of sections on the card',
            be: 'Змяніць парадак адлюстравання раздзелаў у картцы'
        },
        card_sections_order_pick_hint: {
            ru: 'Нажмите, чтобы переместить',
            uk: 'Натисніть, щоб перемістити',
            en: 'Select to move',
            be: 'Націсніце, каб перамясціць'
        },
        card_sections_order_hidden_tag: {
            ru: 'Скрыт',
            uk: 'Приховано',
            en: 'Hidden',
            be: 'Схаваны'
        },
        card_sections_order_move_title: {
            ru: 'Куда переместить:',
            uk: 'Куди перемістити:',
            en: 'Move to position:',
            be: 'Куды перамясціць:'
        },
        card_sections_order_place_here: {
            ru: 'Поставить на позицию',
            uk: 'Поставити на позицію',
            en: 'Place at position',
            be: 'Паставіць на пазіцыю'
        },
        card_sections_order_cancel: {
            ru: 'Отменить перемещение',
            uk: 'Скасувати переміщення',
            en: 'Cancel move',
            be: 'Скасаваць перамяшчэнне'
        },
        card_sections_group_sections: {
            ru: 'Отображаемые разделы',
            uk: 'Відображувані розділи',
            en: 'Visible sections',
            be: 'Раздзелы для паказу'
        },
        card_sections_group_actions: {
            ru: 'Быстрые действия',
            uk: 'Швидкі дії',
            en: 'Quick actions',
            be: 'Хуткія дзеянні'
        },
        card_sections_name_series_choice: {
            ru: 'Выбор серий (Filmix)',
            uk: 'Вибір серій (Filmix)',
            en: 'Episode picker (Filmix)',
            be: 'Выбар серый (Filmix)'
        },
        card_sections_descr_series_choice: {
            ru: 'Сезоны, озвучки и горизонтальный список серий с Filmix',
            uk: 'Сезони, озвучки та горизонтальний список серій з Filmix',
            en: 'Seasons, voices, and horizontal episode cards from Filmix',
            be: 'Сезоны, агучкі і гарызантальны спіс серый з Filmix'
        },
        card_sections_descr_description: {
            ru: 'Описание, дата выхода, бюджет, страны, жанры и теги',
            uk: 'Опис, дата виходу, бюджет, країни, жанри та теги',
            en: 'Overview, release date, budget, countries, genres and tags',
            be: 'Апісанне, дата выхаду, бюджэт, краіны, жанры і тэгі'
        },
        card_sections_descr_discuss: {
            ru: 'Комментарии и отзывы пользователей',
            uk: 'Коментарі та відгуки користувачів',
            en: 'User comments and reviews',
            be: 'Каментарыі і водгукі карыстальнікаў'
        },
        card_sections_descr_metadata_chart: {
            ru: 'Шкалы метаданных (юмор, напряжение, экшен и др.)',
            uk: 'Шкали метаданих (гумор, напруга, екшен тощо)',
            en: 'Metadata charts (humor, tension, action, etc.)',
            be: 'Шкалы метаданых (гумар, напружанне, экшэн і інш.)'
        },
        card_sections_descr_metadata_tags: {
            ru: 'Теги настроений фильма или сериала',
            uk: 'Теги настроїв фільму або серіалу',
            en: 'Mood tags for the movie or TV show',
            be: 'Тэгі настрояў фільма або серыяла'
        },
        card_sections_descr_episodes: {
            ru: 'Штатный блок «Сезон N» и расписание выхода серий (для сериалов)',
            uk: 'Штатний блок «Сезон N» та розклад виходу серій (для серіалів)',
            en: 'Default "Season N" row and episode release schedule (for TV shows)',
            be: 'Штатны блок «Сезон N» і расклад выхаду серый (для серыялаў)'
        },
        card_sections_descr_directors: {
            ru: 'Блок режиссёров',
            uk: 'Блок режисерів',
            en: 'Directors row',
            be: 'Блок рэжысёраў'
        },
        card_sections_descr_actors: {
            ru: 'Актёрский состав',
            uk: 'Акторський склад',
            en: 'Cast members row',
            be: 'Акцёрскі склад'
        },
        card_sections_descr_collection: {
            ru: 'Другие фильмы этой франшизы / серии',
            uk: 'Інші фільми цієї франшизи / серії',
            en: 'Other movies from the same collection',
            be: 'Іншыя фільмы гэтай франшызы / серыі'
        },
        card_sections_descr_recomend: {
            ru: 'Подборка рекомендованных фильмов и сериалов',
            uk: 'Добірка рекомендованих фільмів та серіалів',
            en: 'Recommended movies and TV shows',
            be: 'Падборка рэкамендаваных фільмаў і серыялаў'
        },
        card_sections_descr_simular: {
            ru: 'Похожие фильмы и сериалы в конце карточки',
            uk: 'Подібні фільми та серіали в кінці картки',
            en: 'Similar movies and TV shows at the bottom of the card',
            be: 'Падобныя фільмы і серыялы ў канцы карткі'
        },
        card_sections_show_all: {
            ru: 'Показать все разделы',
            uk: 'Показати всі розділи',
            en: 'Show all sections',
            be: 'Паказаць усе раздзелы'
        },
        card_sections_show_all_descr: {
            ru: 'Включить отображение всех разделов карточки',
            uk: 'Увімкнути відображення всіх розділів картки',
            en: 'Enable all movie card sections',
            be: 'Уключыць паказ усіх раздзелаў карткі'
        },
        card_sections_hide_all: {
            ru: 'Скрыть все разделы',
            uk: 'Приховати всі розділи',
            en: 'Hide all sections',
            be: 'Схаваць усе раздзелы'
        },
        card_sections_hide_all_descr: {
            ru: 'Оставить только главный блок с постером и кнопками',
            uk: 'Залишити лише головний блок із постером та кнопками',
            en: 'Keep only the main header with poster and action buttons',
            be: 'Пакінуць толькі галоўны блок з постэрам і кнопкамі'
        },
        card_sections_reset_order: {
            ru: 'Сбросить порядок разделов',
            uk: 'Скинути порядок розділів',
            en: 'Reset section order',
            be: 'Скінуць парадак раздзелаў'
        },
        card_sections_reset_order_descr: {
            ru: 'Вернуть стандартный порядок разделов по умолчанию',
            uk: 'Повернути стандартний порядок розділів за замовчуванням',
            en: 'Restore default section order',
            be: 'Вярнуць стандартны парадак раздзелаў па змаўчанні'
        },
        card_sections_noty_shown: {
            ru: 'Все разделы карточки включены',
            uk: 'Усі розділи картки увімкнено',
            en: 'All card sections enabled',
            be: 'Усе раздзелы карткі ўключаны'
        },
        card_sections_noty_hidden: {
            ru: 'Все дополнительные разделы карточки скрыты',
            uk: 'Усі додаткові розділи картки приховано',
            en: 'All extra card sections hidden',
            be: 'Усе дадатковыя раздзелы карткі схаваны'
        },
        card_sections_noty_order_reset: {
            ru: 'Порядок разделов сброшен по умолчанию',
            uk: 'Порядок розділів скинуто за замовчуванням',
            en: 'Section order reset to default',
            be: 'Парадак раздзелаў скінуты па змаўчанні'
        },
        tv_head_title: {
            ru: 'Настройка шапки',
            uk: 'Налаштування шапки',
            en: 'Header elements',
            be: 'Налада шапкі'
        },
        tv_head_descr: {
            ru: 'Отображение и скрытие кнопок и элементов в верхней панели',
            uk: 'Відображення та приховування кнопок і елементів у верхній панелі',
            en: 'Show or hide buttons and indicators in the top header bar',
            be: 'Адлюстраванне і ўтойванне кнопак і элементаў у верхняй панэлі'
        },
        tv_head_group: {
            ru: 'Отображать в шапке',
            uk: 'Відображати у шапці',
            en: 'Display in header',
            be: 'Паказваць у шапцы'
        },
        tv_head_search: { ru: 'Поиск', uk: 'Пошук', en: 'Search', be: 'Пошук' },
        tv_head_settings: { ru: 'Настройки', uk: 'Налаштування', en: 'Settings', be: 'Налады' },
        tv_head_shikimori_filter: { ru: 'Фильтр Shikimori', uk: 'Фільтр Shikimori', en: 'Shikimori filter', be: 'Фільтр Shikimori' },
        tv_shiki_empty_filter: {
            ru: 'Ничего не найдено — измените фильтр (кнопка в шапке или нажмите вправо)',
            uk: 'Нічого не знайдено — змініть фільтр (кнопка в шапці або натисніть вправо)',
            en: 'Nothing found — change filter (header button or press right)',
            be: 'Нічога не знойдзена — змяніце фільтр (кнопка ў шапцы або націсніце ўправа)'
        },
        tv_head_premium: { ru: 'Премиум', uk: 'Преміум', en: 'Premium', be: 'Прэміум' },
        tv_head_profile: { ru: 'Профиль', uk: 'Профіль', en: 'Profile', be: 'Профіль' },
        tv_head_feed: { ru: 'Новости', uk: 'Новини', en: 'Feed', be: 'Навіны' },
        tv_head_notice: { ru: 'Уведомления', uk: 'Сповіщення', en: 'Notifications', be: 'Апавяшчэнні' },
        tv_head_broadcast: { ru: 'Вещание', uk: 'Мовлення', en: 'Broadcast', be: 'Вяшчанне' },
        tv_head_fullscreen: { ru: 'Полноэкранный режим', uk: 'Повноекранний режим', en: 'Fullscreen mode', be: 'Поўнаэкранны рэжым' },
        tv_head_reload: { ru: 'Обновление страницы', uk: 'Оновлення сторінки', en: 'Page reload', be: 'Абнаўленне старонкі' },
        tv_head_blackfriday: { ru: 'Черная пятница', uk: 'Чорна п’ятниця', en: 'Black Friday', be: 'Чорная пятніца' },
        tv_head_split: { ru: 'Разделитель', uk: 'Розділювач', en: 'Divider', be: 'Падзяляльнік' },
        tv_head_time: { ru: 'Время', uk: 'Годинник', en: 'Time', be: 'Час' },
        tv_head_other: { ru: 'Кнопки плагинов', uk: 'Кнопки плагінів', en: 'Plugin buttons', be: 'Кнопкі плагінаў' },
        tv_head_menu_title: { ru: 'Меню шапки', uk: 'Меню шапки', en: 'Header menu', be: 'Меню шапкі' },
        tv_head_empty_hidden: { ru: 'Все элементы показаны в шапке', uk: 'Усі елементи показані у шапці', en: 'All items are visible in header', be: 'Усе элементы паказаны ў шапцы' },
        tv_head_configure: { ru: 'Настроить шапку', uk: 'Налаштувати шапку', en: 'Configure header', be: 'Наладзіць шапку' },
        tv_head_plugin_btn: { ru: 'Доп. действие', uk: 'Дод. дія', en: 'Plugin action', be: 'Дад. дзеянне' },
        tv_watch: {
            ru: 'Смотреть',
            uk: 'Дивитись',
            en: 'Watch',
            be: 'Глядзець'
        },
        tv_searching: {
            ru: 'Поиск...',
            uk: 'Пошук...',
            en: 'Searching...',
            be: 'Пошук...'
        },
        tv_voices_heading: {
            ru: 'Озвучки',
            uk: 'Озвучення',
            en: 'Audio',
            be: 'Агучкі'
        },
        tv_season_short: {
            ru: 'Сезон',
            uk: 'Сезон',
            en: 'Season',
            be: 'Сезон'
        },
        tv_episode_short: {
            ru: 'Серия',
            uk: 'Серія',
            en: 'Episode',
            be: 'Серыя'
        },
        tv_episode_upper: {
            ru: 'СЕРИЯ',
            uk: 'СЕРІЯ',
            en: 'EPISODE',
            be: 'СЕРЫЯ'
        },
        tv_voice_label: {
            ru: 'Озвучка:',
            uk: 'Озвучка:',
            en: 'Audio:',
            be: 'Агучка:'
        },
        tv_min_short: {
            ru: 'мин',
            uk: 'хв',
            en: 'min',
            be: 'хв'
        },
        tv_days_left: {
            ru: 'Осталось дней',
            uk: 'Залишилось днів',
            en: 'Days left',
            be: 'Засталося дзён'
        },
        tv_episode_not_released: {
            ru: 'Серия ещё не вышла',
            uk: 'Серія ще не вийшла',
            en: 'Episode is not released yet',
            be: 'Серыя яшчэ не выйшла'
        },
        tv_episode_not_on_filmix: {
            ru: 'Серия пока недоступна на Filmix',
            uk: 'Серія поки недоступна на Filmix',
            en: 'Episode is not yet available on Filmix',
            be: 'Серыя пакуль недаступная на Filmix'
        },
        tv_loading_filmix: {
            ru: 'Загрузка Filmix...',
            uk: 'Завантаження Filmix...',
            en: 'Loading Filmix...',
            be: 'Загрузка Filmix...'
        },
        tv_loading_bwa: {
            ru: 'Поиск в BWA...',
            uk: 'Пошук у BWA...',
            en: 'Searching BWA...',
            be: 'Пошук у BWA...'
        },
        tv_loading_source: {
            ru: 'Поиск в {name}...',
            uk: 'Пошук у {name}...',
            en: 'Searching {name}...',
            be: 'Пошук у {name}...'
        },
        tv_sources_btn_label: {
            ru: 'Источники',
            uk: 'Джерела',
            en: 'Sources',
            be: 'Крыніцы'
        },
        tv_sources_select_title: {
            ru: 'Выбор источника',
            uk: 'Вибір джерела',
            en: 'Select source',
            be: 'Выбар крыніцы'
        },
        tv_sources_active_sub: {
            ru: 'Активный источник',
            uk: 'Активне джерело',
            en: 'Active source',
            be: 'Актыўная крыніца'
        },
        tv_sources_clarify_title: {
            ru: 'Уточнить название поиска',
            uk: 'Уточнити назву пошуку',
            en: 'Clarify search title',
            be: 'Удакладніць назву пошуку'
        },
        tv_sources_open_bwa: {
            ru: 'Открыть страницу BWA',
            uk: 'Відкрити сторінку BWA',
            en: 'Open BWA page',
            be: 'Адкрыць старонку BWA'
        },
        tv_sources_not_found_in: {
            ru: 'Не найдено в {name}',
            uk: 'Не знайдено у {name}',
            en: 'Not found in {name}',
            be: 'Не знойдзена ў {name}'
        },
        tv_sub_sources_title: {
            ru: 'Онлайн-источники',
            uk: 'Онлайн-джерела',
            en: 'Online Sources',
            be: 'Онлайн-крыніцы'
        },
        tv_sub_sources_descr: {
            ru: 'Встроенные парсеры (Filmix, Collaps, Kodik, AniLibria, Eneyida, UASerials, HDRezka) и резерв BWA',
            uk: 'Вбудовані парсери (Filmix, Collaps, Kodik, AniLibria, Eneyida, UASerials, HDRezka) та резерв BWA',
            en: 'Built-in parsers (Filmix, Collaps, Kodik, AniLibria, Eneyida, UASerials, HDRezka) and BWA fallback',
            be: 'Убудаваныя парсеры (Filmix, Collaps, Kodik, AniLibria, Eneyida, UASerials, HDRezka) і рэзерв BWA'
        },
        tv_sources_priority_title: {
            ru: 'Приоритетный источник',
            uk: 'Пріоритетне джерело',
            en: 'Priority source',
            be: 'Прыярытэтная крыніца'
        },
        tv_sources_priority_descr: {
            ru: 'Какой источник пробовать первым перед автоперебором',
            uk: 'Яке джерело пробувати першим перед автоперебором',
            en: 'Which source to try first before auto-fallback',
            be: 'Якую крыніцу спрабаваць першай перад аўтапераборам'
        },
        tv_sources_priority_auto: {
            ru: 'Авто (Filmix → Collaps / Kodik / ...)',
            uk: 'Авто (Filmix → Collaps / Kodik / ...)',
            en: 'Auto (Filmix → Collaps / Kodik / ...)',
            be: 'Аўта (Filmix → Collaps / Kodik / ...)'
        },
        tv_sources_list_title: {
            ru: 'Активные источники',
            uk: 'Активні джерела',
            en: 'Enabled sources',
            be: 'Актыўныя крыніцы'
        },
        tv_src_descr_filmix: {
            ru: 'Фильмы, сериалы и аниме (основной источник)',
            uk: 'Фільми, серіали та аніме (основне джерело)',
            en: 'Movies, series, and anime (primary source)',
            be: 'Фільмы, серыялы і анімэ (асноўная крыніца)'
        },
        tv_src_descr_collaps: {
            ru: 'Фильмы и сериалы (мульти-аудио HLS, озвучки и субтитры)',
            uk: 'Фільми та серіали (мульти-аудіо HLS, озвучки та субтитри)',
            en: 'Movies and series (multi-audio HLS, dubs & subtitles)',
            be: 'Фільмы і серыялы (мульты-аўдыё HLS, агучкі і субцітры)'
        },
        tv_src_descr_kodik: {
            ru: 'Аниме, дорамы и сериалы (десятки озвучек)',
            uk: 'Аніме, дорами та серіали (десятки озвучок)',
            en: 'Anime, dramas, and series (many dubs)',
            be: 'Анімэ, дарамы і серыялы (дзясяткі агучак)'
        },
        tv_src_descr_anilibria: {
            ru: 'Аниме и онгоинги (1080p HLS, AniLiberty API)',
            uk: 'Аніме та онгоінги (1080p HLS, AniLiberty API)',
            en: 'Anime & ongoings (1080p HLS, AniLiberty API)',
            be: 'Анімэ і ангоінгі (1080p HLS, AniLiberty API)'
        },
        tv_src_descr_animevost: {
            ru: 'Аниме и онгоинги (720p MP4)',
            uk: 'Аніме та онгоінги (720p MP4)',
            en: 'Anime & ongoings (720p MP4)',
            be: 'Анімэ і ангоінгі (720p MP4)'
        },
        tv_src_descr_eneyida: {
            ru: 'Фильмы, сериалы и аниме на украинском (Ashdi / HDVBUA)',
            uk: 'Фільми, серіали та аніме українською (Ashdi / HDVBUA)',
            en: 'Ukrainian dubs for movies, series, and anime',
            be: 'Фільмы, серыялы і анімэ па-ўкраінску (Ashdi / HDVBUA)'
        },
        tv_src_descr_uaserials: {
            ru: 'Сериалы и аниме на украинском (HDVBUA / Ashdi)',
            uk: 'Серіали та аніме українською (HDVBUA / Ashdi)',
            en: 'Ukrainian dubs for series and anime',
            be: 'Серыялы і анімэ па-ўкраінску (HDVBUA / Ashdi)'
        },
        tv_src_descr_hdrezka: {
            ru: 'Фильмы, сериалы и аниме (автоперебор зеркал)',
            uk: 'Фільми, серіали та аніме (автоперебір дзеркал)',
            en: 'Movies, series, and anime (auto mirrors)',
            be: 'Фільмы, серыялы і анімэ (аўтаперабор люстэркаў)'
        },
        tv_src_descr_bwa: {
            ru: 'Резервный перебор через установленный плагин BWA',
            uk: 'Резервний перебір через встановлений плагін BWA',
            en: 'Fallback via installed BWA plugin',
            be: 'Рэзервовы перабор праз усталяваны плагін BWA'
        },
        tv_src_hdrezka_mirror_title: {
            ru: 'Своё зеркало HDRezka',
            uk: 'Своє дзеркало HDRezka',
            en: 'Custom HDRezka mirror',
            be: 'Сваё люстэрка HDRezka'
        },
        tv_src_hdrezka_mirror_descr: {
            ru: 'Опциональный домен (например rezka.ag), если стандартные недоступны',
            uk: 'Опціональний домен (наприклад rezka.ag), якщо стандартні недоступні',
            en: 'Optional mirror domain if defaults are blocked',
            be: 'Апцыянальны дамен (напрыклад rezka.ag), калі стандартныя недаступныя'
        },
        tv_not_found_filmix: {
            ru: 'Не найдено на Filmix',
            uk: 'Не знайдено на Filmix',
            en: 'Not found on Filmix',
            be: 'Не знойдзена на Filmix'
        },
        tv_not_found_sources: {
            ru: 'Не найдено в источниках',
            uk: 'Не знайдено у джерелах',
            en: 'Not found in sources',
            be: 'Не знойдзена ў крыніцах'
        },
        tv_open_filmix: {
            ru: 'Найти на Filmix',
            uk: 'Знайти на Filmix',
            en: 'Search on Filmix',
            be: 'Знайсці на Filmix'
        },
        tv_sources_separator: {
            ru: 'Смотреть',
            uk: 'Дивитись',
            en: 'Watch',
            be: 'Глядзець'
        },
        tv_other_separator: {
            ru: 'Дополнительно',
            uk: 'Додатково',
            en: 'More',
            be: 'Дадаткова'
        },
        tv_filmix_name: {
            ru: 'Filmix',
            uk: 'Filmix',
            en: 'Filmix',
            be: 'Filmix'
        },
        tv_filmix_subtitle: {
            ru: 'Выбор озвучки и поиск',
            uk: 'Вибір озвучки та пошук',
            en: 'Audio selection & search',
            be: 'Выбар агучкі і пошук'
        },
        tv_filmix_watch: {
            ru: 'Смотреть на Filmix',
            uk: 'Дивитись на Filmix',
            en: 'Watch on Filmix',
            be: 'Глядзець на Filmix'
        },
        tv_online_name: {
            ru: 'Онлайн',
            uk: 'Онлайн',
            en: 'Online',
            be: 'Онлайн'
        },
        tv_online_subtitle: {
            ru: 'Выбор источника, озвучки и поиск',
            uk: 'Вибір джерела, озвучки та пошук',
            en: 'Source, audio selection & search',
            be: 'Выбар крыніцы, агучкі і пошук'
        },
        tv_online_watch: {
            ru: 'Смотреть онлайн',
            uk: 'Дивитись онлайн',
            en: 'Watch online',
            be: 'Глядзець онлайн'
        },
        tv_online_open_page: {
            ru: 'Открыть страницу Онлайн',
            uk: 'Відкрити сторінку Онлайн',
            en: 'Open Online page',
            be: 'Адкрыць старонку Онлайн'
        },
        tv_online_settings_title: {
            ru: 'Настройки',
            uk: 'Налаштування',
            en: 'Settings',
            be: 'Налады'
        },
        tv_online_menu_search: {
            ru: 'Поиск',
            uk: 'Пошук',
            en: 'Search',
            be: 'Пошук'
        },
        tv_filmix_video: {
            ru: 'Видео',
            uk: 'Відео',
            en: 'Video',
            be: 'Відэа'
        },
        tv_filmix_nolink: {
            ru: 'Не удалось извлечь ссылку',
            uk: 'Неможливо отримати посилання',
            en: 'Failed to fetch link',
            be: 'Не ўдалося атрымаць спасылку'
        },
        tv_filmix_helper: {
            ru: 'Удерживайте клавишу "ОК" для вызова контекстного меню',
            uk: 'Утримуйте клавішу "ОК" для виклику контекстного меню',
            en: 'Hold "OK" to open context menu',
            be: 'Утрымлівайце "ОК" для выкліку кантэкстнага меню'
        },
        tv_filmix_modal_text: {
            ru: 'Введите код на странице https://filmix.my/consoles',
            uk: 'Введіть код на сторінці https://filmix.my/consoles',
            en: 'Enter the code on https://filmix.my/consoles',
            be: 'Увядзіце код на старонцы https://filmix.my/consoles'
        },
        tv_filmix_modal_wait: {
            ru: 'Ожидаем код',
            uk: 'Очікуємо код',
            en: 'Waiting for code',
            be: 'Чакаем код'
        },
        tv_filmix_copy_ok: {
            ru: 'Скопировано в буфер обмена',
            uk: 'Скопійовано в буфер обміну',
            en: 'Copied to clipboard',
            be: 'Скапіравана ў буфер абмену'
        },
        tv_filmix_copy_fail: {
            ru: 'Ошибка при копировании',
            uk: 'Помилка при копіюванні',
            en: 'Copy error',
            be: 'Памылка капіравання'
        },
        tv_filmix_voice_subscribe: {
            ru: 'Подписаться на перевод',
            uk: 'Підписатися на переклад',
            en: 'Subscribe to translation',
            be: 'Падпісацца на пераклад'
        },
        tv_filmix_voice_ok: {
            ru: 'Вы успешно подписались',
            uk: 'Ви успішно підписалися',
            en: 'Successfully subscribed',
            be: 'Вы паспяхова падпісаліся'
        },
        tv_filmix_voice_err: {
            ru: 'Возникла ошибка',
            uk: 'Виникла помилка',
            en: 'An error occurred',
            be: 'Узнікла памылка'
        },
        tv_filmix_clear_marks: {
            ru: 'Очистить все метки',
            uk: 'Очистити всі мітки',
            en: 'Clear all labels',
            be: 'Ачысціць усе пазнакі'
        },
        tv_filmix_clear_timecodes: {
            ru: 'Очистить все тайм-коды',
            uk: 'Очистити всі тайм-коди',
            en: 'Clear all timecodes',
            be: 'Ачысціць усе тайм-коды'
        },
        tv_filmix_no_results: {
            ru: 'Поиск не дал результатов',
            uk: 'Пошук не дав результатів',
            en: 'Search returned no results',
            be: 'Пошук не даў вынікаў'
        },
        tv_filmix_nostreams: {
            ru: 'Контент найден, но ссылки на видео недоступны. Проверьте CORS-прокси или авторизацию Filmix.',
            uk: 'Контент знайдено, але посилання на відео недоступні. Перевірте CORS-проксі або авторизацію Filmix.',
            en: 'Content found, but streams are unavailable. Check CORS proxy or Filmix authorization.',
            be: 'Кантэнт знойдзены, але спасылкі на відэа недаступныя. Праверце CORS-проксі або аўтарызацыю Filmix.'
        },
        tv_filmix_proxy_title: {
            ru: 'CORS прокси Filmix',
            uk: 'CORS проксі Filmix',
            en: 'Filmix CORS proxy',
            be: 'CORS проксі Filmix'
        },
        tv_filmix_proxy_descr: {
            ru: 'Прокси должен подменять User-Agent для filmixapp',
            uk: 'Проксі має підміняти User-Agent для filmixapp',
            en: 'Proxy must override User-Agent for filmixapp',
            be: 'Проксі павінен падмяняць User-Agent для filmixapp'
        },
        tv_filmix_token_title: {
            ru: 'Токен Filmix',
            uk: 'Токен Filmix',
            en: 'Filmix Token',
            be: 'Токен Filmix'
        },
        tv_filmix_token_descr: {
            ru: 'Добавьте токен вручную для подключения подписки',
            uk: 'Додайте токен вручну для підключення підписки',
            en: 'Add token manually to connect subscription',
            be: 'Дадайце токен уручную для падключэння падпіскі'
        },
        tv_filmix_token_placeholder: {
            ru: 'Например: nxjekeb57385b..',
            uk: 'Наприклад: nxjekeb57385b..',
            en: 'Example: nxjekeb57385b..',
            be: 'Напрыклад: nxjekeb57385b..'
        },
        tv_filmix_add_device: {
            ru: 'Добавить устройство на Filmix',
            uk: 'Додати пристрій на Filmix',
            en: 'Pair device on Filmix',
            be: 'Дадаць прыладу на Filmix'
        },
        tv_filmix_cub_sync_title: {
            ru: 'Синхронизация токена через CUB',
            uk: 'Синхронізація токена через CUB',
            en: 'Sync token via CUB',
            be: 'Сінхранізацыя токена праз CUB'
        },
        tv_filmix_cub_sync_descr: {
            ru: 'Автоматически передавать токен и ID устройства Filmix на другие устройства (нужен CUB Premium)',
            uk: 'Автоматично передавати токен і ID пристрою Filmix на інші пристрої (потрібен CUB Premium)',
            en: 'Automatically sync Filmix token and device ID across devices (requires CUB Premium)',
            be: 'Аўтаматычна перадаваць токен і ID прылады Filmix на іншыя прылады (патрэбен CUB Premium)'
        },
        tv_filmix_nodevice: {
            ru: 'Устройство не авторизовано',
            uk: 'Пристрій не авторизований',
            en: 'Device not authorized',
            be: 'Прылада не аўтарызавана'
        },
        tv_filmix_sub_free: {
            ru: 'Бесплатно',
            uk: 'Безкоштовно',
            en: 'Free',
            be: 'Бясплатна'
        },
        tv_filmix_sub_days: {
            ru: 'Осталось дней',
            uk: 'Залишилось днів',
            en: 'Days left',
            be: 'Засталося дзён'
        },
        tv_filmix_max_quality: {
            ru: 'Макс. качество',
            uk: 'Макс. якість',
            en: 'Max quality',
            be: 'Макс. якасць'
        },
        tv_filmix_quality: {
            ru: 'Качество',
            uk: 'Якість',
            en: 'Quality',
            be: 'Якасць'
        },
        tv_filmix_quality_auto: {
            ru: 'Авто',
            uk: 'Авто',
            en: 'Auto',
            be: 'Аўта'
        },
        tv_filmix_select_quality: {
            ru: 'Выбрать качество',
            uk: 'Обрати якість',
            en: 'Select quality',
            be: 'Выбраць якасць'
        },
        tv_filmix_all_voices: {
            ru: 'Все озвучки',
            uk: 'Всі озвучки',
            en: 'All voices',
            be: 'Усе агучкі'
        },
        tv_filmix_all_episodes: {
            ru: 'Все серии',
            uk: 'Всі серії',
            en: 'All episodes',
            be: 'Усе серыі'
        },
        tv_filmix_of: {
            ru: 'из',
            uk: 'з',
            en: 'of',
            be: 'з'
        },
        tv_filmix_episodes_short: {
            ru: 'серий',
            uk: 'серій',
            en: 'ep.',
            be: 'серый'
        },
        tv_filmix_voices_short: {
            ru: 'озвучек',
            uk: 'озвучок',
            en: 'voices',
            be: 'агучак'
        },
        tv_filmix_quality_fallback: {
            ru: 'недоступно на сервере — запущено',
            uk: 'недоступно на сервері — запущено',
            en: 'unavailable on server — playing',
            be: 'недаступна на серверы — запушчана'
        },
        tv_filmix_video_server: {
            ru: 'Видео сервер',
            uk: 'Відео сервер',
            en: 'Video server',
            be: 'Відэа сервер'
        },
        tv_filmix_refresh: {
            ru: 'Обновить профиль Filmix',
            uk: 'Оновити профіль Filmix',
            en: 'Refresh Filmix profile',
            be: 'Абнавіць профіль Filmix'
        },
        tv_filmix_pro_until: {
            ru: 'Подписка до',
            uk: 'Підписка до',
            en: 'Subscription until',
            be: 'Падпіска да'
        },
        tv_filmix_profile_updated: {
            ru: 'Профиль Filmix обновлён',
            uk: 'Профіль Filmix оновлено',
            en: 'Filmix profile updated',
            be: 'Профіль Filmix абноўлены'
        },
        tv_home_title: {
            ru: 'Главный экран',
            uk: 'Головний екран',
            en: 'Home Screen',
            be: 'Галоўны экран'
        },
        tv_home_descr: {
            ru: 'Netflix-главная, порядок и скрытие блоков',
            uk: 'Netflix-головна, порядок та приховування блоків',
            en: 'Netflix home layout, block order and visibility',
            be: 'Netflix-галоўная, парадак і схаванне блокаў'
        },
        tv_home_enabled_title: {
            ru: 'Netflix-стиль главного экрана',
            uk: 'Netflix-стиль головного екрана',
            en: 'Netflix-style home screen',
            be: 'Netflix-стыль галоўнага экрана'
        },
        tv_home_enabled_descr: {
            ru: 'Hero-блок с логотипом, каруселью задников и карточками как в макете',
            uk: 'Hero-блок з логотипом, каруселлю фонів та картками як у макеті',
            en: 'Hero panel with logo, backdrop carousel and wide continue watching row',
            be: 'Hero-блок з лагатыпам, каруселлю фонаў і карткамі як у макеце'
        },
        tv_home_carousel_title: {
            ru: 'Карусель задников в Hero',
            uk: 'Карусель фонів у Hero',
            en: 'Hero backdrop carousel',
            be: 'Карусель фонаў у Hero'
        },
        tv_home_carousel_descr: {
            ru: 'Плавная смена фоновых кадров на главном экране каждые 5 секунд',
            uk: 'Плавна зміна фонових кадрів на головному екрані кожні 5 секунд',
            en: 'Smoothly rotate background stills on the home screen every 5 seconds',
            be: 'Плаўная змена фонавых кадраў на галоўным экране кожныя 5 секунд'
        },
        tv_home_continue_title: {
            ru: 'Продолжить просмотр',
            uk: 'Продовжити перегляд',
            en: 'Continue Watching',
            be: 'Працягнуць прагляд'
        },
        tv_home_new_episodes_title: {
            ru: 'Новые серии',
            uk: 'Нові серії',
            en: 'New Episodes',
            be: 'Новыя серыі'
        },
        tv_home_new_episodes_sub: {
            ru: 'Обновления подписок',
            uk: 'Оновлення підписок',
            en: 'Subscription updates',
            be: 'Абнаўленні падпісак'
        },
        tv_home_mark_watched: {
            ru: 'Просмотрено',
            uk: 'Переглянуто',
            en: 'Mark as watched',
            be: 'Прагледжана'
        },
        tv_home_mark_watched_sub: {
            ru: 'Скрыть из «Продолжить просмотр»',
            uk: 'Приховати з «Продовжити перегляд»',
            en: 'Hide from Continue Watching',
            be: 'Схаваць з «Працягнуць прагляд»'
        },
        tv_home_marked_watched_noty: {
            ru: 'Отмечено как просмотрено',
            uk: 'Позначено як переглянуто',
            en: 'Marked as watched',
            be: 'Пазначана як прагледжана'
        },
        tv_home_remaining: {
            ru: 'Осталось',
            uk: 'Залишилось',
            en: 'Left',
            be: 'Засталося'
        },
        tv_home_watched_pct: {
            ru: 'Просмотрено',
            uk: 'Переглянуто',
            en: 'Watched',
            be: 'Прагледжана'
        },
        tv_home_season_word: {
            ru: 'Сезон',
            uk: 'Сезон',
            en: 'Season',
            be: 'Сезон'
        },
        tv_home_episode_word: {
            ru: 'Серия',
            uk: 'Серія',
            en: 'Episode',
            be: 'Серыя'
        },
        tv_home_ep_short: {
            ru: 'эп.',
            uk: 'еп.',
            en: 'ep.',
            be: 'эп.'
        },
        tv_home_top10_badge: {
            ru: 'ТОП-10',
            uk: 'ТОП-10',
            en: 'TOP 10',
            be: 'ТОП-10'
        },
        tv_home_top_today: {
            ru: 'сегодня',
            uk: 'сьогодні',
            en: 'today',
            be: 'сёння'
        },
        tv_home_more_action: {
            ru: 'Еще',
            uk: 'Ще',
            en: 'More',
            be: 'Яшчэ'
        },
        tv_home_more_all: {
            ru: 'Открыть весь раздел',
            uk: 'Відкрити весь розділ',
            en: 'Open full section',
            be: 'Адкрыць увесь раздзел'
        },
        tv_home_order_btn: {
            ru: 'Порядок блоков',
            uk: 'Порядок блоків',
            en: 'Block order',
            be: 'Парадак блокаў'
        },
        tv_home_order_descr: {
            ru: 'Нажмите OK на блоке, переставьте стрелками и нажмите OK',
            uk: 'Натисніть OK на блоці, переставте стрілками та натисніть OK',
            en: 'Press OK on a block, move with arrows and press OK',
            be: 'Націсніце OK на блоку, перастаўце стрэлкамі і націсніце OK'
        },
        tv_home_order_pick_hint: {
            ru: 'Выберите блок и нажмите OK для перемещения',
            uk: 'Виберіть блок і натисніть OK для переміщення',
            en: 'Select a block and press OK to move it',
            be: 'Выберыце блок і націсніце OK для перамяшчэння'
        },
        tv_home_order_move_hint: {
            ru: 'Переместите ▲/▼ и нажмите OK для фиксации',
            uk: 'Перемістіть ▲/▼ та натисніть OK для фіксації',
            en: 'Move with ▲/▼ and press OK to place',
            be: 'Перамясціце ▲/▼ і націсніце OK для фіксацыі'
        },
        tv_home_blocks_title: {
            ru: 'Отображение блоков главного экрана',
            uk: 'Відображення блоків головного екрана',
            en: 'Home screen block visibility',
            be: 'Адлюстраванне блокаў галоўнага экрана'
        },
        tv_home_block_now_watch: {
            ru: 'Сейчас смотрят',
            uk: 'Зараз дивляться',
            en: 'Now Watching',
            be: 'Зараз глядзяць'
        },
        tv_home_block_latest: {
            ru: 'Новинки',
            uk: 'Новинки',
            en: 'Latest',
            be: 'Навінкі'
        },
        tv_home_block_fire: {
            ru: 'В огне',
            uk: 'У вогні',
            en: 'Trending Fire',
            be: 'У агні'
        },
        tv_home_block_high_quality: {
            ru: 'В высоком качестве',
            uk: 'У високій якості',
            en: 'In High Quality',
            be: 'У высокай якасці'
        },
        tv_home_block_top_movies: {
            ru: 'Топ 100 — Фильмы',
            uk: 'Топ 100 — Фільми',
            en: 'Top 100 — Movies',
            be: 'Топ 100 — Фільмы'
        },
        tv_home_block_top_tv: {
            ru: 'Топ 100 — Сериалы',
            uk: 'Топ 100 — Серіали',
            en: 'Top 100 — TV Shows',
            be: 'Топ 100 — Серыялы'
        },
        tv_home_block_trend_day: {
            ru: 'В тренде за день',
            uk: 'У тренді за день',
            en: 'Trending Today',
            be: 'У трэндзе за дзень'
        },
        tv_home_block_trend_week: {
            ru: 'В тренде за неделю',
            uk: 'У тренді за тиждень',
            en: 'Trending This Week',
            be: 'У трэндзе за тыдзень'
        },
        tv_home_block_upcoming: {
            ru: 'Скоро на экранах',
            uk: 'Скоро на екранах',
            en: 'Upcoming',
            be: 'Хутка на экранах'
        },
        tv_home_block_popular_movie: {
            ru: 'Популярные фильмы',
            uk: 'Популярні фільми',
            en: 'Popular Movies',
            be: 'Папулярныя фільмы'
        },
        tv_home_block_popular_tv: {
            ru: 'Популярные сериалы',
            uk: 'Популярні серіали',
            en: 'Popular TV Shows',
            be: 'Папулярныя серыялы'
        },
        tv_home_open_card: {
            ru: 'Открыть',
            uk: 'Відкрити',
            en: 'Open',
            be: 'Адкрыць'
        },
        tv_search_open_action: {
            ru: 'Поиск',
            uk: 'Пошук',
            en: 'Search',
            be: 'Пошук'
        },
        tv_search_open_sub: {
            ru: 'Открыть поиск',
            uk: 'Відкрити пошук',
            en: 'Open search',
            be: 'Адкрыць пошук'
        },
        tv_sub_shikimori_title: {
            ru: 'Shikimori',
            uk: 'Shikimori',
            en: 'Shikimori',
            be: 'Shikimori'
        },
        tv_sub_shikimori_descr: {
            ru: 'Каталог аниме, онгоинги, постеры, сопоставление с TMDB',
            uk: 'Каталог аніме, онгоінги, постери, зіставлення з TMDB',
            en: 'Anime catalog, ongoings, posters and TMDB matching',
            be: 'Каталог анімэ, ангоінгі, постары і супастаўленне з TMDB'
        },
        tv_home_block_shikimori_ongoing: {
            ru: 'Онгоинги Shikimori',
            uk: 'Онгоінги Shikimori',
            en: 'Shikimori Ongoing',
            be: 'Ангоінгі Shikimori'
        },
        tv_home_block_upcoming_episodes: {
            ru: 'Ближайшие выходы эпизодов',
            uk: 'Найближчі виходи епізодів',
            en: 'Upcoming Episodes',
            be: 'Бліжэйшыя выхады эпізодаў'
        },
        tv_home_card_size_title: {
            ru: 'Размер карточек',
            uk: 'Розмір карток',
            en: 'Card size',
            be: 'Памер картак'
        },
        tv_home_card_size_descr: {
            ru: 'Ширина вертикальных и горизонтальных карточек на главном экране',
            uk: 'Ширина вертикальних і горизонтальних карток на головному екрані',
            en: 'Vertical and wide card width on the home screen',
            be: 'Шырыня вертыкальных і гарызантальных картак на галоўным экране'
        },
        tv_home_card_size_small: {
            ru: 'Маленькие',
            uk: 'Маленькі',
            en: 'Small',
            be: 'Маленькія'
        },
        tv_home_card_size_default: {
            ru: 'Стандарт',
            uk: 'Стандарт',
            en: 'Default',
            be: 'Стандарт'
        },
        tv_home_card_size_large: {
            ru: 'Большие',
            uk: 'Великі',
            en: 'Large',
            be: 'Вялікія'
        },
        tv_home_card_size_xlarge: {
            ru: 'Очень большие',
            uk: 'Дуже великі',
            en: 'Extra large',
            be: 'Вельмі вялікія'
        },
        tv_home_rows_mode_title: {
            ru: 'Тип рядов',
            uk: 'Тип рядів',
            en: 'Rows style',
            be: 'Тып радоў'
        },
        tv_home_rows_mode_descr: {
            ru: 'Стандартный — Hero только на первом ряду; Расширенный — вид Netflix для всех рядов',
            uk: 'Стандартний — Hero лише на першому ряді; Розширений — вигляд Netflix для всіх рядів',
            en: 'Standard — Hero on first row only; Extended — Netflix Hero layout for all rows',
            be: 'Стандартны — Hero толькі на першым радзе; Пашыраны — выгляд Netflix для ўсіх радоў'
        },
        tv_home_rows_mode_standard: {
            ru: 'Стандартный',
            uk: 'Стандартний',
            en: 'Standard',
            be: 'Стандартны'
        },
        tv_home_rows_mode_extended: {
            ru: 'Расширенный (Netflix)',
            uk: 'Розширений (Netflix)',
            en: 'Extended (Netflix)',
            be: 'Пашыраны (Netflix)'
        },
        tv_audience_rating: {
            ru: 'Оценка зрителей',
            uk: 'Оцінка глядачів',
            en: 'Audience rating',
            be: 'Ацэнка гледачоў'
        },
        tv_votes_word: {
            ru: 'оценок',
            uk: 'оцінок',
            en: 'votes',
            be: 'ацэнак'
        },
        tv_bg_trailer_badge: {
            ru: 'Фоновый трейлер',
            uk: 'Фоновий трейлер',
            en: 'Background trailer',
            be: 'Фонавы трэйлер'
        },
        tv_watched_label: {
            ru: 'Просмотрено',
            uk: 'Переглянуто',
            en: 'Watched',
            be: 'Прагледжана'
        },
        tv_left_min_prefix: {
            ru: 'Осталось',
            uk: 'Залишилось',
            en: 'Left',
            be: 'Засталося'
        },
        tv_seasons_and_eps: {
            ru: 'Сезоны и серии',
            uk: 'Сезони та серії',
            en: 'Seasons & episodes',
            be: 'Сезоны і серыі'
        },
        tv_status_label: {
            ru: 'Статус',
            uk: 'Статус',
            en: 'Status',
            be: 'Статус'
        },
        tv_episodes_heading: {
            ru: 'Серии',
            uk: 'Серії',
            en: 'Episodes',
            be: 'Серыі'
        }
    };

    /* ------------------------------------------------------------------ *
     * SVG-иконки (в стиле Figma-макета, с currentColor для фокуса)
     * ------------------------------------------------------------------ */

    var SVG = {
        play: '<svg viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="17" cy="17" r="14.5" stroke="currentColor" stroke-width="2.5"/><path d="M22.2 16.13C22.87 16.52 22.87 17.48 22.2 17.87L14.8 22.14C14.13 22.53 13.3 22.04 13.3 21.27V12.73C13.3 11.96 14.13 11.47 14.8 11.86L22.2 16.13Z" fill="currentColor"/></svg>',
        book: '<svg viewBox="0 0 24 34" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.5 2.5H21.5C21.78 2.5 22 2.72 22 3V30.1C22 30.52 21.52 30.76 21.18 30.5L13.52 24.66C12.62 23.97 11.38 23.97 10.48 24.66L2.82 30.5C2.48 30.76 2 30.52 2 30.1V3C2 2.72 2.22 2.5 2.5 2.5Z" stroke="currentColor" stroke-width="2.5"/></svg>',
        reaction: '<svg viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="17" cy="17" r="14.5" stroke="currentColor" stroke-width="2.5"/><circle cx="12" cy="14" r="2" fill="currentColor"/><circle cx="22" cy="14" r="2" fill="currentColor"/><path d="M11.5 20.5C13 23 15 24 17 24C19 24 21 23 22.5 20.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
        options: '<svg viewBox="0 0 34 10" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="4.7" cy="5" r="4" fill="currentColor"/><circle cx="17" cy="5" r="4" fill="currentColor"/><circle cx="29.3" cy="5" r="4" fill="currentColor"/></svg>',
        subscribe: '<svg viewBox="0 0 25 30" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.02 24C6.27 27.36 9.08 30 12.5 30C15.92 30 18.73 27.36 18.98 24H15.96C15.72 25.7 14.26 27 12.5 27C10.74 27 9.28 25.7 9.04 24H6.02Z" fill="currentColor"/><path d="M3.82 14.6V10.27C3.82 5.41 7.72 1.5 12.5 1.5C17.28 1.5 21.18 5.41 21.18 10.27V14.6C21.18 15.85 21.54 17.07 22.22 18.12L23.07 19.45C24.21 21.21 22.94 23.5 20.91 23.5H4.09C2.06 23.5 0.79 21.21 1.93 19.45L2.78 18.12C3.46 17.07 3.82 15.85 3.82 14.6Z" stroke="currentColor" stroke-width="2.5"/></svg>',
        like: '<svg viewBox="0 0 30.9881 27.7732" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.75424 26.7634C3.90424 26.7634 3.47924 26.7634 3.11091 26.6643C2.62368 26.5371 2.17914 26.2823 1.82307 25.9263C1.467 25.5702 1.21226 25.1257 1.08508 24.6384C1.00008 24.2984 1.00008 23.8593 1.00008 23.0093V15.1468C1.00008 14.2968 1.00008 13.8576 1.08508 13.5034C1.21226 13.0162 1.467 12.5717 1.82307 12.2156C2.17914 11.8595 2.62368 11.6048 3.11091 11.4776C3.46508 11.3926 3.89008 11.3926 4.75424 11.3926L5.16508 11.4068C5.28535 11.4405 5.39457 11.5054 5.48165 11.595C5.56873 11.6846 5.63057 11.7956 5.66091 11.9168C5.6798 11.9923 5.68924 12.1293 5.68924 12.3276V25.8284C5.68924 26.0173 5.6798 26.1543 5.66091 26.2393C5.6284 26.3578 5.56559 26.4659 5.47865 26.5528C5.39172 26.6398 5.28365 26.7026 5.16508 26.7351C5.06591 26.7634 4.96674 26.7634 4.74008 26.7634M17.4901 26.7493H12.4892C11.1434 26.7493 10.4776 26.7493 10.0667 26.3526C9.64174 25.9276 9.64174 25.2618 9.64174 23.9301V12.3843C9.64174 11.6334 9.64174 11.2509 9.72674 10.9109C9.81174 10.5709 10.0101 10.2026 10.4067 9.45175C10.9026 8.50259 11.5117 7.24175 11.7951 6.20759C12.0217 5.45675 12.1209 4.63509 12.1634 3.87009C12.2342 2.42509 12.2767 1.70259 12.7442 1.32009C13.2117 0.909252 13.7501 0.980086 14.8267 1.10759C16.0734 1.24925 17.4192 1.68842 18.0851 2.80759C18.8359 4.08259 18.8642 5.92425 18.6517 7.58175C18.4109 9.53675 18.2976 10.5143 18.7226 10.9818C19.1476 11.4493 20.0117 11.4634 21.7684 11.4634H22.9017C26.8542 11.4634 28.8234 11.4634 29.6592 12.7526C30.4951 14.0559 29.6876 15.8551 28.0726 19.4534L27.8034 20.0484C26.3584 23.3068 25.6217 24.9218 24.2192 25.8284C22.8167 26.7351 21.0459 26.7493 17.4901 26.7493Z" fill="currentColor"/><path d="M12.4892 26.762L17.4901 26.7478C21.0317 26.7478 22.8167 26.7478 24.2192 25.827C25.6359 24.9203 26.3442 23.2912 27.8034 20.047L28.0867 19.452C29.6876 15.8537 30.4951 14.0545 29.6451 12.7512C28.8234 11.4762 26.8542 11.4762 22.9017 11.4762H21.7684C20.0117 11.4762 19.1476 11.4762 18.7226 10.9803C18.2976 10.5128 18.4109 9.53534 18.6659 7.58034C18.8642 5.92284 18.8359 4.08117 18.0851 2.80617C17.4192 1.687 16.0734 1.24784 14.8267 1.10617C13.7501 0.964504 13.2117 0.907838 12.7442 1.3045C12.2767 1.70117 12.2342 2.43784 12.1634 3.86867C12.1209 4.63367 12.0217 5.45534 11.7951 6.20617C11.5117 7.24034 10.9026 8.50117 10.4067 9.46451C10.1263 9.919 9.89821 10.4037 9.72674 10.9095C9.64174 11.2495 9.64174 11.6178 9.64174 12.3828V23.9287C9.64174 25.2603 9.64174 25.9262 10.0667 26.337C10.4776 26.762 11.1434 26.762 12.4751 26.762M5.68924 25.827V12.3262C5.68924 12.1278 5.6798 11.9862 5.66091 11.9012C5.6284 11.7826 5.56559 11.6745 5.47865 11.5876C5.39172 11.5007 5.28365 11.4378 5.16508 11.4053L4.74008 11.3912C3.89008 11.3912 3.46508 11.3912 3.11091 11.4762C2.62368 11.6034 2.17914 11.8581 1.82307 12.2142C1.467 12.5702 1.21226 13.0148 1.08508 13.502C1.00008 13.8562 1.00008 14.2812 1.00008 15.1453V23.0078C1.00008 23.8578 1.00008 24.2828 1.08508 24.637C1.21226 25.1242 1.467 25.5688 1.82307 25.9248C2.17914 26.2809 2.62368 26.5357 3.11091 26.6628C3.65297 26.7597 4.20447 26.7929 4.75424 26.762C4.96674 26.762 5.06591 26.762 5.16508 26.7337C5.28365 26.7012 5.39172 26.6384 5.47865 26.5514C5.56559 26.4645 5.6284 26.3564 5.66091 26.2378C5.68924 26.1387 5.68924 26.0395 5.68924 25.8128" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        dislike: '<svg viewBox="0 0 30.888 27.6771" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M25.1987 15.4784V1.93507L25.227 1.53841C25.2586 1.41551 25.3225 1.30335 25.4123 1.21363C25.502 1.12392 25.6141 1.05995 25.737 1.02841C25.8126 1.00952 25.9495 1.00007 26.1479 1.00007C26.9837 1.00007 27.4087 1.00007 27.7629 1.08507C28.2544 1.21124 28.7031 1.46713 29.062 1.82599C29.4208 2.18484 29.6767 2.6335 29.8029 3.12507C29.8879 3.46507 29.8879 3.89007 29.8879 4.74007V12.6734C29.8879 13.5092 29.8879 13.9342 29.8029 14.2884C29.6745 14.7774 29.4176 15.2231 29.0589 15.5793C28.7002 15.9355 28.2527 16.1893 27.7629 16.3142C27.4229 16.4134 26.9979 16.4134 26.1479 16.4134C25.9495 16.4134 25.8126 16.404 25.737 16.3851C25.6141 16.3535 25.502 16.2896 25.4123 16.1998C25.3225 16.1101 25.2586 15.998 25.227 15.8751C25.2081 15.7995 25.1987 15.6673 25.1987 15.4784Z" fill="currentColor"/><path d="M13.4687 1.01424L18.427 1.00007C19.7587 1.00007 20.4245 1.00007 20.8495 1.42507C21.2604 1.83591 21.2604 2.50174 21.2604 3.84757V15.3226C21.2604 16.0876 21.2604 16.4559 21.1895 16.7959C21.1045 17.1217 20.9062 17.5042 20.5095 18.2551C20.0137 19.2042 19.4045 20.4651 19.1212 21.4851C18.9229 22.2501 18.8048 23.0245 18.767 23.8084L18.7663 23.8206C18.6818 25.2434 18.6382 25.977 18.172 26.3726C17.7045 26.7692 17.1662 26.7126 16.1037 26.5709C14.8429 26.4151 13.5112 25.9901 12.8595 24.8851C12.1087 23.6101 12.0804 21.7826 12.2787 20.1251L12.2877 20.0524C12.5227 18.1598 12.6417 17.2007 12.222 16.7251C11.797 16.2434 10.9187 16.2434 9.1762 16.2434H8.08537C4.13287 16.2434 2.17787 16.2434 1.32787 14.9542C0.506205 13.6509 1.29954 11.8659 2.91454 8.26757L3.15537 7.71507L3.19965 7.61663C4.6293 4.43786 5.3513 2.83252 6.73954 1.93507C8.14204 1.01424 9.92704 1.01424 13.4687 1.01424Z" fill="currentColor"/><path d="M25.1987 1.93507V15.4784C25.1987 15.6673 25.2081 15.7995 25.227 15.8751C25.2586 15.998 25.3225 16.1101 25.4123 16.1998C25.502 16.2896 25.6141 16.3535 25.737 16.3851C25.8126 16.404 25.9495 16.4134 26.1479 16.4134C26.9979 16.4134 27.4229 16.4134 27.7629 16.3142C28.2527 16.1893 28.7002 15.9355 29.0589 15.5793C29.4176 15.2231 29.6745 14.7774 29.8029 14.2884C29.8879 13.9342 29.8879 13.5092 29.8879 12.6734V4.74007C29.8879 3.89007 29.8879 3.46507 29.8029 3.12507C29.6767 2.6335 29.4208 2.18484 29.062 1.82599C28.7031 1.46713 28.2544 1.21124 27.7629 1.08507C27.4087 1.00007 26.9837 1.00007 26.1479 1.00007C25.9495 1.00007 25.8126 1.00952 25.737 1.02841C25.6141 1.05995 25.502 1.12392 25.4123 1.21363C25.3225 1.30335 25.2586 1.41551 25.227 1.53841L25.1987 1.93507ZM18.427 1.00007L13.4687 1.01424C9.92704 1.01424 8.14204 1.01424 6.73954 1.93507C5.3513 2.83252 4.6293 4.43786 3.19965 7.61663L3.15537 7.71507L2.91454 8.26757C1.29954 11.8659 0.506205 13.6509 1.32787 14.9542C2.17787 16.2434 4.13287 16.2434 8.08537 16.2434H9.1762C10.9187 16.2434 11.797 16.2434 12.222 16.7251C12.6417 17.2007 12.5227 18.1598 12.2877 20.0524L12.2787 20.1251C12.0804 21.7826 12.1087 23.6101 12.8595 24.8851C13.5112 25.9901 14.8429 26.4151 16.1037 26.5709C17.1662 26.7126 17.7045 26.7692 18.172 26.3726C18.6382 25.977 18.6818 25.2434 18.7663 23.8206L18.767 23.8084C18.8048 23.0245 18.9229 22.2501 19.1212 21.4851C19.4045 20.4651 20.0137 19.2042 20.5095 18.2551C20.9062 17.5042 21.1045 17.1217 21.1895 16.7959C21.2604 16.4559 21.2604 16.0876 21.2604 15.3226V3.84757C21.2604 2.50174 21.2604 1.83591 20.8495 1.42507C20.4245 1.00007 19.7587 1.00007 18.427 1.00007Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        chevron: '<svg viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.5 6.75L9 11.25L13.5 6.75" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        filter: '<svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3.33 5H16.67M5.83 10H14.17M8.33 15H11.67" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
        settings: '<svg viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="1.5" y="1.5" width="33" height="25" rx="4" stroke="currentColor" stroke-width="2.6"/><rect x="5.5" y="13.5" width="16" height="3.6" rx="1.8" fill="currentColor"/><rect x="5.5" y="19.5" width="9.5" height="2.8" rx="1.4" fill="currentColor"/><rect x="24.5" y="19.5" width="6" height="2.8" rx="1.4" fill="currentColor"/></svg>',
        filmixIcon: '<svg viewBox="0 0 135 147" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M121.5 96.88C139.5 86.49 139.5 60.51 121.5 50.12L41.25 3.78C23.25 -6.61 0.75 6.38 0.75 27.17V51.97C4.7 35.75 23.62 26.81 39.05 35.77L94.85 68.15C110.25 77.09 111.91 97.87 99.87 109.37L121.5 96.88Z" fill="currentColor"/><path d="M63 84.98C80.33 94.99 80.33 120.01 63 130.02L39.75 143.44C22.42 153.45 0.75 140.94 0.75 120.92V94.08C0.75 74.06 22.42 61.55 39.75 71.56L63 84.98Z" fill="currentColor"/></svg>'
    };

    /* ------------------------------------------------------------------ *
     * Утилиты
     * ------------------------------------------------------------------ */

    function t(key, fallback) {
        try {
            var val = Lampa.Lang.translate(key);
            if (val && val !== key) return val;
        } catch (e) {}
        return fallback !== undefined ? fallback : key;
    }

    function escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function getBoolSetting(name, def) {
        var val = Lampa.Storage.get(name, def ? 'true' : 'false');
        if (val === '' || val === null || typeof val === 'undefined') return !!def;
        return val === true || val === 'true' || val === 1 || val === '1';
    }

    function isSerialMovie(movie) {
        if (!movie) return false;
        return !!(movie.original_name || movie.name || movie.first_air_date || movie.number_of_seasons);
    }

    function isAnimeMovie(movie) {
        if (!movie) return false;
        var lang = movie.original_language;
        var genres = movie.genres || [];
        var hasAnimation = false;
        for (var i = 0; i < genres.length; i++) {
            if (genres[i] === 16 || (genres[i] && genres[i].id === 16)) {
                hasAnimation = true;
                break;
            }
        }
        return hasAnimation && (lang === 'ja' || lang === 'zh' || lang === 'ko');
    }

    function normalizeTitle(str) {
        return String(str || '')
            .replace(/&(?:nbsp|amp|quot|apos|lt|gt|#\d+|#x[0-9a-f]+);/gi, ' ')
            .toLowerCase()
            .replace(/ё/g, 'е')
            .replace(/[^a-zа-я0-9]/gi, '');
    }

    function arrayFind(arr, predicate) {
        if (!Array.isArray(arr)) return null;
        for (var i = 0; i < arr.length; i++) {
            if (predicate(arr[i], i)) return arr[i];
        }
        return null;
    }

    function formatQualityBadge(q) {
        var num = parseInt(q, 10) || 0;
        if (num >= 2160) return '4K';
        if (num > 0) return num + 'p';
        return '';
    }

    function getOriginalTitle(movie) {
        if (!movie) return '';
        return movie.original_name || movie.original_title || movie.name || movie.title || '';
    }

    function makeEpisodeTimelineHash(movie, season, episode) {
        var orig = getOriginalTitle(movie);
        var sep = season > 10 ? ':' : '';
        return Lampa.Utils.hash([season, sep, episode, orig].join(''));
    }

    function makeLegacyEpisodeTimelineHash(movie, season, episode) {
        var orig = movie.original_title || movie.original_name || '';
        return Lampa.Utils.hash([season, episode, orig].join(''));
    }

    function getEpisodeTimeline(movie, season, episode) {
        var hash = makeEpisodeTimelineHash(movie, season, episode);
        var meta = (Lampa.Timeline && typeof Lampa.Timeline.link === 'function' && movie && movie.id)
            ? Lampa.Timeline.link(movie, season, episode)
            : undefined;
        var view = Lampa.Timeline.view(hash, meta);
        if ((!view || !view.percent) && season > 10) {
            var legacy = Lampa.Timeline.view(makeLegacyEpisodeTimelineHash(movie, season, episode), meta);
            if (legacy && legacy.percent > 0) return legacy;
        }
        return view || { hash: hash, percent: 0, time: 0, duration: 0 };
    }

    function makeMovieTimelineHash(movie) {
        return Lampa.Utils.hash(getOriginalTitle(movie));
    }

    function clonePlayItem(item) {
        var copy = {};
        if (!item) return copy;
        for (var k in item) {
            if (Object.prototype.hasOwnProperty.call(item, k) && k !== 'playlist') {
                copy[k] = item[k];
            }
        }
        return copy;
    }

    function resolvePreferredQualityUrl(defaultUrl, qualityMap) {
        if (!qualityMap || typeof qualityMap !== 'object') return defaultUrl || '';
        try {
            if (Lampa.Player && typeof Lampa.Player.getUrlQuality === 'function') {
                var lampaUrl = Lampa.Player.getUrlQuality(qualityMap, false);
                if (lampaUrl) return lampaUrl;
            }
        } catch (e) {}

        var preferredNum = parseInt(
            (Lampa.Storage && typeof Lampa.Storage.field === 'function')
                ? Lampa.Storage.field('video_quality_default')
                : Lampa.Storage.get('video_quality_default', '1080'),
            10
        );
        if (preferredNum > 0) {
            for (var q in qualityMap) {
                if (!Object.prototype.hasOwnProperty.call(qualityMap, q)) continue;
                var val = qualityMap[q];
                var url = (val && typeof val === 'object') ? val.url : (typeof val === 'string' ? val : '');
                if (url && parseInt(q, 10) === preferredNum) return url;
            }
        }
        return defaultUrl || '';
    }

    function isExternalPlayerLaunch(overridePlayer) {
        var launch = overridePlayer || '';
        if (launch === 'lampa' || launch === 'inner') return false;
        if (!Lampa.Platform || typeof Lampa.Platform.is !== 'function') return false;

        var pField = (Lampa.Storage && typeof Lampa.Storage.field === 'function')
            ? Lampa.Storage.field('player')
            : Lampa.Storage.get('player', 'inner');

        if (Lampa.Platform.is('android')) {
            return pField === 'android' || launch === 'android';
        }
        if (Lampa.Platform.is('apple_tv')) {
            return !!(pField && pField !== 'inner' && pField !== 'lampa');
        }
        if (Lampa.Platform.is('apple')) {
            return !!(pField && pField !== 'inner' && pField !== 'lampa' && pField !== 'ios');
        }
        if (typeof Lampa.Platform.macOS === 'function' && Lampa.Platform.macOS()) {
            return !!(pField && pField !== 'inner' && pField !== 'lampa');
        }
        if (typeof Lampa.Platform.desktop === 'function' && Lampa.Platform.desktop()) {
            return pField === 'other';
        }
        return false;
    }

    function buildEpisodeThumbnailUrl(movie, tmdbEp) {
        var path = (tmdbEp && tmdbEp.still_path) ? tmdbEp.still_path : (movie && movie.backdrop_path ? movie.backdrop_path : '');
        if (!path || !Lampa.TMDB || typeof Lampa.TMDB.image !== 'function') return '';
        return Lampa.TMDB.image('t/p/w300' + path);
    }

    function bindEpisodeTimelineTracking(timeline, movie, ep, voiceName, onAfterMark) {
        if (!timeline || typeof timeline.handler !== 'function' || !movie || !ep) return timeline;
        var origHandler = timeline.handler;
        var startedNotified = false;
        var watchedMarked = false;

        timeline.handler = function (percent, time, duration) {
            var res = origHandler.call(this, percent, time, duration);
            var pct = parseFloat(percent) || 0;
            var tm = parseFloat(time) || 0;

            if (pct > 0 || tm > 0) {
                if (!startedNotified) {
                    startedNotified = true;
                    if (Filmix && typeof Filmix.saveChoice === 'function' && movie.id) {
                        var patch = {
                            last_season: ep.season,
                            last_episode: ep.episode
                        };
                        if (voiceName) patch.voice_name = voiceName;
                        Filmix.saveChoice(movie.id, patch);
                    }
                    if (onAfterMark) onAfterMark(ep);
                }
                if (pct >= 85 && !watchedMarked) {
                    watchedMarked = true;
                    if (Filmix && typeof Filmix.markEpisodeWatched === 'function') {
                        Filmix.markEpisodeWatched(movie, ep.season, ep.episode, voiceName);
                    }
                    if (onAfterMark) onAfterMark(ep);
                }
            }
            return res;
        };
        return timeline;
    }

    function formatDaysLeft(airDateStr) {
        if (!airDateStr) return null;
        var m = String(airDateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
        var parsed;
        if (m) {
            parsed = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
        } else {
            parsed = new Date(String(airDateStr).replace(/-/g, '/'));
        }
        if (isNaN(parsed.getTime())) return null;
        var now = new Date();
        var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        return Math.round((parsed.getTime() - today.getTime()) / 86400000);
    }

    function findNextUpcomingAirDate(movie, fullData, extraEpisodes) {
        var bestDate = '';
        var bestDays = null;

        function consider(airDate) {
            if (!airDate) return;
            var d = formatDaysLeft(airDate);
            if (d === null || d < 0) return;
            if (bestDays === null || d < bestDays) {
                bestDays = d;
                bestDate = String(airDate);
            }
        }

        if (movie && movie.next_episode_to_air && movie.next_episode_to_air.air_date) {
            consider(movie.next_episode_to_air.air_date);
        }

        var epSources = [];
        if (fullData && fullData.episodes && Array.isArray(fullData.episodes.episodes)) {
            epSources.push(fullData.episodes.episodes);
        }
        if (Array.isArray(extraEpisodes)) {
            epSources.push(extraEpisodes);
        }
        for (var s = 0; s < epSources.length; s++) {
            var arr = epSources[s];
            for (var i = 0; i < arr.length; i++) {
                if (arr[i] && arr[i].air_date) consider(arr[i].air_date);
            }
        }

        if (bestDays === null || !bestDate) return null;
        return { air_date: bestDate, days: bestDays };
    }

    function formatNextEpisodeLine(airDateStr, days) {
        var nextLabel = Lampa.Lang.translate('full_next_episode') || 'Следующая';
        var leftLabel = Lampa.Lang.translate('full_episode_days_left') || 'Осталось дней';
        var shortDate = '';
        try {
            shortDate = Lampa.Utils.parseTime(airDateStr)['short'] || '';
        } catch (e) {}
        if (!shortDate) shortDate = airDateStr;
        return nextLabel + ': ' + shortDate + ' • ' + leftLabel + ': ' + days;
    }

    function pluralSlavic(n, one, few, many) {
        var abs = Math.abs(parseInt(n, 10) || 0) % 100;
        var mod10 = abs % 10;
        if (abs > 10 && abs < 20) return many;
        if (mod10 === 1) return one;
        if (mod10 >= 2 && mod10 <= 4) return few;
        return many;
    }

    function formatSeasonsCount(n) {
        var num = parseInt(n, 10) || 0;
        if (!num) return '';
        var lang = String(Lampa.Storage.get('language', 'ru') || 'ru').slice(0, 2).toLowerCase();
        if (lang === 'en') return num + (num === 1 ? ' season' : ' seasons');
        if (lang === 'uk') return num + ' ' + pluralSlavic(num, 'сезон', 'сезони', 'сезонів');
        if (lang === 'be') return num + ' ' + pluralSlavic(num, 'сезон', 'сезоны', 'сезонаў');
        return num + ' ' + pluralSlavic(num, 'сезон', 'сезона', 'сезонов');
    }

    function formatEpisodesCount(n) {
        var num = parseInt(n, 10) || 0;
        if (!num) return '';
        var lang = String(Lampa.Storage.get('language', 'ru') || 'ru').slice(0, 2).toLowerCase();
        if (lang === 'en') return num + (num === 1 ? ' episode' : ' episodes');
        if (lang === 'uk') return num + ' ' + pluralSlavic(num, 'серія', 'серії', 'серій');
        if (lang === 'be') return num + ' ' + pluralSlavic(num, 'серыя', 'серыі', 'серый');
        return num + ' ' + pluralSlavic(num, 'серия', 'серии', 'серий');
    }

    function formatRuntimeText(minutes) {
        var m = parseInt(minutes, 10) || 0;
        if (m <= 0) return '';
        try {
            if (Lampa.Utils && typeof Lampa.Utils.secondsToTime === 'function') {
                return Lampa.Utils.secondsToTime(m * 60, true);
            }
        } catch (e) {}
        var h = Math.floor(m / 60);
        var rem = m % 60;
        if (h > 0) return h + 'ч ' + (rem ? rem + 'м' : '');
        return rem + ' ' + t('tv_min_short');
    }

    function isOngoingStatus(status) {
        var s = String(status || '').toLowerCase();
        return s === 'returning series' || s === 'in production' || s === 'planned' || s === 'pilot' || s === 'ongoing';
    }

    function fetchTmdbSeasonEpisodes(movie, seasonNum, preferEpisodeGroups, net, cacheObj, cb) {
        var tmdbId = parseInt(movie && movie.id, 10);
        if (!tmdbId || !isSerialMovie(movie) || !Lampa.TMDB || !Lampa.TMDB.api) {
            cb([]);
            return;
        }
        if (!cacheObj.seasons) cacheObj.seasons = {};
        if (cacheObj.seasons[seasonNum]) {
            cb(cacheObj.seasons[seasonNum]);
            return;
        }

        var lang = Lampa.Storage.get('language', 'ru');

        function loadEpisodeGroups(done) {
            if (cacheObj.groupsLoaded) {
                done(cacheObj.groupsMap);
                return;
            }
            var listUrl = Lampa.TMDB.api('tv/' + tmdbId + '/episode_groups?api_key=' + Lampa.TMDB.key());
            net.timeout(10000);
            net['native'](listUrl, function (egJson) {
                var results = (egJson && Array.isArray(egJson.results)) ? egJson.results : [];
                var picked = null;
                for (var i = 0; i < results.length; i++) {
                    if (results[i] && results[i].type === 6) {
                        picked = results[i];
                        break;
                    }
                }
                if (!picked) {
                    for (var j = 0; j < results.length; j++) {
                        if (results[j] && /season/i.test(String(results[j].name || ''))) {
                            picked = results[j];
                            break;
                        }
                    }
                }
                if (!picked || !picked.id) {
                    cacheObj.groupsLoaded = true;
                    cacheObj.groupsMap = null;
                    done(null);
                    return;
                }
                var detailUrl = Lampa.TMDB.api('tv/episode_group/' + picked.id + '?api_key=' + Lampa.TMDB.key() + '&language=' + encodeURIComponent(lang));
                net.timeout(10000);
                net['native'](detailUrl, function (detailJson) {
                    var map = {};
                    var groups = (detailJson && Array.isArray(detailJson.groups)) ? detailJson.groups : [];
                    for (var g = 0; g < groups.length; g++) {
                        var grp = groups[g];
                        if (!grp || !grp.order || grp.order <= 0 || !Array.isArray(grp.episodes)) continue;
                        var sorted = grp.episodes.slice().sort(function (a, b) {
                            return (a.order || 0) - (b.order || 0);
                        });
                        var mapped = [];
                        for (var e = 0; e < sorted.length; e++) {
                            var src = sorted[e];
                            if (!src) continue;
                            mapped.push({
                                id: src.id,
                                episode_number: e + 1,
                                season_number: grp.order,
                                name: src.name || '',
                                overview: src.overview || '',
                                still_path: src.still_path || null,
                                air_date: src.air_date || '',
                                runtime: src.runtime || null
                            });
                        }
                        map[grp.order] = mapped;
                    }
                    cacheObj.groupsLoaded = true;
                    cacheObj.groupsMap = map;
                    done(map);
                }, function () {
                    cacheObj.groupsLoaded = true;
                    cacheObj.groupsMap = null;
                    done(null);
                });
            }, function () {
                cacheObj.groupsLoaded = true;
                cacheObj.groupsMap = null;
                done(null);
            });
        }

        function fetchStandardSeason(onDone) {
            var url = Lampa.TMDB.api('tv/' + tmdbId + '/season/' + seasonNum + '?api_key=' + Lampa.TMDB.key() + '&language=' + encodeURIComponent(lang));
            net.timeout(10000);
            net['native'](url, function (data) {
                var eps = (data && Array.isArray(data.episodes)) ? data.episodes : [];
                onDone(eps);
            }, function () {
                onDone([]);
            });
        }

        if (preferEpisodeGroups) {
            loadEpisodeGroups(function (map) {
                if (map && map[seasonNum] && map[seasonNum].length) {
                    cacheObj.seasons[seasonNum] = map[seasonNum];
                    cb(map[seasonNum]);
                    return;
                }
                fetchStandardSeason(function (eps) {
                    cacheObj.seasons[seasonNum] = eps;
                    cb(eps);
                });
            });
            return;
        }

        fetchStandardSeason(function (eps) {
            if (eps.length) {
                cacheObj.seasons[seasonNum] = eps;
                cb(eps);
                return;
            }
            loadEpisodeGroups(function (map) {
                var grpEps = (map && map[seasonNum]) ? map[seasonNum] : [];
                cacheObj.seasons[seasonNum] = grpEps;
                cb(grpEps);
            });
        });
    }

    /* ------------------------------------------------------------------ *
     * Встроенный модуль Filmix (собственная реализация на базе fx.js)
     * ------------------------------------------------------------------ */

    var Filmix = (function () {
        var pingAuthTimer = null;
        var postCache = {};
        var searchCache = {};
        var urlProbeCache = {};
        var discoveredOriginMap = {};
        var recentHighQOrigins = ['https://nl105.cdnsqu.com'];
        var state = {
            maxQuality: 720,
            profileChecked: false
        };

        function extractUrlOrigin(url) {
            var m = String(url || '').match(/^(https?:\/\/[^\/]+)/i);
            return m ? m[1] : '';
        }

        function swapUrlOrigin(url, newOrigin) {
            if (!url || !newOrigin) return url || '';
            return String(url).replace(/^https?:\/\/[^\/]+/i, newOrigin);
        }

        function rememberHighQOrigin(origin) {
            if (!origin) return;
            var idx = recentHighQOrigins.indexOf(origin);
            if (idx === 0) return;
            if (idx > 0) recentHighQOrigins.splice(idx, 1);
            recentHighQOrigins.unshift(origin);
            if (recentHighQOrigins.length > 4) recentHighQOrigins.length = 4;
        }

        function getUid() {
            var uid = Lampa.Storage.value('tv_filmix_uid', '');
            if (!uid) {
                var legacyUid = Lampa.Storage.value('fxapi_uid', '');
                uid = legacyUid || Lampa.Utils.uid(16);
                Lampa.Storage.set('tv_filmix_uid', uid);
            }
            return uid;
        }

        function getProxy() {
            var raw = Lampa.Storage.value('tv_filmix_proxy', '');
            if (!raw) {
                raw = Lampa.Storage.value('fxapi_proxy', '') || DEFAULT_PROXY;
            }
            raw = String(raw || DEFAULT_PROXY).trim();
            if (raw && raw.charAt(raw.length - 1) !== '/') raw += '/';
            return raw;
        }

        function getToken() {
            var token = Lampa.Storage.value('tv_filmix_token', '');
            if (!token) {
                var seeded = Lampa.Storage.get('tv_filmix_token_seeded', false);
                if (!seeded) {
                    var legacyToken = Lampa.Storage.value('fxapi_token', '');
                    Lampa.Storage.set('tv_filmix_token_seeded', true);
                    if (legacyToken) {
                        Lampa.Storage.set('tv_filmix_token', legacyToken);
                        return legacyToken;
                    }
                }
            }
            return token;
        }

        function devToken(token) {
            var tok = typeof token === 'string' ? token : getToken();
            return 'app_lang=ru_RU&user_dev_apk=2.2.13&user_dev_id=' + getUid() +
                '&user_dev_name=Xiaomi+24069PC21G&user_dev_os=12&user_dev_token=' + tok +
                '&user_dev_vendor=Xiaomi';
        }

        var activeApiIndex = 0;

        function apiPath(path, apiIndex) {
            var idx = typeof apiIndex === 'number' ? apiIndex : activeApiIndex;
            var base = FILMIX_API_URLS[idx] || FILMIX_API_URLS[0];
            return getProxy() + base + path;
        }

        function requestApi(net, path, query, onOk, onErr, opts) {
            opts = opts || {};
            var timeoutMs = opts.timeout || 10000;
            var method = opts.quiet ? 'quiet' : 'silent';
            var order = [];
            for (var i = 0; i < FILMIX_API_URLS.length; i++) {
                order.push((activeApiIndex + i) % FILMIX_API_URLS.length);
            }

            function attempt(pos) {
                var idx = order[pos];
                var url = Lampa.Utils.addUrlComponent(apiPath(path, idx), query);
                net.timeout(timeoutMs);
                net[method](url, function (res) {
                    activeApiIndex = idx;
                    if (onOk) onOk(res);
                }, function (a, c) {
                    if (pos + 1 < order.length) {
                        attempt(pos + 1);
                    } else if (onErr) {
                        onErr(a, c);
                    }
                });
            }

            attempt(0);
        }

        function proxyPhotoUrl(url) {
            if (!url) return '';
            if (url.indexOf('//') === 0) url = 'https:' + url;
            else if (url.charAt(0) === '/') url = 'https://filmixapp.cyou' + url;
            else if (url.indexOf('http://') === 0) url = 'https://' + url.substring(7);
            if (url.indexOf('filmix') > -1 || url.indexOf('thumbs.') > -1) {
                return getProxy() + url;
            }
            return url;
        }

        function isPlaylistMap(playlist) {
            return !!(playlist && !Array.isArray(playlist) && Object.keys(playlist).length > 0);
        }

        function normalizePostResponse(data) {
            if (!data || !data.player_links) return data;
            if (Array.isArray(data.player_links.playlist) && !data.player_links.playlist.length) {
                data.player_links.playlist = null;
            }
            return data;
        }

        function seasonLabelNum(key) {
            if (key === '0') return 0;
            return key === '-1' ? 1 : (parseInt(key, 10) || 1);
        }

        function playlistSeasonKeys(playlist) {
            if (!isPlaylistMap(playlist)) return [];
            return Object.keys(playlist).sort(function (a, b) {
                return parseInt(a, 10) - parseInt(b, 10);
            });
        }

        function episodeMap(episodeVoice) {
            if (!episodeVoice) return {};
            if (Array.isArray(episodeVoice)) {
                var mapped = {};
                for (var i = 0; i < episodeVoice.length; i++) {
                    mapped[String(i + 1)] = episodeVoice[i];
                }
                return mapped;
            }
            return episodeVoice;
        }

        function isBlockedTranslation(name) {
            return typeof name === 'string' && name.toLowerCase().indexOf('заблокировано ') === 0;
        }

        function hasStreamLinks(data) {
            var pl = data && data.player_links;
            if (!pl) return false;
            if (pl.movie && pl.movie.length) return true;
            if (isPlaylistMap(pl.playlist)) return true;
            return false;
        }

        function getProDaysLeft(proDate) {
            if (proDate == null || proDate === '') return null;
            if (typeof proDate === 'number') {
                var ms = proDate > 9999999999 ? proDate : proDate * 1000;
                return Math.max(0, Math.ceil((ms - Date.now()) / 86400000));
            }
            var str = String(proDate).trim();
            var match = str.match(/(\d{2})\.(\d{2})\.(\d{4})/);
            if (match) str = match[3] + '-' + match[2] + '-' + match[1];
            var ts = Date.parse(str);
            if (isNaN(ts)) return null;
            return Math.max(0, Math.ceil((ts - Date.now()) / 86400000));
        }

        function normalizeProfile(raw) {
            if (!raw || typeof raw !== 'object') return null;
            var user = raw.user_data || raw;
            if (!user || typeof user !== 'object') return null;
            var login = user.login || user.user_login || '';
            var name = user.display_name || user.name || user.username || login;
            if (!login && !name) return null;

            var photo = user.avatar || user.photo || user.avatar_url || user.user_photo || user.img || user.foto || user.image || user.avatarUrl || '';
            photo = proxyPhotoUrl(photo);

            var proDays = null;
            var directDays = user.pro_days != null ? user.pro_days :
                (user.days_left != null ? user.days_left :
                    (user.days != null ? user.days : user.day_count));
            if (directDays != null && directDays !== '') {
                proDays = parseInt(directDays, 10);
                if (isNaN(proDays)) proDays = null;
            }
            if (proDays == null && user.pro_date) proDays = getProDaysLeft(user.pro_date);

            return {
                login: login,
                name: name,
                photo: photo,
                is_pro: !!user.is_pro,
                is_pro_plus: !!user.is_pro_plus,
                pro_date: user.pro_date || '',
                pro_days: proDays,
                quality: user.is_pro_plus ? 2160 : (user.is_pro ? 1080 : 720),
                videoserver: user.videoserver || '',
                email: user.email || user.mail || '',
                id: user.id || user.user_id || ''
            };
        }

        function applyQualityFromProfile(user) {
            state.maxQuality = 720;
            if (user && user.is_pro_plus) state.maxQuality = 2160;
            else if (user && user.is_pro) state.maxQuality = 1080;
        }

        function getSubscriptionLabel(profile) {
            if (!profile) return t('tv_filmix_sub_free');
            if (profile.is_pro_plus) return 'PRO+';
            if (profile.is_pro) return 'PRO';
            return t('tv_filmix_sub_free');
        }

        function renderProfileBox() {
            var box = $('[data-name="tv_filmix_profile"]');
            if (!box.length) return;

            var profile = normalizeProfile(Lampa.Storage.get('tv_filmix_status', {}));
            var html = '';

            if (!profile) {
                html = '<div class="tv-fx-profile tv-fx-profile--empty">' + escapeHtml(t('tv_filmix_nodevice')) + '</div>';
            } else {
                var rows = [];
                rows.push('<div class="tv-fx-profile__badge">' + escapeHtml(getSubscriptionLabel(profile)) + '</div>');
                if ((profile.is_pro || profile.is_pro_plus) && profile.pro_days != null) {
                    rows.push(escapeHtml(t('tv_filmix_sub_days')) + ': <b>' + profile.pro_days + '</b>');
                }
                if ((profile.is_pro || profile.is_pro_plus) && profile.pro_date) {
                    rows.push(escapeHtml(t('tv_filmix_pro_until')) + ' ' + escapeHtml(profile.pro_date));
                }
                rows.push(escapeHtml(t('tv_filmix_max_quality')) + ': <b>' + profile.quality + 'p</b>');
                if (profile.videoserver) {
                    rows.push(escapeHtml(t('tv_filmix_video_server')) + ': ' + escapeHtml(profile.videoserver));
                }
                if (profile.email) {
                    rows.push(escapeHtml(profile.email));
                }

                var avatarLetter = escapeHtml((profile.name || profile.login).charAt(0).toUpperCase() || '?');
                var avatar = profile.photo
                    ? '<img src="' + escapeHtml(profile.photo) + '" alt="">'
                    : '<div class="tv-fx-profile__placeholder">' + avatarLetter + '</div>';

                html = '<div class="tv-fx-profile">' +
                    '<div class="tv-fx-profile__wrap">' +
                    '<div class="tv-fx-profile__avatar">' + avatar + '</div>' +
                    '<div class="tv-fx-profile__body">' +
                    '<div class="tv-fx-profile__title">' + escapeHtml(profile.name || profile.login) + '</div>' +
                    (profile.login && profile.login !== profile.name ? '<div class="tv-fx-profile__login">@' + escapeHtml(profile.login) + '</div>' : '') +
                    '<div class="tv-fx-profile__meta">' + rows.join('<br>') + '</div>' +
                    '</div></div></div>';
            }

            box.html(html);
            box.find('img').on('error', function () {
                var letter = escapeHtml(box.find('.tv-fx-profile__title').text().charAt(0).toUpperCase() || '?');
                $(this).replaceWith('<div class="tv-fx-profile__placeholder">' + letter + '</div>');
            });
        }

        function fetchUserProfile(token, callback, onError) {
            var network = new Lampa.Reguest();
            requestApi(network, 'user_profile', devToken(token), function (json) {
                state.profileChecked = true;
                if (json && json.user_data) {
                    applyQualityFromProfile(json.user_data);
                    Lampa.Storage.set('tv_filmix_status', json.user_data);
                    var profile = normalizeProfile(json);
                    if (callback) callback(profile, json.user_data);
                } else {
                    Lampa.Storage.set('tv_filmix_status', {});
                    state.maxQuality = 720;
                    if (callback) callback(null);
                }
                renderProfileBox();
            }, function (a, c) {
                if (onError) onError(a, c);
                else Lampa.Noty.show(network.errorDecode(a, c));
            }, { timeout: 8000 });
        }

        function ensureProfileReady(done) {
            var token = getToken();
            if (!state.profileChecked && token) {
                fetchUserProfile(token, function () {
                    done();
                }, function () {
                    done();
                });
            } else {
                var saved = Lampa.Storage.get('tv_filmix_status', {});
                if (saved && (saved.is_pro || saved.is_pro_plus)) applyQualityFromProfile(saved);
                done();
            }
        }

        function parseLinkQualities(link) {
            var match = link && link.match(/\[([\d,\s]*)\]/);
            if (!match) return [];
            return match[1].split(',').map(function (q) {
                return parseInt(q, 10);
            }).filter(function (q) {
                return q > 0 && q <= state.maxQuality;
            });
        }

        function maxOfList(list) {
            if (!list || !list.length) return 0;
            return Math.max.apply(null, list);
        }

        function normalizeQualitiesArray(rawQuals) {
            if (!Array.isArray(rawQuals)) return [];
            var seen = {};
            var res = [];
            for (var i = 0; i < rawQuals.length; i++) {
                var q = parseInt(rawQuals[i], 10);
                if (q > 0 && q <= state.maxQuality && !seen[q]) {
                    seen[q] = true;
                    res.push(q);
                }
            }
            res.sort(function (a, b) { return b - a; });
            return res;
        }

        function getAvailableQualitiesList(maxQuality, allowedQualities) {
            var maxQ = parseInt(maxQuality, 10) || 720;
            var qualitiesList;

            if (allowedQualities && allowedQualities.length) {
                qualitiesList = normalizeQualitiesArray(allowedQualities);
            } else {
                var standard = [2160, 1440, 1080, 720, 480, 360];
                var startIdx = standard.indexOf(maxQ);
                qualitiesList = startIdx > -1 ? standard.slice(startIdx) : [maxQ];
                qualitiesList = normalizeQualitiesArray(qualitiesList);
            }

            if (!qualitiesList.length) qualitiesList = [Math.min(maxQ, state.maxQuality) || maxQ];
            return qualitiesList;
        }

        function formatFilterQualityLabel(q) {
            var num = parseInt(q, 10) || 0;
            if (!num) return t('tv_filmix_quality_auto');
            if (num >= 2160) return '4K (2160p)';
            return num + 'p';
        }

        function collectQualityStats(itemsList) {
            var counts = {};
            var total = 0;
            if (!Array.isArray(itemsList)) return [];
            for (var i = 0; i < itemsList.length; i++) {
                var it = itemsList[i];
                if (!it) continue;
                total++;
                var list = getAvailableQualitiesList(it.quality, it.qualities);
                for (var j = 0; j < list.length; j++) {
                    var q = list[j];
                    counts[q] = (counts[q] || 0) + 1;
                }
            }
            var keys = Object.keys(counts).map(function (k) { return parseInt(k, 10); }).sort(function (a, b) { return b - a; });
            var res = [];
            for (var k = 0; k < keys.length; k++) {
                res.push({ quality: keys[k], count: counts[keys[k]], total: total });
            }
            return res;
        }

        function getVoiceQualitySummary(voiceObj) {
            if (!voiceObj) return '';
            var eps = Array.isArray(voiceObj.episodes) ? voiceObj.episodes : [];
            if (!eps.length) return formatQualityBadge(voiceObj.maxQuality);
            var stats = collectQualityStats(eps);
            if (!stats.length) return formatQualityBadge(voiceObj.maxQuality);
            var top = stats[0];
            var topLabel = formatQualityBadge(top.quality);
            if (top.count < top.total) {
                var fullQ = 0;
                for (var i = 1; i < stats.length; i++) {
                    if (stats[i].count === stats[i].total) {
                        fullQ = stats[i].quality;
                        break;
                    }
                }
                var mixed = topLabel + ' (' + top.count + '/' + top.total + ')';
                if (fullQ) mixed += ' • ' + formatQualityBadge(fullQ);
                return mixed;
            }
            return topLabel;
        }

        function hasMixedEpisodeQualities(voiceObj) {
            if (!voiceObj || !Array.isArray(voiceObj.episodes) || voiceObj.episodes.length < 2) return false;
            var firstMax = getAvailableQualitiesList(voiceObj.episodes[0].quality, voiceObj.episodes[0].qualities)[0] || 0;
            for (var i = 1; i < voiceObj.episodes.length; i++) {
                var curMax = getAvailableQualitiesList(voiceObj.episodes[i].quality, voiceObj.episodes[i].qualities)[0] || 0;
                if (curMax !== firstMax) return true;
            }
            return false;
        }

        function resolveEffectiveQualityNum(maxQuality, allowedQualities, forcedQuality) {
            var list = getAvailableQualitiesList(maxQuality, allowedQualities);
            var forced = parseInt(forcedQuality, 10) || 0;
            if (!forced) return list[0] || parseInt(maxQuality, 10) || 720;
            if (list.indexOf(forced) !== -1) return forced;
            for (var i = 0; i < list.length; i++) {
                if (list[i] <= forced) return list[i];
            }
            return list[list.length - 1] || forced;
        }

        function buildQualityMap(fileUrl, maxQuality, allowedQualities, forcedQuality) {
            var maxQ = parseInt(maxQuality, 10) || 720;
            if (!fileUrl) return { file: '', quality: false };

            var qIdx = fileUrl.indexOf('?');
            var baseUrl = qIdx > -1 ? fileUrl.slice(0, qIdx) : fileUrl;
            var queryStr = qIdx > -1 ? fileUrl.slice(qIdx) : '';
            var lastUnderscore = baseUrl.lastIndexOf('_');
            if (lastUnderscore === -1) return { file: fileUrl, quality: false };

            var linkPrefix = baseUrl.slice(0, lastUnderscore) + '_';
            var qualitiesList = getAvailableQualitiesList(maxQ, allowedQualities);

            var qualityMap = {};
            for (var i = 0; i < qualitiesList.length; i++) {
                qualityMap[qualitiesList[i] + 'p'] = linkPrefix + qualitiesList[i] + '.mp4' + queryStr;
            }

            var forced = parseInt(forcedQuality, 10) || 0;
            if (forced > 0) {
                var pickedQ = resolveEffectiveQualityNum(maxQ, allowedQualities, forced);
                var forcedUrl = qualityMap[pickedQ + 'p'] || (linkPrefix + pickedQ + '.mp4' + queryStr);
                var lockedMap = {};
                lockedMap[pickedQ + 'p'] = forcedUrl;
                return {
                    file: forcedUrl,
                    quality: lockedMap,
                    allQualities: qualityMap,
                    selectedQuality: pickedQ
                };
            }

            var file = qualityMap[qualitiesList[0] + 'p'] || (linkPrefix + maxQ + '.mp4' + queryStr);
            file = resolvePreferredQualityUrl(file, qualityMap);

            return {
                file: file,
                quality: qualityMap,
                allQualities: qualityMap,
                selectedQuality: qualitiesList[0] || maxQ
            };
        }

        function probeFilmixUrl(url, onDone) {
            if (!url) {
                onDone('dead');
                return null;
            }
            if (Object.prototype.hasOwnProperty.call(urlProbeCache, url)) {
                onDone(urlProbeCache[url] ? 'ok' : 'dead');
                return null;
            }
            if (typeof XMLHttpRequest === 'undefined') {
                onDone('unknown');
                return null;
            }

            var finished = false;
            var xhr = null;
            function finish(status) {
                if (finished) return;
                finished = true;
                onDone(status);
            }

            try {
                xhr = new XMLHttpRequest();
                xhr.open('HEAD', url, true);
                xhr.timeout = 2500;
                xhr.onload = function () {
                    if (xhr.status >= 200 && xhr.status < 300) finish('ok');
                    else if (xhr.status === 404 || xhr.status === 410) finish('dead');
                    else finish('unknown');
                };
                xhr.onerror = function () {
                    finish('fail');
                };
                xhr.ontimeout = function () {
                    finish('unknown');
                };
                xhr.onabort = function () {
                    finish('aborted');
                };
                xhr.send();
            } catch (e) {
                finish('unknown');
            }
            return xhr;
        }

        function resolveWorkingQualityExtra(extra, forcedQuality, onDone, activeXhrs, probeOpts) {
            if (!extra || !extra.file || !extra.allQualities || typeof extra.allQualities !== 'object') {
                onDone(extra, null);
                return;
            }

            var allMap = extra.allQualities;
            var allNums = [];
            for (var qk in allMap) {
                if (!Object.prototype.hasOwnProperty.call(allMap, qk)) continue;
                var n = parseInt(qk, 10);
                if (n > 0 && allMap[qk]) allNums.push(n);
            }
            allNums.sort(function (a, b) { return b - a; });

            if (!allNums.length) {
                onDone(extra, null);
                return;
            }

            // Определяем индекс текущего выбранного качества
            var startIdx = 0;
            for (var si = 0; si < allNums.length; si++) {
                if (allMap[allNums[si] + 'p'] === extra.file) {
                    startIdx = si;
                    break;
                }
            }

            var order = allNums.slice(startIdx);
            var requestedQ = order[0];
            var altOrigins = (probeOpts && Array.isArray(probeOpts.altOrigins)) ? probeOpts.altOrigins : [];
            var originPrefix = (probeOpts && probeOpts.originCacheKeyPrefix) ? probeOpts.originCacheKeyPrefix : '';

            // Собираем список кандидатов: сначала все CDN-хосты для requestedQ (т.к. Filmix хранит 4K/1440p на другом CDN-узле, напр. nl105.cdnsqu.com),
            // и только если requestedQ нет ни на одном CDN-узле — спускаемся на качество ниже
            var attempts = [];
            var seenUrls = {};
            function pushAttempt(q, url, origin) {
                if (!url || seenUrls[url]) return;
                seenUrls[url] = true;
                attempts.push({ q: q, url: url, origin: origin });
            }

            for (var oi = 0; oi < order.length; oi++) {
                var q = order[oi];
                var baseUrl = allMap[q + 'p'];
                if (!baseUrl) continue;
                var ownOrigin = extractUrlOrigin(baseUrl);
                var originCandidates = [];

                var cachedOrigin = originPrefix ? discoveredOriginMap[originPrefix + ':' + q] : '';
                if (cachedOrigin && originCandidates.indexOf(cachedOrigin) === -1) originCandidates.push(cachedOrigin);
                if (ownOrigin && originCandidates.indexOf(ownOrigin) === -1) originCandidates.push(ownOrigin);

                if (q >= 1440) {
                    for (var ai = 0; ai < altOrigins.length && originCandidates.length < 5; ai++) {
                        if (altOrigins[ai] && originCandidates.indexOf(altOrigins[ai]) === -1) {
                            originCandidates.push(altOrigins[ai]);
                        }
                    }
                    for (var ri = 0; ri < recentHighQOrigins.length && originCandidates.length < 5; ri++) {
                        if (recentHighQOrigins[ri] && originCandidates.indexOf(recentHighQOrigins[ri]) === -1) {
                            originCandidates.push(recentHighQOrigins[ri]);
                        }
                    }
                }

                for (var ci = 0; ci < originCandidates.length; ci++) {
                    var candOrigin = originCandidates[ci];
                    var candUrl = (candOrigin && candOrigin !== ownOrigin) ? swapUrlOrigin(baseUrl, candOrigin) : baseUrl;
                    pushAttempt(q, candUrl, candOrigin);
                }
            }

            if (attempts.length <= 1) {
                onDone(extra, null);
                return;
            }

            var failedUrls = [];
            var deadQuals = {};
            var cursor = 0;

            function buildResolvedResult(workingQ, workingUrl) {
                var filteredAll = {};
                for (var fi = 0; fi < allNums.length; fi++) {
                    var fq = allNums[fi];
                    if (deadQuals[fq]) continue;
                    var fUrl = (fq === workingQ) ? workingUrl : allMap[fq + 'p'];
                    if (fUrl && urlProbeCache[fUrl] !== false) {
                        filteredAll[fq + 'p'] = fUrl;
                    }
                }
                filteredAll[workingQ + 'p'] = workingUrl;

                var forced = parseInt(forcedQuality, 10) || 0;
                var playerQualMap;
                if (forced > 0) {
                    playerQualMap = {};
                    playerQualMap[workingQ + 'p'] = workingUrl;
                } else {
                    playerQualMap = filteredAll;
                }

                return {
                    file: workingUrl,
                    quality: playerQualMap,
                    allQualities: filteredAll,
                    selectedQuality: workingQ
                };
            }

            function step() {
                if (cursor >= attempts.length) {
                    // Ни один URL не ответил 200/206 — не кэшируем как битые и возвращаем исходный extra
                    onDone(extra, null);
                    return;
                }

                var att = attempts[cursor++];
                var reqRef = null;
                reqRef = probeFilmixUrl(att.url, function (status) {
                    if (activeXhrs && reqRef) {
                        var pos = activeXhrs.indexOf(reqRef);
                        if (pos !== -1) activeXhrs.splice(pos, 1);
                    }
                    if (status === 'aborted') return;

                    if (status === 'ok') {
                        urlProbeCache[att.url] = true;
                        for (var di = 0; di < failedUrls.length; di++) {
                            urlProbeCache[failedUrls[di]] = false;
                        }
                        if (originPrefix && att.origin) {
                            discoveredOriginMap[originPrefix + ':' + att.q] = att.origin;
                        }
                        if (att.q >= 1440 && att.origin) {
                            rememberHighQOrigin(att.origin);
                        }
                        var ownOriginMatch = (att.q === requestedQ && att.url === extra.file && !failedUrls.length);
                        if (ownOriginMatch) {
                            onDone(extra, null);
                        } else {
                            var notice = (att.q !== requestedQ) ? { requested: requestedQ, actual: att.q } : null;
                            onDone(buildResolvedResult(att.q, att.url), notice);
                        }
                        return;
                    }

                    if (status === 'unknown') {
                        if (cursor === 1) onDone(extra, null);
                        else step();
                        return;
                    }

                    // 'dead' (404/410) или 'fail' (nginx 404 без ACAO)
                    failedUrls.push(att.url);
                    var hasMoreForSameQ = (cursor < attempts.length && attempts[cursor].q === att.q);
                    if (!hasMoreForSameQ) {
                        deadQuals[att.q] = true;
                    }
                    step();
                });

                if (activeXhrs && reqRef) activeXhrs.push(reqRef);
            }

            step();
        }

        function parsePost(data) {
            data = normalizePostResponse(data);
            if (!data || !hasStreamLinks(data)) return null;

            var pl = data.player_links;
            var parsed = {
                id: data.id,
                title: data.title || '',
                isSerial: false,
                seasons: [],
                movies: [],
                raw: data
            };

            if (isPlaylistMap(pl.playlist)) {
                parsed.isSerial = true;
                var seasonKeys = playlistSeasonKeys(pl.playlist);

                for (var s = 0; s < seasonKeys.length; s++) {
                    var sKey = seasonKeys[s];
                    var sNum = seasonLabelNum(sKey);
                    var voicesObj = pl.playlist[sKey];
                    if (!voicesObj) continue;

                    var voicesArr = [];
                    var voiceNames = Object.keys(voicesObj);

                    for (var v = 0; v < voiceNames.length; v++) {
                        var voiceName = voiceNames[v];
                        if (isBlockedTranslation(voiceName)) continue;

                        var epMap = episodeMap(voicesObj[voiceName]);
                        var epKeys = Object.keys(epMap);
                        var episodes = [];
                        var voiceMaxQ = 0;

                        for (var e = 0; e < epKeys.length; e++) {
                            var epId = epKeys[e];
                            var epFile = epMap[epId];
                            if (!epFile || !epFile.link) continue;

                            var rawQuals = Array.isArray(epFile.qualities) && epFile.qualities.length
                                ? epFile.qualities
                                : parseLinkQualities(epFile.link);
                            var quals = normalizeQualitiesArray(rawQuals);
                            if (!quals.length) continue;

                            var epMaxQ = maxOfList(quals);
                            if (epMaxQ > voiceMaxQ) voiceMaxQ = epMaxQ;

                            var streamUrl = epFile.link
                                .replace('%s.mp4', epMaxQ + '.mp4')
                                .replace(/_\[([\d,\s]*)\]\.mp4/i, '_' + epMaxQ + '.mp4');
                            var tail = streamUrl.slice(streamUrl.lastIndexOf('/'));
                            var seMatch = tail.match(/s(\d+)e(\d+?)_\d+\.mp4/i);
                            var realSeason = sNum;
                            var realEp = parseInt(epId, 10);

                            if (seMatch) {
                                realSeason = parseInt(seMatch[1], 10);
                                realEp = parseInt(seMatch[2], 10);
                            } else if (isNaN(realEp)) {
                                continue;
                            }

                            episodes.push({
                                id: realSeason + '_' + realEp,
                                season: realSeason,
                                episode: realEp,
                                rawKey: epId,
                                file: streamUrl,
                                quality: epMaxQ,
                                qualities: quals,
                                voice_name: voiceName
                            });
                        }

                        episodes.sort(function (a, b) {
                            return a.episode - b.episode;
                        });

                        if (episodes.length) {
                            voicesArr.push({
                                name: voiceName,
                                maxQuality: voiceMaxQ,
                                episodes: episodes
                            });
                        }
                    }

                    if (voicesArr.length) {
                        var existingSeason = null;
                        for (var ex = 0; ex < parsed.seasons.length; ex++) {
                            if (parsed.seasons[ex].num === sNum) {
                                existingSeason = parsed.seasons[ex];
                                break;
                            }
                        }
                        if (existingSeason) {
                            for (var nv = 0; nv < voicesArr.length; nv++) {
                                var dupVoice = false;
                                for (var ev = 0; ev < existingSeason.voices.length; ev++) {
                                    if (existingSeason.voices[ev].name === voicesArr[nv].name) {
                                        dupVoice = true;
                                        break;
                                    }
                                }
                                if (!dupVoice) existingSeason.voices.push(voicesArr[nv]);
                            }
                        } else {
                            var sLabel = sNum === 0
                                ? (Lampa.Lang.translate('title_specials') !== 'title_specials' ? Lampa.Lang.translate('title_specials') : 'Спецвыпуски')
                                : (t('tv_season_short') + ' ' + sNum);
                            parsed.seasons.push({
                                key: sKey,
                                num: sNum,
                                label: sLabel,
                                voices: voicesArr
                            });
                        }
                    }
                }
            } else if (pl.movie && pl.movie.length) {
                for (var m = 0; m < pl.movie.length; m++) {
                    var item = pl.movie[m];
                    if (!item || isBlockedTranslation(item.translation)) continue;
                    var rawMovieQuals = Array.isArray(item.qualities) && item.qualities.length
                        ? item.qualities
                        : parseLinkQualities(item.link);
                    var mQuals = normalizeQualitiesArray(rawMovieQuals);
                    var mMaxQ = maxOfList(mQuals);
                    if (!mMaxQ) continue;
                    var mUrl = item.link
                        .replace('%s.mp4', mMaxQ + '.mp4')
                        .replace(/_\[([\d,\s]*)\]\.mp4/i, '_' + mMaxQ + '.mp4');
                    parsed.movies.push({
                        translation: item.translation || 'Original',
                        file: mUrl,
                        quality: mMaxQ,
                        qualities: mQuals
                    });
                }
            }

            if (!parsed.seasons.length && !parsed.movies.length) return null;

            // Собираем все CDN-хосты внутри поста (для подбора 4K/1440p, когда Filmix держит их на другом узле)
            var allPostOrigins = [];
            var voiceOriginsMap = {};
            function addUniqueOrigin(list, orig) {
                if (orig && list.indexOf(orig) === -1) list.push(orig);
            }
            for (var psi = 0; psi < parsed.seasons.length; psi++) {
                var pSeason = parsed.seasons[psi];
                for (var pvi = 0; pvi < pSeason.voices.length; pvi++) {
                    var pVoice = pSeason.voices[pvi];
                    var vKey = String(pVoice.name || '').toLowerCase();
                    if (!voiceOriginsMap[vKey]) voiceOriginsMap[vKey] = [];
                    for (var pei = 0; pei < pVoice.episodes.length; pei++) {
                        var epOrig = extractUrlOrigin(pVoice.episodes[pei].file);
                        addUniqueOrigin(allPostOrigins, epOrig);
                        addUniqueOrigin(voiceOriginsMap[vKey], epOrig);
                    }
                }
            }
            for (var pmi = 0; pmi < parsed.movies.length; pmi++) {
                addUniqueOrigin(allPostOrigins, extractUrlOrigin(parsed.movies[pmi].file));
            }
            parsed.cdnOrigins = allPostOrigins;
            for (var asi = 0; asi < parsed.seasons.length; asi++) {
                var aSeason = parsed.seasons[asi];
                for (var avi = 0; avi < aSeason.voices.length; avi++) {
                    var aVoice = aSeason.voices[avi];
                    var avKey = String(aVoice.name || '').toLowerCase();
                    var prioritized = (voiceOriginsMap[avKey] || []).slice();
                    for (var aoi = 0; aoi < allPostOrigins.length; aoi++) {
                        addUniqueOrigin(prioritized, allPostOrigins[aoi]);
                    }
                    aVoice.postId = data.id;
                    aVoice.altOrigins = prioritized;
                }
            }
            for (var ami = 0; ami < parsed.movies.length; ami++) {
                parsed.movies[ami].postId = data.id;
                parsed.movies[ami].altOrigins = allPostOrigins.slice();
            }

            return parsed;
        }

        function getChoiceStore() {
            return Lampa.Storage.cache('tv_filmix_choice', 3000, {});
        }

        function getChoice(movieId) {
            var store = getChoiceStore();
            var entry = store[String(movieId)] || {};
            var copy = {};
            Lampa.Arrays.extend(copy, {
                filmix_id: 0,
                provider: '',
                season: 0,
                voice: 0,
                voice_name: '',
                quality: 0,
                last_season: 0,
                last_episode: 0,
                episodes_view: {},
                movie_view: '',
                movie_voice_name: ''
            });
            Lampa.Arrays.extend(copy, entry, true);
            if (!copy.episodes_view || typeof copy.episodes_view !== 'object') copy.episodes_view = {};
            return copy;
        }

        function saveChoice(movieId, patch) {
            if (!movieId) return;
            var store = getChoiceStore();
            var current = getChoice(movieId);
            Lampa.Arrays.extend(current, patch, true);
            store[String(movieId)] = current;
            Lampa.Storage.set('tv_filmix_choice', store);
            return current;
        }

        function markEpisodeWatched(movie, season, episode, voiceName) {
            if (!movie || !movie.id) return;
            var orig = getOriginalTitle(movie);
            var hashBehold = Lampa.Utils.hash([season, episode, orig, voiceName || ''].join(''));
            var viewed = Lampa.Storage.cache('tv_filmix_viewed', 5000, []);
            if (viewed.indexOf(hashBehold) === -1) {
                viewed.push(hashBehold);
                Lampa.Storage.set('tv_filmix_viewed', viewed);
            }
            var choice = getChoice(movie.id);
            choice.episodes_view[season] = episode;
            choice.last_season = season;
            choice.last_episode = episode;
            if (voiceName) choice.voice_name = voiceName;
            saveChoice(movie.id, choice);
        }

        function isEpisodeMarked(movie, season, episode, voiceName) {
            var orig = getOriginalTitle(movie);
            var hashBehold = Lampa.Utils.hash([season, episode, orig, voiceName || ''].join(''));
            var viewed = Lampa.Storage.cache('tv_filmix_viewed', 5000, []);
            return viewed.indexOf(hashBehold) !== -1;
        }

        function unmarkEpisodeWatched(movie, season, episode, voiceName) {
            var orig = getOriginalTitle(movie);
            var hashBehold = Lampa.Utils.hash([season, episode, orig, voiceName || ''].join(''));
            var viewed = Lampa.Storage.cache('tv_filmix_viewed', 5000, []);
            var idx = viewed.indexOf(hashBehold);
            if (idx !== -1) {
                viewed.splice(idx, 1);
                Lampa.Storage.set('tv_filmix_viewed', viewed);
            }
        }

        function pickBestSearchMatch(json, movie, extraTitles) {
            if (!Array.isArray(json) || !json.length) return null;
            var year = parseInt(String(movie.release_date || movie.first_air_date || '0000').slice(0, 4), 10) || 0;
            var origNorm = normalizeTitle(movie.original_name || movie.original_title || '');
            var titleNorm = normalizeTitle(movie.name || movie.title || '');
            var extraNorms = [];
            if (Array.isArray(extraTitles) && extraTitles.length) {
                var seenExtra = {};
                for (var e = 0; e < extraTitles.length; e++) {
                    var en = normalizeTitle(extraTitles[e]);
                    if (en && en !== origNorm && en !== titleNorm && !seenExtra[en]) {
                        seenExtra[en] = true;
                        extraNorms.push(en);
                    }
                }
            }

            var cards = json.filter(function (c) {
                var cYear = parseInt(c.year || (c.alt_name ? String(c.alt_name).split('-').pop() : 0), 10) || 0;
                c._parsedYear = cYear;
                if (!year || !cYear) return true;
                return cYear > year - 2 && cYear < year + 2;
            });

            var card = null;
            if (origNorm) {
                card = arrayFind(cards, function (c) {
                    return (!year || c._parsedYear === year) && normalizeTitle(c.original_title) === origNorm;
                }) || arrayFind(cards, function (c) {
                    return normalizeTitle(c.original_title) === origNorm;
                });
            }
            if (!card && titleNorm) {
                card = arrayFind(cards, function (c) {
                    return (!year || c._parsedYear === year) && normalizeTitle(c.title) === titleNorm;
                }) || arrayFind(cards, function (c) {
                    return normalizeTitle(c.title) === titleNorm;
                });
            }
            if (!card && extraNorms.length) {
                card = arrayFind(cards, function (c) {
                    if (year && c._parsedYear && c._parsedYear !== year) return false;
                    var co = normalizeTitle(c.original_title);
                    var ct = normalizeTitle(c.title);
                    return extraNorms.indexOf(co) !== -1 || extraNorms.indexOf(ct) !== -1;
                }) || arrayFind(cards, function (c) {
                    var co = normalizeTitle(c.original_title);
                    var ct = normalizeTitle(c.title);
                    return extraNorms.indexOf(co) !== -1 || extraNorms.indexOf(ct) !== -1;
                });
            }
            if (!card && cards.length === 1) card = cards[0];
            return card;
        }

        // Кеш альтернативних назв TMDB для резервного пошуку на Filmix
        var altTitlesCache = {};

        function hasSearchableLetters(str) {
            return /[a-zа-яёіїєґ]/i.test(String(str || ''));
        }

        function fetchAlternativeTitles(movie, cb) {
            if (!movie || !movie.id || !Lampa.TMDB || !Lampa.TMDB.api || !Lampa.TMDB.key) {
                cb([]);
                return;
            }
            var serial = isSerialMovie(movie);
            var cacheKey = (serial ? 'tv:' : 'm:') + movie.id;
            if (altTitlesCache[cacheKey]) {
                cb(altTitlesCache[cacheKey]);
                return;
            }

            var buckets = { ru: [], en: [], jp: [], uk: [], other: [] };
            var seen = {};
            var baseOrig = normalizeTitle(movie.original_name || movie.original_title || '');
            var baseTitle = normalizeTitle(movie.name || movie.title || '');
            if (baseOrig) seen[baseOrig] = true;
            if (baseTitle) seen[baseTitle] = true;

            function pushTitle(raw, code) {
                var clean = String(raw || '').replace(/\s+/g, ' ').trim();
                if (clean.length < 2 || !hasSearchableLetters(clean)) return;
                var norm = normalizeTitle(clean);
                if (!norm || seen[norm]) return;
                seen[norm] = true;
                var c = String(code || '').toLowerCase();
                if (c === 'ru') buckets.ru.push(clean);
                else if (c === 'us' || c === 'gb' || c === 'en') buckets.en.push(clean);
                else if (c === 'jp' || c === 'ja') buckets.jp.push(clean);
                else if (c === 'ua' || c === 'uk') buckets.uk.push(clean);
                else buckets.other.push(clean);
            }

            function consumeAltObj(altObj) {
                var arr = (altObj && (altObj.results || altObj.titles)) || [];
                if (!Array.isArray(arr)) return;
                for (var i = 0; i < arr.length; i++) {
                    if (arr[i] && arr[i].title) pushTitle(arr[i].title, arr[i].iso_3166_1);
                }
            }

            function consumeTransObj(trObj) {
                var arr = (trObj && trObj.translations) || [];
                if (!Array.isArray(arr)) return;
                for (var i = 0; i < arr.length; i++) {
                    var item = arr[i];
                    var d = item && item.data;
                    if (!d) continue;
                    var tVal = d.title || d.name || '';
                    if (tVal) pushTitle(tVal, item.iso_639_1 || item.iso_3166_1);
                }
            }

            if (movie.alternative_titles) consumeAltObj(movie.alternative_titles);
            if (movie.translations) consumeTransObj(movie.translations);

            var prefix = (serial ? 'tv/' : 'movie/') + movie.id;
            var altUrl = Lampa.TMDB.api(prefix + '/alternative_titles?api_key=' + Lampa.TMDB.key());
            var trUrl = Lampa.TMDB.api(prefix + '/translations?api_key=' + Lampa.TMDB.key());
            var pending = 2;
            var finished = false;
            var altNet1 = new Lampa.Reguest();
            var altNet2 = new Lampa.Reguest();

            function doneOne() {
                pending--;
                if (pending > 0 || finished) return;
                finished = true;
                var ordered = buckets.ru
                    .concat(buckets.en)
                    .concat(buckets.jp)
                    .concat(buckets.uk)
                    .concat(buckets.other)
                    .slice(0, 10);
                altTitlesCache[cacheKey] = ordered;
                cb(ordered);
            }

            altNet1.timeout(6000);
            altNet1['native'](altUrl, function (json) {
                consumeAltObj(json);
                doneOne();
            }, function () {
                doneOne();
            });

            altNet2.timeout(6000);
            altNet2['native'](trUrl, function (json) {
                consumeTransObj(json);
                doneOne();
            }, function () {
                doneOne();
            });
        }

        // API v2 Filmix сприймає 4-значний рік у кінці рядка пошуку (наприклад, «2099» у «Blade Runner 2099»)
        // як фільтр року виходу, через що повертає порожній масив.
        function stripEmbeddedYear(str) {
            var raw = String(str || '').trim();
            if (!raw) return '';
            var cleaned = raw
                .replace(/(^|\s)(?:18|19|20|21)\d{2}(?=$|\s|[:.,!?—–\-])/g, ' ')
                .replace(/^[:—–\-\s]+|[:—–\-\s]+$/g, '')
                .replace(/\s+/g, ' ')
                .trim();
            if (cleaned.length < 2 || cleaned === raw) return '';
            return cleaned;
        }

        function buildSearchQueries(movie, primaryQuery) {
            var list = [];
            var seen = {};
            var year = movie ? (parseInt(String(movie.release_date || movie.first_air_date || '0000').slice(0, 4), 10) || 0) : 0;

            function pushUnique(q) {
                var clean = String(q || '').replace(/\s+/g, ' ').trim();
                if (!clean) return;
                var key = clean.toLowerCase();
                if (seen[key]) return;
                seen[key] = true;
                list.push(clean);
            }

            function addWithYearFallbacks(title) {
                var clean = String(title || '').replace(/\s+/g, ' ').trim();
                if (!clean) return;
                pushUnique(clean);
                var withoutYear = stripEmbeddedYear(clean);
                if (withoutYear) {
                    if (year) pushUnique(withoutYear + ' ' + year);
                    pushUnique(withoutYear);
                }
            }

            if (primaryQuery) addWithYearFallbacks(primaryQuery);
            if (movie) {
                addWithYearFallbacks(movie.original_name || movie.original_title || '');
                addWithYearFallbacks(movie.name || movie.title || '');
            }
            return list;
        }

        function fetchPostById(filmixId, net, onDone) {
            var cacheKey = String(filmixId) + '_' + state.maxQuality;
            if (postCache[cacheKey]) {
                onDone(postCache[cacheKey], null);
                return;
            }
            ensureProfileReady(function () {
                var cKey = String(filmixId) + '_' + state.maxQuality;
                if (postCache[cKey]) {
                    onDone(postCache[cKey], null);
                    return;
                }
                requestApi(net, 'post/' + filmixId, devToken(), function (found) {
                    var parsed = parsePost(found);
                    if (parsed) postCache[cKey] = parsed;
                    onDone(parsed, found);
                }, function () {
                    onDone(null, null);
                }, { timeout: 10000 });
            });
        }

        function resolveForMovie(movie, net, onDone) {
            if (!movie) return onDone(null, []);
            var choice = getChoice(movie.id);

            if (choice.filmix_id) {
                fetchPostById(choice.filmix_id, net, function (parsed) {
                    if (parsed) onDone(parsed, []);
                    else searchFlow();
                });
                return;
            }

            searchFlow();

            function searchFlow() {
                var queries = buildSearchQueries(movie);
                if (!queries.length) return onDone(null, []);

                var searchKey = String(movie.id) + ':' + queries[0];
                if (searchCache[searchKey]) {
                    var cachedId = searchCache[searchKey];
                    fetchPostById(cachedId, net, function (parsed) {
                        onDone(parsed, []);
                    });
                    return;
                }

                var fallbackCandidates = [];
                var triedQueries = {};
                var altTitlesTried = false;
                var extraTitles = [];

                function enqueueQueries(list) {
                    var added = [];
                    for (var i = 0; i < list.length; i++) {
                        var q = String(list[i] || '').replace(/\s+/g, ' ').trim();
                        if (!q) continue;
                        var key = q.toLowerCase();
                        if (triedQueries[key]) continue;
                        triedQueries[key] = true;
                        added.push(q);
                    }
                    return added;
                }

                var queue = enqueueQueries(queries);

                function tryQuery(idx) {
                    if (idx >= queue.length) {
                        if (!altTitlesTried) {
                            altTitlesTried = true;
                            fetchAlternativeTitles(movie, function (alts) {
                                if (!alts || !alts.length) {
                                    onDone(null, fallbackCandidates);
                                    return;
                                }
                                extraTitles = alts;
                                // Спочатку пробуємо підібрати серед уже отриманих кандидатів за альтернативними назвами
                                if (fallbackCandidates.length) {
                                    var cachedAltMatch = pickBestSearchMatch(fallbackCandidates, movie, extraTitles);
                                    if (cachedAltMatch) {
                                        searchCache[searchKey] = cachedAltMatch.id;
                                        fetchPostById(cachedAltMatch.id, net, function (parsed) {
                                            onDone(parsed, fallbackCandidates);
                                        });
                                        return;
                                    }
                                }
                                var altQueries = [];
                                var year = parseInt(String(movie.release_date || movie.first_air_date || '0000').slice(0, 4), 10) || 0;
                                for (var a = 0; a < alts.length; a++) {
                                    altQueries.push(alts[a]);
                                    var strippedAlt = stripEmbeddedYear(alts[a]);
                                    if (strippedAlt) {
                                        if (year) altQueries.push(strippedAlt + ' ' + year);
                                        altQueries.push(strippedAlt);
                                    }
                                }
                                var more = enqueueQueries(altQueries);
                                if (!more.length) {
                                    onDone(null, fallbackCandidates);
                                    return;
                                }
                                queue = queue.concat(more);
                                tryQuery(idx);
                            });
                            return;
                        }
                        onDone(null, fallbackCandidates);
                        return;
                    }
                    runSearch(queue[idx], function (json) {
                        if (json.length && !fallbackCandidates.length) fallbackCandidates = json;
                        var match = pickBestSearchMatch(json, movie, extraTitles);
                        if (match) {
                            searchCache[searchKey] = match.id;
                            fetchPostById(match.id, net, function (parsed) {
                                onDone(parsed, json || []);
                            });
                        } else {
                            tryQuery(idx + 1);
                        }
                    });
                }

                tryQuery(0);
            }

            function runSearch(q, cb) {
                var queryParams = 'story=' + encodeURIComponent(q) + '&' + devToken();
                requestApi(net, 'search', queryParams, function (json) {
                    cb(Array.isArray(json) ? json : []);
                }, function () {
                    cb([]);
                }, { timeout: 10000 });
            }
        }

        function findVoiceInSeason(seasonObj, preferredVoiceName) {
            if (!seasonObj || !seasonObj.voices || !seasonObj.voices.length) return null;
            if (preferredVoiceName) {
                var low = preferredVoiceName.toLowerCase();
                for (var i = 0; i < seasonObj.voices.length; i++) {
                    if (seasonObj.voices[i].name.toLowerCase() === low) {
                        return { index: i, voice: seasonObj.voices[i] };
                    }
                }
            }
            return { index: 0, voice: seasonObj.voices[0] };
        }

        function findResumeTarget(movie, parsed) {
            if (!parsed || !parsed.isSerial || !parsed.seasons.length) return null;

            var choice = getChoice(movie.id);
            var preferredVoice = choice.voice_name || '';

            // Збираємо плоский список серій по сезонах (враховуємо і Lampa.Timeline, і ручні/зовнішні позначки tv_filmix_viewed)
            var flat = [];
            var hasNonSpecial = false;
            for (var si = 0; si < parsed.seasons.length; si++) {
                if (parsed.seasons[si] && parsed.seasons[si].num > 0) {
                    hasNonSpecial = true;
                    break;
                }
            }

            for (var sIdx = 0; sIdx < parsed.seasons.length; sIdx++) {
                var sea = parsed.seasons[sIdx];
                if (!sea || (hasNonSpecial && sea.num === 0)) continue;
                var vm = findVoiceInSeason(sea, preferredVoice);
                if (!vm || !vm.voice || !vm.voice.episodes || !vm.voice.episodes.length) continue;
                for (var eIdx = 0; eIdx < vm.voice.episodes.length; eIdx++) {
                    var ep = vm.voice.episodes[eIdx];
                    var tl = getEpisodeTimeline(movie, ep.season, ep.episode);
                    var pct = (tl && tl.percent) ? Math.round(tl.percent) : 0;
                    var marked = isEpisodeMarked(movie, ep.season, ep.episode, vm.voice.name);
                    var watched = (pct >= 90) || (marked && pct <= 0);
                    var inProgress = !watched && pct > 0;
                    flat.push({
                        seasonIndex: sIdx,
                        season: sea,
                        voiceIndex: vm.index,
                        voice: vm.voice,
                        episode: ep,
                        episodeIndex: eIdx,
                        percent: pct,
                        updated: (tl && tl.updated) ? tl.updated : 0,
                        watched: watched,
                        inProgress: inProgress
                    });
                }
            }

            if (!flat.length) {
                var defSIdx = (choice.season >= 0 && choice.season < parsed.seasons.length) ? choice.season : 0;
                var defS = parsed.seasons[defSIdx];
                var defV = findVoiceInSeason(defS, preferredVoice);
                if (!defV || !defV.voice.episodes.length) return null;
                return {
                    seasonIndex: defSIdx,
                    season: defS,
                    voiceIndex: defV.index,
                    voice: defV.voice,
                    episode: defV.voice.episodes[0],
                    episodeIndex: 0
                };
            }

            function toResult(entry) {
                return {
                    seasonIndex: entry.seasonIndex,
                    season: entry.season,
                    voiceIndex: entry.voiceIndex,
                    voice: entry.voice,
                    episode: entry.episode,
                    episodeIndex: entry.episodeIndex
                };
            }

            // 1. Знаходимо найдальшу переглянуту серію — наступна непереглянута після неї завжди має пріоритет
            var furthestWatchedIdx = -1;
            for (var i = 0; i < flat.length; i++) {
                if (flat[i].watched) furthestWatchedIdx = i;
            }

            if (furthestWatchedIdx !== -1) {
                if (furthestWatchedIdx + 1 < flat.length) {
                    return toResult(flat[furthestWatchedIdx + 1]);
                }
                return toResult(flat[furthestWatchedIdx]);
            }

            // 2. Якщо жодна серія ще не додивлена до кінця — шукаємо активну незавершену
            var bestInProgress = null;
            for (var j = 0; j < flat.length; j++) {
                if (!flat[j].inProgress) continue;
                if (!bestInProgress) {
                    bestInProgress = flat[j];
                } else if (flat[j].updated && bestInProgress.updated) {
                    if (flat[j].updated >= bestInProgress.updated) bestInProgress = flat[j];
                } else {
                    bestInProgress = flat[j];
                }
            }
            if (bestInProgress) return toResult(bestInProgress);

            // 3. Якщо є збережена позиція last_season/last_episode — повертаємо її
            if (choice.last_season && choice.last_episode) {
                for (var k = 0; k < flat.length; k++) {
                    if (flat[k].season.num === choice.last_season && flat[k].episode.episode === choice.last_episode) {
                        return toResult(flat[k]);
                    }
                }
            }

            // 4. За замовчуванням — перша серія вибраного або першого сезону
            var prefSeason = (choice.season >= 0 && choice.season < parsed.seasons.length) ? choice.season : -1;
            if (prefSeason !== -1) {
                for (var m = 0; m < flat.length; m++) {
                    if (flat[m].seasonIndex === prefSeason) return toResult(flat[m]);
                }
            }
            return toResult(flat[0]);
        }

        function playEpisode(movie, voiceObj, epIndex, tmdbMap, onAfterMark, options) {
            if (!voiceObj || !voiceObj.episodes || !voiceObj.episodes[epIndex]) {
                Lampa.Noty.show(t('tv_filmix_nolink'));
                return;
            }

            var optQuality = (options && options.quality) ? (parseInt(options.quality, 10) || 0) : 0;
            var forcePlayer = (options && options.forcePlayer) ? options.forcePlayer : '';
            var forcedQuality = optQuality || ((movie && movie.id) ? (parseInt(getChoice(movie.id).quality, 10) || 0) : 0);
            var isExternal = isExternalPlayerLaunch(forcePlayer);

            var rawEntries = [];
            var firstIdx = -1;

            for (var i = 0; i < voiceObj.episodes.length; i++) {
                var ep = voiceObj.episodes[i];
                var extra = buildQualityMap(ep.file, ep.quality, ep.qualities, forcedQuality);
                var resolvedUrl = forcedQuality ? extra.file : resolvePreferredQualityUrl(extra.file, extra.quality);
                if (!resolvedUrl) continue;
                extra.file = resolvedUrl;

                var tmdbEp = tmdbMap && tmdbMap[ep.episode];
                var epTitle = tmdbEp && tmdbEp.name
                    ? (t('tv_season_short') + ' ' + ep.season + ', ' + t('tv_episode_short') + ' ' + ep.episode + ' — ' + tmdbEp.name)
                    : (t('tv_season_short') + ' ' + ep.season + ', ' + t('tv_episode_short') + ' ' + ep.episode);
                var timeline = bindEpisodeTimelineTracking(
                    getEpisodeTimeline(movie, ep.season, ep.episode),
                    movie,
                    ep,
                    voiceObj.name,
                    onAfterMark
                );
                var thumb = buildEpisodeThumbnailUrl(movie, tmdbEp);

                var item = {
                    title: epTitle,
                    url: extra.file,
                    quality: extra.quality,
                    timeline: timeline,
                    season: ep.season,
                    episode: ep.episode,
                    voice_name: voiceObj.name || '',
                    callback: (function (episodeRef) {
                        return function () {
                            markEpisodeWatched(movie, episodeRef.season, episodeRef.episode, voiceObj.name);
                            if (onAfterMark) onAfterMark(episodeRef);
                        };
                    })(ep)
                };
                if (thumb) item.thumbnail = thumb;

                if (i === epIndex) firstIdx = rawEntries.length;
                rawEntries.push({ ep: ep, extra: extra, item: item });
            }

            if (firstIdx < 0 || !rawEntries[firstIdx] || !rawEntries[firstIdx].item.url) {
                Lampa.Noty.show(t('tv_filmix_nolink'));
                return;
            }

            function applyResolvedToEntry(entry, resolvedExtra) {
                if (!resolvedExtra || !resolvedExtra.file) return;
                entry.extra = resolvedExtra;
                entry.item.url = resolvedExtra.file;
                entry.item.quality = resolvedExtra.quality;
            }

            function extractSelectedQ(entry) {
                var m = String(entry.item.url || '').match(/_(\d+)\.mp4/i);
                return m ? (parseInt(m[1], 10) || 0) : (entry.extra.selectedQuality || 0);
            }

            function getProbeOptsForEntry(entry) {
                var pId = (voiceObj && voiceObj.postId) ? voiceObj.postId : (movie && movie.id ? movie.id : '');
                var sNum = entry && entry.ep ? entry.ep.season : '';
                return {
                    altOrigins: (voiceObj && Array.isArray(voiceObj.altOrigins)) ? voiceObj.altOrigins : [],
                    originCacheKeyPrefix: pId + ':' + (voiceObj.name || '') + ':' + sNum
                };
            }

            function finalizeLaunch(fallbackNotice) {
                if (fallbackNotice && fallbackNotice.requested && fallbackNotice.actual && fallbackNotice.requested !== fallbackNotice.actual) {
                    Lampa.Noty.show(
                        formatFilterQualityLabel(fallbackNotice.requested) + ' ' +
                        t('tv_filmix_quality_fallback') + ' ' +
                        formatFilterQualityLabel(fallbackNotice.actual)
                    );
                }

                var playlist = [];
                for (var pi = 0; pi < rawEntries.length; pi++) {
                    var entry = rawEntries[pi];
                    // Для встроенного плеера не спамим CDN параллельными HEAD-запросами (werkecdn сбрасывает их с ERR_HTTP2_PROTOCOL_ERROR).
                    // Вместо этого непроверенные 4K/1440p серии проверяются по одной в момент переключения на них.
                    if (!isExternal && pi !== firstIdx && extractSelectedQ(entry) >= 1440 && urlProbeCache[entry.item.url] !== true) {
                        (function (lazyEntry) {
                            lazyEntry.item.url = function (done) {
                                resolveWorkingQualityExtra(lazyEntry.extra, forcedQuality, function (resExtra, fb) {
                                    applyResolvedToEntry(lazyEntry, resExtra);
                                    if (fb && fb.requested && fb.actual && fb.requested !== fb.actual) {
                                        Lampa.Noty.show(
                                            formatFilterQualityLabel(fb.requested) + ' ' +
                                            t('tv_filmix_quality_fallback') + ' ' +
                                            formatFilterQualityLabel(fb.actual)
                                        );
                                    }
                                    done();
                                }, null, getProbeOptsForEntry(lazyEntry));
                            };
                        })(entry);
                    }
                    playlist.push(entry.item);
                }

                if (movie && movie.id) {
                    Lampa.Favorite.add('history', movie, 100);
                    saveChoice(movie.id, { provider: 'filmix' });
                }
                markEpisodeWatched(movie, voiceObj.episodes[epIndex].season, voiceObj.episodes[epIndex].episode, voiceObj.name);
                if (onAfterMark) onAfterMark(voiceObj.episodes[epIndex]);

                var first = clonePlayItem(playlist[firstIdx]);
                first.card = movie;
                if (playlist.length > 1) first.playlist = playlist.slice();
                if (forcePlayer && Lampa.Player && typeof Lampa.Player.runas === 'function') {
                    Lampa.Player.runas(forcePlayer);
                }
                Lampa.Player.play(first);
                Lampa.Player.playlist(playlist);
            }

            var targetEntry = rawEntries[firstIdx];
            var indicesToProbe = [];
            if (urlProbeCache[targetEntry.item.url] !== true) {
                indicesToProbe.push(firstIdx);
            }
            if (isExternal && rawEntries.length > 1) {
                // Для внешнего плеера проверяем серии строго последовательно (по 1 запросу),
                // чтобы не словить лимит HTTP/2 на CDN Filmix (ограничиваем окном до 12 серий вперёд)
                var extAdded = 0;
                for (var ei = firstIdx + 1; ei < rawEntries.length && extAdded < 12; ei++) {
                    var eEntry = rawEntries[ei];
                    if (extractSelectedQ(eEntry) >= 1440 && urlProbeCache[eEntry.item.url] !== true) {
                        indicesToProbe.push(ei);
                        extAdded++;
                    }
                }
                for (var eb = 0; eb < firstIdx && extAdded < 12; eb++) {
                    var bEntry = rawEntries[eb];
                    if (extractSelectedQ(bEntry) >= 1440 && urlProbeCache[bEntry.item.url] !== true) {
                        indicesToProbe.push(eb);
                        extAdded++;
                    }
                }
            }

            if (!indicesToProbe.length) {
                finalizeLaunch(null);
                return;
            }

            var cancelled = false;
            var activeXhrs = [];
            var loadingShown = false;
            var loadingTimer = setTimeout(function () {
                if (cancelled) return;
                loadingShown = true;
                if (Lampa.Loading && typeof Lampa.Loading.start === 'function') {
                    Lampa.Loading.start(function () {
                        cancelled = true;
                        for (var xi = 0; xi < activeXhrs.length; xi++) {
                            try { activeXhrs[xi].abort(); } catch (e) {}
                        }
                        activeXhrs = [];
                        Lampa.Loading.stop();
                    });
                }
            }, 220);

            var cursor = 0;
            var targetFallback = null;

            var nextProbe = function () {
                if (cancelled) return;
                if (cursor >= indicesToProbe.length) {
                    clearTimeout(loadingTimer);
                    if (loadingShown && Lampa.Loading && typeof Lampa.Loading.stop === 'function') {
                        Lampa.Loading.stop();
                    }
                    finalizeLaunch(targetFallback);
                    return;
                }
                var entryIdx = indicesToProbe[cursor++];
                var entry = rawEntries[entryIdx];
                resolveWorkingQualityExtra(entry.extra, forcedQuality, function (resExtra, fb) {
                    if (cancelled) return;
                    applyResolvedToEntry(entry, resExtra);
                    if (entryIdx === firstIdx && fb) targetFallback = fb;
                    if (cursor < indicesToProbe.length) {
                        setTimeout(nextProbe, 60);
                    } else {
                        nextProbe();
                    }
                }, activeXhrs, getProbeOptsForEntry(entry));
            };

            nextProbe();
        }

        function playMovie(movie, parsedPost, mv, options) {
            if (!movie || !mv || !mv.file) {
                Lampa.Noty.show(t('tv_filmix_nolink'));
                return;
            }
            var optQuality = (options && options.quality) ? (parseInt(options.quality, 10) || 0) : 0;
            var forcePlayer = (options && options.forcePlayer) ? options.forcePlayer : '';
            var savedQuality = (movie && movie.id) ? (parseInt(getChoice(movie.id).quality, 10) || 0) : 0;
            var forcedQ = optQuality || savedQuality;

            var extra = buildQualityMap(mv.file, mv.quality, mv.qualities, forcedQ);
            if (!extra.file) {
                Lampa.Noty.show(t('tv_filmix_nolink'));
                return;
            }

            var timeline = Lampa.Timeline.view(makeMovieTimelineHash(movie));

            function launch(finalExtra, fb) {
                if (fb && fb.requested && fb.actual && fb.requested !== fb.actual) {
                    Lampa.Noty.show(
                        formatFilterQualityLabel(fb.requested) + ' ' +
                        t('tv_filmix_quality_fallback') + ' ' +
                        formatFilterQualityLabel(fb.actual)
                    );
                }
                if (movie.id) {
                    Lampa.Favorite.add('history', movie, 100);
                    var patch = {
                        provider: 'filmix',
                        movie_voice_name: mv.translation || ''
                    };
                    if (parsedPost && parsedPost.id) patch.filmix_id = parsedPost.id;
                    if (optQuality) patch.quality = optQuality;
                    saveChoice(movie.id, patch);
                }

                var playObj = {
                    title: (movie.title || movie.name || '') + (mv.translation ? ' (' + mv.translation + ')' : ''),
                    url: finalExtra.file,
                    quality: finalExtra.quality,
                    timeline: timeline,
                    card: movie
                };
                if (forcePlayer && Lampa.Player && typeof Lampa.Player.runas === 'function') {
                    Lampa.Player.runas(forcePlayer);
                }
                Lampa.Player.play(playObj);
                Lampa.Player.playlist([playObj]);
                if (options && typeof options.onAfterPlay === 'function') options.onAfterPlay();
            }

            resolveWorkingQualityExtra(extra, forcedQ, function (resolvedExtra, fb) {
                launch(resolvedExtra || extra, fb);
            }, null, {
                altOrigins: Array.isArray(mv.altOrigins) ? mv.altOrigins : (parsedPost && parsedPost.cdnOrigins ? parsedPost.cdnOrigins : []),
                originCacheKeyPrefix: (parsedPost ? parsedPost.id : '') + ':' + (mv.translation || '') + ':m'
            });
        }

        function openFilmixPage(movie, providerId) {
            resetFilmixTemplates();
            Lampa.Component.add(FILMIX_COMPONENT, FilmixComponent);
            var pushObj = {
                url: '',
                title: t('tv_online_name'),
                component: FILMIX_COMPONENT,
                search: movie.title || movie.name || '',
                search_one: movie.title || movie.name || '',
                search_two: movie.original_title || movie.original_name || '',
                movie: movie,
                page: 1
            };
            if (providerId) pushObj.provider = providerId;
            Lampa.Activity.push(pushObj);
        }

        function startDevicePairing(onPaired) {
            var network = new Lampa.Reguest();
            var userCode = '';
            var userToken = '';
            var modal = $('<div><div class="broadcast__text">' + escapeHtml(t('tv_filmix_modal_text')) + '</div><div class="broadcast__device selector" style="text-align: center">' + escapeHtml(t('tv_filmix_modal_wait')) + '...</div><br><div class="broadcast__scan"><div></div></div></div>');

            clearInterval(pingAuthTimer);

            Lampa.Modal.open({
                title: '',
                html: modal,
                onBack: function () {
                    Lampa.Modal.close();
                    Lampa.Controller.toggle('settings_component');
                    clearInterval(pingAuthTimer);
                    network.clear();
                },
                onSelect: function () {
                    if (!userCode) return;
                    Lampa.Utils.copyTextToClipboard(userCode, function () {
                        Lampa.Noty.show(t('tv_filmix_copy_ok'));
                    }, function () {
                        Lampa.Noty.show(t('tv_filmix_copy_fail'));
                    });
                }
            });

            pingAuthTimer = setInterval(function () {
                if (!userToken) return;
                requestApi(network, 'user_profile', devToken(userToken), function (json) {
                    if (json && json.user_data) {
                        Lampa.Modal.close();
                        clearInterval(pingAuthTimer);
                        Lampa.Storage.set('tv_filmix_token', userToken);
                        state.profileChecked = false;
                        fetchUserProfile(userToken, function (profile) {
                            if (onPaired) onPaired(userToken, profile);
                        });
                        Lampa.Controller.toggle('settings_component');
                    }
                }, function () {}, { timeout: 8000 });
            }, 2000);

            network.clear();
            requestApi(network, 'token_request', devToken(''), function (found) {
                if (found && found.status === 'ok') {
                    userToken = found.code;
                    userCode = found.user_code;
                    modal.find('.selector').text(userCode);
                } else {
                    Lampa.Noty.show(String(found || 'Error'));
                }
            }, function (a, c) {
                Lampa.Noty.show(network.errorDecode(a, c));
            }, { timeout: 10000, quiet: true });
        }

        function resetFilmixTemplates() {
            Lampa.Template.add('tv_fx_full', '<div class="online-prestige online-prestige--full selector">' +
                '<div class="online-prestige__img"><img alt=""><div class="online-prestige__loader"></div></div>' +
                '<div class="online-prestige__body">' +
                '<div class="online-prestige__head"><div class="online-prestige__title">{title}</div><div class="online-prestige__time">{time}</div></div>' +
                '<div class="online-prestige__timeline"></div>' +
                '<div class="online-prestige__footer"><div class="online-prestige__info">{info}</div><div class="online-prestige__quality">{quality}</div></div>' +
                '</div></div>');
            Lampa.Template.add('tv_fx_empty', '<div class="online-empty">' +
                '<div class="online-empty__title" style="font-size: 2em; margin-bottom: .9em;">#{tv_filmix_no_results}</div>' +
                '<div class="online-empty__templates">' +
                '<div class="online-empty-template"><div class="online-empty-template__ico"></div><div class="online-empty-template__body"></div></div>' +
                '<div class="online-empty-template"><div class="online-empty-template__ico"></div><div class="online-empty-template__body"></div></div>' +
                '<div class="online-empty-template"><div class="online-empty-template__ico"></div><div class="online-empty-template__body"></div></div>' +
                '</div></div>');
            Lampa.Template.add('tv_fx_rate', '<div class="online-prestige-rate">' +
                '<svg width="17" height="16" viewBox="0 0 17 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8.39409 0.192139L10.99 5.30994L16.7882 6.20387L12.5475 10.4277L13.5819 15.9311L8.39409 13.2425L3.20626 15.9311L4.24065 10.4277L0 6.20387L5.79819 5.30994L8.39409 0.192139Z" fill="#fff"></path></svg>' +
                '<span>{rate}</span></div>');
            Lampa.Template.add('tv_fx_folder', '<div class="online-prestige online-prestige--folder selector">' +
                '<div class="online-prestige__folder"><svg viewBox="0 0 128 112" fill="none" xmlns="http://www.w3.org/2000/svg"><rect y="20" width="128" height="92" rx="13" fill="white"></rect><path d="M29.9963 8H98.0037C96.0446 3.3021 91.4079 0 86 0H42C36.5921 0 31.9555 3.3021 29.9963 8Z" fill="white" fill-opacity="0.23"></path><rect x="11" y="8" width="106" height="76" rx="13" fill="white" fill-opacity="0.51"></rect></svg></div>' +
                '<div class="online-prestige__body">' +
                '<div class="online-prestige__head"><div class="online-prestige__title">{title}</div><div class="online-prestige__time">{time}</div></div>' +
                '<div class="online-prestige__footer"><div class="online-prestige__info">{info}</div></div>' +
                '</div></div>');
        }

        /**
         * Полноценная страница Filmix (поиск, уточнение названия, выбор сезонов, озвучек, серий)
         */
        function FilmixComponent(object) {
            var self = this;
            var network = new Lampa.Reguest();
            var scroll = new Lampa.Scroll({ mask: true, over: true });
            var files = new Lampa.Explorer(object);
            var filter = new Lampa.Filter(object);
            var last = false;
            var initialized = false;
            var images = [];
            var parsedPost = null;
            var waitSimilars = false;
            var selectedFilmixId = 0;
            var activeProvider = 'filmix';
            var choice = {
                season: 0,
                voice: 0,
                voice_name: '',
                movie_voice: -1,
                quality: 0
            };
            var filterItems = {
                season: [],
                voice: [],
                voiceSubtitles: [],
                qualityStats: []
            };

            function isCurrentFilmix() {
                return activeProvider === 'filmix';
            }

            function getAvailableProviders() {
                var list = (typeof OnlineProviders !== 'undefined' && OnlineProviders && OnlineProviders.getOrderedProviderIds)
                    ? OnlineProviders.getOrderedProviderIds(object.movie, true)
                    : ['filmix'];
                if (!list.length) list = ['filmix'];
                if (typeof BwaFallback !== 'undefined' && BwaFallback && BwaFallback.isInstalled() &&
                    (typeof OnlineProviders === 'undefined' || OnlineProviders.isProviderEnabled('bwa')) &&
                    list.indexOf('bwa') === -1) {
                    list.push('bwa');
                }
                return list;
            }

            function buildProviderSortItems() {
                var list = getAvailableProviders();
                var sortItems = [];
                for (var i = 0; i < list.length; i++) {
                    var pid = list[i];
                    var pName = (typeof OnlineProviders !== 'undefined' && OnlineProviders && OnlineProviders.getProviderName)
                        ? OnlineProviders.getProviderName(pid)
                        : (pid === 'bwa' ? 'BWA' : t('tv_filmix_name'));
                    var pDescr = t('tv_src_descr_' + pid);
                    var entry = {
                        title: escapeHtml(pName),
                        selected: pid === activeProvider,
                        providerId: pid
                    };
                    if (pDescr && pDescr !== 'tv_src_descr_' + pid) entry.subtitle = escapeHtml(pDescr);
                    sortItems.push(entry);
                }
                return sortItems;
            }

            function switchActiveProvider(newProviderId) {
                if (!newProviderId || newProviderId === activeProvider) return;
                activeProvider = newProviderId;
                parsedPost = null;
                choice.movie_voice = -1;
                if (object.movie && object.movie.id) {
                    saveChoice(object.movie.id, { provider: activeProvider });
                }
                updateProviderSortUI();
                self.search();
            }

            function updateProviderSortUI() {
                var sortItems = buildProviderSortItems();
                var activeLabel = (typeof OnlineProviders !== 'undefined' && OnlineProviders && OnlineProviders.getProviderName)
                    ? OnlineProviders.getProviderName(activeProvider)
                    : t('tv_filmix_name');

                filter.set('sort', sortItems);
                filter.chosen('sort', [activeLabel]);
                var $sortBtn = filter.render().find('.filter--sort');
                if ($sortBtn.length) {
                    var $span = $sortBtn.find('span').first();
                    if ($span.length) $span.text(t('tv_sources_btn_label'));
                }
            }

            function openOnlineSettingsMenu() {
                var activeLabel = (typeof OnlineProviders !== 'undefined' && OnlineProviders && OnlineProviders.getProviderName)
                    ? OnlineProviders.getProviderName(activeProvider)
                    : t('tv_filmix_name');
                var curQuery = (!isCurrentFilmix() && typeof OnlineProviders !== 'undefined' && OnlineProviders && OnlineProviders.getClarify(object.movie))
                    || object.search
                    || (object.movie && (object.movie.title || object.movie.name))
                    || '';

                var filterSubParts = [];
                if (filterItems.season.length && filterItems.season[choice.season]) {
                    filterSubParts.push(filterItems.season[choice.season]);
                }
                if (filterItems.voice.length) {
                    var isMov = parsedPost && !parsedPost.isSerial;
                    var vLbl = isMov
                        ? (choice.movie_voice >= 0 ? filterItems.voice[choice.movie_voice] : t('tv_filmix_all_voices'))
                        : filterItems.voice[choice.voice];
                    if (vLbl) filterSubParts.push(vLbl);
                }
                if (filterItems.qualityStats.length && choice.quality) {
                    filterSubParts.push(formatFilterQualityLabel(choice.quality));
                }

                var items = [
                    {
                        title: t('tv_online_menu_search'),
                        subtitle: escapeHtml(curQuery),
                        action: 'search'
                    },
                    {
                        title: t('tv_sources_btn_label'),
                        subtitle: escapeHtml(activeLabel),
                        action: 'sources'
                    },
                    {
                        title: Lampa.Lang.translate('title_filter'),
                        subtitle: escapeHtml(filterSubParts.join(' • ')),
                        action: 'filters'
                    }
                ];

                Lampa.Select.show({
                    title: t('tv_online_settings_title'),
                    items: items,
                    onBack: function () {
                        self.start();
                    },
                    onSelect: function (item) {
                        if (item.action === 'search') {
                            Lampa.Input.edit({
                                title: t('tv_online_menu_search'),
                                value: curQuery,
                                free: true,
                                nosave: true
                            }, function (newVal) {
                                var trimmed = String(newVal || '').trim();
                                if (trimmed && trimmed !== String(curQuery).trim()) {
                                    filter.onSearch(trimmed);
                                } else {
                                    self.start();
                                }
                            });
                            return;
                        }
                        if (item.action === 'sources') {
                            Lampa.Select.show({
                                title: t('tv_sources_btn_label'),
                                items: buildProviderSortItems(),
                                onBack: function () {
                                    openOnlineSettingsMenu();
                                },
                                onSelect: function (srcItem) {
                                    if (srcItem && srcItem.providerId && srcItem.providerId !== activeProvider) {
                                        switchActiveProvider(srcItem.providerId);
                                    } else {
                                        self.start();
                                    }
                                }
                            });
                            return;
                        }
                        if (item.action === 'filters') {
                            filter.show(Lampa.Lang.translate('title_filter'), 'filter');
                        }
                    }
                });
            }

            function hasQualityInStats(stats, qNum) {
                for (var i = 0; i < stats.length; i++) {
                    if (stats[i].quality === qNum) return true;
                }
                return false;
            }

            this.initialize = function () {
                filter.onSearch = function (value) {
                    if (!isCurrentFilmix() && typeof OnlineProviders !== 'undefined' && OnlineProviders && OnlineProviders.isBuiltIn(activeProvider)) {
                        OnlineProviders.setClarify(object.movie, value);
                        self.search();
                        return;
                    }
                    Lampa.Activity.replace({
                        search: value,
                        clarification: true,
                        provider: activeProvider
                    });
                };

                filter.onBack = function () {
                    self.start();
                };

                filter.onSelect = function (type, a, b) {
                    if (type === 'filter') {
                        if (a.reset) {
                            choice.season = 0;
                            choice.voice = 0;
                            choice.voice_name = '';
                            choice.movie_voice = -1;
                            choice.quality = 0;
                            saveChoice(object.movie.id, { season: 0, voice: 0, voice_name: '', quality: 0 });
                            renderParsed();
                        } else if (a.stype === 'season') {
                            choice.season = b.index;
                            saveChoice(object.movie.id, { season: choice.season });
                            var targetSeason = parsedPost && parsedPost.seasons && parsedPost.seasons[choice.season];
                            if (parsedPost && parsedPost.provider === 'bwa' && targetSeason && !targetSeason.bwaLoaded) {
                                self.activity.loader(true);
                                BwaFallback.loadSeason(object.movie, parsedPost, choice.season, network, function () {
                                    renderParsed();
                                    self.loading(false);
                                });
                            } else {
                                renderParsed();
                            }
                        } else if (a.stype === 'voice') {
                            if (parsedPost && !parsedPost.isSerial) {
                                choice.movie_voice = b.index;
                                renderParsed();
                            } else {
                                choice.voice = b.index;
                                choice.voice_name = filterItems.voice[b.index] || '';
                                saveChoice(object.movie.id, { voice: choice.voice, voice_name: choice.voice_name });
                                var curS = parsedPost && parsedPost.seasons && parsedPost.seasons[choice.season];
                                var chosenV = curS && curS.voices && curS.voices[choice.voice];
                                if (parsedPost && OnlineProviders.isBuiltIn(parsedPost.provider) && chosenV && chosenV.kodikMedia && !chosenV.kodikLoaded) {
                                    self.activity.loader(true);
                                    OnlineProviders.loadVoice(object.movie, parsedPost, choice.season, choice.voice, network, function () {
                                        renderParsed();
                                        self.loading(false);
                                    });
                                } else {
                                    renderParsed();
                                }
                            }
                        } else if (a.stype === 'quality') {
                            choice.quality = parseInt(b.quality, 10) || 0;
                            saveChoice(object.movie.id, { quality: choice.quality });
                            renderParsed();
                        }
                    } else if (type === 'sort') {
                        Lampa.Select.close();
                        if (a && a.providerId) switchActiveProvider(a.providerId);
                    }
                };

                if (filter.addButtonBack) filter.addButtonBack();
                files.appendFiles(scroll.render());
                files.appendHead(filter.render());
                scroll.body().addClass('torrent-list');
                scroll.minus(files.render().find('.explorer__files-head'));

                var saved = getChoice(object.movie.id);
                choice.season = saved.season || 0;
                choice.voice = saved.voice || 0;
                choice.voice_name = saved.voice_name || '';
                choice.movie_voice = -1;
                choice.quality = parseInt(saved.quality, 10) || 0;
                selectedFilmixId = saved.filmix_id || 0;

                var avail = getAvailableProviders();
                var initProv = object.provider || saved.provider || avail[0] || 'filmix';
                if (avail.indexOf(initProv) === -1) initProv = avail[0] || 'filmix';
                activeProvider = initProv;
                updateProviderSortUI();

                self.search();
            };

            this.create = function () {
                return this.render();
            };

            this.search = function () {
                this.activity.loader(true);
                waitSimilars = false;
                updateProviderSortUI();

                // Якщо обрано один із вбудованих клієнтських парсерів або резервний BWA
                if (!isCurrentFilmix()) {
                    network.clear();
                    self.reset();
                    filter.set('filter', []);
                    filter.chosen('filter', []);

                    var onExternalResolved = function (parsed) {
                        if (parsed) {
                            parsedPost = parsed;
                            waitSimilars = false;
                            renderParsed();
                            self.loading(false);
                        } else {
                            var pLabel = (typeof OnlineProviders !== 'undefined' && OnlineProviders.getProviderName)
                                ? OnlineProviders.getProviderName(activeProvider)
                                : activeProvider;
                            showEmpty(t('tv_sources_not_found_in').replace('{name}', pLabel));
                        }
                    };

                    if (activeProvider === 'bwa') {
                        if (typeof BwaFallback !== 'undefined' && BwaFallback && BwaFallback.isInstalled()) {
                            BwaFallback.resolveForMovie(object.movie, network, null, onExternalResolved);
                        } else {
                            onExternalResolved(null);
                        }
                        return;
                    }

                    if (typeof OnlineProviders !== 'undefined' && OnlineProviders && OnlineProviders.isBuiltIn(activeProvider)) {
                        OnlineProviders.resolveSingleProvider(activeProvider, object.movie, network, onExternalResolved);
                        return;
                    }
                }

                if (!object.clarification && selectedFilmixId) {
                    loadFilmixPost(selectedFilmixId);
                    return;
                }

                var queries = [];
                if (object.clarification) {
                    var manual = String(object.search || '').trim();
                    if (manual) {
                        queries.push(manual);
                        var strippedManual = stripEmbeddedYear(manual);
                        if (strippedManual) queries.push(strippedManual);
                    }
                } else {
                    queries = buildSearchQueries(object.movie, object.search || '');
                }

                if (!queries.length) {
                    showEmpty(t('tv_filmix_no_results'));
                    return;
                }

                network.clear();
                var fallbackList = [];
                var triedKeys = {};
                var altTried = false;
                var extraTitles = [];

                function enqueueList(arr) {
                    var added = [];
                    for (var i = 0; i < arr.length; i++) {
                        var q = String(arr[i] || '').replace(/\s+/g, ' ').trim();
                        if (!q) continue;
                        var key = q.toLowerCase();
                        if (triedKeys[key]) continue;
                        triedKeys[key] = true;
                        added.push(q);
                    }
                    return added;
                }

                var queue = enqueueList(queries);

                function finishNoMatch() {
                    if (fallbackList.length) {
                        waitSimilars = true;
                        drawSimilars(fallbackList);
                        self.loading(false);
                    } else {
                        showEmpty(t('tv_filmix_no_results'));
                    }
                }

                function tryStep(idx) {
                    if (idx >= queue.length) {
                        if (!object.clarification && !altTried && object.movie) {
                            altTried = true;
                            fetchAlternativeTitles(object.movie, function (alts) {
                                if (!alts || !alts.length) {
                                    finishNoMatch();
                                    return;
                                }
                                extraTitles = alts;
                                if (fallbackList.length) {
                                    var altHit = pickBestSearchMatch(fallbackList, object.movie, extraTitles);
                                    if (altHit) {
                                        selectedFilmixId = altHit.id;
                                        saveChoice(object.movie.id, { filmix_id: altHit.id });
                                        loadFilmixPost(altHit.id);
                                        return;
                                    }
                                }
                                var altQueries = [];
                                var year = parseInt(String(object.movie.release_date || object.movie.first_air_date || '0000').slice(0, 4), 10) || 0;
                                for (var a = 0; a < alts.length; a++) {
                                    altQueries.push(alts[a]);
                                    var strippedAlt = stripEmbeddedYear(alts[a]);
                                    if (strippedAlt) {
                                        if (year) altQueries.push(strippedAlt + ' ' + year);
                                        altQueries.push(strippedAlt);
                                    }
                                }
                                var more = enqueueList(altQueries);
                                if (!more.length) {
                                    finishNoMatch();
                                    return;
                                }
                                queue = queue.concat(more);
                                tryStep(idx);
                            });
                            return;
                        }
                        finishNoMatch();
                        return;
                    }

                    var queryParams = 'story=' + encodeURIComponent(queue[idx]) + '&' + devToken();
                    requestApi(network, 'search', queryParams, function (json) {
                        var list = Array.isArray(json) ? json : [];
                        if (list.length && !fallbackList.length) fallbackList = list;

                        if (!object.clarification) {
                            var match = pickBestSearchMatch(list, object.movie, extraTitles);
                            if (match) {
                                selectedFilmixId = match.id;
                                saveChoice(object.movie.id, { filmix_id: match.id });
                                loadFilmixPost(match.id);
                                return;
                            }
                            tryStep(idx + 1);
                            return;
                        }

                        if (list.length) {
                            waitSimilars = true;
                            drawSimilars(list);
                            self.loading(false);
                        } else {
                            tryStep(idx + 1);
                        }
                    }, function () {
                        tryStep(idx + 1);
                    }, { timeout: 10000 });
                }

                tryStep(0);
            };

            function loadFilmixPost(filmixId) {
                fetchPostById(filmixId, network, function (parsed, raw) {
                    if (parsed) {
                        parsedPost = parsed;
                        waitSimilars = false;
                        renderParsed();
                        self.loading(false);
                    } else if (raw && raw.id) {
                        showEmpty(t('tv_filmix_nostreams'));
                    } else {
                        showEmpty(t('tv_filmix_no_results'));
                    }
                });
            }

            function renderParsed() {
                if (!parsedPost) return;
                self.reset();

                filterItems = { season: [], voice: [], voiceSubtitles: [], qualityStats: [] };

                var postIsFilmix = !parsedPost.provider || parsedPost.provider === 'filmix';

                if (parsedPost.isSerial) {
                    for (var i = 0; i < parsedPost.seasons.length; i++) {
                        filterItems.season.push(parsedPost.seasons[i].label);
                    }
                    if (choice.season >= parsedPost.seasons.length) choice.season = 0;
                    var seasonObj = parsedPost.seasons[choice.season];
                    if (seasonObj) {
                        for (var v = 0; v < seasonObj.voices.length; v++) {
                            filterItems.voice.push(seasonObj.voices[v].name);
                            filterItems.voiceSubtitles.push(
                                postIsFilmix
                                    ? getVoiceQualitySummary(seasonObj.voices[v])
                                    : formatQualityBadge(seasonObj.voices[v].maxQuality)
                            );
                        }
                        var vm = findVoiceInSeason(seasonObj, choice.voice_name);
                        choice.voice = vm ? vm.index : 0;
                        choice.voice_name = vm ? vm.voice.name : '';
                        if (postIsFilmix && seasonObj.voices[choice.voice]) {
                            filterItems.qualityStats = collectQualityStats(seasonObj.voices[choice.voice].episodes);
                        }
                    }
                    if (choice.quality && filterItems.qualityStats.length && !hasQualityInStats(filterItems.qualityStats, choice.quality)) {
                        choice.quality = 0;
                    }
                    var serSave = {
                        provider: postIsFilmix ? 'filmix' : parsedPost.provider,
                        season: choice.season,
                        voice: choice.voice,
                        voice_name: choice.voice_name,
                        quality: choice.quality
                    };
                    if (postIsFilmix) serSave.filmix_id = parsedPost.id;
                    saveChoice(object.movie.id, serSave);
                    updateFilterUI();
                    if (seasonObj && seasonObj.voices[choice.voice]) {
                        drawSerialEpisodes(seasonObj, seasonObj.voices[choice.voice]);
                    } else {
                        showEmpty(t('tv_filmix_no_results'));
                    }
                } else {
                    if (choice.movie_voice >= parsedPost.movies.length) choice.movie_voice = -1;
                    if (parsedPost.movies.length > 1) {
                        for (var mvIdx = 0; mvIdx < parsedPost.movies.length; mvIdx++) {
                            filterItems.voice.push(parsedPost.movies[mvIdx].translation);
                            filterItems.voiceSubtitles.push(formatQualityBadge(parsedPost.movies[mvIdx].quality));
                        }
                    }
                    var activeMovies = (choice.movie_voice >= 0 && parsedPost.movies[choice.movie_voice])
                        ? [parsedPost.movies[choice.movie_voice]]
                        : parsedPost.movies;
                    if (postIsFilmix) {
                        filterItems.qualityStats = collectQualityStats(activeMovies);
                    }
                    if (choice.quality && filterItems.qualityStats.length && !hasQualityInStats(filterItems.qualityStats, choice.quality)) {
                        choice.quality = 0;
                    }
                    var movSave = { provider: postIsFilmix ? 'filmix' : parsedPost.provider, quality: choice.quality };
                    if (postIsFilmix) movSave.filmix_id = parsedPost.id;
                    saveChoice(object.movie.id, movSave);
                    updateFilterUI();
                    drawMovieVoices(activeMovies);
                }
            }

            function updateFilterUI() {
                var select = [{ title: Lampa.Lang.translate('torrent_parser_reset'), reset: true }];
                var chosen = [];
                var isMovieMode = parsedPost && !parsedPost.isSerial;

                if (filterItems.voice.length) {
                    var vSub = [];
                    var currentVoiceLabel = '';
                    if (isMovieMode) {
                        vSub.push({
                            title: escapeHtml(t('tv_filmix_all_voices')),
                            selected: choice.movie_voice < 0,
                            index: -1
                        });
                        for (var mi = 0; mi < filterItems.voice.length; mi++) {
                            var mItem = {
                                title: escapeHtml(filterItems.voice[mi]),
                                selected: choice.movie_voice === mi,
                                index: mi
                            };
                            if (filterItems.voiceSubtitles[mi]) mItem.subtitle = escapeHtml(filterItems.voiceSubtitles[mi]);
                            vSub.push(mItem);
                        }
                        currentVoiceLabel = choice.movie_voice >= 0
                            ? (filterItems.voice[choice.movie_voice] || '')
                            : t('tv_filmix_all_voices');
                    } else {
                        for (var i = 0; i < filterItems.voice.length; i++) {
                            var vItem = {
                                title: escapeHtml(filterItems.voice[i]),
                                selected: choice.voice === i,
                                index: i
                            };
                            if (filterItems.voiceSubtitles[i]) vItem.subtitle = escapeHtml(filterItems.voiceSubtitles[i]);
                            vSub.push(vItem);
                        }
                        currentVoiceLabel = filterItems.voice[choice.voice] || '';
                    }
                    select.push({
                        title: Lampa.Lang.translate('torrent_parser_voice'),
                        subtitle: escapeHtml(currentVoiceLabel),
                        items: vSub,
                        stype: 'voice'
                    });
                    if (!isMovieMode || choice.movie_voice >= 0) {
                        chosen.push(Lampa.Lang.translate('torrent_parser_voice') + ': ' + currentVoiceLabel);
                    }
                }

                if (filterItems.season.length) {
                    var sSub = [];
                    for (var s = 0; s < filterItems.season.length; s++) {
                        sSub.push({ title: escapeHtml(filterItems.season[s]), selected: choice.season === s, index: s });
                    }
                    select.push({
                        title: Lampa.Lang.translate('torrent_serial_season'),
                        subtitle: escapeHtml(filterItems.season[choice.season] || ''),
                        items: sSub,
                        stype: 'season'
                    });
                    chosen.push(Lampa.Lang.translate('torrent_serial_season') + ': ' + (filterItems.season[choice.season] || ''));
                }

                if (filterItems.qualityStats.length) {
                    var hasPartial = false;
                    for (var pCheck = 0; pCheck < filterItems.qualityStats.length; pCheck++) {
                        if (filterItems.qualityStats[pCheck].count < filterItems.qualityStats[pCheck].total) {
                            hasPartial = true;
                            break;
                        }
                    }

                    var qSub = [{
                        title: escapeHtml(t('tv_filmix_quality_auto')),
                        selected: !choice.quality,
                        quality: 0
                    }];
                    for (var qi = 0; qi < filterItems.qualityStats.length; qi++) {
                        var st = filterItems.qualityStats[qi];
                        var qEntry = {
                            title: escapeHtml(formatFilterQualityLabel(st.quality)),
                            selected: choice.quality === st.quality,
                            quality: st.quality
                        };
                        if (hasPartial && st.total > 1) {
                            if (st.count < st.total) {
                                qEntry.subtitle = escapeHtml(
                                    st.count + ' ' + t('tv_filmix_of') + ' ' + st.total + ' ' +
                                    (isMovieMode ? t('tv_filmix_voices_short') : t('tv_filmix_episodes_short'))
                                );
                            } else if (!isMovieMode) {
                                qEntry.subtitle = escapeHtml(t('tv_filmix_all_episodes'));
                            }
                        }
                        qSub.push(qEntry);
                    }
                    select.push({
                        title: t('tv_filmix_quality'),
                        subtitle: escapeHtml(formatFilterQualityLabel(choice.quality)),
                        items: qSub,
                        stype: 'quality'
                    });
                    chosen.push(t('tv_filmix_quality') + ': ' + formatFilterQualityLabel(choice.quality));
                }

                filter.set('filter', select);
                filter.chosen('filter', chosen);
            }

            var fxTmdbCache = {};

            function fetchTmdbSeason(seasonNum, cb) {
                var preferGroups = !!(parsedPost && parsedPost.seasons && parsedPost.seasons.length > 1 && (object.movie.number_of_seasons || 0) <= 1);
                fetchTmdbSeasonEpisodes(object.movie, seasonNum, preferGroups, network, fxTmdbCache, cb);
            }

            function drawSerialEpisodes(seasonObj, voiceObj) {
                fetchTmdbSeason(seasonObj.num, function (tmdbEpisodes) {
                    var tmdbMap = {};
                    for (var tIdx = 0; tIdx < tmdbEpisodes.length; tIdx++) {
                        tmdbMap[tmdbEpisodes[tIdx].episode_number] = tmdbEpisodes[tIdx];
                    }

                    var savedChoice = getChoice(object.movie.id);
                    var fully = window.innerWidth > 480;
                    var scrollToEl = false;
                    var scrollToMark = false;

                    voiceObj.episodes.forEach(function (ep, index) {
                        var tmdbEp = tmdbMap[ep.episode] || null;
                        var info = [];
                        if (tmdbEp && tmdbEp.vote_average) {
                            info.push(Lampa.Template.get('tv_fx_rate', { rate: parseFloat(tmdbEp.vote_average + '').toFixed(1) }, true));
                        }
                        if (tmdbEp && tmdbEp.air_date && fully) {
                            info.push(Lampa.Utils.parseTime(tmdbEp.air_date).full);
                        }
                        info.push(escapeHtml(voiceObj.name));

                        var timeline = getEpisodeTimeline(object.movie, ep.season, ep.episode);
                        var epTitle = tmdbEp && tmdbEp.name
                            ? tmdbEp.name
                            : (t('tv_episode_short') + ' ' + ep.episode);

                        var isPostFilmix = !parsedPost || !parsedPost.provider || parsedPost.provider === 'filmix';
                        var epQualityNum = isPostFilmix
                            ? resolveEffectiveQualityNum(ep.quality, ep.qualities, choice.quality)
                            : (parseInt(ep.quality, 10) || 0);
                        var html = Lampa.Template.get('tv_fx_full', {
                            title: escapeHtml(epTitle),
                            time: Lampa.Utils.secondsToTime(((tmdbEp && tmdbEp.runtime) || object.movie.runtime || 0) * 60, true),
                            info: info.map(function (x) { return '<span>' + x + '</span>'; }).join('<span class="online-prestige-split">●</span>'),
                            quality: formatQualityBadge(epQualityNum)
                        });

                        var loader = html.find('.online-prestige__loader');
                        var image = html.find('.online-prestige__img');
                        var img = html.find('img')[0];

                        if (savedChoice.episodes_view[ep.season] === ep.episode) scrollToEl = html;

                        if (tmdbEp && tmdbEp.still_path) {
                            img.onerror = function () { img.src = './img/img_broken.svg'; };
                            img.onload = function () {
                                image.addClass('online-prestige__img--loaded');
                                loader.remove();
                                image.append('<div class="online-prestige__episode-number">' + ('0' + ep.episode).slice(-2) + '</div>');
                            };
                            img.src = Lampa.TMDB.image('t/p/w300' + tmdbEp.still_path);
                            images.push(img);
                        } else {
                            loader.remove();
                            image.append('<div class="online-prestige__episode-number">' + ('0' + ep.episode).slice(-2) + '</div>');
                        }

                        html.find('.online-prestige__timeline').append(Lampa.Timeline.render(timeline));

                        if (isEpisodeMarked(object.movie, ep.season, ep.episode, voiceObj.name)) {
                            scrollToMark = html;
                            image.append('<div class="online-prestige__viewed">' + Lampa.Template.get('icon_viewed', {}, true) + '</div>');
                        }

                        function launchEp(opts) {
                            var afterMark = function () {
                                if (!image.find('.online-prestige__viewed').length) {
                                    image.append('<div class="online-prestige__viewed">' + Lampa.Template.get('icon_viewed', {}, true) + '</div>');
                                }
                            };
                            if (parsedPost && parsedPost.provider === 'bwa') {
                                BwaFallback.playEpisode(object.movie, parsedPost, voiceObj, index, tmdbMap, afterMark, opts || null);
                            } else if (parsedPost && typeof OnlineProviders !== 'undefined' && OnlineProviders.isBuiltIn(parsedPost.provider)) {
                                OnlineProviders.playEpisode(object.movie, parsedPost, voiceObj, index, tmdbMap, afterMark, opts || null);
                            } else {
                                playEpisode(object.movie, voiceObj, index, tmdbMap, afterMark, opts || null);
                            }
                        }

                        html.on('hover:enter', function () {
                            launchEp(null);
                        }).on('hover:focus', function (e) {
                            last = e.target;
                            scroll.update($(e.target), true);
                        });

                        attachItemContextMenu(html, {
                            season: ep.season,
                            episode: ep.episode,
                            voiceName: voiceObj.name,
                            lastEpisode: voiceObj.episodes[voiceObj.episodes.length - 1].episode,
                            timeline: timeline,
                            qualities: isPostFilmix
                                ? getAvailableQualitiesList(ep.quality, ep.qualities)
                                : (Array.isArray(ep.qualities) && ep.qualities.length > 1 ? ep.qualities.slice() : []),
                            selectedQuality: epQualityNum,
                            onSelectQuality: function (pickedQ) {
                                launchEp({ quality: pickedQ });
                            },
                            getExtra: function () {
                                return isPostFilmix
                                    ? buildQualityMap(ep.file, ep.quality, ep.qualities, choice.quality)
                                    : (ep.file ? { file: ep.file, quality: ep.qualitiesMap || null } : null);
                            },
                            mark: function () {
                                markEpisodeWatched(object.movie, ep.season, ep.episode, voiceObj.name);
                                if (!image.find('.online-prestige__viewed').length) {
                                    image.append('<div class="online-prestige__viewed">' + Lampa.Template.get('icon_viewed', {}, true) + '</div>');
                                }
                            },
                            unmark: function () {
                                unmarkEpisodeWatched(object.movie, ep.season, ep.episode, voiceObj.name);
                                image.find('.online-prestige__viewed').remove();
                            },
                            clearAllMarks: function () {
                                voiceObj.episodes.forEach(function (x) {
                                    unmarkEpisodeWatched(object.movie, x.season, x.episode, voiceObj.name);
                                });
                                scroll.render().find('.online-prestige__viewed').remove();
                            },
                            clearAllTime: function () {
                                voiceObj.episodes.forEach(function (x) {
                                    var tl = getEpisodeTimeline(object.movie, x.season, x.episode);
                                    tl.percent = 0; tl.time = 0; tl.duration = 0;
                                    Lampa.Timeline.update(tl);
                                });
                            }
                        });

                        scroll.append(html);
                    });

                    // Невышедшие серии из TMDB
                    if (tmdbEpisodes.length > voiceObj.episodes.length) {
                        var maxEp = voiceObj.episodes.length ? voiceObj.episodes[voiceObj.episodes.length - 1].episode : 0;
                        tmdbEpisodes.forEach(function (tmdbEp) {
                            if (tmdbEp.episode_number <= maxEp) return;
                            var day = formatDaysLeft(tmdbEp.air_date);
                            var info = [];
                            if (tmdbEp.air_date) info.push(Lampa.Utils.parseTime(tmdbEp.air_date).full);
                            var html = Lampa.Template.get('tv_fx_full', {
                                title: escapeHtml(tmdbEp.name || (t('tv_episode_short') + ' ' + tmdbEp.episode_number)),
                                time: Lampa.Utils.secondsToTime((tmdbEp.runtime || object.movie.runtime || 0) * 60, true),
                                info: info.map(function (x) { return '<span>' + x + '</span>'; }).join('<span class="online-prestige-split">●</span>'),
                                quality: (day && day > 0) ? (t('tv_days_left') + ': ' + day) : ''
                            });
                            var loader = html.find('.online-prestige__loader');
                            var image = html.find('.online-prestige__img');
                            var img = html.find('img')[0];
                            if (tmdbEp.still_path) {
                                img.onload = function () {
                                    image.addClass('online-prestige__img--loaded');
                                    loader.remove();
                                    image.append('<div class="online-prestige__episode-number">' + ('0' + tmdbEp.episode_number).slice(-2) + '</div>');
                                };
                                img.src = Lampa.TMDB.image('t/p/w300' + tmdbEp.still_path);
                                images.push(img);
                            } else {
                                loader.remove();
                                image.append('<div class="online-prestige__episode-number">' + ('0' + tmdbEp.episode_number).slice(-2) + '</div>');
                            }
                            html.on('hover:focus', function (e) {
                                last = e.target;
                                scroll.update($(e.target), true);
                            });
                            scroll.append(html);
                        });
                    }

                    if (scrollToEl) last = scrollToEl[0];
                    else if (scrollToMark) last = scrollToMark[0];
                    Lampa.Controller.enable('content');
                    self.loading(false);
                });
            }

            function drawMovieVoices(moviesList) {
                var savedChoice = getChoice(object.movie.id);
                var fully = window.innerWidth > 480;
                var scrollToEl = false;
                var timeline = Lampa.Timeline.view(makeMovieTimelineHash(object.movie));

                moviesList.forEach(function (mv) {
                    var info = [];
                    if (object.movie.release_date && fully) info.push(Lampa.Utils.parseTime(object.movie.release_date).full);
                    if (object.movie.tagline) info.push(escapeHtml(object.movie.tagline));

                    var isMovFilmix = !parsedPost || !parsedPost.provider || parsedPost.provider === 'filmix';
                    var mvQualityNum = isMovFilmix
                        ? resolveEffectiveQualityNum(mv.quality, mv.qualities, choice.quality)
                        : (parseInt(mv.quality, 10) || 0);
                    var html = Lampa.Template.get('tv_fx_full', {
                        title: escapeHtml(mv.translation),
                        time: Lampa.Utils.secondsToTime((object.movie.runtime || 0) * 60, true),
                        info: info.map(function (x) { return '<span>' + x + '</span>'; }).join('<span class="online-prestige-split">●</span>'),
                        quality: formatQualityBadge(mvQualityNum)
                    });

                    var loader = html.find('.online-prestige__loader');
                    var image = html.find('.online-prestige__img');
                    var img = html.find('img')[0];

                    if (savedChoice.movie_voice_name && savedChoice.movie_voice_name === mv.translation) {
                        scrollToEl = html;
                    }

                    if (object.movie.backdrop_path) {
                        img.onerror = function () { img.src = './img/img_broken.svg'; };
                        img.onload = function () {
                            image.addClass('online-prestige__img--loaded');
                            loader.remove();
                        };
                        img.src = Lampa.TMDB.image('t/p/w300' + object.movie.backdrop_path);
                        images.push(img);
                    } else {
                        loader.remove();
                    }

                    html.find('.online-prestige__timeline').append(Lampa.Timeline.render(timeline));

                    function launchMovieVoice(forcedQ) {
                        if (parsedPost && parsedPost.provider === 'bwa') {
                            BwaFallback.playMovie(object.movie, parsedPost, mv, forcedQ ? { quality: forcedQ } : null);
                            return;
                        }
                        if (parsedPost && typeof OnlineProviders !== 'undefined' && OnlineProviders.isBuiltIn(parsedPost.provider)) {
                            OnlineProviders.playMovie(object.movie, parsedPost, mv, forcedQ ? { quality: forcedQ } : null);
                            return;
                        }
                        var extra = buildQualityMap(mv.file, mv.quality, mv.qualities, forcedQ);
                        if (!extra.file) {
                            Lampa.Noty.show(t('tv_filmix_nolink'));
                            return;
                        }
                        resolveWorkingQualityExtra(extra, forcedQ, function (resolvedExtra, fb) {
                            if (fb && fb.requested && fb.actual && fb.requested !== fb.actual) {
                                Lampa.Noty.show(
                                    formatFilterQualityLabel(fb.requested) + ' ' +
                                    t('tv_filmix_quality_fallback') + ' ' +
                                    formatFilterQualityLabel(fb.actual)
                                );
                            }
                            var finalExtra = resolvedExtra || extra;
                            if (object.movie.id) Lampa.Favorite.add('history', object.movie, 100);
                            saveChoice(object.movie.id, { provider: 'filmix', filmix_id: parsedPost.id, movie_voice_name: mv.translation, quality: choice.quality });

                            var playObj = {
                                title: (object.movie.title || object.movie.name || '') + ' (' + mv.translation + ')',
                                url: finalExtra.file,
                                quality: finalExtra.quality,
                                timeline: timeline,
                                card: object.movie
                            };
                            Lampa.Player.play(playObj);
                            Lampa.Player.playlist([playObj]);
                        }, null, {
                            altOrigins: Array.isArray(mv.altOrigins) ? mv.altOrigins : (parsedPost && parsedPost.cdnOrigins ? parsedPost.cdnOrigins : []),
                            originCacheKeyPrefix: (parsedPost ? parsedPost.id : '') + ':' + (mv.translation || '') + ':m'
                        });
                    }

                    html.on('hover:enter', function () {
                        launchMovieVoice(choice.quality);
                    }).on('hover:focus', function (e) {
                        last = e.target;
                        scroll.update($(e.target), true);
                    });

                    attachItemContextMenu(html, {
                        timeline: timeline,
                        qualities: isMovFilmix
                            ? getAvailableQualitiesList(mv.quality, mv.qualities)
                            : (Array.isArray(mv.qualities) && mv.qualities.length > 1 ? mv.qualities.slice() : []),
                        selectedQuality: mvQualityNum,
                        onSelectQuality: function (pickedQ) {
                            launchMovieVoice(pickedQ);
                        },
                        getExtra: function () {
                            return isMovFilmix
                                ? buildQualityMap(mv.file, mv.quality, mv.qualities, choice.quality)
                                : (mv.file ? { file: mv.file, quality: mv.qualitiesMap || null } : null);
                        }
                    });

                    scroll.append(html);
                });

                if (scrollToEl) last = scrollToEl[0];
                Lampa.Controller.enable('content');
            }

            function drawSimilars(json) {
                self.reset();
                json.forEach(function (elem) {
                    var info = [];
                    var year = String(elem.start_date || elem.year || '').slice(0, 4);
                    if (year) info.push(year);
                    if (elem.countries && elem.countries.length) info.push(escapeHtml(elem.countries.join(', ')));
                    if (elem.categories && elem.categories.length) info.push(escapeHtml(elem.categories.slice(0, 4).join(', ')));

                    var name = elem.title || elem.ru_title || elem.en_title || '';
                    var orig = elem.original_title || elem.orig_title || '';
                    var fullTitle = name + (orig && orig !== name ? ' / ' + orig : '');

                    var item = Lampa.Template.get('tv_fx_folder', {
                        title: escapeHtml(fullTitle),
                        time: escapeHtml(elem.filmLength || ''),
                        info: info.join('<span class="online-prestige-split">●</span>')
                    });

                    item.on('hover:enter', function () {
                        self.activity.loader(true);
                        self.reset();
                        selectedFilmixId = elem.id;
                        saveChoice(object.movie.id, { filmix_id: elem.id });
                        loadFilmixPost(elem.id);
                    }).on('hover:focus', function (e) {
                        last = e.target;
                        scroll.update($(e.target), true);
                    });

                    scroll.append(item);
                });
            }

            function attachItemContextMenu(html, cfg) {
                html.on('hover:long', function () {
                    var enabled = Lampa.Controller.enabled().name;
                    var extra = cfg.getExtra ? cfg.getExtra() : null;
                    var menu = [];

                    if (Lampa.Platform.is('webos')) menu.push({ title: Lampa.Lang.translate('player_lauch') + ' - WebOS', player: 'webos' });
                    if (Lampa.Platform.is('android')) menu.push({ title: Lampa.Lang.translate('player_lauch') + ' - Android', player: 'android' });
                    menu.push({ title: Lampa.Lang.translate('player_lauch') + ' - Lampa', player: 'lampa' });
                    if (cfg.qualities && cfg.qualities.length > 1 && cfg.onSelectQuality) {
                        menu.push({
                            title: t('tv_filmix_select_quality'),
                            subtitle: escapeHtml(formatFilterQualityLabel(cfg.selectedQuality || cfg.qualities[0])),
                            selectquality: true
                        });
                    }
                    menu.push({ title: t('tv_filmix_video'), separator: true });

                    if (cfg.mark) menu.push({ title: Lampa.Lang.translate('torrent_parser_label_title'), mark: true });
                    if (cfg.unmark) menu.push({ title: Lampa.Lang.translate('torrent_parser_label_cancel_title'), unmark: true });
                    if (cfg.timeline) menu.push({ title: Lampa.Lang.translate('time_reset'), timeclear: true });
                    if (extra && extra.file) menu.push({ title: Lampa.Lang.translate('copy_link'), copylink: true });

                    if (cfg.clearAllMarks || cfg.clearAllTime || (Lampa.Account.logged() && cfg.season && cfg.voiceName)) {
                        menu.push({ title: Lampa.Lang.translate('more'), separator: true });
                        if (Lampa.Account.logged() && cfg.season && cfg.voiceName) {
                            menu.push({ title: t('tv_filmix_voice_subscribe'), subscribe: true });
                        }
                        if (cfg.clearAllMarks) menu.push({ title: t('tv_filmix_clear_marks'), clearallmark: true });
                        if (cfg.clearAllTime) menu.push({ title: t('tv_filmix_clear_timecodes'), timeclearall: true });
                    }

                    Lampa.Select.show({
                        title: Lampa.Lang.translate('title_action'),
                        items: menu,
                        onBack: function () { Lampa.Controller.toggle(enabled); },
                        onSelect: function (a) {
                            if (a.mark && cfg.mark) cfg.mark();
                            if (a.unmark && cfg.unmark) cfg.unmark();
                            if (a.timeclear && cfg.timeline) {
                                cfg.timeline.percent = 0; cfg.timeline.time = 0; cfg.timeline.duration = 0;
                                Lampa.Timeline.update(cfg.timeline);
                            }
                            if (a.clearallmark && cfg.clearAllMarks) cfg.clearAllMarks();
                            if (a.timeclearall && cfg.clearAllTime) cfg.clearAllTime();

                            Lampa.Controller.toggle(enabled);

                            if (a.player) {
                                Lampa.Player.runas(a.player);
                                html.trigger('hover:enter');
                            }
                            if (a.selectquality && cfg.qualities && cfg.onSelectQuality) {
                                var qMenu = [];
                                for (var sq = 0; sq < cfg.qualities.length; sq++) {
                                    qMenu.push({
                                        title: escapeHtml(formatFilterQualityLabel(cfg.qualities[sq])),
                                        selected: cfg.selectedQuality === cfg.qualities[sq],
                                        quality: cfg.qualities[sq]
                                    });
                                }
                                Lampa.Select.show({
                                    title: t('tv_filmix_quality'),
                                    items: qMenu,
                                    onBack: function () { Lampa.Controller.toggle(enabled); },
                                    onSelect: function (b) {
                                        Lampa.Controller.toggle(enabled);
                                        cfg.onSelectQuality(b.quality);
                                    }
                                });
                            }
                            if (a.copylink && extra) {
                                var copyMap = extra.allQualities || extra.quality;
                                if (copyMap) {
                                    var qual = [];
                                    for (var qKey in copyMap) {
                                        qual.push({ title: qKey, file: copyMap[qKey] });
                                    }
                                    Lampa.Select.show({
                                        title: Lampa.Lang.translate('settings_server_links'),
                                        items: qual,
                                        onBack: function () { Lampa.Controller.toggle(enabled); },
                                        onSelect: function (b) {
                                            Lampa.Utils.copyTextToClipboard(b.file, function () {
                                                Lampa.Noty.show(t('tv_filmix_copy_ok'));
                                            }, function () {
                                                Lampa.Noty.show(t('tv_filmix_copy_fail'));
                                            });
                                            Lampa.Controller.toggle(enabled);
                                        }
                                    });
                                } else {
                                    Lampa.Utils.copyTextToClipboard(extra.file, function () {
                                        Lampa.Noty.show(t('tv_filmix_copy_ok'));
                                    }, function () {
                                        Lampa.Noty.show(t('tv_filmix_copy_fail'));
                                    });
                                }
                            }
                            if (a.subscribe && Lampa.Account.subscribeToTranslation) {
                                Lampa.Account.subscribeToTranslation({
                                    card: object.movie,
                                    season: cfg.season,
                                    episode: cfg.lastEpisode || cfg.episode,
                                    voice: cfg.voiceName
                                }, function () {
                                    Lampa.Noty.show(t('tv_filmix_voice_ok'));
                                }, function () {
                                    Lampa.Noty.show(t('tv_filmix_voice_err'));
                                });
                            }
                        }
                    });
                }).on('hover:focus', function () {
                    if (Lampa.Helper) Lampa.Helper.show('online_file', t('tv_filmix_helper'), html);
                });
            }

            function showEmpty(msg) {
                self.reset();
                var html = Lampa.Template.get('tv_fx_empty', {});
                if (msg) html.find('.online-empty__title').text(msg);
                scroll.append(html);
                self.loading(false);
            }

            this.clearImages = function () {
                for (var i = 0; i < images.length; i++) {
                    images[i].onerror = null;
                    images[i].onload = null;
                    images[i].src = '';
                }
                images = [];
            };

            this.reset = function () {
                last = false;
                network.clear();
                this.clearImages();
                scroll.render().find('.empty').remove();
                scroll.clear();
            };

            this.loading = function (status) {
                if (status) this.activity.loader(true);
                else {
                    this.activity.loader(false);
                    this.activity.toggle();
                }
            };

            this.start = function () {
                if (Lampa.Activity.active().activity !== this.activity) return;
                if (!initialized) {
                    initialized = true;
                    this.initialize();
                }
                Lampa.Background.immediately(Lampa.Utils.cardImgBackgroundBlur(object.movie));
                Lampa.Controller.add('content', {
                    toggle: function () {
                        Lampa.Controller.collectionSet(scroll.render(), files.render());
                        Lampa.Controller.collectionFocus(last || false, scroll.render());
                    },
                    up: function () {
                        if (Navigator.canmove('up')) Navigator.move('up');
                        else Lampa.Controller.toggle('head');
                    },
                    down: function () {
                        Navigator.move('down');
                    },
                    right: function () {
                        if (Navigator.canmove('right')) Navigator.move('right');
                        else openOnlineSettingsMenu();
                    },
                    left: function () {
                        if (Navigator.canmove('left')) Navigator.move('left');
                        else Lampa.Controller.toggle('menu');
                    },
                    back: this.back
                });
                Lampa.Controller.toggle('content');
            };

            this.render = function () {
                return files.render();
            };

            this.back = function () {
                Lampa.Activity.backward();
            };

            this.pause = function () {};
            this.stop = function () {};

            this.destroy = function () {
                network.clear();
                this.clearImages();
                files.destroy();
                scroll.destroy();
                clearInterval(pingAuthTimer);
            };
        }

        var CUB_SYNC_KEY = 'tv_filmix_cub_sync';
        var applyingCubSync = false;
        var cubSyncInitialized = false;

        function isCubSyncEnabled() {
            return getBoolSetting('tv_filmix_cub_sync_enabled', true);
        }

        function pushCubSync(allowClear) {
            if (!isCubSyncEnabled() || applyingCubSync) return;
            try {
                var tok = String(getToken() || '').trim();
                var store = Lampa.Storage.get(CUB_SYNC_KEY, {});
                if (!store || typeof store !== 'object' || Array.isArray(store)) store = {};

                if (tok) {
                    var uid = String(getUid() || '').trim();
                    var rawProxy = String(Lampa.Storage.value('tv_filmix_proxy', '') || '').trim();
                    var next = {
                        token: tok,
                        dev_id: uid
                    };
                    if (rawProxy && rawProxy !== DEFAULT_PROXY) {
                        next.proxy = rawProxy;
                    }
                    if (store.token === next.token && store.dev_id === next.dev_id && (store.proxy || '') === (next.proxy || '')) {
                        return;
                    }
                    Lampa.Storage.set(CUB_SYNC_KEY, next);
                } else if (allowClear) {
                    if (typeof Lampa.Storage.remove === 'function') {
                        Lampa.Storage.remove(CUB_SYNC_KEY, 'token');
                    }
                    if (store.token) {
                        var cleaned = {};
                        for (var k in store) {
                            if (Object.prototype.hasOwnProperty.call(store, k) && k !== 'token') {
                                cleaned[k] = store[k];
                            }
                        }
                        Lampa.Storage.set(CUB_SYNC_KEY, cleaned);
                    }
                }
            } catch (e) {}
        }

        function pullCubSync(remoteObj) {
            if (!isCubSyncEnabled() || applyingCubSync) return false;
            try {
                var data = (remoteObj && typeof remoteObj === 'object' && !Array.isArray(remoteObj))
                    ? remoteObj
                    : Lampa.Storage.get(CUB_SYNC_KEY, {});
                if (!data || typeof data !== 'object') return false;

                var remoteToken = String(data.token || '').trim();
                var remoteDevId = String(data.dev_id || '').trim();
                var remoteProxy = String(data.proxy || '').trim();
                if (!remoteToken) return false;

                var curToken = String(Lampa.Storage.value('tv_filmix_token', '') || '').trim();
                var curUid = String(Lampa.Storage.value('tv_filmix_uid', '') || '').trim();
                var curProxy = String(Lampa.Storage.value('tv_filmix_proxy', '') || '').trim();

                var tokenChanged = remoteToken !== curToken;
                var uidChanged = !!(remoteDevId && remoteDevId !== curUid);
                var proxyChanged = !!(remoteProxy && (!curProxy || curProxy === DEFAULT_PROXY) && remoteProxy !== curProxy);

                if (!tokenChanged && !uidChanged && !proxyChanged) return false;

                applyingCubSync = true;
                try {
                    if (uidChanged) Lampa.Storage.set('tv_filmix_uid', remoteDevId);
                    if (proxyChanged) Lampa.Storage.set('tv_filmix_proxy', remoteProxy);
                    if (tokenChanged) Lampa.Storage.set('tv_filmix_token', remoteToken);
                } finally {
                    applyingCubSync = false;
                }

                resetCache();
                markSettingsDirty();
                try {
                    $('[data-name="tv_filmix_token"] .settings-param__value').text(remoteToken);
                    if (proxyChanged) $('[data-name="tv_filmix_proxy"] .settings-param__value').text(remoteProxy);
                } catch (domErr) {}
                fetchUserProfile(remoteToken, null, function () {});
                return true;
            } catch (e) {}
            return false;
        }

        function initCubSync() {
            if (cubSyncInitialized) return;
            cubSyncInitialized = true;

            if (Lampa.Manifest && Lampa.Manifest.app_digital >= 177 && Lampa.Storage.sync) {
                try { Lampa.Storage.sync(CUB_SYNC_KEY, 'object_string'); } catch (e) {}
            }

            if (isCubSyncEnabled()) {
                var localTok = String(getToken() || '').trim();
                if (localTok) pushCubSync(false);
                else pullCubSync();
            }

            Lampa.Listener.follow('worker_storage', function (ev) {
                if (ev && ev.name === CUB_SYNC_KEY) {
                    pullCubSync(ev.to || ev.from);
                }
            });

            Lampa.Storage.listener.follow('change', function (ev) {
                if (!ev || !ev.name) return;
                if (ev.name === CUB_SYNC_KEY) {
                    pullCubSync(ev.value);
                }
            });
        }

        function resetCache() {
            postCache = {};
            searchCache = {};
            urlProbeCache = {};
            discoveredOriginMap = {};
            state.profileChecked = false;
        }

        return {
            getToken: getToken,
            getProxy: getProxy,
            fetchUserProfile: fetchUserProfile,
            renderProfileBox: renderProfileBox,
            startDevicePairing: startDevicePairing,
            resolveForMovie: resolveForMovie,
            findResumeTarget: findResumeTarget,
            findVoiceInSeason: findVoiceInSeason,
            getChoice: getChoice,
            saveChoice: saveChoice,
            playEpisode: playEpisode,
            playMovie: playMovie,
            buildQualityMap: buildQualityMap,
            getAvailableQualitiesList: getAvailableQualitiesList,
            resolveEffectiveQualityNum: resolveEffectiveQualityNum,
            formatFilterQualityLabel: formatFilterQualityLabel,
            getVoiceQualitySummary: getVoiceQualitySummary,
            hasMixedEpisodeQualities: hasMixedEpisodeQualities,
            markEpisodeWatched: markEpisodeWatched,
            unmarkEpisodeWatched: unmarkEpisodeWatched,
            isEpisodeMarked: isEpisodeMarked,
            openFilmixPage: openFilmixPage,
            resetFilmixTemplates: resetFilmixTemplates,
            FilmixComponent: FilmixComponent,
            resetCache: resetCache,
            initCubSync: initCubSync,
            pushCubSync: pushCubSync,
            pullCubSync: pullCubSync
        };
    })();

    /* ------------------------------------------------------------------ *
     * Резервный провайдер BWA (bwa_online): перебор всех включённых источников
     * ------------------------------------------------------------------ */

    var BwaFallback = (function () {
        var BWA_COMPONENT = 'bwa_online';
        var DEFAULT_SERVER = 'https://api.bwa.ad';
        var ANIME_BALANSERS = ['animevost', 'anilibria', 'animedia', 'animego', 'animelib', 'kodik', 'animebesst', 'moonanime'];
        var epStreamCache = {};

        function isInstalled() {
            try {
                if (window.bwa_plugin) return true;
                if (Lampa.Component && typeof Lampa.Component.get === 'function' && Lampa.Component.get(BWA_COMPONENT)) return true;
            } catch (e) {}
            return false;
        }

        function getServerBase() {
            var srv = Lampa.Storage.value('bwa_server', '');
            if (srv && /^https?:\/\//i.test(srv)) {
                return srv.replace(/\/+$/, '');
            }
            var cached = Lampa.Storage.get('bwa_node_cache', null);
            if (cached) {
                var cUrl = typeof cached === 'string' ? cached : (cached.url || cached.host || cached.server || '');
                if (cUrl && /^https?:\/\//i.test(cUrl)) return cUrl.replace(/\/+$/, '');
            }
            return DEFAULT_SERVER;
        }

        function getUid() {
            var uid = Lampa.Storage.value('bwa_uid', '');
            if (!uid) uid = Lampa.Utils.uid(16);
            return uid;
        }

        function getHiddenMap() {
            var raw = Lampa.Storage.get('bwa_sources_hidden', []);
            var map = {};
            if (Array.isArray(raw)) {
                for (var i = 0; i < raw.length; i++) {
                    if (raw[i]) map[String(raw[i]).toLowerCase()] = true;
                }
            } else if (raw && typeof raw === 'object') {
                for (var k in raw) {
                    if (raw[k]) map[String(k).toLowerCase()] = true;
                }
            }
            return map;
        }

        function parseQualityNum(q) {
            var str = String(q || '');
            if (/4k|2160|uhd/i.test(str)) return 2160;
            var num = parseInt(str.replace(/[^\d]/g, ''), 10);
            return num > 0 ? num : 720;
        }

        function buildQuery(movie, extra) {
            var serial = isSerialMovie(movie);
            var clarifyMap = Lampa.Storage.get('bwa_clarify', {}) || {};
            var clarify = clarifyMap[(serial ? 's:' : 'm:') + movie.id] || '';
            var title = clarify || movie.title || movie.name || '';
            var orig = movie.original_title || movie.original_name || title;
            var year = String(movie.release_date || movie.first_air_date || '0000').slice(0, 4);

            var q = [
                'id=' + encodeURIComponent(movie.id || ''),
                'tmdb_id=' + encodeURIComponent(movie.id || ''),
                'title=' + encodeURIComponent(title),
                'original_title=' + encodeURIComponent(orig),
                'serial=' + (serial ? 1 : 0),
                'year=' + encodeURIComponent(year),
                'uid=' + encodeURIComponent(getUid()),
                'rchtype=cors',
                'dalt=2'
            ];

            if (movie.imdb_id) q.push('imdb_id=' + encodeURIComponent(movie.imdb_id));
            if (movie.kinopoisk_id) q.push('kinopoisk_id=' + encodeURIComponent(movie.kinopoisk_id));
            if (movie.original_language) q.push('original_language=' + encodeURIComponent(movie.original_language));
            if (clarify) q.push('clarification=1');

            var kitKey = Lampa.Storage.value('bwa_kitkey', '');
            if (kitKey) q.push('kit=' + encodeURIComponent(kitKey));

            var email = Lampa.Storage.value('account_email', '');
            if (email) q.push('cub_id=' + encodeURIComponent(Lampa.Utils.hash(email)));

            if (extra) {
                for (var ek in extra) {
                    if (extra[ek] !== undefined && extra[ek] !== null && extra[ek] !== '') {
                        q.push(encodeURIComponent(ek) + '=' + encodeURIComponent(extra[ek]));
                    }
                }
            }

            return q.join('&');
        }

        function resolveUrl(base, path, query) {
            var full = /^https?:\/\//i.test(path) ? path : (base + (path.charAt(0) === '/' ? path : '/' + path));
            if (!query) return full;
            return full + (full.indexOf('?') >= 0 ? '&' : '?') + query;
        }

        function requestJson(net, url, timeoutMs, onOk, onErr) {
            net.timeout(timeoutMs || 7000);
            var method = (Lampa.Platform && Lampa.Platform.is && Lampa.Platform.is('android')) ? 'native' : 'silent';
            net[method](url, function (res) {
                var json = res;
                if (typeof res === 'string') {
                    try { json = JSON.parse(res); } catch (e) { json = null; }
                }
                if (json && typeof json === 'object') onOk(json);
                else onErr();
            }, function () {
                onErr();
            });
        }

        function groupStreamsByVoice(streams) {
            if (!Array.isArray(streams) || !streams.length) return [];
            var map = {};
            var order = [];

            for (var i = 0; i < streams.length; i++) {
                var st = streams[i];
                if (!st || !st.url) continue;
                var vName = String(st.voice || st.translate || st.translation || 'По умолчанию').trim() || 'По умолчанию';
                if (!map[vName]) {
                    map[vName] = {
                        name: vName,
                        maxQuality: 0,
                        qualitiesMap: {},
                        bestUrl: '',
                        subtitles: null
                    };
                    order.push(vName);
                }
                var entry = map[vName];
                var qNum = parseQualityNum(st.quality);
                var qLabel = qNum >= 2160 ? '2160p' : (qNum + 'p');
                if (!entry.qualitiesMap[qLabel]) entry.qualitiesMap[qLabel] = st.url;
                if (qNum > entry.maxQuality) {
                    entry.maxQuality = qNum;
                    entry.bestUrl = st.url;
                }
                if (!entry.bestUrl) entry.bestUrl = st.url;
                if (st.subtitles && Array.isArray(st.subtitles) && st.subtitles.length && !entry.subtitles) {
                    entry.subtitles = st.subtitles;
                }
            }

            var result = [];
            for (var j = 0; j < order.length; j++) {
                var item = map[order[j]];
                item.bestUrl = resolvePreferredQualityUrl(item.bestUrl, item.qualitiesMap);
                result.push(item);
            }
            return result;
        }

        function extractSeasonNumbers(movie, srcSeasons) {
            var nums = [];
            var seen = {};
            var i, n;

            if (Array.isArray(srcSeasons) && srcSeasons.length) {
                for (i = 0; i < srcSeasons.length; i++) {
                    var s = srcSeasons[i];
                    n = parseInt(typeof s === 'object' && s ? (s.season || s.season_number || s.number || s.id) : s, 10);
                    if (n > 0 && !seen[n]) { seen[n] = true; nums.push(n); }
                }
            }
            if (!nums.length && movie && Array.isArray(movie.seasons) && movie.seasons.length) {
                for (i = 0; i < movie.seasons.length; i++) {
                    n = parseInt(movie.seasons[i] && movie.seasons[i].season_number, 10);
                    if (n > 0 && !seen[n]) { seen[n] = true; nums.push(n); }
                }
            }
            if (!nums.length && movie && movie.number_of_seasons > 0) {
                for (i = 1; i <= movie.number_of_seasons; i++) nums.push(i);
            }
            if (!nums.length) nums.push(1);

            nums.sort(function (a, b) { return a - b; });
            return nums;
        }

        function extractEpisodeNumbers(movie, seasonNum, jsonEpisodes) {
            var nums = [];
            var seen = {};
            var i, n;

            if (Array.isArray(jsonEpisodes) && jsonEpisodes.length) {
                for (i = 0; i < jsonEpisodes.length; i++) {
                    var ep = jsonEpisodes[i];
                    n = parseInt(typeof ep === 'object' && ep ? (ep.episode || ep.episode_number || ep.number || ep.id) : ep, 10);
                    if (n > 0 && !seen[n]) { seen[n] = true; nums.push(n); }
                }
            }
            if (!nums.length && movie && Array.isArray(movie.seasons)) {
                for (i = 0; i < movie.seasons.length; i++) {
                    var ms = movie.seasons[i];
                    if (ms && parseInt(ms.season_number, 10) === seasonNum && ms.episode_count > 0) {
                        for (var e = 1; e <= ms.episode_count; e++) nums.push(e);
                        break;
                    }
                }
            }
            if (!nums.length) nums.push(1);

            nums.sort(function (a, b) { return a - b; });
            return nums;
        }

        function orderSources(movie, list) {
            if (!Array.isArray(list) || !list.length) return [];
            var hidden = getHiddenMap();
            var titleSrcMap = Lampa.Storage.get('bwa_title_src', {}) || {};
            var savedForMovie = String(titleSrcMap[movie.id] || '').toLowerCase();
            var globalBalanser = String(Lampa.Storage.value('bwa_balanser', '') || '').toLowerCase();
            var anime = isAnimeMovie(movie);

            var enabled = [];
            for (var i = 0; i < list.length; i++) {
                var s = list[i];
                if (!s || !s.balanser || !s.url) continue;
                if (s.show === false) continue;
                if (s.account_only && !s.bound) continue;
                if (hidden[String(s.balanser).toLowerCase()]) continue;
                enabled.push(s);
            }

            function priority(src, idx) {
                var key = String(src.balanser).toLowerCase();
                if (savedForMovie && key === savedForMovie) return 0;
                if (globalBalanser && key === globalBalanser) return 10;
                if (anime && ANIME_BALANSERS.indexOf(key) !== -1) return 20 + ANIME_BALANSERS.indexOf(key);
                if (src.avoid) return 500 + idx;
                return 100 + idx;
            }

            return enabled.map(function (s, idx) {
                return { src: s, p: priority(s, idx) };
            }).sort(function (a, b) {
                return a.p - b.p;
            }).map(function (x) {
                return x.src;
            });
        }

        function buildSeasonVoices(src, seasonNum, epNums, groupedVoices, probedEpNum) {
            var voices = [];
            for (var v = 0; v < groupedVoices.length; v++) {
                var gv = groupedVoices[v];
                var eps = [];
                for (var e = 0; e < epNums.length; e++) {
                    var eNum = epNums[e];
                    eps.push({
                        id: seasonNum + '_' + eNum,
                        season: seasonNum,
                        episode: eNum,
                        quality: gv.maxQuality,
                        qualities: [gv.maxQuality],
                        voice_name: gv.name,
                        provider: 'bwa',
                        bwaSource: src,
                        file: eNum === probedEpNum ? gv.bestUrl : '',
                        bwaQualitiesMap: eNum === probedEpNum ? gv.qualitiesMap : null,
                        bwaSubtitles: eNum === probedEpNum ? gv.subtitles : null
                    });
                }
                voices.push({
                    name: gv.name,
                    maxQuality: gv.maxQuality,
                    episodes: eps,
                    provider: 'bwa'
                });
            }
            return voices;
        }

        function cacheGroupedVoices(balanser, movieId, seasonNum, epNum, groupedVoices) {
            var key = balanser + ':' + movieId + ':' + seasonNum + ':' + epNum;
            epStreamCache[key] = groupedVoices;
        }

        function getCachedVoiceStream(balanser, movieId, seasonNum, epNum, voiceName) {
            var key = balanser + ':' + movieId + ':' + seasonNum + ':' + epNum;
            var list = epStreamCache[key];
            if (!list || !list.length) return null;
            if (voiceName) {
                var low = voiceName.toLowerCase();
                for (var i = 0; i < list.length; i++) {
                    if (list[i].name.toLowerCase() === low) return list[i];
                }
            }
            return list[0];
        }

        function saveTitleSource(movieId, balanser) {
            if (!movieId || !balanser) return;
            var map = Lampa.Storage.get('bwa_title_src', {}) || {};
            map[movieId] = balanser;
            Lampa.Storage.set('bwa_title_src', map);
        }

        function resolveForMovie(movie, net, onProgress, onDone) {
            if (!isInstalled() || !movie) {
                onDone(null);
                return;
            }

            var base = getServerBase();
            var serial = isSerialMovie(movie);
            var eventsUrl = resolveUrl(base, '/lite/events', buildQuery(movie));

            requestJson(net, eventsUrl, 8000, function (eventsList) {
                var sources = orderSources(movie, eventsList);
                if (!sources.length) {
                    onDone(null);
                    return;
                }

                var savedChoice = Filmix.getChoice(movie.id);
                var probeSeason = serial ? (savedChoice.last_season || 1) : 0;
                var probeEpisode = serial ? (savedChoice.last_episode || 1) : 0;

                var idx = 0;

                function tryNext() {
                    if (idx >= sources.length) {
                        onDone(null);
                        return;
                    }

                    var src = sources[idx++];
                    if (onProgress) onProgress(src.name || src.balanser);

                    function probeSource(sNum, eNum, canFallbackToS1E1) {
                        var extra = serial ? { season: sNum, episode: eNum } : null;
                        var url = resolveUrl(base, src.url, buildQuery(movie, extra));

                        requestJson(net, url, 6500, function (json) {
                            var grouped = json && Array.isArray(json.streams) ? groupStreamsByVoice(json.streams) : [];
                            if (!grouped.length) {
                                if (serial && canFallbackToS1E1 && (sNum !== 1 || eNum !== 1)) {
                                    probeSource(1, 1, false);
                                } else {
                                    tryNext();
                                }
                                return;
                            }

                            saveTitleSource(movie.id, src.balanser);

                            if (serial) {
                                cacheGroupedVoices(src.balanser, movie.id, sNum, eNum, grouped);
                                var seasonNums = extractSeasonNumbers(movie, json.src_seasons);
                                if (seasonNums.indexOf(sNum) === -1) {
                                    seasonNums.push(sNum);
                                    seasonNums.sort(function (a, b) { return a - b; });
                                }
                                var epNums = extractEpisodeNumbers(movie, sNum, json.episodes);
                                if (epNums.indexOf(eNum) === -1) {
                                    epNums.push(eNum);
                                    epNums.sort(function (a, b) { return a - b; });
                                }

                                var seasons = [];
                                for (var si = 0; si < seasonNums.length; si++) {
                                    var curS = seasonNums[si];
                                    var isProbed = (curS === sNum);
                                    var curEps = isProbed ? epNums : extractEpisodeNumbers(movie, curS, null);
                                    seasons.push({
                                        key: String(curS),
                                        num: curS,
                                        label: t('tv_season_short') + ' ' + curS,
                                        voices: buildSeasonVoices(src, curS, curEps, grouped, isProbed ? eNum : -1),
                                        bwaLoaded: isProbed
                                    });
                                }

                                onDone({
                                    id: 'bwa_' + src.balanser,
                                    provider: 'bwa',
                                    bwaSource: src,
                                    sourceName: src.name || src.balanser,
                                    title: movie.name || movie.title || '',
                                    isSerial: true,
                                    seasons: seasons,
                                    movies: []
                                });
                            } else {
                                var moviesList = [];
                                for (var mi = 0; mi < grouped.length; mi++) {
                                    moviesList.push({
                                        translation: grouped[mi].name,
                                        file: grouped[mi].bestUrl,
                                        quality: grouped[mi].maxQuality,
                                        qualities: [grouped[mi].maxQuality],
                                        qualitiesMap: grouped[mi].qualitiesMap,
                                        subtitles: grouped[mi].subtitles
                                    });
                                }
                                onDone({
                                    id: 'bwa_' + src.balanser,
                                    provider: 'bwa',
                                    bwaSource: src,
                                    sourceName: src.name || src.balanser,
                                    title: movie.title || movie.name || '',
                                    isSerial: false,
                                    seasons: [],
                                    movies: moviesList
                                });
                            }
                        }, function () {
                            tryNext();
                        });
                    }

                    probeSource(probeSeason, probeEpisode, true);
                }

                tryNext();
            }, function () {
                onDone(null);
            });
        }

        function loadSeason(movie, parsedPost, seasonIndex, net, onDone) {
            if (!parsedPost || !parsedPost.bwaSource || !parsedPost.seasons[seasonIndex]) {
                onDone(false);
                return;
            }
            var seasonObj = parsedPost.seasons[seasonIndex];
            if (seasonObj.bwaLoaded) {
                onDone(true);
                return;
            }

            var src = parsedPost.bwaSource;
            var base = getServerBase();
            var url = resolveUrl(base, src.url, buildQuery(movie, { season: seasonObj.num, episode: 1 }));

            requestJson(net, url, 8000, function (json) {
                var grouped = json && Array.isArray(json.streams) ? groupStreamsByVoice(json.streams) : [];
                if (grouped.length) {
                    cacheGroupedVoices(src.balanser, movie.id, seasonObj.num, 1, grouped);
                    var epNums = extractEpisodeNumbers(movie, seasonObj.num, json.episodes);
                    seasonObj.voices = buildSeasonVoices(src, seasonObj.num, epNums, grouped, 1);
                    seasonObj.bwaLoaded = true;
                    onDone(true);
                } else {
                    onDone(false);
                }
            }, function () {
                onDone(false);
            });
        }

        function fetchEpisodeStream(movie, bwaSource, seasonNum, epNum, voiceName, net, cb, timeoutMs) {
            var cached = getCachedVoiceStream(bwaSource.balanser, movie.id, seasonNum, epNum, voiceName);
            if (cached && cached.bestUrl) {
                cb({ file: cached.bestUrl, quality: cached.qualitiesMap, subtitles: cached.subtitles });
                return;
            }

            var base = getServerBase();
            var url = resolveUrl(base, bwaSource.url, buildQuery(movie, { season: seasonNum, episode: epNum }));

            requestJson(net, url, timeoutMs || 10000, function (json) {
                var grouped = json && Array.isArray(json.streams) ? groupStreamsByVoice(json.streams) : [];
                if (!grouped.length) {
                    cb(null);
                    return;
                }
                cacheGroupedVoices(bwaSource.balanser, movie.id, seasonNum, epNum, grouped);
                var picked = getCachedVoiceStream(bwaSource.balanser, movie.id, seasonNum, epNum, voiceName);
                if (picked && picked.bestUrl) {
                    cb({ file: picked.bestUrl, quality: picked.qualitiesMap, subtitles: picked.subtitles });
                } else {
                    cb(null);
                }
            }, function () {
                cb(null);
            });
        }

        function playEpisode(movie, parsedPost, voiceObj, epIndex, tmdbMap, onAfterMark, options) {
            if (!parsedPost || !parsedPost.bwaSource || !voiceObj || !voiceObj.episodes || !voiceObj.episodes[epIndex]) {
                Lampa.Noty.show(t('tv_filmix_nolink'));
                return;
            }

            var src = parsedPost.bwaSource;
            var targetEp = voiceObj.episodes[epIndex];
            var forcePlayer = options && options.forcePlayer ? options.forcePlayer : '';
            var needFullPlaylist = isExternalPlayerLaunch(forcePlayer) && voiceObj.episodes.length > 1;
            var activeNets = [];
            var cancelled = false;

            function clearActiveNets() {
                for (var ni = 0; ni < activeNets.length; ni++) {
                    try { activeNets[ni].clear(); } catch (e) {}
                }
                activeNets = [];
            }

            function makeEpTitle(ep) {
                var tmdbEp = tmdbMap && tmdbMap[ep.episode];
                return tmdbEp && tmdbEp.name
                    ? (t('tv_season_short') + ' ' + ep.season + ', ' + t('tv_episode_short') + ' ' + ep.episode + ' — ' + tmdbEp.name)
                    : (t('tv_season_short') + ' ' + ep.season + ', ' + t('tv_episode_short') + ' ' + ep.episode);
            }

            function launchWithStream(streamData) {
                if (cancelled) return;
                if (!streamData || !streamData.file) {
                    Lampa.Noty.show(t('tv_filmix_nolink'));
                    return;
                }

                var playlist = [];
                var firstIdx = -1;
                for (var i = 0; i < voiceObj.episodes.length; i++) {
                    (function (ep, idx) {
                        var tmdbEp = tmdbMap && tmdbMap[ep.episode];
                        var timeline = bindEpisodeTimelineTracking(
                            getEpisodeTimeline(movie, ep.season, ep.episode),
                            movie,
                            ep,
                            voiceObj.name,
                            onAfterMark
                        );
                        var thumb = buildEpisodeThumbnailUrl(movie, tmdbEp);
                        var item = {
                            title: makeEpTitle(ep),
                            timeline: timeline,
                            season: ep.season,
                            episode: ep.episode,
                            voice_name: voiceObj.name || '',
                            callback: function () {
                                Filmix.markEpisodeWatched(movie, ep.season, ep.episode, voiceObj.name);
                                if (onAfterMark) onAfterMark(ep);
                            }
                        };
                        if (thumb) item.thumbnail = thumb;

                        if (idx === epIndex) {
                            var targetUrl = resolvePreferredQualityUrl(streamData.file, streamData.quality);
                            if (!targetUrl) return;
                            item.url = targetUrl;
                            if (streamData.quality) item.quality = streamData.quality;
                            if (streamData.subtitles) item.subtitles = streamData.subtitles;
                            firstIdx = playlist.length;
                            playlist.push(item);
                            return;
                        }

                        var cached = getCachedVoiceStream(src.balanser, movie.id, ep.season, ep.episode, voiceObj.name);
                        if (cached && cached.bestUrl) {
                            var cachedUrl = resolvePreferredQualityUrl(cached.bestUrl, cached.qualitiesMap);
                            if (cachedUrl) {
                                item.url = cachedUrl;
                                if (cached.qualitiesMap) item.quality = cached.qualitiesMap;
                                if (cached.subtitles) item.subtitles = cached.subtitles;
                                playlist.push(item);
                                return;
                            }
                        }

                        // Для внешнего плеера элементы с function url всё равно отбрасываются ядром Lampa,
                        // а для встроенного оставляем ленивую загрузку следующей серии
                        if (!needFullPlaylist) {
                            item.url = function (done) {
                                var nextNet = new Lampa.Reguest();
                                fetchEpisodeStream(movie, src, ep.season, ep.episode, voiceObj.name, nextNet, function (res) {
                                    if (res && res.file) {
                                        item.url = resolvePreferredQualityUrl(res.file, res.quality);
                                        if (res.quality) item.quality = res.quality;
                                        if (res.subtitles) item.subtitles = res.subtitles;
                                    }
                                    done();
                                });
                            };
                            playlist.push(item);
                        }
                    })(voiceObj.episodes[i], i);
                }

                if (firstIdx < 0 || !playlist[firstIdx] || !playlist[firstIdx].url) {
                    Lampa.Noty.show(t('tv_filmix_nolink'));
                    return;
                }

                var first = clonePlayItem(playlist[firstIdx]);
                first.card = movie;
                if (movie && movie.id) {
                    Lampa.Favorite.add('history', movie, 100);
                    Filmix.saveChoice(movie.id, { provider: 'bwa' });
                }
                Filmix.markEpisodeWatched(movie, targetEp.season, targetEp.episode, voiceObj.name);
                if (onAfterMark) onAfterMark(targetEp);

                if (playlist.length > 1) first.playlist = playlist.slice();
                if (forcePlayer && Lampa.Player && typeof Lampa.Player.runas === 'function') {
                    Lampa.Player.runas(forcePlayer);
                }
                Lampa.Player.play(first);
                Lampa.Player.playlist(playlist);
            }

            if (needFullPlaylist) {
                var queue = [];
                var totalEps = voiceObj.episodes.length;
                var MAX_FULL_SEASON = 30;
                var MAX_AHEAD = 24;

                function maybeEnqueue(idx) {
                    var ep = voiceObj.episodes[idx];
                    if (!ep) return;
                    var cached = getCachedVoiceStream(src.balanser, movie.id, ep.season, ep.episode, voiceObj.name);
                    if (cached && cached.bestUrl) return;
                    queue.push(idx);
                }

                maybeEnqueue(epIndex);
                if (totalEps <= MAX_FULL_SEASON) {
                    for (var fwd = epIndex + 1; fwd < totalEps; fwd++) maybeEnqueue(fwd);
                    for (var bwd = 0; bwd < epIndex; bwd++) maybeEnqueue(bwd);
                } else {
                    var limitEnd = Math.min(totalEps, epIndex + 1 + MAX_AHEAD);
                    for (var ahead = epIndex + 1; ahead < limitEnd; ahead++) maybeEnqueue(ahead);
                }

                if (!queue.length) {
                    var cachedTarget = getCachedVoiceStream(src.balanser, movie.id, targetEp.season, targetEp.episode, voiceObj.name);
                    launchWithStream(cachedTarget && cachedTarget.bestUrl
                        ? { file: cachedTarget.bestUrl, quality: cachedTarget.qualitiesMap, subtitles: cachedTarget.subtitles }
                        : null);
                    return;
                }

                Lampa.Loading.start(function () {
                    cancelled = true;
                    clearActiveNets();
                    Lampa.Loading.stop();
                });

                var MAX_CONCURRENT = 4;
                var cursor = 0;
                var pending = queue.length;
                var targetResult = null;
                var cachedNow = getCachedVoiceStream(src.balanser, movie.id, targetEp.season, targetEp.episode, voiceObj.name);
                if (cachedNow && cachedNow.bestUrl) {
                    targetResult = { file: cachedNow.bestUrl, quality: cachedNow.qualitiesMap, subtitles: cachedNow.subtitles };
                }

                var finishAll = function () {
                    if (cancelled) return;
                    Lampa.Loading.stop();
                    clearActiveNets();
                    if (!targetResult) {
                        var recached = getCachedVoiceStream(src.balanser, movie.id, targetEp.season, targetEp.episode, voiceObj.name);
                        if (recached && recached.bestUrl) {
                            targetResult = { file: recached.bestUrl, quality: recached.qualitiesMap, subtitles: recached.subtitles };
                        }
                    }
                    launchWithStream(targetResult);
                };

                var pump = function () {
                    if (cancelled) return;
                    if (pending <= 0) {
                        finishAll();
                        return;
                    }
                    while (!cancelled && cursor < queue.length && activeNets.length < MAX_CONCURRENT) {
                        (function (qIdx) {
                            var ep = voiceObj.episodes[qIdx];
                            var reqNet = new Lampa.Reguest();
                            activeNets.push(reqNet);
                            var timeout = (qIdx === epIndex) ? 10000 : 5000;
                            fetchEpisodeStream(movie, src, ep.season, ep.episode, voiceObj.name, reqNet, function (res) {
                                var pos = activeNets.indexOf(reqNet);
                                if (pos !== -1) activeNets.splice(pos, 1);
                                if (qIdx === epIndex && res && res.file) targetResult = res;
                                pending--;
                                if (!cancelled) {
                                    if (pending <= 0) finishAll();
                                    else pump();
                                }
                            }, timeout);
                        })(queue[cursor++]);
                    }
                };

                pump();
                return;
            }

            // Встроенный плеер: если поток уже в кэше — запускаем мгновенно без экрана загрузки
            var immediate = getCachedVoiceStream(src.balanser, movie.id, targetEp.season, targetEp.episode, voiceObj.name);
            if (immediate && immediate.bestUrl) {
                launchWithStream({ file: immediate.bestUrl, quality: immediate.qualitiesMap, subtitles: immediate.subtitles });
                return;
            }

            var loadNet = new Lampa.Reguest();
            activeNets.push(loadNet);
            Lampa.Loading.start(function () {
                cancelled = true;
                clearActiveNets();
                Lampa.Loading.stop();
            });

            fetchEpisodeStream(movie, src, targetEp.season, targetEp.episode, voiceObj.name, loadNet, function (res) {
                if (cancelled) return;
                Lampa.Loading.stop();
                clearActiveNets();
                launchWithStream(res);
            });
        }

        function playMovie(movie, parsedPost, mv, options) {
            if (!movie || !mv || !mv.file) {
                Lampa.Noty.show(t('tv_filmix_nolink'));
                return;
            }
            var forcePlayer = (options && options.forcePlayer) ? options.forcePlayer : '';
            var optQuality = (options && options.quality) ? (parseInt(options.quality, 10) || 0) : 0;
            var qMap = mv.qualitiesMap || null;
            var chosenUrl = mv.file;
            if (optQuality && qMap) {
                var qKey = optQuality >= 2160 ? '2160p' : (optQuality + 'p');
                if (qMap[qKey]) chosenUrl = qMap[qKey];
                else if (qMap['4K'] && optQuality >= 2160) chosenUrl = qMap['4K'];
            } else {
                chosenUrl = resolvePreferredQualityUrl(mv.file, qMap) || mv.file;
            }
            if (!chosenUrl) {
                Lampa.Noty.show(t('tv_filmix_nolink'));
                return;
            }

            if (movie.id) {
                Lampa.Favorite.add('history', movie, 100);
                Filmix.saveChoice(movie.id, {
                    provider: 'bwa',
                    movie_voice_name: mv.translation || ''
                });
                if (parsedPost && parsedPost.bwaSource && parsedPost.bwaSource.balanser) {
                    saveTitleSource(movie.id, parsedPost.bwaSource.balanser);
                }
            }

            var timeline = Lampa.Timeline.view(makeMovieTimelineHash(movie));
            var playObj = {
                title: (movie.title || movie.name || '') + (mv.translation ? ' (' + mv.translation + ')' : ''),
                url: chosenUrl,
                timeline: timeline,
                card: movie
            };
            if (qMap) playObj.quality = qMap;
            if (mv.subtitles) playObj.subtitles = mv.subtitles;
            if (forcePlayer && Lampa.Player && typeof Lampa.Player.runas === 'function') {
                Lampa.Player.runas(forcePlayer);
            }
            Lampa.Player.play(playObj);
            Lampa.Player.playlist([playObj]);
            if (options && typeof options.onAfterPlay === 'function') options.onAfterPlay();
        }

        function openBwaPage(movie) {
            if (!isInstalled() || !movie) return;
            var serial = isSerialMovie(movie);
            var clarifyMap = Lampa.Storage.get('bwa_clarify', {}) || {};
            var clarify = clarifyMap[(serial ? 's:' : 'm:') + movie.id] || '';

            Lampa.Activity.push({
                url: '',
                title: 'BWA',
                component: BWA_COMPONENT,
                search: clarify || movie.title || movie.name || '',
                search_one: movie.title || movie.name || '',
                search_two: movie.original_title || movie.original_name || '',
                movie: movie,
                page: 1,
                clarification: !!clarify
            });
        }

        return {
            isInstalled: isInstalled,
            resolveForMovie: resolveForMovie,
            loadSeason: loadSeason,
            playEpisode: playEpisode,
            playMovie: playMovie,
            openBwaPage: openBwaPage
        };
    })();

    /* ------------------------------------------------------------------ *
     * Вбудовані клієнтські онлайн-провайдери (без стороннього бекенду)
     * Підтримка: Collaps, Kodik, AniLibria, AnimeVost, Eneyida, UASerials, HDRezka
     * ------------------------------------------------------------------ */

    var OnlineProviders = (function () {
        var SUB_COMPONENT = 'tv_plugin_sources';
        var CLARIFY_KEY = 'tv_sources_clarify';
        var PRIORITY_KEY = 'tv_sources_priority';
        var REZKA_MIRROR_KEY = 'tv_src_hdrezka_mirror';

        var PROVIDERS = [
            { id: 'filmix',    name: 'Filmix',    movie: true,  tv: true,  anime: true,  external: true },
            { id: 'collaps',   name: 'Collaps',   movie: true,  tv: true,  anime: true },
            { id: 'kodik',     name: 'Kodik',     movie: true,  tv: true,  anime: true },
            { id: 'anilibria', name: 'AniLibria', movie: true,  tv: true,  anime: true,  animeOnly: true },
            { id: 'animevost', name: 'AnimeVost', movie: false, tv: true,  anime: true,  animeOnly: true },
            { id: 'eneyida',   name: 'Eneyida',   movie: true,  tv: true,  anime: true },
            { id: 'uaserials', name: 'UASerials', movie: false, tv: true,  anime: true },
            { id: 'hdrezka',   name: 'HDRezka',   movie: true,  tv: true,  anime: true }
        ];

        var BUILTIN_MAP = {
            collaps: true,
            kodik: true,
            anilibria: true,
            animevost: true,
            eneyida: true,
            uaserials: true,
            hdrezka: true
        };

        var externalIdsCache = {};
        var epStreamCache = {};
        var kodikSession = {
            token: '',
            tokenChecked: false,
            ftorPath: ''
        };
        var anilibriaMirrors = ['aniliberty.top', 'anilibria.top'];
        var anilibriaAlive = '';
        var hdrezkaDefaultMirrors = ['rezka.ag', 'hdrezka.ag', 'hdrezka.me', 'rezka-ua.pub'];

        function isBuiltIn(providerId) {
            return !!(providerId && BUILTIN_MAP[providerId]);
        }

        function getProviderMeta(providerId) {
            for (var i = 0; i < PROVIDERS.length; i++) {
                if (PROVIDERS[i].id === providerId) return PROVIDERS[i];
            }
            return null;
        }

        function getProviderName(providerId) {
            if (providerId === 'bwa') return 'BWA';
            var meta = getProviderMeta(providerId);
            return meta ? meta.name : String(providerId || '');
        }

        function isProviderEnabled(providerId) {
            if (!providerId) return false;
            return getBoolSetting('tv_src_' + providerId, true);
        }

        function getPrioritySetting() {
            return String(Lampa.Storage.value(PRIORITY_KEY, 'auto') || 'auto');
        }

        function isProviderCompatible(meta, movie) {
            if (!meta || !movie) return false;
            var serial = isSerialMovie(movie);
            var anime = isAnimeMovie(movie);
            if (meta.animeOnly && !anime) return false;
            if (serial && !meta.tv) return false;
            if (!serial && !meta.movie) return false;
            return true;
        }

        function getOrderedProviderIds(movie, includeIncompatible) {
            var anime = movie ? isAnimeMovie(movie) : false;
            var baseOrder = anime
                ? ['filmix', 'kodik', 'anilibria', 'collaps', 'animevost', 'eneyida', 'uaserials', 'hdrezka']
                : ['filmix', 'collaps', 'eneyida', 'uaserials', 'hdrezka', 'kodik'];
            var prio = getPrioritySetting();
            var order = [];

            if (prio && prio !== 'auto' && baseOrder.indexOf(prio) !== -1) {
                order.push(prio);
            }
            for (var i = 0; i < baseOrder.length; i++) {
                if (order.indexOf(baseOrder[i]) === -1) order.push(baseOrder[i]);
            }

            var result = [];
            for (var j = 0; j < order.length; j++) {
                var id = order[j];
                if (!isProviderEnabled(id)) continue;
                var meta = getProviderMeta(id);
                if (!includeIncompatible && movie && !isProviderCompatible(meta, movie)) continue;
                result.push(id);
            }
            return result;
        }

        function getClarify(movie) {
            if (!movie || !movie.id) return '';
            var map = Lampa.Storage.get(CLARIFY_KEY, {}) || {};
            var key = (isSerialMovie(movie) ? 's:' : 'm:') + movie.id;
            return String(map[key] || '').trim();
        }

        function setClarify(movie, query) {
            if (!movie || !movie.id) return;
            var map = Lampa.Storage.get(CLARIFY_KEY, {}) || {};
            var key = (isSerialMovie(movie) ? 's:' : 'm:') + movie.id;
            var val = String(query || '').trim();
            if (val) map[key] = val;
            else delete map[key];
            Lampa.Storage.set(CLARIFY_KEY, map);
        }

        /* ---------------------- Мережа та утиліти ---------------------- */

        function isAndroidNative() {
            try {
                return !!(Lampa.Platform && typeof Lampa.Platform.is === 'function' && Lampa.Platform.is('android'));
            } catch (e) {}
            return false;
        }

        function formEncode(obj) {
            if (typeof obj === 'string') return obj;
            if (!obj || typeof obj !== 'object') return '';
            var parts = [];
            for (var k in obj) {
                if (obj.hasOwnProperty(k) && obj[k] !== undefined && obj[k] !== null) {
                    parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(obj[k])));
                }
            }
            return parts.join('&');
        }

        function httpRequest(net, url, opts, onOk, onErr) {
            opts = opts || {};
            var timeoutMs = opts.timeout || 8000;
            var post = opts.post !== undefined ? opts.post : null;
            var android = isAndroidNative();
            var reqUrl = url;
            var method = 'silent';
            var params = { dataType: 'text' };

            if (android) {
                method = 'native';
                if (opts.headers) params.headers = opts.headers;
            } else if (opts.cors) {
                method = 'silent';
            } else {
                reqUrl = Filmix.getProxy() + url;
                method = 'silent';
            }

            if (post !== null && typeof post === 'object') {
                post = formEncode(post);
            }

            try {
                net.timeout(timeoutMs);
                net[method](reqUrl, function (res) {
                    var txt = typeof res === 'string' ? res : (res ? JSON.stringify(res) : '');
                    onOk(txt);
                }, function (xhr) {
                    if (onErr) onErr(xhr);
                }, post, params);
            } catch (e) {
                if (onErr) onErr(e);
            }
        }

        function httpJson(net, url, opts, onOk, onErr) {
            httpRequest(net, url, opts, function (txt) {
                var parsed = null;
                try { parsed = JSON.parse(txt); } catch (e) { parsed = null; }
                if (parsed && typeof parsed === 'object') onOk(parsed);
                else if (onErr) onErr();
            }, onErr);
        }

        function normStr(s) {
            return String(s || '')
                .toLowerCase()
                .replace(/ё/g, 'е')
                .replace(/&[a-z#0-9]+;/gi, ' ')
                .replace(/[^a-z0-9а-яіїєґ\u3040-\u30ff\u4e00-\u9faf]+/gi, ' ')
                .replace(/\s+/g, ' ')
                .trim();
        }

        function movieYear(movie) {
            var y = parseInt(String((movie && (movie.release_date || movie.first_air_date)) || '').slice(0, 4), 10);
            return y > 1900 ? y : 0;
        }

        function stripSequelMarkers(title) {
            return String(title || '')
                .replace(/(^|\s)\d+(st|nd|rd|th)\s+season/gi, ' ')
                .replace(/(^|\s)(season|part|cour)\s*\d+/gi, ' ')
                .replace(/(^|\s)\d+[\s-]*(й|ий|ой)?\s*сезон/gi, ' ')
                .replace(/(^|\s)(сезон|часть|частина)\s*\d+/gi, ' ')
                .replace(/[:：\-–—(（]+$/, '')
                .replace(/\s+/g, ' ')
                .trim();
        }

        function getSearchQueries(movie) {
            var clarify = getClarify(movie);
            var raw = clarify
                ? [clarify]
                : [
                    movie.title || movie.name || '',
                    movie.original_title || movie.original_name || '',
                    stripSequelMarkers(movie.title || movie.name || ''),
                    stripSequelMarkers(movie.original_title || movie.original_name || '')
                ];
            var out = [];
            var seen = {};
            for (var i = 0; i < raw.length; i++) {
                var q = String(raw[i] || '').trim();
                var k = q.toLowerCase();
                if (q.length >= 2 && !seen[k]) {
                    seen[k] = true;
                    out.push(q);
                }
            }
            return out;
        }

        function scoreCandidate(candTitles, candYear, movie) {
            var clarify = getClarify(movie);
            var targets = clarify
                ? [normStr(clarify)]
                : [
                    normStr(movie.title || movie.name || ''),
                    normStr(movie.original_title || movie.original_name || ''),
                    normStr(stripSequelMarkers(movie.title || movie.name || '')),
                    normStr(stripSequelMarkers(movie.original_title || movie.original_name || ''))
                ];
            var pts = 0;
            for (var i = 0; i < candTitles.length; i++) {
                var cn = normStr(candTitles[i]);
                if (!cn) continue;
                for (var j = 0; j < targets.length; j++) {
                    var tn = targets[j];
                    if (!tn) continue;
                    if (cn === tn) {
                        pts = Math.max(pts, 10);
                    } else if (cn.length >= 4 && tn.length >= 4 && (cn.indexOf(tn) !== -1 || tn.indexOf(cn) !== -1)) {
                        pts = Math.max(pts, 5);
                    }
                }
            }
            if (!pts) return -1;
            var my = movieYear(movie);
            var cy = parseInt(candYear, 10) || 0;
            if (my && cy) {
                if (my === cy) pts += 4;
                else if (Math.abs(my - cy) === 1) pts += 2;
                else if (Math.abs(my - cy) > 2) pts -= 3;
            }
            return pts;
        }

        function parseQualityInt(q) {
            var str = String(q || '');
            if (/4k|2160|uhd/i.test(str)) return 2160;
            if (/1440|2k/i.test(str)) return 1440;
            if (/1080|fhd/i.test(str)) return 1080;
            if (/720|hd/i.test(str)) return 720;
            if (/480|sd/i.test(str)) return 480;
            if (/360/i.test(str)) return 360;
            var n = parseInt(str.replace(/[^\d]/g, ''), 10);
            return n > 0 ? n : 720;
        }

        function decodeHtmlEntities(str) {
            return String(str || '')
                .replace(/&amp;/g, '&')
                .replace(/&quot;/g, '"')
                .replace(/&#039;|&apos;/g, "'")
                .replace(/&lt;/g, '<')
                .replace(/&gt;/g, '>')
                .replace(/&laquo;/g, '«')
                .replace(/&raquo;/g, '»')
                .replace(/&nbsp;/g, ' ')
                .replace(/<[^>]+>/g, '')
                .replace(/\s+/g, ' ')
                .trim();
        }

        function lookupShikimoriIdForMovie(movie) {
            if (!movie) return 0;
            if (movie.shikimori && movie.shikimori.id) return parseInt(movie.shikimori.id, 10) || 0;
            var tmdbId = parseInt(movie.id, 10) || 0;
            if (!tmdbId) return 0;

            try {
                var method = isSerialMovie(movie) ? 'tv' : 'movie';
                var ratings = Lampa.Storage.get('shikimori_catalog_ratings', '{}');
                if (ratings && typeof ratings === 'object') {
                    var rec = ratings[method + '_' + tmdbId];
                    if (rec && rec.shikimori) return parseInt(rec.shikimori, 10) || 0;
                }
                var map = Lampa.Storage.get('shikimori_catalog_map', '{}');
                if (map && typeof map === 'object') {
                    for (var sid in map) {
                        if (map[sid] && parseInt(map[sid].id, 10) === tmdbId && map[sid].method === method) {
                            return parseInt(sid, 10) || 0;
                        }
                    }
                }
            } catch (e) {}
            return 0;
        }

        function ensureExternalIds(movie, net, done) {
            if (!movie || !movie.id) return done({ imdb_id: '', kp_id: '', shiki_id: 0 });
            var key = (isSerialMovie(movie) ? 's:' : 'm:') + movie.id;
            var shikiId = lookupShikimoriIdForMovie(movie);
            var existingImdb = movie.imdb_id || (movie.external_ids && movie.external_ids.imdb_id) || '';
            var existingKp = movie.kinopoisk_id || '';

            if (externalIdsCache[key]) {
                var c = externalIdsCache[key];
                if (shikiId && !c.shiki_id) c.shiki_id = shikiId;
                return done(c);
            }

            if (existingImdb) {
                var info = { imdb_id: String(existingImdb), kp_id: String(existingKp || ''), shiki_id: shikiId };
                externalIdsCache[key] = info;
                return done(info);
            }

            if (!Lampa.TMDB || typeof Lampa.TMDB.api !== 'function' || typeof Lampa.TMDB.key !== 'function') {
                return done({ imdb_id: '', kp_id: String(existingKp || ''), shiki_id: shikiId });
            }

            var path = (isSerialMovie(movie) ? 'tv/' : 'movie/') + encodeURIComponent(movie.id) + '/external_ids?api_key=' + Lampa.TMDB.key();
            net.timeout(5000);
            net.silent(Lampa.TMDB.api(path), function (json) {
                var res = {
                    imdb_id: (json && json.imdb_id) ? String(json.imdb_id) : '',
                    kp_id: String(existingKp || ''),
                    shiki_id: shikiId
                };
                externalIdsCache[key] = res;
                done(res);
            }, function () {
                done({ imdb_id: '', kp_id: String(existingKp || ''), shiki_id: shikiId });
            });
        }

        /* ---------------- Провайдер 1: Collaps (api.delivembd.ws) ---------------- */

        function parseCollapsConfig(html) {
            if (!html) return null;
            var callM = html.match(/makePlayer\(\s*\{/);
            if (!callM) return null;

            var brace = html.indexOf('{', callM.index);
            if (brace === -1) return null;

            var depth = 0;
            var inStr = false;
            var quote = '';
            var esc = false;
            var end = -1;

            for (var i = brace; i < html.length; i++) {
                var ch = html.charAt(i);
                if (inStr) {
                    if (esc) { esc = false; continue; }
                    if (ch === '\\') { esc = true; continue; }
                    if (ch === quote) inStr = false;
                    continue;
                }
                if (ch === '"' || ch === "'") {
                    inStr = true;
                    quote = ch;
                } else if (ch === '{') {
                    depth++;
                } else if (ch === '}') {
                    depth--;
                    if (depth === 0) { end = i; break; }
                }
            }
            if (end === -1) return null;

            var block = html.slice(brace, end + 1);
            if (/^\{\s*blocked\s*:\s*true/i.test(block)) return null;
            return block;
        }

        function extractBalancedJson(str, startIdx) {
            if (startIdx < 0 || startIdx >= str.length) return null;
            var open = str.charAt(startIdx);
            var close = open === '[' ? ']' : (open === '{' ? '}' : '');
            if (!close) return null;

            var depth = 0;
            var inStr = false;
            var quote = '';
            var esc = false;
            for (var i = startIdx; i < str.length; i++) {
                var ch = str.charAt(i);
                if (inStr) {
                    if (esc) { esc = false; continue; }
                    if (ch === '\\') { esc = true; continue; }
                    if (ch === quote) inStr = false;
                    continue;
                }
                if (ch === '"' || ch === "'") {
                    inStr = true; quote = ch;
                } else if (ch === open) {
                    depth++;
                } else if (ch === close) {
                    depth--;
                    if (depth === 0) {
                        var raw = str.slice(startIdx, i + 1);
                        try { return JSON.parse(raw); } catch (e) { return null; }
                    }
                }
            }
            return null;
        }

        function buildCollapsVoiceName(audioNames) {
            if (!Array.isArray(audioNames) || !audioNames.length) return 'Мультизвук';
            var clean = [];
            for (var i = 0; i < audioNames.length; i++) {
                var n = String(audioNames[i] || '').trim();
                if (n && clean.indexOf(n) === -1) clean.push(n);
            }
            if (!clean.length) return 'Мультизвук';
            if (clean.length <= 2) return clean.join(', ');
            return clean.slice(0, 2).join(', ') + ' (+' + (clean.length - 2) + ')';
        }

        function parseCollapsSubtitles(ccArr) {
            if (!Array.isArray(ccArr) || !ccArr.length) return null;
            var subs = [];
            for (var i = 0; i < ccArr.length; i++) {
                var item = ccArr[i];
                if (item && item.url) {
                    subs.push({ label: item.name || item.lang || ('Sub ' + (i + 1)), url: item.url });
                }
            }
            return subs.length ? subs : null;
        }

        function resolveCollaps(movie, net, ids, onDone) {
            var urls = [];
            if (ids.imdb_id) urls.push('https://api.delivembd.ws/embed/imdb/' + encodeURIComponent(ids.imdb_id));
            if (ids.kp_id) urls.push('https://api.delivembd.ws/embed/kp/' + encodeURIComponent(ids.kp_id));
            if (!urls.length) return onDone(null);

            var idx = 0;
            function tryUrl() {
                if (idx >= urls.length) return onDone(null);
                var url = urls[idx++];
                httpRequest(net, url, {
                    timeout: 8000,
                    cors: true,
                    headers: { Referer: 'https://kinopoisk.ru/' }
                }, function (html) {
                    var cfg = parseCollapsConfig(html);
                    if (!cfg) return tryUrl();

                    var serial = isSerialMovie(movie);
                    var seasonsPos = cfg.indexOf('seasons:');
                    if (seasonsPos !== -1) {
                        var arrStart = cfg.indexOf('[', seasonsPos);
                        var rawSeasons = extractBalancedJson(cfg, arrStart);
                        if (Array.isArray(rawSeasons) && rawSeasons.length) {
                            var seasons = [];
                            for (var si = 0; si < rawSeasons.length; si++) {
                                var rs = rawSeasons[si];
                                if (!rs || rs.blocked || !Array.isArray(rs.episodes) || !rs.episodes.length) continue;
                                var sNum = parseInt(rs.season, 10) || (si + 1);
                                var voiceLabel = '';
                                var eps = [];
                                for (var ei = 0; ei < rs.episodes.length; ei++) {
                                    var re = rs.episodes[ei];
                                    if (!re || !re.hls) continue;
                                    var epNum = parseInt(re.episode, 10) || (ei + 1);
                                    if (!voiceLabel && re.audio && Array.isArray(re.audio.names)) {
                                        voiceLabel = buildCollapsVoiceName(re.audio.names);
                                    }
                                    eps.push({
                                        id: sNum + '_' + epNum,
                                        season: sNum,
                                        episode: epNum,
                                        quality: 1080,
                                        qualities: [1080],
                                        voice_name: voiceLabel || 'Мультизвук',
                                        provider: 'collaps',
                                        file: re.hls,
                                        qualitiesMap: { '1080p': re.hls },
                                        subtitles: parseCollapsSubtitles(re.cc)
                                    });
                                }
                                if (!eps.length) continue;
                                eps.sort(function (a, b) { return a.episode - b.episode; });
                                var finalVoice = voiceLabel || 'Мультизвук';
                                for (var k = 0; k < eps.length; k++) eps[k].voice_name = finalVoice;
                                seasons.push({
                                    key: String(sNum),
                                    num: sNum,
                                    label: t('tv_season_short') + ' ' + sNum,
                                    loaded: true,
                                    voices: [{
                                        name: finalVoice,
                                        maxQuality: 1080,
                                        episodes: eps,
                                        provider: 'collaps'
                                    }]
                                });
                            }
                            if (seasons.length) {
                                seasons.sort(function (a, b) { return a.num - b.num; });
                                return onDone({
                                    id: 'collaps_' + (ids.imdb_id || ids.kp_id || movie.id),
                                    provider: 'collaps',
                                    sourceName: 'Collaps',
                                    title: movie.name || movie.title || '',
                                    isSerial: true,
                                    seasons: seasons,
                                    movies: []
                                });
                            }
                        }
                    }

                    if (!serial) {
                        var hlsM = cfg.match(/hls\s*:\s*"([^"]+)"/);
                        if (hlsM && hlsM[1]) {
                            var audioPos = cfg.indexOf('audio:');
                            var audioObj = audioPos !== -1 ? extractBalancedJson(cfg, cfg.indexOf('{', audioPos)) : null;
                            var ccPos = cfg.indexOf('cc:');
                            var ccArr = ccPos !== -1 ? extractBalancedJson(cfg, cfg.indexOf('[', ccPos)) : null;
                            var vLabel = buildCollapsVoiceName(audioObj && audioObj.names);
                            return onDone({
                                id: 'collaps_' + (ids.imdb_id || ids.kp_id || movie.id),
                                provider: 'collaps',
                                sourceName: 'Collaps',
                                title: movie.title || movie.name || '',
                                isSerial: false,
                                seasons: [],
                                movies: [{
                                    translation: vLabel,
                                    file: hlsM[1],
                                    quality: 1080,
                                    qualities: [1080],
                                    qualitiesMap: { '1080p': hlsM[1] },
                                    subtitles: parseCollapsSubtitles(ccArr)
                                }]
                            });
                        }
                    }

                    tryUrl();
                }, tryUrl);
            }

            tryUrl();
        }

        /* ---------------- Провайдер 2: Kodik (v1.kod-api.com + kodikplayer.com) ---------------- */

        function ensureKodikToken(net, done) {
            if (kodikSession.token) return done(kodikSession.token);
            if (kodikSession.tokenChecked) return done('447d179e875efe44217f20d1ee2146be');

            kodikSession.tokenChecked = true;
            httpRequest(net, 'https://kodik-add.com/add-players.min.js', { timeout: 5000 }, function (js) {
                var m = js && js.match(/token\s*[:=]\s*["']([a-z0-9]{20,64})["']/i);
                kodikSession.token = (m && m[1]) ? m[1] : '447d179e875efe44217f20d1ee2146be';
                done(kodikSession.token);
            }, function () {
                kodikSession.token = '447d179e875efe44217f20d1ee2146be';
                done(kodikSession.token);
            });
        }

        function decodeKodikSrc(encoded) {
            var str = String(encoded || '').trim();
            if (!str) return '';
            if (str.indexOf('//') === 0) return 'https:' + str;
            if (/^https?:\/\//i.test(str)) return str;

            for (var shift = 0; shift < 26; shift++) {
                var rotated = str.replace(/[a-zA-Z]/g, function (c) {
                    var code = c.charCodeAt(0);
                    var base = code <= 90 ? 65 : 97;
                    return String.fromCharCode(((code - base + shift) % 26) + base);
                });
                try {
                    var dec = atob(rotated);
                    if (dec && (dec.indexOf('.m3u8') !== -1 || dec.indexOf('//') === 0 || /^https?:\/\//i.test(dec))) {
                        return dec.indexOf('//') === 0 ? ('https:' + dec) : dec;
                    }
                } catch (e) {}
            }
            return '';
        }

        function parseKodikPlayerHtml(html, pageUrl) {
            var paramsM = html.match(/var\s+urlParams\s*=\s*'([^']+)'/);
            var urlParams = null;
            if (paramsM && paramsM[1]) {
                try { urlParams = JSON.parse(paramsM[1]); } catch (e) { urlParams = null; }
            }
            var typeM = html.match(/(?:vInfo|videoInfo)\.type\s*=\s*'([^']+)'/);
            var hashM = html.match(/(?:vInfo|videoInfo)\.hash\s*=\s*'([^']+)'/);
            var idM = html.match(/(?:vInfo|videoInfo)\.id\s*=\s*'([^']+)'/);
            var jsM = html.match(/src="(\/assets\/js\/app\.[^"]+)"/);

            var originM = String(pageUrl || '').match(/^(https?:\/\/[^\/]+)/i);
            var origin = originM ? originM[1] : 'https://kodikplayer.com';

            // Список озвучок зі сторінки плеєра
            var translations = [];
            var trBoxM = html.match(/<div class="(?:serial|movie)-translations-box"[\s\S]*?<\/select>/i);
            if (trBoxM) {
                var optRe = /<option([^>]*)>([\s\S]*?)<\/option>/gi;
                var om;
                while ((om = optRe.exec(trBoxM[0])) !== null) {
                    var attrs = om[1];
                    var mid = (attrs.match(/data-media-id="(\d+)"/) || [])[1] || '';
                    var mhash = (attrs.match(/data-media-hash="([^"]+)"/) || [])[1] || '';
                    var mtype = (attrs.match(/data-media-type="([^"]+)"/) || [])[1] || '';
                    var selected = /selected/i.test(attrs);
                    var label = decodeHtmlEntities(om[2]).replace(/\s*\(\d+\s*эп\.?\)\s*$/i, '').trim();
                    if (mid && mhash) {
                        translations.push({
                            id: mid,
                            hash: mhash,
                            mediaType: mtype || (html.indexOf('serial-series-box') !== -1 ? 'serial' : 'video'),
                            title: label || 'Kodik',
                            selected: selected
                        });
                    }
                }
            }

            // Активний сезон
            var activeSeasonNum = 1;
            var sBoxM = html.match(/<div class="serial-seasons-box"[\s\S]*?<\/select>/i);
            if (sBoxM) {
                var sSel = sBoxM[0].match(/<option[^>]+value="(\d+)"[^>]*selected/i) || sBoxM[0].match(/<option[^>]+selected[^>]*value="(\d+)"/i);
                if (sSel) activeSeasonNum = parseInt(sSel[1], 10) || 1;
            }

            // Серії поточного перекладу
            var episodes = [];
            var eBoxM = html.match(/<div class="serial-series-box"[\s\S]*?<\/select>/i);
            if (eBoxM) {
                var epRe = /<option([^>]*)>([\s\S]*?)<\/option>/gi;
                var em;
                while ((em = epRe.exec(eBoxM[0])) !== null) {
                    var ea = em[1];
                    var epNum = parseInt((ea.match(/value="(\d+)"/) || [])[1], 10);
                    var epId = (ea.match(/data-id="(\d+)"/) || [])[1] || '';
                    var epHash = (ea.match(/data-hash="([^"]+)"/) || [])[1] || '';
                    if (epNum > 0 && epId && epHash) {
                        episodes.push({ num: epNum, id: epId, hash: epHash });
                    }
                }
            }

            return {
                origin: origin,
                pageUrl: pageUrl,
                urlParams: urlParams,
                vType: typeM ? typeM[1] : '',
                vHash: hashM ? hashM[1] : '',
                vId: idM ? idM[1] : '',
                appJsPath: jsM ? jsM[1] : '',
                translations: translations,
                seasonNum: activeSeasonNum,
                episodes: episodes
            };
        }

        function ensureKodikFtorPath(net, origin, appJsPath, done) {
            if (kodikSession.ftorPath) return done(kodikSession.ftorPath);
            if (!appJsPath) {
                kodikSession.ftorPath = '/ftor';
                return done('/ftor');
            }
            var fullJs = /^https?:\/\//i.test(appJsPath) ? appJsPath : (origin + appJsPath);
            httpRequest(net, fullJs, { timeout: 6000 }, function (js) {
                var path = '/ftor';
                var b64 = js && js.match(/url\s*:\s*atob\(["']([^"']+)["']\)/);
                if (b64 && b64[1]) {
                    try { path = atob(b64[1]) || '/ftor'; } catch (e) {}
                } else {
                    var raw = js && js.match(/url\s*:\s*["'](\/[a-z]{2,12})["']/);
                    if (raw && raw[1]) path = raw[1];
                }
                kodikSession.ftorPath = path;
                done(path);
            }, function () {
                kodikSession.ftorPath = '/ftor';
                done('/ftor');
            });
        }

        function fetchKodikStream(net, meta, cb, timeoutMs) {
            if (!meta || !meta.urlParams || !meta.vId || !meta.vHash) return cb(null);
            var origin = meta.origin || 'https://kodikplayer.com';

            ensureKodikFtorPath(net, origin, meta.appJsPath, function (ftorPath) {
                var up = meta.urlParams;
                var refVal = '';
                try { refVal = decodeURIComponent(up.ref || ''); } catch (e) { refVal = up.ref || ''; }

                var body = {
                    d: up.d || '',
                    d_sign: up.d_sign || '',
                    pd: up.pd || '',
                    pd_sign: up.pd_sign || '',
                    ref: refVal,
                    ref_sign: up.ref_sign || '',
                    bad_user: 'false',
                    cdn_is_working: 'true',
                    type: meta.vType || 'seria',
                    hash: meta.vHash,
                    id: meta.vId,
                    info: '{}'
                };

                httpJson(net, origin + ftorPath, {
                    timeout: timeoutMs || 9000,
                    post: body,
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                        'Origin': origin,
                        'Referer': meta.pageUrl || (origin + '/'),
                        'X-Requested-With': 'XMLHttpRequest'
                    }
                }, function (json) {
                    var links = json && json.links;
                    if (!links || typeof links !== 'object') return cb(null);
                    var qMap = {};
                    var bestQ = 0;
                    var bestUrl = '';
                    var keys = Object.keys(links);
                    for (var i = 0; i < keys.length; i++) {
                        var k = keys[i];
                        var arr = links[k];
                        if (!Array.isArray(arr) || !arr.length || !arr[0].src) continue;
                        var dec = decodeKodikSrc(arr[0].src);
                        if (!dec) continue;
                        var qNum = parseQualityInt(k);
                        qMap[qNum + 'p'] = dec;
                        if (qNum > bestQ) {
                            bestQ = qNum;
                            bestUrl = dec;
                        }
                    }
                    if (!bestUrl) return cb(null);
                    cb({ file: bestUrl, quality: qMap, maxQuality: bestQ || 720, subtitles: null });
                }, function () {
                    cb(null);
                });
            });
        }

        function buildKodikEpisodes(parsedPage, voiceName, seasonNum) {
            var eps = [];
            for (var i = 0; i < parsedPage.episodes.length; i++) {
                var e = parsedPage.episodes[i];
                eps.push({
                    id: seasonNum + '_' + e.num,
                    season: seasonNum,
                    episode: e.num,
                    quality: 720,
                    qualities: [720, 480, 360],
                    voice_name: voiceName,
                    provider: 'kodik',
                    file: '',
                    streamMeta: {
                        origin: parsedPage.origin,
                        pageUrl: parsedPage.pageUrl,
                        urlParams: parsedPage.urlParams,
                        appJsPath: parsedPage.appJsPath,
                        vType: 'seria',
                        vId: e.id,
                        vHash: e.hash
                    }
                });
            }
            eps.sort(function (a, b) { return a.episode - b.episode; });
            return eps;
        }

        function resolveKodik(movie, net, ids, onDone) {
            ensureKodikToken(net, function (token) {
                var attempts = [];
                var clarify = getClarify(movie);
                var y = movieYear(movie);
                if (!clarify) {
                    if (ids.shiki_id) attempts.push('token=' + encodeURIComponent(token) + '&shikimoriID=' + encodeURIComponent(ids.shiki_id));
                    if (ids.imdb_id) attempts.push('token=' + encodeURIComponent(token) + '&imdbID=' + encodeURIComponent(ids.imdb_id));
                    if (ids.kp_id) attempts.push('token=' + encodeURIComponent(token) + '&kinopoiskID=' + encodeURIComponent(ids.kp_id));
                }
                var qs = getSearchQueries(movie);
                for (var qi = 0; qi < qs.length && qi < 2; qi++) {
                    var qStr = 'token=' + encodeURIComponent(token) + '&title=' + encodeURIComponent(qs[qi]);
                    if (y) qStr += '&year=' + y;
                    attempts.push(qStr);
                }

                var idx = 0;
                function nextAttempt() {
                    if (idx >= attempts.length) return onDone(null);
                    var q = attempts[idx++];
                    httpJson(net, 'https://v1.kod-api.com/get-player?' + q, {
                        timeout: 7000,
                        cors: true
                    }, function (json) {
                        if (!json || !json.found || !json.link) return nextAttempt();
                        var pUrl = json.link.indexOf('//') === 0 ? ('https:' + json.link) : json.link;
                        httpRequest(net, pUrl, {
                            timeout: 8000,
                            headers: { Referer: 'https://shiki-mori.com/' }
                        }, function (html) {
                            var parsed = parseKodikPlayerHtml(html, pUrl);
                            if (!parsed.urlParams) return nextAttempt();

                            var isSer = parsed.episodes.length > 0 || pUrl.indexOf('/serial/') !== -1;
                            var defVoice = json.translation || 'Kodik';

                            if (isSer && parsed.episodes.length) {
                                var sNum = parsed.seasonNum || 1;
                                var voices = [];
                                var activeAdded = false;

                                if (parsed.translations.length) {
                                    for (var ti = 0; ti < parsed.translations.length; ti++) {
                                        var tr = parsed.translations[ti];
                                        if (tr.selected) {
                                            activeAdded = true;
                                            voices.unshift({
                                                name: tr.title,
                                                maxQuality: 720,
                                                episodes: buildKodikEpisodes(parsed, tr.title, sNum),
                                                provider: 'kodik',
                                                kodikLoaded: true
                                            });
                                        } else {
                                            voices.push({
                                                name: tr.title,
                                                maxQuality: 720,
                                                episodes: buildKodikEpisodes(parsed, tr.title, sNum),
                                                provider: 'kodik',
                                                kodikLoaded: false,
                                                kodikMedia: {
                                                    origin: parsed.origin,
                                                    mediaId: tr.id,
                                                    mediaHash: tr.hash,
                                                    mediaType: tr.mediaType || 'serial',
                                                    seasonNum: sNum
                                                }
                                            });
                                        }
                                    }
                                }
                                if (!activeAdded) {
                                    voices.unshift({
                                        name: defVoice,
                                        maxQuality: 720,
                                        episodes: buildKodikEpisodes(parsed, defVoice, sNum),
                                        provider: 'kodik',
                                        kodikLoaded: true
                                    });
                                }

                                return onDone({
                                    id: 'kodik_' + (ids.shiki_id || ids.imdb_id || movie.id),
                                    provider: 'kodik',
                                    sourceName: 'Kodik',
                                    title: movie.name || movie.title || '',
                                    isSerial: true,
                                    seasons: [{
                                        key: String(sNum),
                                        num: sNum,
                                        label: t('tv_season_short') + ' ' + sNum,
                                        loaded: true,
                                        voices: voices
                                    }],
                                    movies: []
                                });
                            }

                            if (!isSer && parsed.vId && parsed.vHash) {
                                var moviesList = [];
                                var hasSel = false;
                                if (parsed.translations.length) {
                                    for (var mti = 0; mti < parsed.translations.length; mti++) {
                                        var mtr = parsed.translations[mti];
                                        if (mtr.selected) {
                                            hasSel = true;
                                            moviesList.unshift({
                                                translation: mtr.title,
                                                file: '',
                                                quality: 720,
                                                qualities: [720, 480, 360],
                                                provider: 'kodik',
                                                kodikStreamMeta: {
                                                    origin: parsed.origin,
                                                    pageUrl: parsed.pageUrl,
                                                    urlParams: parsed.urlParams,
                                                    appJsPath: parsed.appJsPath,
                                                    vType: parsed.vType || 'video',
                                                    vId: parsed.vId,
                                                    vHash: parsed.vHash
                                                }
                                            });
                                        } else {
                                            moviesList.push({
                                                translation: mtr.title,
                                                file: '',
                                                quality: 720,
                                                qualities: [720, 480, 360],
                                                provider: 'kodik',
                                                kodikMedia: {
                                                    origin: parsed.origin,
                                                    mediaId: mtr.id,
                                                    mediaHash: mtr.hash,
                                                    mediaType: mtr.mediaType || 'video'
                                                }
                                            });
                                        }
                                    }
                                }
                                if (!hasSel) {
                                    moviesList.unshift({
                                        translation: defVoice,
                                        file: '',
                                        quality: 720,
                                        qualities: [720, 480, 360],
                                        provider: 'kodik',
                                        kodikStreamMeta: {
                                            origin: parsed.origin,
                                            pageUrl: parsed.pageUrl,
                                            urlParams: parsed.urlParams,
                                            appJsPath: parsed.appJsPath,
                                            vType: parsed.vType || 'video',
                                            vId: parsed.vId,
                                            vHash: parsed.vHash
                                        }
                                    });
                                }

                                return onDone({
                                    id: 'kodik_' + (ids.shiki_id || ids.imdb_id || movie.id),
                                    provider: 'kodik',
                                    sourceName: 'Kodik',
                                    title: movie.title || movie.name || '',
                                    isSerial: false,
                                    seasons: [],
                                    movies: moviesList
                                });
                            }

                            nextAttempt();
                        }, nextAttempt);
                    }, nextAttempt);
                }

                nextAttempt();
            });
        }

        function loadKodikVoice(voiceObj, net, onDone) {
            if (!voiceObj || voiceObj.kodikLoaded || !voiceObj.kodikMedia) return onDone(true);
            var km = voiceObj.kodikMedia;
            var pUrl = (km.origin || 'https://kodikplayer.com') + '/' + (km.mediaType || 'serial') + '/' + km.mediaId + '/' + km.mediaHash + '/720p';
            httpRequest(net, pUrl, {
                timeout: 8000,
                headers: { Referer: 'https://shiki-mori.com/' }
            }, function (html) {
                var parsed = parseKodikPlayerHtml(html, pUrl);
                if (parsed.urlParams && parsed.episodes.length) {
                    voiceObj.episodes = buildKodikEpisodes(parsed, voiceObj.name, km.seasonNum || parsed.seasonNum || 1);
                    voiceObj.kodikLoaded = true;
                    onDone(true);
                } else {
                    onDone(false);
                }
            }, function () {
                onDone(false);
            });
        }

        /* ---------------- Провайдер 3: AniLibria / AniLiberty API v1 ---------------- */

        function anilibriaRequest(net, path, onOk, onErr) {
            var list = [];
            if (anilibriaAlive) list.push(anilibriaAlive);
            for (var i = 0; i < anilibriaMirrors.length; i++) {
                if (list.indexOf(anilibriaMirrors[i]) === -1) list.push(anilibriaMirrors[i]);
            }
            var idx = 0;
            function attempt() {
                if (idx >= list.length) return onErr();
                var host = list[idx++];
                httpJson(net, 'https://' + host + path, { timeout: 7000 }, function (json) {
                    anilibriaAlive = host;
                    onOk(json);
                }, attempt);
            }
            attempt();
        }

        function fixLibriaHls(url) {
            if (!url || typeof url !== 'string') return '';
            if (/^https?:\/\//i.test(url)) return url;
            if (url.indexOf('//') === 0) return 'https:' + url;
            return 'https://cache.libria.fun' + (url.charAt(0) === '/' ? url : ('/' + url));
        }

        function resolveAniLibria(movie, net, onDone) {
            var queries = getSearchQueries(movie);
            if (!queries.length) return onDone(null);
            var qIdx = 0;

            function tryQuery() {
                if (qIdx >= queries.length) return onDone(null);
                var q = queries[qIdx++];
                anilibriaRequest(net, '/api/v1/app/search/releases?query=' + encodeURIComponent(q), function (arr) {
                    if (!Array.isArray(arr) || !arr.length) return tryQuery();
                    var best = null;
                    var bestScore = 0;
                    for (var i = 0; i < arr.length; i++) {
                        var rel = arr[i];
                        if (!rel || !rel.id) continue;
                        var titles = [];
                        if (rel.name) {
                            if (rel.name.main) titles.push(rel.name.main);
                            if (rel.name.english) titles.push(rel.name.english);
                            if (rel.name.alternative) titles.push(rel.name.alternative);
                        }
                        var sc = scoreCandidate(titles, rel.year, movie);
                        if (sc > bestScore) {
                            bestScore = sc;
                            best = rel;
                        }
                    }
                    if (!best) return tryQuery();

                    anilibriaRequest(net, '/api/v1/anime/releases/' + encodeURIComponent(best.id), function (full) {
                        var rawEps = full && Array.isArray(full.episodes) ? full.episodes : [];
                        if (!rawEps.length) return tryQuery();

                        var serial = isSerialMovie(movie);
                        if (!serial && rawEps.length === 1) {
                            var e0 = rawEps[0];
                            var qMap = {};
                            var quals = [];
                            var bestU = '';
                            var maxQ = 0;
                            if (e0.hls_1080) { qMap['1080p'] = fixLibriaHls(e0.hls_1080); quals.push(1080); bestU = qMap['1080p']; maxQ = 1080; }
                            if (e0.hls_720) { qMap['720p'] = fixLibriaHls(e0.hls_720); quals.push(720); if (!bestU) { bestU = qMap['720p']; maxQ = 720; } }
                            if (e0.hls_480) { qMap['480p'] = fixLibriaHls(e0.hls_480); quals.push(480); if (!bestU) { bestU = qMap['480p']; maxQ = 480; } }
                            if (!bestU) return tryQuery();
                            return onDone({
                                id: 'anilibria_' + best.id,
                                provider: 'anilibria',
                                sourceName: 'AniLibria',
                                title: movie.title || movie.name || '',
                                isSerial: false,
                                seasons: [],
                                movies: [{
                                    translation: 'AniLibria',
                                    file: bestU,
                                    quality: maxQ || 1080,
                                    qualities: quals,
                                    qualitiesMap: qMap,
                                    subtitles: null
                                }]
                            });
                        }

                        var eps = [];
                        var voiceMaxQ = 0;
                        for (var ei = 0; ei < rawEps.length; ei++) {
                            var ep = rawEps[ei];
                            if (!ep) continue;
                            var eNum = parseInt(ep.ordinal, 10) || (ei + 1);
                            var eqMap = {};
                            var eQuals = [];
                            var eBest = '';
                            var eMax = 0;
                            if (ep.hls_1080) { eqMap['1080p'] = fixLibriaHls(ep.hls_1080); eQuals.push(1080); eBest = eqMap['1080p']; eMax = 1080; }
                            if (ep.hls_720) { eqMap['720p'] = fixLibriaHls(ep.hls_720); eQuals.push(720); if (!eBest) { eBest = eqMap['720p']; eMax = 720; } }
                            if (ep.hls_480) { eqMap['480p'] = fixLibriaHls(ep.hls_480); eQuals.push(480); if (!eBest) { eBest = eqMap['480p']; eMax = 480; } }
                            if (!eBest) continue;
                            if (eMax > voiceMaxQ) voiceMaxQ = eMax;
                            eps.push({
                                id: '1_' + eNum,
                                season: 1,
                                episode: eNum,
                                quality: eMax || 1080,
                                qualities: eQuals,
                                voice_name: 'AniLibria',
                                provider: 'anilibria',
                                file: eBest,
                                qualitiesMap: eqMap,
                                subtitles: null
                            });
                        }
                        if (!eps.length) return tryQuery();
                        eps.sort(function (a, b) { return a.episode - b.episode; });

                        onDone({
                            id: 'anilibria_' + best.id,
                            provider: 'anilibria',
                            sourceName: 'AniLibria',
                            title: movie.name || movie.title || '',
                            isSerial: true,
                            seasons: [{
                                key: '1',
                                num: 1,
                                label: t('tv_season_short') + ' 1',
                                loaded: true,
                                voices: [{
                                    name: 'AniLibria',
                                    maxQuality: voiceMaxQ || 1080,
                                    episodes: eps,
                                    provider: 'anilibria'
                                }]
                            }],
                            movies: []
                        });
                    }, tryQuery);
                }, tryQuery);
            }

            tryQuery();
        }

        /* ---------------- Провайдер 4: AnimeVost (api.animetop.info) ---------------- */

        function resolveAnimeVost(movie, net, onDone) {
            var queries = getSearchQueries(movie);
            if (!queries.length) return onDone(null);
            var qIdx = 0;

            function tryQuery() {
                if (qIdx >= queries.length) return onDone(null);
                var q = queries[qIdx++];
                httpJson(net, 'https://api.animetop.info/v1/search', {
                    timeout: 7000,
                    cors: true,
                    post: { name: q },
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
                }, function (res) {
                    var arr = res && Array.isArray(res.data) ? res.data : [];
                    if (!arr.length) return tryQuery();
                    var best = null;
                    var bestScore = 0;
                    for (var i = 0; i < arr.length; i++) {
                        var item = arr[i];
                        if (!item || !item.id || !item.title) continue;
                        var cleanTitle = String(item.title).replace(/\[[^\]]*\]/g, '').trim();
                        var parts = cleanTitle.split('/');
                        var sc = scoreCandidate(parts.concat([cleanTitle]), item.year, movie);
                        if (sc > bestScore) {
                            bestScore = sc;
                            best = item;
                        }
                    }
                    if (!best) return tryQuery();

                    httpJson(net, 'https://api.animetop.info/v1/playlist', {
                        timeout: 7000,
                        cors: true,
                        post: { id: best.id },
                        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
                    }, function (pl) {
                        if (!Array.isArray(pl) || !pl.length) return tryQuery();
                        var eps = [];
                        for (var ei = 0; ei < pl.length; ei++) {
                            var ep = pl[ei];
                            if (!ep || (!ep.hd && !ep.std)) continue;
                            var numM = String(ep.name || '').match(/(\d+)/);
                            var eNum = numM ? parseInt(numM[1], 10) : (ei + 1);
                            var qMap = {};
                            var quals = [];
                            if (ep.hd) { qMap['720p'] = ep.hd; quals.push(720); }
                            if (ep.std) { qMap['480p'] = ep.std; quals.push(480); }
                            eps.push({
                                id: '1_' + eNum,
                                season: 1,
                                episode: eNum,
                                quality: ep.hd ? 720 : 480,
                                qualities: quals,
                                voice_name: 'AnimeVost',
                                provider: 'animevost',
                                file: ep.hd || ep.std,
                                qualitiesMap: qMap,
                                subtitles: null
                            });
                        }
                        if (!eps.length) return tryQuery();
                        eps.sort(function (a, b) { return a.episode - b.episode; });

                        onDone({
                            id: 'animevost_' + best.id,
                            provider: 'animevost',
                            sourceName: 'AnimeVost',
                            title: movie.name || movie.title || '',
                            isSerial: true,
                            seasons: [{
                                key: '1',
                                num: 1,
                                label: t('tv_season_short') + ' 1',
                                loaded: true,
                                voices: [{
                                    name: 'AnimeVost',
                                    maxQuality: 720,
                                    episodes: eps,
                                    provider: 'animevost'
                                }]
                            }],
                            movies: []
                        });
                    }, tryQuery);
                }, tryQuery);
            }

            tryQuery();
        }

        /* ---------------- Спільний парсер плеєрів Ashdi / HDVBUA (PlayerJS) ---------------- */

        function parsePlayerJsFile(iframeHtml) {
            if (!iframeHtml) return null;
            // Спочатку шукаємо JSON-масив плейлиста: file: '[...]' або file: [...]
            var arrStrM = iframeHtml.match(/file\s*:\s*'(\[\s*\{[\s\S]*?\}\s*\])'/);
            if (!arrStrM) arrStrM = iframeHtml.match(/file\s*:\s*"(\[\s*\{[\s\S]*?\}\s*\])"/);
            if (arrStrM && arrStrM[1]) {
                try {
                    var unesc = arrStrM[1].replace(/\\"/g, '"').replace(/\\\//g, '/');
                    return { type: 'tree', data: JSON.parse(unesc) };
                } catch (e) {}
            }
            var rawArrPos = iframeHtml.search(/file\s*:\s*\[\s*\{/);
            if (rawArrPos !== -1) {
                var parsedArr = extractBalancedJson(iframeHtml, iframeHtml.indexOf('[', rawArrPos));
                if (Array.isArray(parsedArr) && parsedArr.length) {
                    return { type: 'tree', data: parsedArr };
                }
            }
            // Одиночний потік: file: "https://...m3u8"
            var singleM = iframeHtml.match(/file\s*:\s*["'](https?:\/\/[^"']+(?:\.m3u8|\.mp4)[^"']*)["']/i);
            if (!singleM) singleM = iframeHtml.match(/(https?:\/\/[^"'\s\\]+\.m3u8[^"'\s\\]*)/i);
            if (singleM && singleM[1]) {
                return { type: 'single', url: singleM[1].replace(/\\\//g, '/') };
            }
            return null;
        }

        function parsePlayerJsTree(tree, providerId, sourceName, defaultVoice) {
            if (!Array.isArray(tree) || !tree.length) return { seasons: [], movies: [] };

            var seasonsMap = {};
            var seasonsOrder = [];
            var moviesList = [];

            function addEp(seasonNum, voiceName, epNum, url) {
                if (!url) return;
                var sNum = seasonNum > 0 ? seasonNum : 1;
                var vName = String(voiceName || defaultVoice || 'Українська').trim() || 'Українська';
                if (!seasonsMap[sNum]) {
                    seasonsMap[sNum] = { num: sNum, voicesMap: {}, voicesOrder: [] };
                    seasonsOrder.push(sNum);
                }
                var sObj = seasonsMap[sNum];
                if (!sObj.voicesMap[vName]) {
                    sObj.voicesMap[vName] = [];
                    sObj.voicesOrder.push(vName);
                }
                sObj.voicesMap[vName].push({
                    id: sNum + '_' + epNum,
                    season: sNum,
                    episode: epNum,
                    quality: 1080,
                    qualities: [1080],
                    voice_name: vName,
                    provider: providerId,
                    file: url,
                    qualitiesMap: { '1080p': url },
                    subtitles: null
                });
            }

            function numFromTitle(title, fallback) {
                var m = String(title || '').match(/(\d+)/);
                return m ? (parseInt(m[1], 10) || fallback) : fallback;
            }

            function isSeasonLabel(title) {
                return /сезон|season/i.test(String(title || ''));
            }

            function isEpisodeLabel(title) {
                return /серія|серия|episode|епізод|эпизод/i.test(String(title || ''));
            }

            function walk(nodes, curSeason, curVoice) {
                for (var i = 0; i < nodes.length; i++) {
                    var node = nodes[i];
                    if (!node) continue;
                    var title = decodeHtmlEntities(node.title || '');
                    if (Array.isArray(node.folder) && node.folder.length) {
                        var nextSeason = curSeason;
                        var nextVoice = curVoice;
                        if (isSeasonLabel(title)) {
                            nextSeason = numFromTitle(title, curSeason || 1);
                        } else if (title) {
                            nextVoice = title;
                        }
                        walk(node.folder, nextSeason, nextVoice);
                    } else if (node.file) {
                        var url = String(node.file).replace(/\\\//g, '/');
                        if (curSeason || curVoice || isEpisodeLabel(title)) {
                            addEp(curSeason || 1, curVoice || defaultVoice, numFromTitle(title, i + 1), url);
                        } else {
                            moviesList.push({
                                translation: title || defaultVoice || 'Українська',
                                file: url,
                                quality: 1080,
                                qualities: [1080],
                                qualitiesMap: { '1080p': url },
                                subtitles: null
                            });
                        }
                    }
                }
            }

            walk(tree, 0, '');

            seasonsOrder.sort(function (a, b) { return a - b; });
            var seasons = [];
            for (var si = 0; si < seasonsOrder.length; si++) {
                var sKey = seasonsOrder[si];
                var sData = seasonsMap[sKey];
                var voices = [];
                for (var vi = 0; vi < sData.voicesOrder.length; vi++) {
                    var vn = sData.voicesOrder[vi];
                    var eps = sData.voicesMap[vn];
                    eps.sort(function (a, b) { return a.episode - b.episode; });
                    voices.push({
                        name: vn,
                        maxQuality: 1080,
                        episodes: eps,
                        provider: providerId
                    });
                }
                if (voices.length) {
                    seasons.push({
                        key: String(sKey),
                        num: sKey,
                        label: t('tv_season_short') + ' ' + sKey,
                        loaded: true,
                        voices: voices
                    });
                }
            }

            return { seasons: seasons, movies: moviesList };
        }

        function findUaIframeUrl(pageHtml) {
            if (!pageHtml) return '';
            var m = pageHtml.match(/https?:\/\/(?:ashdi\.vip|hdvbua\.pro|tortuga\.wtf|zetvideo\.net)\/(?:vod|serial|embed|vid)\/[^"'\s<>\\]+/i);
            if (m && m[0]) return m[0].replace(/\\\//g, '/');
            var ifr = pageHtml.match(/<iframe[^>]+src=["'](https?:\/\/[^"']+)["']/i);
            if (ifr && ifr[1] && !/youtube|youtu\.be|google/i.test(ifr[1])) return ifr[1];
            return '';
        }

        /* ---------------- Провайдер 5: Eneyida (eneyida.tv → Ashdi/HDVBUA) ---------------- */

        function resolveEneyida(movie, net, onDone) {
            var queries = getSearchQueries(movie);
            if (!queries.length) return onDone(null);
            var qIdx = 0;

            function tryQuery() {
                if (qIdx >= queries.length) return onDone(null);
                var q = queries[qIdx++];
                var searchUrl = 'https://eneyida.tv/index.php?do=search&subaction=search&story=' + encodeURIComponent(q);
                httpRequest(net, searchUrl, { timeout: 8000 }, function (html) {
                    var bestLink = '';
                    var bestScore = 0;
                    var linkRe = /<a[^>]+href="(https:\/\/eneyida\.tv\/\d+-[^"]+\.html)"[^>]*>([\s\S]*?)<\/a>/gi;
                    var lm;
                    while ((lm = linkRe.exec(html)) !== null) {
                        var href = lm[1];
                        var text = decodeHtmlEntities(lm[2]);
                        if (!text || text.length < 2) continue;
                        var ctx = html.slice(Math.max(0, lm.index - 200), Math.min(html.length, lm.index + 500));
                        var yM = ctx.match(/\b(19\d{2}|20\d{2})\b/);
                        var origM = ctx.match(/short_subtitle[^>]*>([^<]+)</i);
                        var titles = [text];
                        if (origM && origM[1]) titles.push(decodeHtmlEntities(origM[1]));
                        var sc = scoreCandidate(titles, yM ? yM[1] : 0, movie);
                        if (sc > bestScore) {
                            bestScore = sc;
                            bestLink = href;
                        }
                    }
                    if (!bestLink) return tryQuery();

                    httpRequest(net, bestLink, { timeout: 8000 }, function (pageHtml) {
                        var iframeUrl = findUaIframeUrl(pageHtml);
                        if (!iframeUrl) return tryQuery();

                        httpRequest(net, iframeUrl, {
                            timeout: 8000,
                            headers: { Referer: bestLink }
                        }, function (iframeHtml) {
                            var pjs = parsePlayerJsFile(iframeHtml);
                            if (!pjs) return tryQuery();

                            if (pjs.type === 'tree') {
                                var built = parsePlayerJsTree(pjs.data, 'eneyida', 'Eneyida', 'Українська');
                                if (isSerialMovie(movie) && built.seasons.length) {
                                    return onDone({
                                        id: 'eneyida_' + movie.id,
                                        provider: 'eneyida',
                                        sourceName: 'Eneyida',
                                        title: movie.name || movie.title || '',
                                        isSerial: true,
                                        seasons: built.seasons,
                                        movies: []
                                    });
                                }
                                if (!isSerialMovie(movie) && built.movies.length) {
                                    return onDone({
                                        id: 'eneyida_' + movie.id,
                                        provider: 'eneyida',
                                        sourceName: 'Eneyida',
                                        title: movie.title || movie.name || '',
                                        isSerial: false,
                                        seasons: [],
                                        movies: built.movies
                                    });
                                }
                            } else if (pjs.type === 'single' && pjs.url && !isSerialMovie(movie)) {
                                return onDone({
                                    id: 'eneyida_' + movie.id,
                                    provider: 'eneyida',
                                    sourceName: 'Eneyida',
                                    title: movie.title || movie.name || '',
                                    isSerial: false,
                                    seasons: [],
                                    movies: [{
                                        translation: 'Українська (Eneyida)',
                                        file: pjs.url,
                                        quality: 1080,
                                        qualities: [1080],
                                        qualitiesMap: { '1080p': pjs.url },
                                        subtitles: null
                                    }]
                                });
                            }

                            tryQuery();
                        }, tryQuery);
                    }, tryQuery);
                }, tryQuery);
            }

            tryQuery();
        }

        /* ---------------- Провайдер 6: UASerials (uaserials.my → HDVBUA/Ashdi) ---------------- */

        function resolveUaSerials(movie, net, onDone) {
            var queries = getSearchQueries(movie);
            if (!queries.length) return onDone(null);
            var qIdx = 0;

            function tryQuery() {
                if (qIdx >= queries.length) return onDone(null);
                var q = queries[qIdx++];
                httpRequest(net, 'https://uaserials.my/index.php?do=search', {
                    timeout: 8000,
                    post: { do: 'search', subaction: 'search', story: q },
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
                }, function (html) {
                    var bestLink = '';
                    var bestScore = 0;
                    var linkRe = /<a[^>]+href="(https:\/\/uaserials\.my\/\d+-[^"]+\.html)"[^>]*>([\s\S]*?)<\/a>/gi;
                    var lm;
                    var seen = {};
                    while ((lm = linkRe.exec(html)) !== null) {
                        var href = lm[1];
                        if (seen[href]) continue;
                        var ctx = html.slice(lm.index, Math.min(html.length, lm.index + 650));
                        var titleM = ctx.match(/th-title[^>]*>([^<]+)</i);
                        var origM = ctx.match(/th-title-oname[^>]*>([^<]+)</i);
                        var t1 = titleM ? decodeHtmlEntities(titleM[1]) : decodeHtmlEntities(lm[2]);
                        if (!t1 || t1.length < 2) continue;
                        seen[href] = true;
                        var titles = [t1];
                        if (origM && origM[1]) titles.push(decodeHtmlEntities(origM[1]));
                        var yM = ctx.match(/\b(19\d{2}|20\d{2})\b/);
                        var sc = scoreCandidate(titles, yM ? yM[1] : 0, movie);
                        // Віддаємо перевагу першому сезону, якщо сторінки розділені за сезонами
                        if (sc > 0 && /sezon-1|сезон\s*1/i.test(href + ' ' + t1)) sc += 1;
                        if (sc > bestScore) {
                            bestScore = sc;
                            bestLink = href;
                        }
                    }
                    if (!bestLink) return tryQuery();

                    httpRequest(net, bestLink, { timeout: 8000 }, function (pageHtml) {
                        var iframeUrl = findUaIframeUrl(pageHtml);
                        if (!iframeUrl) return tryQuery();

                        httpRequest(net, iframeUrl, {
                            timeout: 8000,
                            headers: { Referer: 'https://uaserials.my/' }
                        }, function (iframeHtml) {
                            var pjs = parsePlayerJsFile(iframeHtml);
                            if (!pjs || pjs.type !== 'tree') return tryQuery();

                            var built = parsePlayerJsTree(pjs.data, 'uaserials', 'UASerials', 'Українська');
                            if (!built.seasons.length) return tryQuery();

                            onDone({
                                id: 'uaserials_' + movie.id,
                                provider: 'uaserials',
                                sourceName: 'UASerials',
                                title: movie.name || movie.title || '',
                                isSerial: true,
                                seasons: built.seasons,
                                movies: []
                            });
                        }, tryQuery);
                    }, tryQuery);
                }, tryQuery);
            }

            tryQuery();
        }

        /* ---------------- Провайдер 7: HDRezka (автодзеркала + деобфускація) ---------------- */

        function getHdRezkaMirrors() {
            var custom = String(Lampa.Storage.value(REZKA_MIRROR_KEY, '') || '').trim();
            custom = custom.replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
            var list = [];
            if (custom) list.push(custom);
            for (var i = 0; i < hdrezkaDefaultMirrors.length; i++) {
                if (list.indexOf(hdrezkaDefaultMirrors[i]) === -1) list.push(hdrezkaDefaultMirrors[i]);
            }
            return list;
        }

        function decodeRezkaStreams(raw) {
            var str = String(raw || '').trim();
            if (!str) return {};
            if (str.indexOf('#h') === 0) {
                var body = str.slice(2);
                var trash = ['$$!!@$$@^!@#$$@', '@@@@@!##!^^^', '####^!!##!@@', '^^^!@##!!##', '$$#!!@#!@##'];
                var b64Trash = [];
                for (var i = 0; i < trash.length; i++) {
                    try { b64Trash.push(btoa(trash[i])); } catch (e) {}
                }
                for (var a = 0; a < trash.length; a++) {
                    for (var b = 0; b < trash.length; b++) {
                        try { b64Trash.push(btoa(trash[a] + trash[b])); } catch (e) {}
                    }
                }
                var cleaned = body.replace(/\/\/_\/\//g, '');
                for (var tIdx = 0; tIdx < b64Trash.length; tIdx++) {
                    if (b64Trash[tIdx]) cleaned = cleaned.split(b64Trash[tIdx]).join('');
                }
                try { str = atob(cleaned); } catch (e) { str = ''; }
            }
            if (!str) return {};
            var map = {};
            var parts = str.split(',');
            for (var p = 0; p < parts.length; p++) {
                var m = parts[p].match(/\[([^\]]+)\](.+)$/);
                if (!m) continue;
                var qNum = parseQualityInt(m[1]);
                var urls = m[2].split(' or ');
                var picked = '';
                for (var u = 0; u < urls.length; u++) {
                    var cand = String(urls[u] || '').trim();
                    if (/^https?:\/\//i.test(cand)) {
                        if (cand.indexOf('.m3u8') !== -1) { picked = cand; break; }
                        if (!picked) picked = cand;
                    }
                }
                if (picked) {
                    var qKey = qNum >= 2160 ? '2160p' : (qNum + 'p');
                    if (!map[qKey]) map[qKey] = picked;
                }
            }
            return map;
        }

        function pickBestFromQualityMap(qMap) {
            var bestQ = 0;
            var bestUrl = '';
            var quals = [];
            for (var k in qMap) {
                if (!qMap.hasOwnProperty(k) || !qMap[k]) continue;
                var n = parseQualityInt(k);
                if (quals.indexOf(n) === -1) quals.push(n);
                if (n > bestQ) {
                    bestQ = n;
                    bestUrl = qMap[k];
                }
            }
            quals.sort(function (a, b) { return b - a; });
            return { bestUrl: bestUrl, maxQuality: bestQ || 720, quals: quals };
        }

        function fetchRezkaCdn(net, host, pageUrl, payload, onOk, onErr) {
            httpJson(net, 'https://' + host + '/ajax/get_cdn_series/?t=' + Date.now(), {
                timeout: 8000,
                post: payload,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                    'Referer': pageUrl,
                    'X-Requested-With': 'XMLHttpRequest'
                }
            }, function (json) {
                if (json && json.success) onOk(json);
                else if (onErr) onErr();
            }, onErr);
        }

        function parseRezkaEpisodesHtml(html, host, pageUrl, postId, trId, voiceName) {
            var seasonsMap = {};
            var order = [];
            var epRe = /data-season_id="(\d+)"[^>]*data-episode_id="(\d+)"/gi;
            var em;
            while ((em = epRe.exec(html || '')) !== null) {
                var sNum = parseInt(em[1], 10) || 1;
                var eNum = parseInt(em[2], 10) || 1;
                if (!seasonsMap[sNum]) {
                    seasonsMap[sNum] = [];
                    order.push(sNum);
                }
                seasonsMap[sNum].push({
                    id: sNum + '_' + eNum,
                    season: sNum,
                    episode: eNum,
                    quality: 1080,
                    qualities: [1080, 720, 480],
                    voice_name: voiceName,
                    provider: 'hdrezka',
                    file: '',
                    streamMeta: {
                        host: host,
                        pageUrl: pageUrl,
                        postId: postId,
                        translatorId: trId,
                        season: sNum,
                        episode: eNum
                    }
                });
            }
            order.sort(function (a, b) { return a - b; });
            return { seasonsMap: seasonsMap, order: order };
        }

        function resolveHdRezka(movie, net, onDone) {
            var mirrors = getHdRezkaMirrors();
            var queries = getSearchQueries(movie);
            if (!mirrors.length || !queries.length) return onDone(null);

            var mIdx = 0;
            function tryMirror() {
                if (mIdx >= mirrors.length) return onDone(null);
                var host = mirrors[mIdx++];
                var qIdx = 0;

                function tryQuery() {
                    if (qIdx >= queries.length || qIdx >= 2) return tryMirror();
                    var q = queries[qIdx++];
                    httpRequest(net, 'https://' + host + '/engine/ajax/search.php?q=' + encodeURIComponent(q), {
                        timeout: 6500
                    }, function (html) {
                        var bestLink = '';
                        var bestScore = 0;
                        var liRe = /<li[^>]*>\s*<a[^>]+href="(https?:\/\/[^"]+\.html)"[^>]*>([\s\S]*?)<\/a>/gi;
                        var lm;
                        while ((lm = liRe.exec(html || '')) !== null) {
                            var href = lm[1];
                            var fullText = decodeHtmlEntities(lm[2]);
                            var entM = lm[2].match(/class="enty"[^>]*>([\s\S]*?)<\/span>/i);
                            var mainT = entM ? decodeHtmlEntities(entM[1]) : fullText;
                            var yM = fullText.match(/\(([^)]*)\)/);
                            var yNum = yM ? (yM[1].match(/\b(19\d{2}|20\d{2})\b/) || [])[1] : 0;
                            var origInParen = yM ? yM[1].split(',')[0].trim() : '';
                            var titles = [mainT];
                            if (origInParen && !/^\d{4}/.test(origInParen)) titles.push(origInParen);
                            var sc = scoreCandidate(titles, yNum, movie);
                            if (sc > bestScore) {
                                bestScore = sc;
                                bestLink = href;
                            }
                        }
                        if (!bestLink) return tryQuery();

                        httpRequest(net, bestLink, { timeout: 7500 }, function (pageHtml) {
                            if (!pageHtml || /в вашем регионе|недоступен в вашей стране/i.test(pageHtml)) {
                                return tryMirror();
                            }

                            var movInit = pageHtml.match(/initCDNMoviesEvents\((\d+),\s*(\d+)/);
                            var serInit = pageHtml.match(/initCDNSeriesEvents\((\d+),\s*(\d+)/);
                            if (!movInit && !serInit) return tryMirror();

                            var translators = [];
                            var trRe = /<li[^>]+data-translator_id="(\d+)"[^>]*>([\s\S]*?)<\/li>/gi;
                            var tm;
                            while ((tm = trRe.exec(pageHtml)) !== null) {
                                var tid = tm[1];
                                var tName = decodeHtmlEntities(tm[2]);
                                if (tid && tName) translators.push({ id: tid, name: tName });
                            }

                            if (serInit) {
                                var postId = serInit[1];
                                var defTr = serInit[2];
                                var defName = 'HDRezka';
                                for (var ti = 0; ti < translators.length; ti++) {
                                    if (translators[ti].id === defTr) { defName = translators[ti].name; break; }
                                }
                                var parsedEps = parseRezkaEpisodesHtml(pageHtml, host, bestLink, postId, defTr, defName);
                                if (!parsedEps.order.length) return tryMirror();

                                var seasons = [];
                                for (var si = 0; si < parsedEps.order.length; si++) {
                                    var sNum = parsedEps.order[si];
                                    var baseEps = parsedEps.seasonsMap[sNum];
                                    baseEps.sort(function (a, b) { return a.episode - b.episode; });
                                    var voices = [{
                                        name: defName,
                                        maxQuality: 1080,
                                        episodes: baseEps,
                                        provider: 'hdrezka'
                                    }];
                                    for (var vi = 0; vi < translators.length; vi++) {
                                        if (translators[vi].id === defTr) continue;
                                        var vEps = [];
                                        for (var ei = 0; ei < baseEps.length; ei++) {
                                            vEps.push({
                                                id: baseEps[ei].id,
                                                season: baseEps[ei].season,
                                                episode: baseEps[ei].episode,
                                                quality: 1080,
                                                qualities: [1080, 720, 480],
                                                voice_name: translators[vi].name,
                                                provider: 'hdrezka',
                                                file: '',
                                                streamMeta: {
                                                    host: host,
                                                    pageUrl: bestLink,
                                                    postId: postId,
                                                    translatorId: translators[vi].id,
                                                    season: baseEps[ei].season,
                                                    episode: baseEps[ei].episode
                                                }
                                            });
                                        }
                                        voices.push({
                                            name: translators[vi].name,
                                            maxQuality: 1080,
                                            episodes: vEps,
                                            provider: 'hdrezka'
                                        });
                                    }
                                    seasons.push({
                                        key: String(sNum),
                                        num: sNum,
                                        label: t('tv_season_short') + ' ' + sNum,
                                        loaded: true,
                                        voices: voices
                                    });
                                }

                                return onDone({
                                    id: 'hdrezka_' + postId,
                                    provider: 'hdrezka',
                                    sourceName: 'HDRezka',
                                    title: movie.name || movie.title || '',
                                    isSerial: true,
                                    seasons: seasons,
                                    movies: []
                                });
                            }

                            if (movInit) {
                                var mPostId = movInit[1];
                                var mDefTr = movInit[2];
                                var streamM = pageHtml.match(/"streams"\s*:\s*"([^"]+)"/);
                                var defQMap = streamM ? decodeRezkaStreams(streamM[1].replace(/\\\//g, '/')) : {};
                                var defPicked = pickBestFromQualityMap(defQMap);
                                var moviesList = [];

                                if (!translators.length) {
                                    translators.push({ id: mDefTr, name: 'HDRezka' });
                                }
                                for (var mti = 0; mti < translators.length; mti++) {
                                    var mtr = translators[mti];
                                    var isDef = mtr.id === mDefTr && !!defPicked.bestUrl;
                                    moviesList.push({
                                        translation: mtr.name,
                                        file: isDef ? defPicked.bestUrl : '',
                                        quality: isDef ? defPicked.maxQuality : 1080,
                                        qualities: isDef ? defPicked.quals : [1080, 720, 480],
                                        qualitiesMap: isDef ? defQMap : null,
                                        provider: 'hdrezka',
                                        rezkaMeta: {
                                            host: host,
                                            pageUrl: bestLink,
                                            postId: mPostId,
                                            translatorId: mtr.id
                                        }
                                    });
                                }

                                if (moviesList.length) {
                                    return onDone({
                                        id: 'hdrezka_' + mPostId,
                                        provider: 'hdrezka',
                                        sourceName: 'HDRezka',
                                        title: movie.title || movie.name || '',
                                        isSerial: false,
                                        seasons: [],
                                        movies: moviesList
                                    });
                                }
                            }

                            tryMirror();
                        }, tryMirror);
                    }, tryMirror);
                }

                tryQuery();
            }

            tryMirror();
        }

        /* ---------------- Резолв конкретного провайдера та автоперебір ---------------- */

        function resolveSingleProvider(providerId, movie, net, onDone) {
            if (!movie || !providerId) return onDone(null);
            if (providerId === 'anilibria') return resolveAniLibria(movie, net, onDone);
            if (providerId === 'animevost') return resolveAnimeVost(movie, net, onDone);
            if (providerId === 'eneyida') return resolveEneyida(movie, net, onDone);
            if (providerId === 'uaserials') return resolveUaSerials(movie, net, onDone);
            if (providerId === 'hdrezka') return resolveHdRezka(movie, net, onDone);

            if (providerId === 'collaps' || providerId === 'kodik') {
                return ensureExternalIds(movie, net, function (ids) {
                    if (providerId === 'collaps') resolveCollaps(movie, net, ids, onDone);
                    else resolveKodik(movie, net, ids, onDone);
                });
            }

            onDone(null);
        }

        function resolveBuiltInChain(movie, net, excludeIds, onProgress, onDone) {
            var ordered = getOrderedProviderIds(movie, false);
            var chain = [];
            for (var i = 0; i < ordered.length; i++) {
                var id = ordered[i];
                if (!isBuiltIn(id)) continue;
                if (excludeIds && excludeIds.indexOf(id) !== -1) continue;
                chain.push(id);
            }
            if (!chain.length) return onDone(null);

            var idx = 0;
            function next() {
                if (idx >= chain.length) return onDone(null);
                var pid = chain[idx++];
                if (onProgress) onProgress(getProviderName(pid), pid);
                resolveSingleProvider(pid, movie, net, function (res) {
                    if (res) onDone(res);
                    else next();
                });
            }
            next();
        }

        function loadVoice(movie, parsedPost, seasonIdx, voiceIdx, net, onDone) {
            if (!parsedPost || !parsedPost.seasons || !parsedPost.seasons[seasonIdx]) return onDone(false);
            var s = parsedPost.seasons[seasonIdx];
            var v = s.voices && s.voices[voiceIdx];
            if (!v) return onDone(false);
            if (parsedPost.provider === 'kodik' && !v.kodikLoaded && v.kodikMedia) {
                return loadKodikVoice(v, net, onDone);
            }
            onDone(true);
        }

        /* ---------------- Уніфікований запуск потоку (фільм / серія) ---------------- */

        function epCacheKey(provider, movieId, season, ep, voice) {
            return provider + ':' + movieId + ':' + season + ':' + ep + ':' + String(voice || '').toLowerCase();
        }

        function resolveEpisodeStream(movie, ep, net, cb, timeoutMs) {
            if (!ep) return cb(null);
            if (ep.file) {
                return cb({ file: ep.file, quality: ep.qualitiesMap || null, subtitles: ep.subtitles || null });
            }

            var ck = epCacheKey(ep.provider, movie.id, ep.season, ep.episode, ep.voice_name);
            if (epStreamCache[ck] && epStreamCache[ck].file) {
                return cb(epStreamCache[ck]);
            }

            if (ep.provider === 'kodik' && ep.streamMeta) {
                return fetchKodikStream(net, ep.streamMeta, function (res) {
                    if (res && res.file) {
                        ep.file = res.file;
                        ep.qualitiesMap = res.quality;
                        epStreamCache[ck] = res;
                    }
                    cb(res);
                }, timeoutMs);
            }

            if (ep.provider === 'hdrezka' && ep.streamMeta) {
                var sm = ep.streamMeta;
                return fetchRezkaCdn(net, sm.host, sm.pageUrl, {
                    id: sm.postId,
                    translator_id: sm.translatorId,
                    season: sm.season,
                    episode: sm.episode,
                    action: 'get_stream'
                }, function (json) {
                    var qMap = decodeRezkaStreams(json.url || '');
                    var picked = pickBestFromQualityMap(qMap);
                    if (!picked.bestUrl) return cb(null);
                    var res = { file: picked.bestUrl, quality: qMap, subtitles: null };
                    ep.file = res.file;
                    ep.qualitiesMap = qMap;
                    epStreamCache[ck] = res;
                    cb(res);
                }, function () {
                    cb(null);
                });
            }

            cb(null);
        }

        function resolveMovieStream(mv, net, cb) {
            if (!mv) return cb(null);
            if (mv.file) {
                return cb({ file: mv.file, quality: mv.qualitiesMap || null, subtitles: mv.subtitles || null });
            }
            if (mv.provider === 'kodik') {
                if (mv.kodikStreamMeta) {
                    return fetchKodikStream(net, mv.kodikStreamMeta, function (res) {
                        if (res && res.file) {
                            mv.file = res.file;
                            mv.qualitiesMap = res.quality;
                        }
                        cb(res);
                    });
                }
                if (mv.kodikMedia) {
                    var km = mv.kodikMedia;
                    var pUrl = (km.origin || 'https://kodikplayer.com') + '/' + (km.mediaType || 'video') + '/' + km.mediaId + '/' + km.mediaHash + '/720p';
                    return httpRequest(net, pUrl, {
                        timeout: 8000,
                        headers: { Referer: 'https://shiki-mori.com/' }
                    }, function (html) {
                        var parsed = parseKodikPlayerHtml(html, pUrl);
                        if (!parsed.urlParams || !parsed.vId || !parsed.vHash) return cb(null);
                        mv.kodikStreamMeta = {
                            origin: parsed.origin,
                            pageUrl: parsed.pageUrl,
                            urlParams: parsed.urlParams,
                            appJsPath: parsed.appJsPath,
                            vType: parsed.vType || 'video',
                            vId: parsed.vId,
                            vHash: parsed.vHash
                        };
                        fetchKodikStream(net, mv.kodikStreamMeta, function (res) {
                            if (res && res.file) {
                                mv.file = res.file;
                                mv.qualitiesMap = res.quality;
                            }
                            cb(res);
                        });
                    }, function () { cb(null); });
                }
            }
            if (mv.provider === 'hdrezka' && mv.rezkaMeta) {
                var rm = mv.rezkaMeta;
                return fetchRezkaCdn(net, rm.host, rm.pageUrl, {
                    id: rm.postId,
                    translator_id: rm.translatorId,
                    action: 'get_movie'
                }, function (json) {
                    var qMap = decodeRezkaStreams(json.url || '');
                    var picked = pickBestFromQualityMap(qMap);
                    if (!picked.bestUrl) return cb(null);
                    mv.file = picked.bestUrl;
                    mv.qualitiesMap = qMap;
                    cb({ file: picked.bestUrl, quality: qMap, subtitles: null });
                }, function () { cb(null); });
            }
            cb(null);
        }

        function playMovie(movie, parsedPost, mv, options) {
            if (!movie || !mv) {
                Lampa.Noty.show(t('tv_filmix_nolink'));
                return;
            }
            var forcePlayer = (options && options.forcePlayer) ? options.forcePlayer : '';
            var optQuality = (options && options.quality) ? (parseInt(options.quality, 10) || 0) : 0;

            function launch(streamData) {
                if (!streamData || !streamData.file) {
                    Lampa.Noty.show(t('tv_filmix_nolink'));
                    return;
                }
                var qMap = streamData.quality || mv.qualitiesMap || null;
                var chosenUrl = streamData.file;
                if (optQuality && qMap) {
                    var qKey = optQuality >= 2160 ? '2160p' : (optQuality + 'p');
                    if (qMap[qKey]) chosenUrl = qMap[qKey];
                } else {
                    chosenUrl = resolvePreferredQualityUrl(streamData.file, qMap) || streamData.file;
                }
                if (!chosenUrl) {
                    Lampa.Noty.show(t('tv_filmix_nolink'));
                    return;
                }

                if (movie.id) {
                    Lampa.Favorite.add('history', movie, 100);
                    Filmix.saveChoice(movie.id, {
                        provider: (parsedPost && parsedPost.provider) || mv.provider || 'collaps',
                        movie_voice_name: mv.translation || ''
                    });
                }

                var timeline = Lampa.Timeline.view(makeMovieTimelineHash(movie));
                var playObj = {
                    title: (movie.title || movie.name || '') + (mv.translation ? ' (' + mv.translation + ')' : ''),
                    url: chosenUrl,
                    timeline: timeline,
                    card: movie
                };
                if (qMap) playObj.quality = qMap;
                if (streamData.subtitles || mv.subtitles) playObj.subtitles = streamData.subtitles || mv.subtitles;
                if (forcePlayer && Lampa.Player && typeof Lampa.Player.runas === 'function') {
                    Lampa.Player.runas(forcePlayer);
                }
                Lampa.Player.play(playObj);
                Lampa.Player.playlist([playObj]);
                if (options && typeof options.onAfterPlay === 'function') options.onAfterPlay();
            }

            if (mv.file) {
                launch({ file: mv.file, quality: mv.qualitiesMap || null, subtitles: mv.subtitles || null });
                return;
            }

            var loadNet = new Lampa.Reguest();
            var cancelled = false;
            Lampa.Loading.start(function () {
                cancelled = true;
                try { loadNet.clear(); } catch (e) {}
                Lampa.Loading.stop();
            });
            resolveMovieStream(mv, loadNet, function (res) {
                if (cancelled) return;
                Lampa.Loading.stop();
                launch(res);
            });
        }

        function playEpisode(movie, parsedPost, voiceObj, epIndex, tmdbMap, onAfterMark, options) {
            if (!parsedPost || !voiceObj || !voiceObj.episodes || !voiceObj.episodes[epIndex]) {
                Lampa.Noty.show(t('tv_filmix_nolink'));
                return;
            }

            var targetEp = voiceObj.episodes[epIndex];
            var forcePlayer = options && options.forcePlayer ? options.forcePlayer : '';
            var optQuality = options && options.quality ? (parseInt(options.quality, 10) || 0) : 0;
            var needFullPlaylist = isExternalPlayerLaunch(forcePlayer) && voiceObj.episodes.length > 1;
            var activeNets = [];
            var cancelled = false;

            function clearActiveNets() {
                for (var ni = 0; ni < activeNets.length; ni++) {
                    try { activeNets[ni].clear(); } catch (e) {}
                }
                activeNets = [];
            }

            function makeEpTitle(ep) {
                var tmdbEp = tmdbMap && tmdbMap[ep.episode];
                return tmdbEp && tmdbEp.name
                    ? (t('tv_season_short') + ' ' + ep.season + ', ' + t('tv_episode_short') + ' ' + ep.episode + ' — ' + tmdbEp.name)
                    : (t('tv_season_short') + ' ' + ep.season + ', ' + t('tv_episode_short') + ' ' + ep.episode);
            }

            function pickUrl(file, qMap, qOverride) {
                if (qOverride && qMap) {
                    var qk = qOverride >= 2160 ? '2160p' : (qOverride + 'p');
                    if (qMap[qk]) return qMap[qk];
                }
                return resolvePreferredQualityUrl(file, qMap) || file;
            }

            function launchWithStream(streamData) {
                if (cancelled) return;
                if (!streamData || !streamData.file) {
                    Lampa.Noty.show(t('tv_filmix_nolink'));
                    return;
                }

                var playlist = [];
                var firstIdx = -1;
                for (var i = 0; i < voiceObj.episodes.length; i++) {
                    (function (ep, idx) {
                        var tmdbEp = tmdbMap && tmdbMap[ep.episode];
                        var timeline = bindEpisodeTimelineTracking(
                            getEpisodeTimeline(movie, ep.season, ep.episode),
                            movie,
                            ep,
                            voiceObj.name,
                            onAfterMark
                        );
                        var thumb = buildEpisodeThumbnailUrl(movie, tmdbEp);
                        var item = {
                            title: makeEpTitle(ep),
                            timeline: timeline,
                            season: ep.season,
                            episode: ep.episode,
                            voice_name: voiceObj.name || '',
                            callback: function () {
                                Filmix.markEpisodeWatched(movie, ep.season, ep.episode, voiceObj.name);
                                if (onAfterMark) onAfterMark(ep);
                            }
                        };
                        if (thumb) item.thumbnail = thumb;

                        if (idx === epIndex) {
                            var targetUrl = pickUrl(streamData.file, streamData.quality, optQuality);
                            if (!targetUrl) return;
                            item.url = targetUrl;
                            if (streamData.quality) item.quality = streamData.quality;
                            if (streamData.subtitles || ep.subtitles) item.subtitles = streamData.subtitles || ep.subtitles;
                            firstIdx = playlist.length;
                            playlist.push(item);
                            return;
                        }

                        var ck = epCacheKey(ep.provider, movie.id, ep.season, ep.episode, ep.voice_name);
                        var readyFile = ep.file || (epStreamCache[ck] && epStreamCache[ck].file) || '';
                        var readyQ = ep.qualitiesMap || (epStreamCache[ck] && epStreamCache[ck].quality) || null;
                        if (readyFile) {
                            item.url = pickUrl(readyFile, readyQ, 0);
                            if (readyQ) item.quality = readyQ;
                            if (ep.subtitles) item.subtitles = ep.subtitles;
                            playlist.push(item);
                            return;
                        }

                        if (!needFullPlaylist) {
                            item.url = function (done) {
                                var nextNet = new Lampa.Reguest();
                                resolveEpisodeStream(movie, ep, nextNet, function (res) {
                                    if (res && res.file) {
                                        item.url = pickUrl(res.file, res.quality, 0);
                                        if (res.quality) item.quality = res.quality;
                                        if (res.subtitles || ep.subtitles) item.subtitles = res.subtitles || ep.subtitles;
                                    }
                                    done();
                                });
                            };
                            playlist.push(item);
                        }
                    })(voiceObj.episodes[i], i);
                }

                if (firstIdx < 0 || !playlist[firstIdx] || !playlist[firstIdx].url) {
                    Lampa.Noty.show(t('tv_filmix_nolink'));
                    return;
                }

                var first = clonePlayItem(playlist[firstIdx]);
                first.card = movie;
                if (movie && movie.id) {
                    Lampa.Favorite.add('history', movie, 100);
                    Filmix.saveChoice(movie.id, { provider: parsedPost.provider });
                }
                Filmix.markEpisodeWatched(movie, targetEp.season, targetEp.episode, voiceObj.name);
                if (onAfterMark) onAfterMark(targetEp);

                if (playlist.length > 1) first.playlist = playlist.slice();
                if (forcePlayer && Lampa.Player && typeof Lampa.Player.runas === 'function') {
                    Lampa.Player.runas(forcePlayer);
                }
                Lampa.Player.play(first);
                Lampa.Player.playlist(playlist);
            }

            // Якщо зовнішній плеєр і частина серій потребує відкладеного резолву — прогріваємо пакетно
            if (needFullPlaylist) {
                var queue = [];
                var totalEps = voiceObj.episodes.length;
                var MAX_AHEAD = 24;
                function enqueue(idx) {
                    var ep = voiceObj.episodes[idx];
                    if (!ep || ep.file) return;
                    var ck = epCacheKey(ep.provider, movie.id, ep.season, ep.episode, ep.voice_name);
                    if (epStreamCache[ck] && epStreamCache[ck].file) return;
                    queue.push(idx);
                }
                enqueue(epIndex);
                var endLim = Math.min(totalEps, epIndex + 1 + MAX_AHEAD);
                for (var fwd = epIndex + 1; fwd < endLim; fwd++) enqueue(fwd);

                if (!queue.length) {
                    var ckNow = epCacheKey(targetEp.provider, movie.id, targetEp.season, targetEp.episode, targetEp.voice_name);
                    var rFile = targetEp.file || (epStreamCache[ckNow] && epStreamCache[ckNow].file) || '';
                    var rQ = targetEp.qualitiesMap || (epStreamCache[ckNow] && epStreamCache[ckNow].quality) || null;
                    launchWithStream(rFile ? { file: rFile, quality: rQ, subtitles: targetEp.subtitles || null } : null);
                    return;
                }

                Lampa.Loading.start(function () {
                    cancelled = true;
                    clearActiveNets();
                    Lampa.Loading.stop();
                });

                var cursor = 0;
                var pending = queue.length;
                var targetResult = targetEp.file ? { file: targetEp.file, quality: targetEp.qualitiesMap || null, subtitles: targetEp.subtitles || null } : null;

                var finishAll = function () {
                    if (cancelled) return;
                    Lampa.Loading.stop();
                    clearActiveNets();
                    launchWithStream(targetResult);
                };

                var pump = function () {
                    if (cancelled) return;
                    if (pending <= 0) return finishAll();
                    while (!cancelled && cursor < queue.length && activeNets.length < 4) {
                        (function (qIdx) {
                            var ep = voiceObj.episodes[qIdx];
                            var reqNet = new Lampa.Reguest();
                            activeNets.push(reqNet);
                            resolveEpisodeStream(movie, ep, reqNet, function (res) {
                                var pos = activeNets.indexOf(reqNet);
                                if (pos !== -1) activeNets.splice(pos, 1);
                                if (qIdx === epIndex && res && res.file) targetResult = res;
                                pending--;
                                if (!cancelled) {
                                    if (pending <= 0) finishAll();
                                    else pump();
                                }
                            }, qIdx === epIndex ? 10000 : 5000);
                        })(queue[cursor++]);
                    }
                };
                pump();
                return;
            }

            if (targetEp.file) {
                launchWithStream({ file: targetEp.file, quality: targetEp.qualitiesMap || null, subtitles: targetEp.subtitles || null });
                return;
            }

            var loadNet = new Lampa.Reguest();
            activeNets.push(loadNet);
            Lampa.Loading.start(function () {
                cancelled = true;
                clearActiveNets();
                Lampa.Loading.stop();
            });
            resolveEpisodeStream(movie, targetEp, loadNet, function (res) {
                if (cancelled) return;
                Lampa.Loading.stop();
                clearActiveNets();
                launchWithStream(res);
            });
        }

        /* ---------------- Налаштування підрозділу "Онлайн-джерела" ---------------- */

        function addSettingsParams() {
            var prioValues = { auto: t('tv_sources_priority_auto') };
            for (var i = 0; i < PROVIDERS.length; i++) {
                prioValues[PROVIDERS[i].id] = PROVIDERS[i].name;
            }

            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: {
                    name: PRIORITY_KEY,
                    type: 'select',
                    values: prioValues,
                    'default': 'auto'
                },
                field: {
                    name: t('tv_sources_priority_title'),
                    description: t('tv_sources_priority_descr')
                },
                onChange: markSettingsDirty
            });

            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: { type: 'title' },
                field: { name: t('tv_sources_list_title') }
            });

            for (var j = 0; j < PROVIDERS.length; j++) {
                (function (p) {
                    Lampa.SettingsApi.addParam({
                        component: SUB_COMPONENT,
                        param: {
                            name: 'tv_src_' + p.id,
                            type: 'trigger',
                            'default': true
                        },
                        field: {
                            name: p.name,
                            description: t('tv_src_descr_' + p.id)
                        },
                        onChange: markSettingsDirty
                    });
                })(PROVIDERS[j]);
            }

            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: {
                    name: 'tv_src_bwa',
                    type: 'trigger',
                    'default': true
                },
                field: {
                    name: 'BWA (резерв)',
                    description: t('tv_src_descr_bwa')
                },
                onChange: markSettingsDirty
            });

            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: {
                    name: REZKA_MIRROR_KEY,
                    type: 'input',
                    values: '',
                    'default': '',
                    placeholder: 'rezka.ag'
                },
                field: {
                    name: t('tv_src_hdrezka_mirror_title'),
                    description: t('tv_src_hdrezka_mirror_descr')
                },
                onRender: function (item) {
                    item.attr('data-string', 'true');
                },
                onChange: markSettingsDirty
            });
        }

        return {
            SUB_COMPONENT: SUB_COMPONENT,
            PROVIDERS: PROVIDERS,
            isBuiltIn: isBuiltIn,
            isProviderEnabled: isProviderEnabled,
            getProviderName: getProviderName,
            getOrderedProviderIds: getOrderedProviderIds,
            getClarify: getClarify,
            setClarify: setClarify,
            resolveSingleProvider: resolveSingleProvider,
            resolveBuiltInChain: resolveBuiltInChain,
            loadVoice: loadVoice,
            playMovie: playMovie,
            playEpisode: playEpisode,
            addSettingsParams: addSettingsParams
        };
    })();

    /* ------------------------------------------------------------------ *
     * Рейтинги: IMDB, Shikimori (из shikimori-catalog.js), New Rating
     * ------------------------------------------------------------------ */

    function isShikimoriPluginInstalled() {
        try {
            if (Lampa.Component && Lampa.Component.get && Lampa.Component.get('shikimori_catalog')) return true;
        } catch (e) {}
        return false;
    }

    function getShikimoriScore(movie, $root) {
        if (!movie || !isAnimeMovie(movie)) return null;
        if (!getBoolSetting('tv_show_shikimori', true)) return null;

        // 1. Проверяем DOM (shikimori-catalog.js добавляет .rate--shikimori в .full-start-new__rate-line)
        if ($root && $root.length) {
            var domScore = $root.find('.full-start-new__rate-line .rate--shikimori > div').eq(0).text().trim();
            if (domScore && parseFloat(domScore) > 0) {
                return parseFloat(domScore) >= 10 ? '10' : parseFloat(domScore).toFixed(1);
            }
        }

        // 2. Проверяем кэш shikimori-catalog.js в Storage (только если плагин установлен)
        if (isShikimoriPluginInstalled()) {
            var all = Lampa.Storage.get('shikimori_catalog_ratings', '{}');
            if (all && typeof all === 'object') {
                var key = (isSerialMovie(movie) ? 'tv' : 'movie') + '_' + movie.id;
                var entry = all[key];
                if (entry && parseFloat(entry.score) > 0) {
                    var sc = parseFloat(entry.score);
                    return sc >= 10 ? '10' : sc.toFixed(1);
                }
            }
        }

        return null;
    }

    function getImdbScore(movie, $root) {
        if (!getBoolSetting('tv_show_imdb', true)) return null;
        if (movie && movie.imdb_rating && parseFloat(movie.imdb_rating) > 0) {
            var sc = parseFloat(movie.imdb_rating);
            var formatted = sc >= 10 ? '10' : sc.toFixed(1);
            if (typeof ImdbCardRatings !== 'undefined' && ImdbCardRatings && ImdbCardRatings.remember) {
                ImdbCardRatings.remember(movie, formatted);
            }
            return formatted;
        }
        if ($root && $root.length) {
            var domScore = $root.find('.full-start-new__rate-line .rate--imdb > div').eq(0).text().trim();
            if (domScore && parseFloat(domScore) > 0) {
                var dsc = parseFloat(domScore);
                var dFormatted = dsc >= 10 ? '10' : dsc.toFixed(1);
                if (typeof ImdbCardRatings !== 'undefined' && ImdbCardRatings && ImdbCardRatings.remember) {
                    ImdbCardRatings.remember(movie, dFormatted);
                }
                return dFormatted;
            }
        }
        return null;
    }

    /**
     * Расчёт нового рейтинга по реакциям Lampa:
     * fire (+2), nice (+1), think (0), bore (-1), shit (-2)
     */
    function calculateReactionsRating(reactionsData) {
        var list = (reactionsData && Array.isArray(reactionsData.result)) ? reactionsData.result : [];
        var fire = 0;
        var nice = 0;
        var think = 0;
        var bore = 0;
        var shit = 0;

        for (var i = 0; i < list.length; i++) {
            var r = list[i];
            if (!r) continue;
            var cnt = parseInt(r.counter, 10) || 0;
            if (r.type === 'fire') fire += cnt;
            else if (r.type === 'nice') nice += cnt;
            else if (r.type === 'think') think += cnt;
            else if (r.type === 'bore') bore += cnt;
            else if (r.type === 'shit') shit += cnt;
        }

        var posPoints = fire * 2 + nice * 1;
        var negPoints = bore * 1 + shit * 2;
        var totalPoints = posPoints + negPoints;
        var totalVotes = fire + nice + think + bore + shit;

        var posPercent = 0;
        var negPercent = 0;

        if (totalPoints > 0) {
            posPercent = Math.round((posPoints / totalPoints) * 100);
            negPercent = 100 - posPercent;
        } else if (totalVotes > 0) {
            posPercent = 50;
            negPercent = 50;
        }

        return {
            posPercent: posPercent,
            negPercent: negPercent,
            totalVotes: totalVotes,
            hasData: totalVotes > 0
        };
    }

    function updateRightColumnRatings($root, movie, fullData) {
        if (!$root || !$root.length) return;

        // 1. Основной рейтинг в монохромной строке меты (Shikimori для аниме, иначе IMDb, фоллбэк TMDB)
        var $rateBox = $root.find('.tv-main-rate');
        if ($rateBox.length) {
            var score = null;
            var label = '';

            if (isAnimeMovie(movie)) {
                var shiki = getShikimoriScore(movie, $root);
                if (shiki) {
                    score = shiki;
                    label = 'Shikimori';
                }
            }

            if (!score) {
                var imdb = getImdbScore(movie, $root);
                if (imdb) {
                    score = imdb;
                    label = 'IMDb';
                }
            }

            if (!score && movie && movie.vote_average && parseFloat(movie.vote_average) > 0) {
                var tmdbSc = parseFloat(movie.vote_average);
                score = tmdbSc >= 10 ? '10' : tmdbSc.toFixed(1);
                label = 'TMDB';
            }

            if (score) {
                $rateBox.find('.tv-main-rate__label').text(label);
                $rateBox.find('.tv-main-rate__score').text(score);
                $rateBox.removeClass('hide');
            } else {
                $rateBox.addClass('hide');
            }
        }

        // 2. Бейджи PG и Статус
        var showBadges = getBoolSetting('tv_show_badges', true);
        $root.find('.full-start__pg, .full-start__status').toggleClass('tv-setting-hidden', !showBadges);

        // 3. Новый рейтинг (карточка «Оценка зрителей»)
        var $newRating = $root.find('.tv-new-rating');
        if ($newRating.length) {
            var showNew = getBoolSetting('tv_show_new_rating', true) &&
                Lampa.Storage.field('card_interfice_reactions') &&
                !(window.lampa_settings && window.lampa_settings.disable_features && window.lampa_settings.disable_features.reactions);

            if (!showNew) {
                $newRating.addClass('hide');
            } else {
                var calc = calculateReactionsRating(fullData && fullData.reactions);
                var posLead = calc.hasData && calc.posPercent >= calc.negPercent;
                var negLead = calc.hasData && calc.negPercent >= calc.posPercent;
                $newRating.removeClass('hide').toggleClass('tv-new-rating--empty', !calc.hasData);
                $newRating.find('.tv-new-rating__side--pos').toggleClass('tv-new-rating__side--lead', posLead);
                $newRating.find('.tv-new-rating__side--neg').toggleClass('tv-new-rating__side--lead', negLead);
                $newRating.find('.tv-new-rating__pct--pos').text(calc.posPercent + '%');
                $newRating.find('.tv-new-rating__pct--neg').text(calc.negPercent + '%');
                $newRating.find('.tv-new-rating__bar-pos').css('width', calc.hasData ? (calc.posPercent + '%') : '0%');
                var totalFormatted = Lampa.Utils.numberWithSpaces(calc.totalVotes);
                $newRating.find('.tv-new-rating__total').text(totalFormatted + ' ' + t('tv_votes_word'));
            }
        }
    }

    /* ------------------------------------------------------------------ *
     * Фоновый тихий трейлер (через официальный YouTube-мост Lampa)
     * ------------------------------------------------------------------ */

    var ytBridgeSeq = 0;

    function getTrailerVolume() {
        var raw = parseInt(Lampa.Storage.value('tv_bg_trailer_volume', '0'), 10);
        if (isNaN(raw)) return 0;
        return Math.max(0, Math.min(100, Math.round(raw / 10) * 10));
    }

    function getYouTubeBridgeUrl(bridgeId, videoId, startSec, volume) {
        var base = (Lampa.Manifest && Lampa.Manifest.github_lampa) ? String(Lampa.Manifest.github_lampa) : 'https://yumata.github.io/lampa/';
        if (base.charAt(base.length - 1) !== '/') base += '/';
        if (window.location && window.location.protocol === 'https:' && base.indexOf('http://') === 0) {
            base = 'https://yumata.github.io/lampa/';
        }
        // Для 0% вмикаємо mute=1, для 10–100% передаємо mute=0 (міст youtube.html не має команди unMute)
        var muteFlag = (typeof volume === 'number' && volume > 0) ? 0 : 1;
        return base + 'youtube.html' +
            '?bridgeId=' + encodeURIComponent(bridgeId) +
            '&videoId=' + encodeURIComponent(videoId) +
            '&autoplay=1&controls=0&mute=' + muteFlag + '&start=' + (startSec || 0);
    }

    /* ------------------------------------------------------------------ *
     * TMDB медиа: случайный задник, логотип вместо названия и трейлеры
     * ------------------------------------------------------------------ */

    var TMDB_IMAGES_CACHE_KEY = 'tv_tmdb_img_cache';
    var TMDB_IMAGES_CACHE_TTL = 24 * 60 * 60 * 1000; // 1 день
    var TMDB_IMAGES_CACHE_MAX = 60;
    var TMDB_BACKDROP_ROTATE_MS = 5000;
    var tmdbImagesMemCache = null;

    function loadTmdbImagesStore() {
        if (tmdbImagesMemCache) return tmdbImagesMemCache;
        var stored = null;
        try {
            stored = Lampa.Storage.get(TMDB_IMAGES_CACHE_KEY, null);
        } catch (e) {}
        tmdbImagesMemCache = (stored && typeof stored === 'object' && !Array.isArray(stored)) ? stored : {};
        return tmdbImagesMemCache;
    }

    function saveTmdbImagesStore(store) {
        var now = Date.now();
        var keys = Object.keys(store);
        var validKeys = [];
        for (var i = 0; i < keys.length; i++) {
            var k = keys[i];
            var entry = store[k];
            if (!entry || !entry.ts || (now - entry.ts) > TMDB_IMAGES_CACHE_TTL) {
                delete store[k];
            } else {
                validKeys.push(k);
            }
        }
        if (validKeys.length > TMDB_IMAGES_CACHE_MAX) {
            validKeys.sort(function (a, b) {
                return (store[a].ts || 0) - (store[b].ts || 0);
            });
            var toRemove = validKeys.length - TMDB_IMAGES_CACHE_MAX;
            for (var r = 0; r < toRemove; r++) {
                delete store[validKeys[r]];
            }
        }
        tmdbImagesMemCache = store;
        try {
            Lampa.Storage.set(TMDB_IMAGES_CACHE_KEY, store);
        } catch (e) {}
    }

    function getCachedTmdbImages(movie) {
        if (!movie || !movie.id) return null;
        var store = loadTmdbImagesStore();
        var key = (isSerialMovie(movie) ? 'tv' : 'movie') + '_' + movie.id;
        var entry = store[key];
        if (!entry || !entry.ts) return null;
        if ((Date.now() - entry.ts) > TMDB_IMAGES_CACHE_TTL) {
            delete store[key];
            return null;
        }
        if (entry.lang && entry.lang !== getTmdbLang()) return null;
        return entry;
    }

    function packBackdropsForCache(backdrops) {
        if (!Array.isArray(backdrops) || !backdrops.length) return [];
        var seen = {};
        var valid = [];
        for (var i = 0; i < backdrops.length; i++) {
            var b = backdrops[i];
            if (!b || !b.file_path || seen[b.file_path]) continue;
            seen[b.file_path] = true;
            valid.push(b);
        }
        // Сначала чистые широкоформатные без текста, затем по убыванию разрешения
        valid.sort(function (a, b) {
            var ca = (!a.iso_639_1 && (!a.aspect_ratio || a.aspect_ratio >= 1.5)) ? 1 : 0;
            var cb = (!b.iso_639_1 && (!b.aspect_ratio || b.aspect_ratio >= 1.5)) ? 1 : 0;
            if (cb !== ca) return cb - ca;
            return ((b.width || 0) * (b.height || 0)) - ((a.width || 0) * (a.height || 0));
        });
        var out = [];
        var limit = Math.min(valid.length, 40);
        for (var j = 0; j < limit; j++) {
            var item = valid[j];
            out.push([
                item.file_path,
                item.width || 0,
                item.height || 0,
                item.aspect_ratio ? Math.round(item.aspect_ratio * 100) / 100 : 0,
                item.iso_639_1 || ''
            ]);
        }
        return out;
    }

    function setCachedTmdbImages(movie, backdrops, logoPath) {
        if (!movie || !movie.id) return;
        var store = loadTmdbImagesStore();
        var key = (isSerialMovie(movie) ? 'tv' : 'movie') + '_' + movie.id;
        store[key] = {
            ts: Date.now(),
            lang: getTmdbLang(),
            logo: logoPath || '',
            backdrops: packBackdropsForCache(backdrops)
        };
        saveTmdbImagesStore(store);
    }

    function shuffleArray(list) {
        var arr = list.slice();
        for (var i = arr.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var tmp = arr[i];
            arr[i] = arr[j];
            arr[j] = tmp;
        }
        return arr;
    }

    function getTmdbLang() {
        return (Lampa.Storage.field('tmdb_lang') || Lampa.Storage.get('language', 'ru') || 'ru').split('-')[0].toLowerCase();
    }

    function sortTrailerCandidates(results) {
        if (!Array.isArray(results) || !results.length) return [];
        var seen = {};
        var items = [];
        for (var i = 0; i < results.length; i++) {
            var el = results[i];
            if (!el || !el.key || seen[el.key]) continue;
            if (el.site && String(el.site).toLowerCase() !== 'youtube') continue;
            seen[el.key] = true;
            items.push({
                id: el.key,
                lang: String(el.iso_639_1 || '').toLowerCase(),
                type: String(el.type || '').toLowerCase(),
                official: !!el.official,
                time: el.published_at ? (new Date(el.published_at).getTime() || 0) : 0
            });
        }
        if (!items.length) return [];

        var tmdbLang = getTmdbLang();

        function scoreItem(x) {
            var s = 0;
            if (x.type === 'trailer') s += 100;
            else if (x.type === 'teaser') s += 50;
            if (x.lang === tmdbLang) s += 30;
            else if (x.lang === 'en') s += 20;
            if (x.official) s += 5;
            return s;
        }

        items.sort(function (a, b) {
            var sa = scoreItem(a);
            var sb = scoreItem(b);
            if (sb !== sa) return sb - sa;
            return b.time - a.time;
        });

        return items;
    }

    function fetchTmdbTrailers(movie, fallbackVideos, net, cb) {
        var fallbackList = (fallbackVideos && Array.isArray(fallbackVideos.results)) ? fallbackVideos.results : [];
        if (!movie || !movie.id || !Lampa.TMDB || !Lampa.TMDB.api) {
            cb(sortTrailerCandidates(fallbackList));
            return;
        }

        var media = isSerialMovie(movie) ? 'tv' : 'movie';
        var userLang = getTmdbLang();

        function requestLang(langCode, done) {
            var path = media + '/' + movie.id + '/videos?api_key=' + Lampa.TMDB.key() + '&language=' + encodeURIComponent(langCode);
            net.timeout(10000);
            net['native'](Lampa.TMDB.api(path), function (json) {
                done(json && Array.isArray(json.results) ? json.results : []);
            }, function () {
                done([]);
            });
        }

        requestLang(userLang, function (primaryList) {
            if (userLang !== 'en') {
                requestLang('en', function (enList) {
                    cb(sortTrailerCandidates(primaryList.concat(enList).concat(fallbackList)));
                });
            } else {
                cb(sortTrailerCandidates(primaryList.concat(fallbackList)));
            }
        });
    }

    function getRequiredBackdropSize() {
        var dpr = window.devicePixelRatio || 1;
        return {
            w: Math.round((window.innerWidth || 1280) * dpr),
            h: Math.round((window.innerHeight || 720) * dpr)
        };
    }

    function normalizeBackdropItem(item) {
        if (!item) return null;
        if (Array.isArray(item)) {
            if (!item[0]) return null;
            return {
                file_path: item[0],
                width: item[1] || 0,
                height: item[2] || 0,
                aspect_ratio: item[3] || 0,
                iso_639_1: item[4] || ''
            };
        }
        if (!item.file_path) return null;
        return item;
    }

    function filterBackdropsForScreen(backdrops) {
        if (!Array.isArray(backdrops) || !backdrops.length) return [];

        var seen = {};
        var valid = [];
        for (var i = 0; i < backdrops.length; i++) {
            var item = normalizeBackdropItem(backdrops[i]);
            if (!item || !item.file_path || seen[item.file_path]) continue;
            seen[item.file_path] = true;
            valid.push(item);
        }
        if (!valid.length) return [];

        // Предпочитаем чистые широкоформатные задники без текста
        var cleanWide = valid.filter(function (b) {
            return (!b.iso_639_1) && (!b.aspect_ratio || b.aspect_ratio >= 1.5);
        });
        var pool = cleanWide.length ? cleanWide : valid.filter(function (b) {
            return !b.aspect_ratio || b.aspect_ratio >= 1.5;
        });
        if (!pool.length) pool = valid;

        // Отбираем фото не меньше разрешения экрана; если таких нет — берём самые большие
        var req = getRequiredBackdropSize();
        var fitPool = pool.filter(function (b) {
            return (b.width || 0) >= req.w && (b.height || 0) >= req.h;
        });
        if (fitPool.length) {
            return fitPool;
        }
        var allFit = valid.filter(function (b) {
            return (b.width || 0) >= req.w && (b.height || 0) >= req.h;
        });
        if (allFit.length) {
            return allFit;
        }
        var maxArea = 0;
        for (var mi = 0; mi < pool.length; mi++) {
            var area = (pool[mi].width || 0) * (pool[mi].height || 0);
            if (area > maxArea) maxArea = area;
        }
        if (maxArea > 0) {
            var largestPool = pool.filter(function (b) {
                return ((b.width || 0) * (b.height || 0)) >= maxArea * 0.95;
            });
            if (largestPool.length) return largestPool;
        }
        return pool;
    }

    function buildBackdropSlides(movie, rawBackdrops, $activityRoot) {
        // На ТВ завжди обмежуємо фон до w1280 (~3.6 МБ замість ~33 МБ у 4K original)
        var sizeSeg = 'w1280';
        var primaryPath = (movie && movie.backdrop_path) ? movie.backdrop_path : '';
        var primaryUrl = primaryPath ? Lampa.TMDB.image('t/p/' + sizeSeg + primaryPath) : '';

        if (!primaryUrl) {
            var $curBg = $activityRoot.find('.full-start__background').first();
            var curSrc = $curBg.length ? ($curBg.attr('src') || '') : '';
            if (curSrc) primaryUrl = curSrc;
        }

        var eligible = filterBackdropsForScreen(rawBackdrops);
        var others = [];
        var seenUrl = {};
        if (primaryUrl) seenUrl[primaryUrl] = true;

        for (var i = 0; i < eligible.length; i++) {
            var fp = eligible[i].file_path;
            if (!fp || fp === primaryPath) continue;
            var url = Lampa.TMDB.image('t/p/' + sizeSeg + fp);
            if (seenUrl[url]) continue;
            seenUrl[url] = true;
            others.push(url);
        }

        var shuffledOthers = shuffleArray(others);
        if (primaryUrl) {
            return [primaryUrl].concat(shuffledOthers);
        }
        return shuffledOthers;
    }

    function pickBestLogo(movie, logos) {
        if (!Array.isArray(logos) || !logos.length) return null;

        var valid = logos.filter(function (l) { return l && l.file_path; });
        if (!valid.length) return null;

        var userLang = getTmdbLang();
        var origLang = String(movie.original_language || '').toLowerCase();

        var buckets = [
            valid.filter(function (l) { return String(l.iso_639_1 || '').toLowerCase() === userLang; }),
            valid.filter(function (l) { return String(l.iso_639_1 || '').toLowerCase() === 'en'; }),
            valid.filter(function (l) { return !l.iso_639_1; }),
            origLang ? valid.filter(function (l) { return String(l.iso_639_1 || '').toLowerCase() === origLang; }) : [],
            valid
        ];

        var bucket = null;
        for (var i = 0; i < buckets.length; i++) {
            if (buckets[i] && buckets[i].length) {
                bucket = buckets[i];
                break;
            }
        }
        if (!bucket || !bucket.length) return null;

        // Предпочитаем PNG-логотипы с хорошим рейтингом и шириной
        var pngOnly = bucket.filter(function (l) { return !/\.svg$/i.test(l.file_path); });
        var sorted = (pngOnly.length ? pngOnly : bucket).slice().sort(function (a, b) {
            var va = (a.vote_average || 0) * 10 + Math.min(a.vote_count || 0, 20);
            var vb = (b.vote_average || 0) * 10 + Math.min(b.vote_count || 0, 20);
            if (vb !== va) return vb - va;
            return (b.width || 0) - (a.width || 0);
        });

        var path = sorted[0].file_path;
        if (/\.svg$/i.test(path)) {
            path = path.replace(/\.svg$/i, '.png');
        }
        return path;
    }

    function applyTitleLogo(movie, logoPath, $start, isDestroyedFn, onLogoReady) {
        if (!logoPath || !getBoolSetting('tv_show_logo', true)) return;
        var logoUrl = Lampa.TMDB.image('t/p/w500' + logoPath);
        var preloadLogo = new Image();
        preloadLogo.onload = function () {
            if (isDestroyedFn()) return;
            if (!preloadLogo.naturalWidth) return;
            var $title = $start.find('.full-start-new__title');
            if (!$title.length || $title.hasClass('tv-title--logo') || $title.hasClass('tv-title--exiting')) return;
            var titleText = movie.title || movie.name || $title.text() || '';
            var $img = $('<img class="tv-title-logo" alt="">').attr('src', logoUrl).attr('alt', titleText);

            if ($('body').hasClass('no--animation')) {
                $title.addClass('tv-title--logo').empty().append($img);
                $img.addClass('tv-title-logo--loaded');
                if (typeof onLogoReady === 'function') onLogoReady();
                return;
            }

            var titleEl = $title[0];
            var oldH = titleEl.offsetHeight;
            var oldMb = 0;
            if (window.getComputedStyle) {
                oldMb = parseFloat(window.getComputedStyle(titleEl).marginBottom) || 0;
            }

            $title.addClass('tv-title--exiting');

            setTimeout(function () {
                if (isDestroyedFn()) return;
                if (!titleEl || !document.body || !document.body.contains(titleEl)) return;

                $title.addClass('tv-title--measure').removeClass('tv-title--exiting').addClass('tv-title--logo').empty().append($img);

                var targetH = titleEl.offsetHeight;
                var targetMb = 0;
                if (window.getComputedStyle) {
                    targetMb = parseFloat(window.getComputedStyle(titleEl).marginBottom) || 0;
                }

                var animateHeight = oldH > 0 && targetH > 0 && (Math.abs(targetH - oldH) > 1 || Math.abs(targetMb - oldMb) > 1);
                if (animateHeight) {
                    titleEl.style.height = oldH + 'px';
                    titleEl.style.marginBottom = oldMb + 'px';
                    $title.addClass('tv-title--animating');
                    void titleEl.offsetHeight;
                }

                $title.removeClass('tv-title--measure');

                if (animateHeight) {
                    titleEl.style.height = targetH + 'px';
                    titleEl.style.marginBottom = targetMb + 'px';
                }
                $img.addClass('tv-title-logo--loaded');
                if (typeof onLogoReady === 'function') onLogoReady();

                if (animateHeight) {
                    setTimeout(function () {
                        if (isDestroyedFn()) return;
                        $title.removeClass('tv-title--animating');
                        titleEl.style.height = '';
                        titleEl.style.marginBottom = '';
                        if (typeof onLogoReady === 'function') onLogoReady();
                    }, 460);
                }
            }, 220);
        };
        preloadLogo.src = logoUrl;
    }

    function loadTmdbImagesForCard(movie, activityObj, $activityRoot, $start, net, isDestroyedFn, onSlidesUpdate, onLogoReady) {
        var stopped = false;
        var rotateTimer = null;
        var decodeTimer = null;
        var fadeTimer = null;
        var activePreload = null;
        var activeDecodedImg = null;
        var warmPreloadImg = null;
        var openedAt = Date.now();

        function releaseImg(img) {
            if (!img) return;
            try {
                img.onload = null;
                img.onerror = null;
                img.src = '';
            } catch (e) {}
        }

        function cleanupSlideshow() {
            stopped = true;
            clearTimeout(rotateTimer);
            clearTimeout(decodeTimer);
            clearTimeout(fadeTimer);
            releaseImg(activePreload);
            activePreload = null;
            releaseImg(activeDecodedImg);
            activeDecodedImg = null;
            releaseImg(warmPreloadImg);
            warmPreloadImg = null;
            var $bg = $activityRoot.find('.full-start__background');
            if ($bg.length && $bg[0]) {
                $bg[0].onload = null;
                $bg[0].onerror = null;
            }
            $bg.removeClass('tv-bg--fading');
        }

        function getMainBg() {
            return $activityRoot.find('.full-start__background').first();
        }

        function isCardVisibleForBg() {
            if (stopped || isDestroyedFn()) return false;
            var active = Lampa.Activity && Lampa.Activity.active ? Lampa.Activity.active() : null;
            if (activityObj && active && active.activity !== activityObj.activity) return false;
            if (Lampa.Player && Lampa.Player.opened && Lampa.Player.opened()) return false;
            var $bg = getMainBg();
            if ($bg.length && $bg.hasClass('tv-bg--hidden')) return false;
            return true;
        }

        function preloadAndDecodeImage(url, onReady, onError) {
            // Если уже заранее скачана и декодирована в warmPreloadImg — используем сразу
            if (warmPreloadImg && warmPreloadImg._tvSrc === url && warmPreloadImg.complete && warmPreloadImg.naturalWidth > 0) {
                var readyImg = warmPreloadImg;
                if (typeof readyImg.decode === 'function') {
                    try {
                        var wp = readyImg.decode();
                        if (wp && typeof wp.then === 'function') {
                            wp.then(function () { onReady(readyImg); }, function () { onReady(readyImg); });
                            return;
                        }
                    } catch (e) {}
                }
                onReady(readyImg);
                return;
            }

            if (activePreload) {
                activePreload.onload = null;
                activePreload.onerror = null;
            }
            var img = new Image();
            img._tvSrc = url;
            activePreload = img;

            img.onload = function () {
                if (activePreload === img) activePreload = null;
                if (stopped || isDestroyedFn()) return;
                if (!img.naturalWidth) {
                    onError();
                    return;
                }
                if (typeof img.decode === 'function') {
                    try {
                        var p = img.decode();
                        if (p && typeof p.then === 'function') {
                            p.then(function () { onReady(img); }, function () { onReady(img); });
                            return;
                        }
                    } catch (e2) {}
                }
                onReady(img);
            };

            img.onerror = function () {
                if (activePreload === img) activePreload = null;
                if (stopped || isDestroyedFn()) return;
                onError();
            };

            img.src = url;
        }

        function fadeToBg(nextUrl, decodedImg, onRevealed) {
            if (stopped || isDestroyedFn()) return;
            var $bg = getMainBg();
            if (!$bg.length) {
                $bg = $('<img class="full-start__background tv-card__background">');
                $activityRoot.prepend($bg);
            }

            var currentSrc = $bg.attr('src') || '';
            if (currentSrc === nextUrl) {
                if (onRevealed) onRevealed();
                return;
            }

            // Тимчасово тримаємо декодований Image на час підміни, після показу — звільняємо
            if (decodedImg && decodedImg !== activeDecodedImg) {
                releaseImg(activeDecodedImg);
                activeDecodedImg = decodedImg;
            }

            if ($('body').hasClass('no--animation') || !currentSrc || !$bg.hasClass('loaded')) {
                $bg.removeClass('tv-bg--fading').attr('src', nextUrl).addClass('loaded tv-card__background');
                releaseImg(activeDecodedImg);
                activeDecodedImg = null;
                if (onRevealed) onRevealed();
                return;
            }

            clearTimeout(fadeTimer);
            clearTimeout(decodeTimer);

            // 1. Плавно гасим текущий фон до opacity: 0
            $bg.addClass('tv-bg--fading');

            // 2. В темноте подменяем src, дожидаемся полной готовности/декодирования на самом <img> и плавно проявляем
            fadeTimer = setTimeout(function () {
                if (stopped || isDestroyedFn()) {
                    $bg.removeClass('tv-bg--fading');
                    return;
                }

                var bgEl = $bg[0];
                var revealed = false;

                function revealNow() {
                    if (revealed) return;
                    revealed = true;
                    clearTimeout(decodeTimer);
                    bgEl.onload = null;
                    bgEl.onerror = null;
                    if (stopped || isDestroyedFn()) {
                        $bg.removeClass('tv-bg--fading');
                        return;
                    }
                    var raf = window.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); };
                    raf(function () {
                        if (stopped || isDestroyedFn()) {
                            $bg.removeClass('tv-bg--fading');
                            return;
                        }
                        raf(function () {
                            $bg.removeClass('tv-bg--fading');
                            releaseImg(activeDecodedImg);
                            activeDecodedImg = null;
                            if (onRevealed) onRevealed();
                        });
                    });
                }

                function waitDecodeAndReveal() {
                    if (typeof bgEl.decode === 'function') {
                        try {
                            var dp = bgEl.decode();
                            if (dp && typeof dp.then === 'function') {
                                dp.then(revealNow, revealNow);
                                return;
                            }
                        } catch (e) {}
                    }
                    revealNow();
                }

                decodeTimer = setTimeout(revealNow, 1500);

                bgEl.onload = function () {
                    waitDecodeAndReveal();
                };
                bgEl.onerror = function () {
                    revealNow();
                };

                bgEl.src = nextUrl;
                $bg.addClass('loaded tv-card__background');

                if (bgEl.complete && bgEl.naturalWidth > 0) {
                    waitDecodeAndReveal();
                }
            }, 680);
        }

        function startBackdropSlideshow(rawBackdrops) {
            if (stopped || isDestroyedFn()) return;
            if (window.innerWidth <= 790 || Lampa.Storage.field('light_version')) return;

            var slides = buildBackdropSlides(movie, rawBackdrops, $activityRoot);
            if (!slides.length) return;

            var currentIdx = 0;
            var consecutiveErrors = 0;

            // Если у карточки вообще нет стандартного фона — скачиваем и показываем первый сразу
            var $initialBg = getMainBg();
            if (!$initialBg.length || !$initialBg.attr('src')) {
                preloadAndDecodeImage(slides[0], function (img) {
                    if (stopped || isDestroyedFn()) return;
                    fadeToBg(slides[0], img);
                }, function () {});
            }

            if (slides.length <= 1) return;

            function warmNext(idx) {
                if (!isCardVisibleForBg()) return;
                var nextUrl = slides[(idx + 1) % slides.length];
                if (!nextUrl) return;
                if (warmPreloadImg && warmPreloadImg._tvSrc === nextUrl) return;
                releaseImg(warmPreloadImg);
                warmPreloadImg = null;
                var wImg = new Image();
                wImg._tvSrc = nextUrl;
                wImg.onload = function () {
                    if (stopped || isDestroyedFn() || warmPreloadImg !== wImg) {
                        releaseImg(wImg);
                        return;
                    }
                    if (typeof wImg.decode === 'function') {
                        try {
                            var p = wImg.decode();
                            if (p && typeof p.then === 'function') p.then(function () {}, function () {});
                        } catch (e) {}
                    }
                };
                wImg.src = nextUrl;
                warmPreloadImg = wImg;
            }

            function scheduleNext(delayMs) {
                clearTimeout(rotateTimer);
                if (stopped || isDestroyedFn()) return;
                rotateTimer = setTimeout(runStep, delayMs);
            }

            function runStep() {
                if (stopped || isDestroyedFn()) return;
                if (!isCardVisibleForBg()) {
                    scheduleNext(TMDB_BACKDROP_ROTATE_MS);
                    return;
                }

                var nextIdx = (currentIdx + 1) % slides.length;
                var nextUrl = slides[nextIdx];

                // Сначала полностью скачиваем и декодируем картинку, и только потом запускаем fade-смену
                preloadAndDecodeImage(nextUrl, function (decodedImg) {
                    if (stopped || isDestroyedFn()) return;
                    if (!isCardVisibleForBg()) {
                        scheduleNext(TMDB_BACKDROP_ROTATE_MS);
                        return;
                    }
                    consecutiveErrors = 0;
                    currentIdx = nextIdx;
                    fadeToBg(nextUrl, decodedImg, function () {
                        if (stopped || isDestroyedFn()) return;
                        if (typeof onSlidesUpdate === 'function') onSlidesUpdate(currentIdx, slides.length);
                        warmNext(currentIdx);
                        scheduleNext(TMDB_BACKDROP_ROTATE_MS + 680);
                    });
                }, function () {
                    if (stopped || isDestroyedFn()) return;
                    consecutiveErrors++;
                    currentIdx = nextIdx;
                    if (consecutiveErrors < slides.length) {
                        scheduleNext(1500);
                    }
                });
            }

            // Стандартний фон залишається першим; якщо фоновий трейлер вимкнено — прогріваємо другий слайд одразу
            if (typeof onSlidesUpdate === 'function') onSlidesUpdate(0, slides.length);
            if (!getBoolSetting('tv_bg_trailer', true)) {
                warmNext(0);
            }
            var elapsed = Date.now() - openedAt;
            var firstDelay = Math.max(1500, TMDB_BACKDROP_ROTATE_MS - elapsed);
            scheduleNext(firstDelay);
        }

        if (!movie || !movie.id || !Lampa.TMDB || !Lampa.TMDB.api) {
            return { destroy: cleanupSlideshow };
        }

        // 1. Проверяем суточный кеш ссылок на фоны и логотип
        var cached = getCachedTmdbImages(movie);
        if (cached) {
            if (cached.backdrops && cached.backdrops.length) {
                startBackdropSlideshow(cached.backdrops);
            }
            if (cached.logo) {
                applyTitleLogo(movie, cached.logo, $start, isDestroyedFn, onLogoReady);
            }
            return { destroy: cleanupSlideshow };
        }

        // 2. Запрашиваем TMDB /images, кешируем на 24 часа и запускаем ротацию + логотип
        var media = isSerialMovie(movie) ? 'tv' : 'movie';
        var path = media + '/' + movie.id + '/images?api_key=' + Lampa.TMDB.key();
        net.timeout(10000);
        net['native'](Lampa.TMDB.api(path), function (json) {
            if (stopped || isDestroyedFn() || !json) return;

            var rawBackdrops = Array.isArray(json.backdrops) ? json.backdrops : [];
            var logoPath = (json.logos && json.logos.length) ? pickBestLogo(movie, json.logos) : '';

            setCachedTmdbImages(movie, rawBackdrops, logoPath);

            if (rawBackdrops.length) {
                startBackdropSlideshow(rawBackdrops);
            }
            if (logoPath) {
                applyTitleLogo(movie, logoPath, $start, isDestroyedFn, onLogoReady);
            }
        }, function () {});

        return { destroy: cleanupSlideshow };
    }

    function BackgroundTrailer(activityObj, fullLink, $activityRoot, fullData, onPlayingChange) {
        var self = this;
        var destroyed = false;
        var finished = false;
        var scrolledDown = false;
        var isPlaying = false;
        var isPausedByScroll = false;
        var isVisiblyShown = false;
        var seekAdjusted = false;
        var frameReady = false;

        function notifyVisible(vis) {
            var next = !!vis;
            if (next === isVisiblyShown) return;
            isVisiblyShown = next;
            if (typeof onPlayingChange === 'function') onPlayingChange(isVisiblyShown);
        }
        var startTimer = null;
        var showTimer = null;
        var watchdogTimer = null;
        var bridgeId = '';
        var frameEl = null;
        var $layer = null;
        var candidates = [];
        var candidateIdx = 0;
        var netVideos = new Lampa.Reguest();

        var START_OFFSET = 5;
        var END_CUTOFF = 7;
        var MAX_TRIES = 6;
        var HUD_HIDE_DELAY_MS = 4500;

        function getBgEl() {
            return $activityRoot.find('.full-start__background');
        }

        function isAtTopOfCard() {
            if (scrolledDown) return false;
            if (fullLink && typeof fullLink.active === 'number' && fullLink.active > 0) return false;
            if (getBgEl().hasClass('dim')) return false;
            return true;
        }

        function isStillActiveAndTop() {
            if (destroyed || finished) return false;
            var active = Lampa.Activity.active();
            if (!active || active.activity !== activityObj.activity) return false;
            if (Lampa.Player && Lampa.Player.opened && Lampa.Player.opened()) return false;
            if ($('body').hasClass('settings--open') || $('body').hasClass('search--open') || $('body').hasClass('player--viewing')) return false;
            if (!isAtTopOfCard()) return false;
            return true;
        }

        function postToBridge(type, data) {
            if (!frameEl || !frameEl.contentWindow || !bridgeId) return;
            try {
                frameEl.contentWindow.postMessage({
                    bridgeId: bridgeId,
                    type: type,
                    data: data || {}
                }, '*');
            } catch (e) {}
        }

        function cleanupCurrentPlayer() {
            clearTimeout(showTimer);
            clearTimeout(watchdogTimer);
            isPlaying = false;
            isPausedByScroll = false;
            seekAdjusted = false;
            frameReady = false;

            var oldBridgeId = bridgeId;
            var oldFrame = frameEl;
            var layerRef = $layer;
            bridgeId = '';
            frameEl = null;
            $layer = null;

            if (layerRef) {
                layerRef.removeClass('tv-bg-trailer--visible');
            }

            setTimeout(function () {
                if (oldFrame) {
                    if (oldFrame.contentWindow && oldBridgeId) {
                        try {
                            oldFrame.contentWindow.postMessage({
                                bridgeId: oldBridgeId,
                                type: 'destroy',
                                data: {}
                            }, '*');
                        } catch (e) {}
                    }
                    // Примусово звільняємо YouTube-декодер та пам'ять WebView
                    try { oldFrame.src = 'about:blank'; } catch (e2) {}
                }
                if (layerRef) layerRef.remove();
            }, 160);
        }

        function stopAndRestorePoster(markFinished) {
            clearTimeout(startTimer);
            if (markFinished) finished = true;
            if (frameEl) postToBridge('setVolume', { volume: 0 });
            getBgEl().removeClass('tv-bg--hidden');
            notifyVisible(false);
            cleanupCurrentPlayer();
        }

        function pauseForScroll() {
            clearTimeout(startTimer);
            clearTimeout(showTimer);
            getBgEl().removeClass('tv-bg--hidden');
            notifyVisible(false);
            if ($layer) {
                $layer.removeClass('tv-bg-trailer--visible').addClass('tv-bg-trailer--paused');
            }
            if (frameEl) {
                isPausedByScroll = true;
                postToBridge('setVolume', { volume: 0 });
                postToBridge('pause');
            }
        }

        function resumeFromScroll() {
            if (destroyed || finished || !isStillActiveAndTop()) return;
            if (frameEl && isPausedByScroll) {
                isPausedByScroll = false;
                if ($layer) $layer.removeClass('tv-bg-trailer--paused');
                postToBridge('setVolume', { volume: 0 });
                postToBridge('play');
            } else if (!frameEl && candidates.length && candidateIdx < Math.min(candidates.length, MAX_TRIES)) {
                clearTimeout(startTimer);
                startTimer = setTimeout(tryNextCandidate, 800);
            }
        }

        function scheduleReveal(delayMs) {
            clearTimeout(showTimer);
            showTimer = setTimeout(function () {
                if (destroyed || finished || !isStillActiveAndTop()) {
                    pauseForScroll();
                    return;
                }
                if ($layer) $layer.removeClass('tv-bg-trailer--paused').addClass('tv-bg-trailer--visible');
                getBgEl().addClass('tv-bg--hidden');
                // Вмикаємо обрану гучність у момент проявлення трейлера
                postToBridge('setVolume', { volume: getTrailerVolume() });
                notifyVisible(true);
            }, delayMs);
        }

        function handlePlayingState() {
            isPlaying = true;
            clearTimeout(watchdogTimer);
            postToBridge('setVolume', { volume: isVisiblyShown ? getTrailerVolume() : 0 });

            if (!isStillActiveAndTop()) {
                pauseForScroll();
                return;
            }

            if (!isVisiblyShown) {
                // Чекаємо, поки YouTube приховає центральну іконку паузи (~4.5с), і лише потім проявляємо відео та звук
                scheduleReveal(HUD_HIDE_DELAY_MS);
            }
        }

        function onBridgeMessage(ev) {
            if (destroyed || finished || !bridgeId) return;
            if (!ev || !ev.data || ev.data.bridgeId !== bridgeId) return;

            var type = ev.data.type;
            var data = ev.data.data || {};

            if (type === 'ready') {
                frameReady = true;
                if (destroyed || finished) {
                    stopAndRestorePoster(true);
                    return;
                }
                postToBridge('setVolume', { volume: 0 });
                applyFrameSize(true);
                if (isStillActiveAndTop()) {
                    postToBridge('play');
                } else {
                    pauseForScroll();
                }
                return;
            }

            if (type === 'stateChange') {
                var state = typeof data.state === 'number' ? data.state : -1;
                if (state === 1) {
                    handlePlayingState();
                } else if (state === 0) {
                    stopAndRestorePoster(true);
                }
                return;
            }

            if (type === 'time') {
                if (!frameReady) return;
                var duration = data.duration || 0;
                var current = data.currentTime || 0;
                var pState = data.playerState;

                if (pState === 1) {
                    if (!isPlaying) handlePlayingState();
                    if (!isStillActiveAndTop()) {
                        pauseForScroll();
                        return;
                    }
                    if (!seekAdjusted && duration > START_OFFSET + END_CUTOFF + 6 && current < 2) {
                        seekAdjusted = true;
                        postToBridge('seekTo', { time: START_OFFSET });
                        if (!isVisiblyShown) scheduleReveal(HUD_HIDE_DELAY_MS);
                    }
                    if (duration > END_CUTOFF + 8 && (duration - current) <= END_CUTOFF) {
                        stopAndRestorePoster(true);
                    }
                }
                return;
            }

            if (type === 'error') {
                clearTimeout(watchdogTimer);
                if (!destroyed && !finished && isStillActiveAndTop()) {
                    tryNextCandidate();
                } else {
                    stopAndRestorePoster(true);
                }
            }
        }

        function getBridgeMetrics() {
            var dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 3);
            var winW = window.innerWidth || 1280;
            var winH = window.innerHeight || 720;
            // Обмежуємо фоновий трейлер до 720p (а в компактному режимі до 960px), щоб зменшити навантаження на MediaCodec і RAM на ТВ
            var isCompactMode = $activityRoot && $activityRoot.hasClass('tv-card-bg--compact');
            var physCap = isCompactMode ? 960 : 1280;
            var maxPhysW = Math.min(physCap, Math.round(winW * dpr));
            var bridgeW = Math.max(320, Math.floor(maxPhysW / (2 * dpr)));
            var bridgeH = Math.round(bridgeW * 9 / 16);
            var cw = ($layer && $layer[0] && $layer[0].offsetWidth) ? $layer[0].offsetWidth : winW;
            var ch = ($layer && $layer[0] && $layer[0].offsetHeight) ? $layer[0].offsetHeight : Math.round(winH * 1.05);
            var scale = Math.max(cw / bridgeW, ch / bridgeH);
            return {
                bridgeW: bridgeW,
                bridgeH: bridgeH,
                innerW: bridgeW * 2,
                innerH: (bridgeH + 600) * 2,
                scale: scale
            };
        }

        function applyFrameSize(notifyBridge) {
            if (!frameEl || !$layer) return;
            var m = getBridgeMetrics();
            frameEl.style.width = m.bridgeW + 'px';
            frameEl.style.height = m.bridgeH + 'px';
            var tf = 'translate(-50%,-50%) scale(' + m.scale.toFixed(4) + ')';
            frameEl.style.webkitTransform = tf;
            frameEl.style.transform = tf;
            if (notifyBridge && frameReady) {
                postToBridge('resize', { width: m.innerW, height: m.innerH });
            }
        }

        function onWindowResize() {
            applyFrameSize(true);
        }

        function tryNextCandidate() {
            if (destroyed || finished || !isStillActiveAndTop()) return;
            if (candidateIdx >= candidates.length || candidateIdx >= MAX_TRIES) {
                stopAndRestorePoster(true);
                return;
            }

            var currentVideo = candidates[candidateIdx++];
            cleanupCurrentPlayer();

            bridgeId = 'tv_yt_' + (++ytBridgeSeq) + '_' + Date.now();

            var $bg = getBgEl().first();
            $layer = $('<div class="tv-bg-trailer"><div class="tv-bg-trailer__wrap"></div></div>');
            if ($bg.length) $bg.before($layer);
            else $activityRoot.prepend($layer);

            var iframe = document.createElement('iframe');
            iframe.className = 'tv-bg-trailer__frame';
            iframe.setAttribute('frameborder', '0');
            iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
            iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
            frameEl = iframe;

            $layer.find('.tv-bg-trailer__wrap')[0].appendChild(iframe);
            applyFrameSize(false);
            iframe.src = getYouTubeBridgeUrl(bridgeId, currentVideo.id, START_OFFSET, getTrailerVolume());

            // Если видео не начало играть за 8 сек (напр. заблокировано/не грузится) — пробуем следующий трейлер
            clearTimeout(watchdogTimer);
            watchdogTimer = setTimeout(function () {
                if (!isPlaying && !destroyed && !finished && isStillActiveAndTop()) {
                    tryNextCandidate();
                }
            }, 8000);
        }

        function onActivityEvent(e) {
            if (e.type === 'destroy' && e.object && e.object.activity === activityObj.activity) {
                self.destroy();
            } else if (e.type === 'start' && e.object && e.object.activity !== activityObj.activity) {
                stopAndRestorePoster(false);
            }
        }

        function onControllerToggle(e) {
            if (destroyed || finished) return;
            var active = Lampa.Activity.active();
            if (!active || active.activity !== activityObj.activity) return;

            if (e && e.name === 'full_start' && !scrolledDown && (!fullLink || !fullLink.active)) {
                resumeFromScroll();
            } else if (fullLink && fullLink.active > 0) {
                pauseForScroll();
            }
        }

        function onPlayerCreate() {
            stopAndRestorePoster(false);
        }

        this.start = function () {
            if (!getBoolSetting('tv_bg_trailer', true)) return;
            if (window.innerWidth <= 790 || Lampa.Storage.field('light_version')) return;
            if (fullData && fullData.movie && fullData.movie.adult) return;

            window.addEventListener('message', onBridgeMessage);
            window.addEventListener('resize', onWindowResize);
            Lampa.Listener.follow('activity', onActivityEvent);
            if (Lampa.Controller && Lampa.Controller.listener) {
                Lampa.Controller.listener.follow('toggle', onControllerToggle);
            }
            if (Lampa.Player && Lampa.Player.listener) {
                Lampa.Player.listener.follow('create', onPlayerCreate);
            }

            // Завантажуємо список трейлерів із TMDB із паузою, щоб при швидкому гортанні карток не піднімати зайві iframe
            fetchTmdbTrailers(fullData && fullData.movie, fullData && fullData.videos, netVideos, function (list) {
                if (destroyed || !list || !list.length) return;
                candidates = list;
                candidateIdx = 0;
                startTimer = setTimeout(tryNextCandidate, 1800);
            });
        };

        this.resize = function () {
            if (destroyed) return;
            applyFrameSize(true);
        };

        this.onScrollState = function (isDown) {
            scrolledDown = !!isDown;
            if (scrolledDown) {
                pauseForScroll();
            } else {
                resumeFromScroll();
            }
        };

        this.destroy = function () {
            if (destroyed) return;
            destroyed = true;
            finished = true;
            netVideos.clear();
            window.removeEventListener('message', onBridgeMessage);
            window.removeEventListener('resize', onWindowResize);
            Lampa.Listener.remove('activity', onActivityEvent);
            if (Lampa.Controller && Lampa.Controller.listener) {
                Lampa.Controller.listener.remove('toggle', onControllerToggle);
            }
            if (Lampa.Player && Lampa.Player.listener) {
                Lampa.Player.listener.remove('create', onPlayerCreate);
            }
            stopAndRestorePoster(true);
        };
    }

    /* ------------------------------------------------------------------ *
     * Секция "series choice" под Hero (выбор сезона, озвучки и серии)
     * ------------------------------------------------------------------ */

    function SeriesChoiceSection(fullLink, movie, onStateChange, onTmdbEpisodes, onSwitchProvider) {
        var self = this;
        var callbacks = {
            onDown: null,
            onUp: null,
            onBack: null,
            onLeft: null,
            onActive: null,
            onToggle: null
        };

        var destroyed = false;
        var isSerial = isSerialMovie(movie);
        var netTmdb = new Lampa.Reguest();
        var netBwaSeason = new Lampa.Reguest();
        var netOnlineVoice = new Lampa.Reguest();

        function isFilmixPost(p) {
            return !p || !p.provider || p.provider === 'filmix';
        }
        function isBwaPost(p) {
            return !!(p && p.provider === 'bwa');
        }
        function isOnlinePost(p) {
            return !!(p && OnlineProviders.isBuiltIn(p.provider));
        }
        function getPostSourceLabel(p) {
            if (!p) return t('tv_filmix_name');
            if (p.sourceName) return p.sourceName;
            if (p.provider) return OnlineProviders.getProviderName(p.provider);
            return t('tv_filmix_name');
        }
        var epScroll = new Lampa.Scroll({ horizontal: true, step: 380, nopadding: true });
        var $html = $('<div class="items-line tv-series-choice">' +
            '<div class="tv-series-choice__header">' +
            '<div class="tv-series-choice__left">' +
            '<div class="tv-series-choice__title">' + escapeHtml(isSerial ? t('tv_episodes_heading') : t('tv_voices_heading')) + '</div>' +
            '<div class="tv-series-choice__seasons"></div>' +
            '<div class="tv-pill tv-pill--season selector"><span class="tv-pill__text">' + escapeHtml(t('tv_loading_filmix')) + '</span><span class="tv-pill__chev">' + SVG.chevron + '</span></div>' +
            '</div>' +
            '<div class="tv-series-choice__right">' +
            '<div class="tv-pill tv-pill--voice selector hide"><span class="tv-pill__voice-name"></span><span class="tv-pill__chev">' + SVG.chevron + '</span></div>' +
            '<div class="tv-pill tv-pill--fx selector"><span class="tv-pill__fx-ico">' + SVG.filter + '</span><span class="tv-pill__fx-name">' + escapeHtml(t('tv_filmix_name')) + '</span><span class="tv-pill__dot hide">•</span><span class="tv-pill__quality hide"></span></div>' +
            '</div>' +
            '</div>' +
            '<div class="tv-series-choice__cards"></div>' +
            '</div>');

        var $header = $html.find('.tv-series-choice__header');
        var $seasonsWrap = $html.find('.tv-series-choice__seasons');
        var $seasonPill = $html.find('.tv-pill--season');
        var $voicePill = $html.find('.tv-pill--voice');
        var $fxPill = $html.find('.tv-pill--fx');
        var $cardsWrap = $html.find('.tv-series-choice__cards');
        $cardsWrap.append(epScroll.render());
        epScroll.body().addClass('tv-ep-cards');

        var parsedPost = null;
        var selectedSeasonIdx = 0;
        var selectedVoiceIdx = 0;
        var tmdbSeasonCache = {};
        var activeRow = 0; // 0 = сезони/дубляж/джерело (верхній ряд), 1 = картки серій/озвучок (нижній ряд)
        var lastHeaderEl = null;
        var lastCardEl = null;
        var ctrlName = 'tv_series_choice_' + Lampa.Utils.uid(6);

        function notifyChange() {
            if (onStateChange && parsedPost) {
                onStateChange(parsedPost, selectedSeasonIdx, selectedVoiceIdx, tmdbSeasonCache);
            }
        }

        function getCurrentSeason() {
            if (!parsedPost || !parsedPost.seasons.length) return null;
            return parsedPost.seasons[selectedSeasonIdx] || parsedPost.seasons[0];
        }

        function getCurrentVoice() {
            var s = getCurrentSeason();
            if (!s || !s.voices.length) return null;
            return s.voices[selectedVoiceIdx] || s.voices[0];
        }

        function selectSeasonByIndex(index, keepHeaderFocus) {
            if (!parsedPost || !parsedPost.seasons || !parsedPost.seasons[index]) return;
            selectedSeasonIdx = index;
            var curSeason = getCurrentSeason();

            function applySeasonSelection() {
                var savedVoice = Filmix.getChoice(movie.id).voice_name;
                var vm = Filmix.findVoiceInSeason(curSeason, savedVoice);
                selectedVoiceIdx = vm ? vm.index : 0;
                var savePatch = {
                    season: selectedSeasonIdx,
                    voice: selectedVoiceIdx,
                    voice_name: vm ? vm.voice.name : savedVoice
                };
                if (isFilmixPost(parsedPost)) savePatch.filmix_id = parsedPost.id;
                Filmix.saveChoice(movie.id, savePatch);
                updatePillsUI();
                renderCards();
                notifyChange();
                if (keepHeaderFocus && Lampa.Controller.enabled().name === ctrlName) {
                    var $activeTab = $seasonsWrap.find('.tv-season-tab[data-season-idx="' + selectedSeasonIdx + '"]');
                    if ($activeTab.length) lastHeaderEl = $activeTab[0];
                    refreshControllerCollection();
                }
            }

            if (isBwaPost(parsedPost) && curSeason && !curSeason.bwaLoaded) {
                $voicePill.find('.tv-pill__voice-name').text(t('tv_loading_bwa'));
                netBwaSeason.clear();
                BwaFallback.loadSeason(movie, parsedPost, selectedSeasonIdx, netBwaSeason, function () {
                    if (destroyed) return;
                    applySeasonSelection();
                });
            } else {
                applySeasonSelection();
            }
        }

        function updatePillsUI() {
            if (!isSerial) {
                var moviesList = (parsedPost && !parsedPost.isSerial && Array.isArray(parsedPost.movies)) ? parsedPost.movies : [];
                $seasonsWrap.empty().addClass('hide');
                $voicePill.addClass('hide');

                if (!parsedPost || !moviesList.length) {
                    var emptyMovieLabel = t('tv_not_found_sources');
                    $seasonPill.removeClass('hide').addClass('selector');
                    $seasonPill.find('.tv-pill__text').text(emptyMovieLabel);
                    $seasonPill.find('.tv-pill__chev').addClass('hide');
                    $fxPill.find('.tv-pill__fx-name').text(t('tv_sources_btn_label'));
                    $fxPill.find('.tv-pill__dot, .tv-pill__quality').addClass('hide');
                    return;
                }

                $seasonPill.addClass('hide').removeClass('selector');
                var movieSavedQ = (isFilmixPost(parsedPost) && movie && movie.id)
                    ? (parseInt(Filmix.getChoice(movie.id).quality, 10) || 0)
                    : 0;
                var movieBestQ = 0;
                for (var mi = 0; mi < moviesList.length; mi++) {
                    var mvQ = isFilmixPost(parsedPost)
                        ? Filmix.resolveEffectiveQualityNum(moviesList[mi].quality, moviesList[mi].qualities, movieSavedQ)
                        : (parseInt(moviesList[mi].quality, 10) || 0);
                    if (mvQ > movieBestQ) movieBestQ = mvQ;
                }
                var mQLabel = movieBestQ ? formatQualityBadge(movieBestQ) : '';
                var mSrcLabel = getPostSourceLabel(parsedPost);
                $fxPill.find('.tv-pill__fx-name').text(mSrcLabel);
                $fxPill.find('.tv-pill__dot').toggleClass('hide', !mQLabel);
                $fxPill.find('.tv-pill__quality').text(mQLabel).toggleClass('hide', !mQLabel);
                return;
            }

            var s = getCurrentSeason();
            var v = getCurrentVoice();

            if (!parsedPost || !s) {
                var emptyLabel = (parsedPost && !parsedPost.isSerial && parsedPost.movies && parsedPost.movies.length)
                    ? t('tv_filmix_watch')
                    : t('tv_not_found_sources');
                $seasonsWrap.empty().addClass('hide');
                $seasonPill.removeClass('hide').addClass('selector');
                $seasonPill.find('.tv-pill__text').text(emptyLabel);
                $seasonPill.find('.tv-pill__chev').addClass('hide');
                $voicePill.addClass('hide');
                $fxPill.find('.tv-pill__fx-name').text(t('tv_sources_btn_label'));
                $fxPill.find('.tv-pill__dot, .tv-pill__quality').addClass('hide');
                return;
            }

            // Если сезонов <= 6 — показываем инлайн-табы («Сезон 1», «Сезон 2», «Сезон 3») как в Figma; иначе компактный селектор
            if (parsedPost.seasons.length <= 6) {
                $seasonPill.addClass('hide').removeClass('selector');
                $seasonsWrap.removeClass('hide').empty();
                for (var si = 0; si < parsedPost.seasons.length; si++) {
                    (function (seasonObj, idx) {
                        var isAct = idx === selectedSeasonIdx;
                        var $tab = $('<div class="tv-season-tab selector' + (isAct ? ' tv-season-tab--active' : '') + '" data-season-idx="' + idx + '">' + escapeHtml(seasonObj.label) + '</div>');
                        $tab.on('hover:focus hover:hover hover:touch', function () {
                            activeRow = 0;
                            lastHeaderEl = $tab[0];
                            if (callbacks.onActive) callbacks.onActive();
                        }).on('hover:enter', function () {
                            if (idx === selectedSeasonIdx) return;
                            selectSeasonByIndex(idx, true);
                        });
                        $seasonsWrap.append($tab);
                    })(parsedPost.seasons[si], si);
                }
            } else {
                $seasonsWrap.empty().addClass('hide');
                $seasonPill.removeClass('hide').addClass('selector');
                $seasonPill.find('.tv-pill__text').text(s.label);
                $seasonPill.find('.tv-pill__chev').removeClass('hide');
            }

            var savedQuality = (isFilmixPost(parsedPost) && movie && movie.id)
                ? (parseInt(Filmix.getChoice(movie.id).quality, 10) || 0)
                : 0;
            var displayQ = v ? (savedQuality > 0 ? Math.min(v.maxQuality || savedQuality, savedQuality) : v.maxQuality) : 0;
            var qLabel = displayQ ? formatQualityBadge(displayQ) : '';
            var srcLabel = getPostSourceLabel(parsedPost);
            $fxPill.find('.tv-pill__fx-name').text(srcLabel);
            $fxPill.find('.tv-pill__dot').toggleClass('hide', !qLabel);
            $fxPill.find('.tv-pill__quality').text(qLabel).toggleClass('hide', !qLabel);

            if (v) {
                $voicePill.removeClass('hide');
                $voicePill.find('.tv-pill__voice-name').text(v.name);
            } else {
                $voicePill.addClass('hide');
            }
        }

        function formatEpShortDate(airDate) {
            if (!airDate) return '';
            try {
                var parsed = Lampa.Utils.parseTime(airDate);
                if (parsed && parsed['short']) return parsed['short'];
            } catch (e) {}
            return '';
        }

        function buildEpisodeMetaLine(airDateStr, runtime, percent, isMarked) {
            var parts = [];
            var dt = formatEpShortDate(airDateStr);
            if (dt) parts.push(dt);
            if (percent >= 90 || (isMarked && percent <= 0)) {
                parts.push(t('tv_watched_label'));
            } else if (percent > 0 && runtime > 0) {
                var leftMin = Math.max(1, Math.round(runtime * (100 - percent) / 100));
                parts.push(t('tv_left_min_prefix') + ' ' + leftMin + ' ' + t('tv_min_short'));
            }
            return parts.join(' • ');
        }

        function fetchTmdbSeason(seasonNum, cb) {
            var preferGroups = !!(parsedPost && parsedPost.seasons && parsedPost.seasons.length > 1 && (movie.number_of_seasons || 0) <= 1);
            fetchTmdbSeasonEpisodes(movie, seasonNum, preferGroups, netTmdb, tmdbSeasonCache, cb);
        }

        function getBwaMovieQualities(mv) {
            var nums = [];
            if (mv && mv.qualitiesMap && typeof mv.qualitiesMap === 'object') {
                var keys = Object.keys(mv.qualitiesMap);
                for (var i = 0; i < keys.length; i++) {
                    var k = String(keys[i]);
                    var n = /4k/i.test(k) ? 2160 : (parseInt(k, 10) || 0);
                    if (n > 0 && nums.indexOf(n) === -1) nums.push(n);
                }
            }
            if (!nums.length && mv && mv.quality) nums.push(parseInt(mv.quality, 10) || 0);
            nums.sort(function (a, b) { return b - a; });
            return nums.filter(function (x) { return x > 0; });
        }

        function drawMovieVoiceCards(moviesList) {
            epScroll.clear();
            lastCardEl = null;

            var isFilmix = isFilmixPost(parsedPost);
            var savedChoice = (movie && movie.id) ? Filmix.getChoice(movie.id) : {};
            var savedQuality = isFilmix ? (parseInt(savedChoice.quality, 10) || 0) : 0;
            var savedVoiceName = savedChoice.movie_voice_name || '';
            var timeline = Lampa.Timeline.view(makeMovieTimelineHash(movie));
            var percent = timeline && timeline.percent ? Math.min(100, Math.max(0, Math.round(timeline.percent))) : 0;
            var runtime = parseInt(movie.runtime, 10) || 0;
            var srcLabel = getPostSourceLabel(parsedPost);
            var focusTargetCard = null;

            moviesList.forEach(function (mv, idx) {
                var quals = isFilmix
                    ? Filmix.getAvailableQualitiesList(mv.quality, mv.qualities)
                    : getBwaMovieQualities(mv);
                var curQ = isFilmix
                    ? Filmix.resolveEffectiveQualityNum(mv.quality, mv.qualities, savedQuality)
                    : (quals.length ? quals[0] : (parseInt(mv.quality, 10) || 0));
                var qBadge = formatQualityBadge(curQ);
                var isSavedVoice = savedVoiceName ? (savedVoiceName === mv.translation) : (idx === 0);
                var cardPct = isSavedVoice ? percent : 0;

                var metaParts = [srcLabel];
                if (quals.length > 1) {
                    var qLabels = [];
                    for (var qi = 0; qi < quals.length && qi < 4; qi++) {
                        var ql = formatQualityBadge(quals[qi]);
                        if (ql && qLabels.indexOf(ql) === -1) qLabels.push(ql);
                    }
                    if (qLabels.length) metaParts.push(qLabels.join(' / '));
                }
                if (cardPct >= 90) {
                    metaParts.push(t('tv_watched_label'));
                } else if (cardPct > 0 && runtime > 0) {
                    var leftMin = Math.max(1, Math.round(runtime * (100 - cardPct) / 100));
                    metaParts.push(t('tv_left_min_prefix') + ' ' + leftMin + ' ' + t('tv_min_short'));
                }
                var metaLine = metaParts.join(' • ');

                var $card = $('<div class="tv-ep-card selector" data-movie-voice="' + escapeHtml(mv.translation || '') + '">' +
                    '<div class="tv-ep-card__thumb">' +
                    '<img class="tv-ep-card__img" alt="">' +
                    '<div class="tv-ep-card__shade"></div>' +
                    (runtime ? '<div class="tv-ep-card__duration">' + runtime + ' ' + escapeHtml(t('tv_min_short')) + '</div>' : '') +
                    (qBadge ? '<div class="tv-ep-card__code">' + escapeHtml(qBadge) + '</div>' : '') +
                    '<div class="tv-ep-card__progress' + (cardPct > 0 ? '' : ' hide') + '"><div class="tv-ep-card__progress-fill" style="width:' + cardPct + '%"></div></div>' +
                    '</div>' +
                    '<div class="tv-ep-card__title">' + escapeHtml(mv.translation || 'Original') + '</div>' +
                    '<div class="tv-ep-card__meta' + (metaLine ? '' : ' hide') + '">' + escapeHtml(metaLine) + '</div>' +
                    '</div>');

                var imgEl = $card.find('img')[0];
                if (movie.backdrop_path) {
                    imgEl.onload = function () { $card.find('.tv-ep-card__img').addClass('loaded'); };
                    imgEl.src = Lampa.TMDB.image('t/p/w500' + movie.backdrop_path);
                }

                if (savedVoiceName && savedVoiceName === mv.translation) {
                    focusTargetCard = $card[0];
                }

                function startMoviePlayback(forcePlayer, overrideQuality) {
                    var opts = {
                        forcePlayer: forcePlayer || '',
                        quality: overrideQuality || 0,
                        onAfterPlay: function () {
                            self.refreshProgress();
                            notifyChange();
                        }
                    };
                    if (isBwaPost(parsedPost)) {
                        BwaFallback.playMovie(movie, parsedPost, mv, opts);
                    } else if (isOnlinePost(parsedPost)) {
                        OnlineProviders.playMovie(movie, parsedPost, mv, opts);
                    } else {
                        Filmix.playMovie(movie, parsedPost, mv, opts);
                    }
                }

                $card.on('hover:focus hover:hover hover:touch', function () {
                    activeRow = 1;
                    lastCardEl = $card[0];
                    epScroll.update($card, true);
                    if (callbacks.onActive) callbacks.onActive();
                }).on('hover:enter', function () {
                    startMoviePlayback('', 0);
                }).on('hover:long', function () {
                    var enabled = Lampa.Controller.enabled().name;
                    var extra = isFilmix
                        ? Filmix.buildQualityMap(mv.file, mv.quality, mv.qualities, savedQuality)
                        : (mv.file ? { file: mv.file } : null);
                    var menu = [];
                    if (Lampa.Platform && Lampa.Platform.is && Lampa.Platform.is('webos')) {
                        menu.push({ title: Lampa.Lang.translate('player_lauch') + ' - WebOS', player: 'webos' });
                    }
                    if (Lampa.Platform && Lampa.Platform.is && Lampa.Platform.is('android')) {
                        menu.push({ title: Lampa.Lang.translate('player_lauch') + ' - Android', player: 'android' });
                    }
                    menu.push({ title: Lampa.Lang.translate('player_lauch') + ' - Lampa', player: 'lampa' });
                    if (quals.length > 1) {
                        menu.push({
                            title: t('tv_filmix_select_quality'),
                            subtitle: escapeHtml(Filmix.formatFilterQualityLabel(curQ)),
                            selectquality: true
                        });
                    }
                    menu.push({ title: t('tv_filmix_video'), separator: true });
                    menu.push({ title: Lampa.Lang.translate('time_reset'), timeclear: true });
                    if (extra && extra.file) menu.push({ title: Lampa.Lang.translate('copy_link'), copylink: true });

                    Lampa.Select.show({
                        title: mv.translation || (movie.title || movie.name || ''),
                        items: menu,
                        onBack: function () { Lampa.Controller.toggle(enabled); },
                        onSelect: function (a) {
                            if (a.timeclear) {
                                var curTl = Lampa.Timeline.view(makeMovieTimelineHash(movie));
                                curTl.percent = 0; curTl.time = 0; curTl.duration = 0;
                                Lampa.Timeline.update(curTl);
                                self.refreshProgress();
                            }
                            if (a.copylink && extra && extra.file) {
                                Lampa.Utils.copyTextToClipboard(extra.file, function () {
                                    Lampa.Noty.show(t('tv_filmix_copy_ok'));
                                }, function () {
                                    Lampa.Noty.show(t('tv_filmix_copy_fail'));
                                });
                            }
                            Lampa.Controller.toggle(enabled);
                            if (a.player) startMoviePlayback(a.player, 0);
                            if (a.selectquality && quals.length) {
                                var qItems = [];
                                for (var sq = 0; sq < quals.length; sq++) {
                                    qItems.push({
                                        title: escapeHtml(Filmix.formatFilterQualityLabel(quals[sq])),
                                        selected: curQ === quals[sq],
                                        quality: quals[sq]
                                    });
                                }
                                Lampa.Select.show({
                                    title: t('tv_filmix_quality'),
                                    items: qItems,
                                    onBack: function () { Lampa.Controller.toggle(enabled); },
                                    onSelect: function (b) {
                                        Lampa.Controller.toggle(enabled);
                                        startMoviePlayback('', b.quality);
                                    }
                                });
                            }
                        }
                    });
                });

                epScroll.append($card);
            });

            if (focusTargetCard) {
                lastCardEl = focusTargetCard;
                epScroll.immediate($(focusTargetCard), false);
            } else {
                var firstCard = epScroll.body().find('.tv-ep-card.selector')[0];
                if (firstCard) lastCardEl = firstCard;
            }
        }

        function renderCards() {
            if (!isSerial) {
                var moviesList = (parsedPost && !parsedPost.isSerial && Array.isArray(parsedPost.movies)) ? parsedPost.movies : [];
                if (!moviesList.length) {
                    epScroll.clear();
                    lastCardEl = null;
                    $cardsWrap.addClass('hide');
                    return;
                }
                $cardsWrap.removeClass('hide');
                drawMovieVoiceCards(moviesList);
                if (Lampa.Controller.enabled().name === ctrlName) {
                    refreshControllerCollection();
                }
                return;
            }

            var s = getCurrentSeason();
            var v = getCurrentVoice();
            epScroll.clear();
            lastCardEl = null;

            if (!s || !v) {
                $cardsWrap.addClass('hide');
                return;
            }
            $cardsWrap.removeClass('hide');

            var cachedSeasonEps = (tmdbSeasonCache.seasons && tmdbSeasonCache.seasons[s.num]) ? tmdbSeasonCache.seasons[s.num] : null;

            // Рисуем сначала сразу (или с кэшем TMDB), затем дополняем TMDB-метаданными
            drawCardsWithTmdb(s, v, cachedSeasonEps);

            if (!cachedSeasonEps) {
                var targetSeasonNum = s.num;
                var targetVoiceName = v.name;
                fetchTmdbSeason(targetSeasonNum, function (tmdbEps) {
                    if (destroyed) return;
                    if (typeof onTmdbEpisodes === 'function' && tmdbEps && tmdbEps.length) {
                        onTmdbEpisodes(tmdbEps);
                    }
                    var curS = getCurrentSeason();
                    var curV = getCurrentVoice();
                    if (curS && curV && curS.num === targetSeasonNum && curV.name === targetVoiceName) {
                        drawCardsWithTmdb(curS, curV, tmdbEps);
                        if (Lampa.Controller.enabled().name === ctrlName) {
                            refreshControllerCollection();
                        }
                    }
                });
            } else if (typeof onTmdbEpisodes === 'function' && cachedSeasonEps.length) {
                onTmdbEpisodes(cachedSeasonEps);
            }
        }

        function drawCardsWithTmdb(seasonObj, voiceObj, tmdbEpisodes) {
            epScroll.clear();
            var tmdbMap = {};
            if (Array.isArray(tmdbEpisodes)) {
                for (var i = 0; i < tmdbEpisodes.length; i++) {
                    tmdbMap[tmdbEpisodes[i].episode_number] = tmdbEpisodes[i];
                }
            }

            var focusTargetCard = null;
            var resume = Filmix.findResumeTarget(movie, parsedPost);
            var isFilmixVoice = isFilmixPost(parsedPost);
            var savedFilmQuality = (isFilmixVoice && movie && movie.id)
                ? (parseInt(Filmix.getChoice(movie.id).quality, 10) || 0)
                : 0;
            var showPerEpQuality = isFilmixVoice && Filmix.hasMixedEpisodeQualities(voiceObj);

            voiceObj.episodes.forEach(function (ep, idx) {
                var tmdbEp = tmdbMap[ep.episode] || null;
                var tl = getEpisodeTimeline(movie, ep.season, ep.episode);
                var percent = tl && tl.percent ? Math.min(100, Math.max(0, Math.round(tl.percent))) : 0;
                var isMarked = Filmix.isEpisodeMarked(movie, ep.season, ep.episode, voiceObj.name);
                if (!percent && isMarked) {
                    percent = 100;
                }

                var runtime = (tmdbEp && tmdbEp.runtime) || (movie.episode_run_time && movie.episode_run_time[0]) || 0;
                var airDate = (tmdbEp && tmdbEp.air_date) ? String(tmdbEp.air_date) : '';
                var epTitle = (tmdbEp && tmdbEp.name)
                    ? (ep.episode + '. ' + tmdbEp.name)
                    : (t('tv_episode_upper') + ' ' + ep.episode);
                var metaLine = buildEpisodeMetaLine(airDate, runtime, percent, isMarked);
                var codeText = 'S' + ep.season + ' • E' + ep.episode;
                if (showPerEpQuality) {
                    var effQ = Filmix.resolveEffectiveQualityNum(ep.quality, ep.qualities, savedFilmQuality);
                    var effBadge = formatQualityBadge(effQ);
                    if (effBadge) codeText += ' • ' + effBadge;
                }

                var $card = $('<div class="tv-ep-card selector" data-season="' + ep.season + '" data-episode="' + ep.episode + '" data-runtime="' + runtime + '" data-air="' + escapeHtml(airDate) + '">' +
                    '<div class="tv-ep-card__thumb">' +
                    '<img class="tv-ep-card__img" alt="">' +
                    '<div class="tv-ep-card__shade"></div>' +
                    (runtime ? '<div class="tv-ep-card__duration">' + runtime + ' ' + escapeHtml(t('tv_min_short')) + '</div>' : '') +
                    '<div class="tv-ep-card__code">' + escapeHtml(codeText) + '</div>' +
                    '<div class="tv-ep-card__progress' + (percent > 0 ? '' : ' hide') + '"><div class="tv-ep-card__progress-fill" style="width:' + percent + '%"></div></div>' +
                    '</div>' +
                    '<div class="tv-ep-card__title">' + escapeHtml(epTitle) + '</div>' +
                    '<div class="tv-ep-card__meta' + (metaLine ? '' : ' hide') + '">' + escapeHtml(metaLine) + '</div>' +
                    '</div>');

                var imgEl = $card.find('img')[0];
                var stillPath = (tmdbEp && tmdbEp.still_path) ? tmdbEp.still_path : movie.backdrop_path;
                if (stillPath) {
                    imgEl.onload = function () { $card.find('.tv-ep-card__img').addClass('loaded'); };
                    imgEl.src = Lampa.TMDB.image('t/p/w500' + stillPath);
                }

                if (resume && resume.season.num === ep.season && resume.episode.episode === ep.episode) {
                    focusTargetCard = $card[0];
                }

                function startEpisodePlayback(forcePlayer, overrideQuality) {
                    var savePatch = {
                        provider: (parsedPost && parsedPost.provider) ? parsedPost.provider : 'filmix',
                        season: selectedSeasonIdx,
                        voice: selectedVoiceIdx,
                        voice_name: voiceObj.name,
                        last_season: ep.season,
                        last_episode: ep.episode
                    };
                    if (isFilmixPost(parsedPost)) savePatch.filmix_id = parsedPost.id;
                    Filmix.saveChoice(movie.id, savePatch);

                    var afterPlay = function () {
                        self.refreshProgress();
                        notifyChange();
                    };
                    if (isBwaPost(parsedPost)) {
                        BwaFallback.playEpisode(movie, parsedPost, voiceObj, idx, tmdbMap, afterPlay, forcePlayer ? { forcePlayer: forcePlayer } : null);
                    } else if (isOnlinePost(parsedPost)) {
                        var onOpts = {};
                        if (forcePlayer) onOpts.forcePlayer = forcePlayer;
                        if (overrideQuality) onOpts.quality = overrideQuality;
                        OnlineProviders.playEpisode(movie, parsedPost, voiceObj, idx, tmdbMap, afterPlay, (forcePlayer || overrideQuality) ? onOpts : null);
                    } else {
                        var fxOpts = {};
                        if (forcePlayer) fxOpts.forcePlayer = forcePlayer;
                        if (overrideQuality) fxOpts.quality = overrideQuality;
                        Filmix.playEpisode(movie, voiceObj, idx, tmdbMap, afterPlay, (forcePlayer || overrideQuality) ? fxOpts : null);
                    }
                }

                $card.on('hover:focus hover:hover hover:touch', function () {
                    activeRow = 1;
                    lastCardEl = $card[0];
                    epScroll.update($card, true);
                    if (callbacks.onActive) callbacks.onActive();
                }).on('hover:enter', function () {
                    startEpisodePlayback('', 0);
                }).on('hover:long', function () {
                    var enabled = Lampa.Controller.enabled().name;
                    var extra = isFilmixVoice
                        ? Filmix.buildQualityMap(ep.file, ep.quality, ep.qualities, savedFilmQuality)
                        : (ep.file ? { file: ep.file } : null);
                    var epQualities = isFilmixVoice
                        ? Filmix.getAvailableQualitiesList(ep.quality, ep.qualities)
                        : (Array.isArray(ep.qualities) && ep.qualities.length > 1 ? ep.qualities.slice() : []);
                    var curEpQ = isFilmixVoice
                        ? Filmix.resolveEffectiveQualityNum(ep.quality, ep.qualities, savedFilmQuality)
                        : (parseInt(ep.quality, 10) || 0);
                    var menu = [];
                    if (Lampa.Platform && Lampa.Platform.is && Lampa.Platform.is('webos')) {
                        menu.push({ title: Lampa.Lang.translate('player_lauch') + ' - WebOS', player: 'webos' });
                    }
                    if (Lampa.Platform && Lampa.Platform.is && Lampa.Platform.is('android')) {
                        menu.push({ title: Lampa.Lang.translate('player_lauch') + ' - Android', player: 'android' });
                    }
                    menu.push({ title: Lampa.Lang.translate('player_lauch') + ' - Lampa', player: 'lampa' });
                    if (epQualities.length > 1) {
                        menu.push({
                            title: t('tv_filmix_select_quality'),
                            subtitle: escapeHtml(Filmix.formatFilterQualityLabel(curEpQ)),
                            selectquality: true
                        });
                    }
                    menu.push({ title: t('tv_filmix_video'), separator: true });
                    menu.push({ title: Lampa.Lang.translate('torrent_parser_label_title'), mark: true });
                    menu.push({ title: Lampa.Lang.translate('torrent_parser_label_cancel_title'), unmark: true });
                    menu.push({ title: Lampa.Lang.translate('time_reset'), timeclear: true });
                    if (extra && extra.file) menu.push({ title: Lampa.Lang.translate('copy_link'), copylink: true });

                    Lampa.Select.show({
                        title: epTitle,
                        items: menu,
                        onBack: function () { Lampa.Controller.toggle(enabled); },
                        onSelect: function (a) {
                            if (a.mark) {
                                Filmix.markEpisodeWatched(movie, ep.season, ep.episode, voiceObj.name);
                                var markTl = getEpisodeTimeline(movie, ep.season, ep.episode);
                                markTl.percent = 100;
                                Lampa.Timeline.update(markTl);
                            }
                            if (a.unmark) {
                                Filmix.unmarkEpisodeWatched(movie, ep.season, ep.episode, voiceObj.name);
                                var unmarkTl = getEpisodeTimeline(movie, ep.season, ep.episode);
                                if (unmarkTl.percent >= 90) {
                                    unmarkTl.percent = 0; unmarkTl.time = 0; unmarkTl.duration = 0;
                                    Lampa.Timeline.update(unmarkTl);
                                }
                            }
                            if (a.timeclear) {
                                var curTl = getEpisodeTimeline(movie, ep.season, ep.episode);
                                curTl.percent = 0; curTl.time = 0; curTl.duration = 0;
                                Lampa.Timeline.update(curTl);
                            }
                            if (a.copylink && extra && extra.file) {
                                Lampa.Utils.copyTextToClipboard(extra.file, function () {
                                    Lampa.Noty.show(t('tv_filmix_copy_ok'));
                                }, function () {
                                    Lampa.Noty.show(t('tv_filmix_copy_fail'));
                                });
                            }
                            self.refreshProgress();
                            notifyChange();
                            Lampa.Controller.toggle(enabled);
                            if (a.player) {
                                startEpisodePlayback(a.player, 0);
                            }
                            if (a.selectquality && epQualities.length) {
                                var qItems = [];
                                for (var sq = 0; sq < epQualities.length; sq++) {
                                    qItems.push({
                                        title: escapeHtml(Filmix.formatFilterQualityLabel(epQualities[sq])),
                                        selected: curEpQ === epQualities[sq],
                                        quality: epQualities[sq]
                                    });
                                }
                                Lampa.Select.show({
                                    title: t('tv_filmix_quality'),
                                    items: qItems,
                                    onBack: function () { Lampa.Controller.toggle(enabled); },
                                    onSelect: function (b) {
                                        Lampa.Controller.toggle(enabled);
                                        startEpisodePlayback('', b.quality);
                                    }
                                });
                            }
                        }
                    });
                });

                epScroll.append($card);
            });

            // Невышедшие / ещё не появившиеся на Filmix серии из TMDB
            if (Array.isArray(tmdbEpisodes) && tmdbEpisodes.length) {
                var maxFilmixEp = voiceObj.episodes.length ? voiceObj.episodes[voiceObj.episodes.length - 1].episode : 0;
                for (var u = 0; u < tmdbEpisodes.length; u++) {
                    var upEp = tmdbEpisodes[u];
                    if (!upEp || upEp.episode_number <= maxFilmixEp) continue;

                    (function (tmdbItem) {
                        var days = formatDaysLeft(tmdbItem.air_date);
                        var shortDt = formatEpShortDate(tmdbItem.air_date);
                        var centerText = '';
                        if (days !== null && days > 0) {
                            centerText = t('tv_days_left') + ': ' + days;
                        } else if (shortDt) {
                            centerText = shortDt;
                        }
                        var upTitle = tmdbItem.name
                            ? (tmdbItem.episode_number + '. ' + tmdbItem.name)
                            : (t('tv_episode_upper') + ' ' + tmdbItem.episode_number);
                        var upCode = 'S' + seasonObj.num + ' • E' + tmdbItem.episode_number;

                        var $uCard = $('<div class="tv-ep-card tv-ep-card--upcoming selector">' +
                            '<div class="tv-ep-card__thumb">' +
                            '<img class="tv-ep-card__img" alt="">' +
                            '<div class="tv-ep-card__shade"></div>' +
                            '<div class="tv-ep-card__code">' + escapeHtml(upCode) + '</div>' +
                            (centerText ? '<div class="tv-ep-card__upcoming-center">' + escapeHtml(centerText) + '</div>' : '') +
                            '</div>' +
                            '<div class="tv-ep-card__title">' + escapeHtml(upTitle) + '</div>' +
                            '<div class="tv-ep-card__meta' + (shortDt ? '' : ' hide') + '">' + escapeHtml(shortDt) + '</div>' +
                            '</div>');

                        var uImg = $uCard.find('img')[0];
                        var uStill = tmdbItem.still_path || movie.backdrop_path;
                        if (uStill) {
                            uImg.onload = function () { $uCard.find('.tv-ep-card__img').addClass('loaded'); };
                            uImg.src = Lampa.TMDB.image('t/p/w500' + uStill);
                        }

                        $uCard.on('hover:focus hover:hover hover:touch', function () {
                            activeRow = 1;
                            lastCardEl = $uCard[0];
                            epScroll.update($uCard, true);
                            if (callbacks.onActive) callbacks.onActive();
                        }).on('hover:enter', function () {
                            var msg = (days !== null && days > 0)
                                ? (t('tv_episode_not_released') + ' (' + t('tv_days_left') + ': ' + days + ')')
                                : t('tv_episode_not_on_filmix');
                            Lampa.Noty.show(msg);
                        });

                        epScroll.append($uCard);
                    })(upEp);
                }
            }

            if (focusTargetCard) {
                lastCardEl = focusTargetCard;
                epScroll.immediate($(focusTargetCard), false);
            } else {
                var firstCard = epScroll.body().find('.tv-ep-card.selector')[0];
                if (firstCard) lastCardEl = firstCard;
            }
        }

        function refreshControllerCollection() {
            var hasCards = epScroll.body().find('.selector').length > 0;
            var $targetWrap = (activeRow === 1 && hasCards) ? epScroll.render() : $header;
            var targetEl = null;

            if (activeRow === 1 && hasCards) {
                targetEl = (lastCardEl && document.body.contains(lastCardEl))
                    ? lastCardEl
                    : epScroll.body().find('.selector')[0];
            } else {
                if (lastHeaderEl && document.body.contains(lastHeaderEl) && !$(lastHeaderEl).hasClass('hide') && $(lastHeaderEl).hasClass('selector')) {
                    targetEl = lastHeaderEl;
                } else {
                    targetEl = $seasonsWrap.find('.tv-season-tab--active.selector')[0] || $header.find('.selector:not(.hide)')[0];
                }
            }

            Lampa.Controller.collectionSet($targetWrap);
            Lampa.Controller.collectionFocus(targetEl || false, $targetWrap);
        }

        function openSourceSwitcher() {
            var enabled = Lampa.Controller.enabled().name;
            var activeProvider = (parsedPost && parsedPost.provider) ? parsedPost.provider : (parsedPost ? 'filmix' : '');
            var ordered = OnlineProviders.getOrderedProviderIds(movie, true);
            var items = [];

            for (var i = 0; i < ordered.length; i++) {
                var pid = ordered[i];
                var pName = OnlineProviders.getProviderName(pid);
                var isCur = activeProvider === pid;
                items.push({
                    title: escapeHtml(pName),
                    subtitle: escapeHtml(isCur ? t('tv_sources_active_sub') : t('tv_src_descr_' + pid)),
                    selected: isCur,
                    providerId: pid
                });
            }

            if (BwaFallback.isInstalled() && OnlineProviders.isProviderEnabled('bwa')) {
                items.push({
                    title: 'BWA',
                    subtitle: escapeHtml(activeProvider === 'bwa' ? t('tv_sources_active_sub') : t('tv_src_descr_bwa')),
                    selected: activeProvider === 'bwa',
                    providerId: 'bwa'
                });
            }

            items.push({ title: t('tv_other_separator'), separator: true });

            var curClarify = OnlineProviders.getClarify(movie);
            items.push({
                title: t('tv_sources_clarify_title'),
                subtitle: escapeHtml(curClarify || (movie.title || movie.name || '')),
                action: 'clarify'
            });
            items.push({
                title: t('tv_online_open_page'),
                subtitle: escapeHtml(t('tv_online_subtitle')),
                action: 'filmix_page'
            });
            if (BwaFallback.isInstalled()) {
                items.push({
                    title: t('tv_sources_open_bwa'),
                    action: 'bwa_page'
                });
            }

            Lampa.Select.show({
                title: t('tv_sources_select_title'),
                items: items,
                onBack: function () {
                    Lampa.Controller.toggle(enabled);
                },
                onSelect: function (item) {
                    if (item.providerId) {
                        Lampa.Controller.toggle(enabled);
                        if (typeof onSwitchProvider === 'function') onSwitchProvider(item.providerId);
                        return;
                    }
                    if (item.action === 'clarify') {
                        Lampa.Input.edit({
                            title: t('tv_sources_clarify_title'),
                            value: curClarify || (movie.title || movie.name || ''),
                            free: true,
                            nosave: true
                        }, function (newVal) {
                            var trimmed = String(newVal || '').trim();
                            var defTitle = String(movie.title || movie.name || '').trim();
                            OnlineProviders.setClarify(movie, trimmed === defTitle ? '' : trimmed);
                            Lampa.Controller.toggle(enabled);
                            if (typeof onSwitchProvider === 'function') {
                                onSwitchProvider(activeProvider && activeProvider !== 'filmix' && activeProvider !== 'bwa' ? activeProvider : '');
                            }
                        });
                        return;
                    }
                    if (item.action === 'filmix_page') {
                        Lampa.Controller.toggle(enabled);
                        Filmix.openFilmixPage(movie, activeProvider || '');
                        return;
                    }
                    if (item.action === 'bwa_page') {
                        Lampa.Controller.toggle(enabled);
                        BwaFallback.openBwaPage(movie);
                    }
                }
            });
        }

        // Обробники пілюль керування (верхній ряд)
        $seasonPill.on('hover:focus hover:hover hover:touch', function () {
            activeRow = 0;
            lastHeaderEl = $seasonPill[0];
            if (callbacks.onActive) callbacks.onActive();
        }).on('hover:enter', function () {
            if (!parsedPost || !parsedPost.seasons.length) {
                openSourceSwitcher();
                return;
            }
            var items = [];
            for (var i = 0; i < parsedPost.seasons.length; i++) {
                var s = parsedPost.seasons[i];
                var epCount = s.voices.length ? s.voices[0].episodes.length : 0;
                items.push({
                    title: escapeHtml(s.label),
                    subtitle: epCount ? (epCount + ' ' + t('tv_episode_short').toLowerCase()) : '',
                    selected: i === selectedSeasonIdx,
                    index: i
                });
            }
            Lampa.Select.show({
                title: t('tv_season_short'),
                items: items,
                onSelect: function (item) {
                    selectSeasonByIndex(item.index, false);
                    self.toggle();
                },
                onBack: function () {
                    self.toggle();
                }
            });
        });

        $voicePill.on('hover:focus hover:hover hover:touch', function () {
            activeRow = 0;
            lastHeaderEl = $voicePill[0];
            if (callbacks.onActive) callbacks.onActive();
        }).on('hover:enter', function () {
            var s = getCurrentSeason();
            if (!s || !s.voices.length) return;
            var items = [];
            for (var i = 0; i < s.voices.length; i++) {
                var v = s.voices[i];
                var qStr = isFilmixPost(parsedPost)
                    ? Filmix.getVoiceQualitySummary(v)
                    : formatQualityBadge(v.maxQuality);
                var subParts = [];
                if (isBwaPost(parsedPost) && parsedPost.sourceName) subParts.push('BWA · ' + parsedPost.sourceName);
                else if (isOnlinePost(parsedPost) && parsedPost.sourceName) subParts.push(parsedPost.sourceName);
                if (qStr) subParts.push(qStr);
                subParts.push(v.episodes.length + ' ' + t('tv_episode_short').toLowerCase());
                items.push({
                    title: escapeHtml(v.name),
                    subtitle: escapeHtml(subParts.join(' • ')),
                    selected: i === selectedVoiceIdx,
                    index: i
                });
            }
            Lampa.Select.show({
                title: Lampa.Lang.translate('torrent_parser_voice'),
                items: items,
                onSelect: function (item) {
                    selectedVoiceIdx = item.index;
                    var chosenVoice = s.voices[selectedVoiceIdx];
                    var finishVoiceSelect = function () {
                        var savePatch = {
                            season: selectedSeasonIdx,
                            voice: selectedVoiceIdx,
                            voice_name: chosenVoice ? chosenVoice.name : ''
                        };
                        if (isFilmixPost(parsedPost)) savePatch.filmix_id = parsedPost.id;
                        Filmix.saveChoice(movie.id, savePatch);
                        updatePillsUI();
                        renderCards();
                        notifyChange();
                        self.toggle();
                    };

                    if (isOnlinePost(parsedPost) && chosenVoice && chosenVoice.kodikMedia && !chosenVoice.kodikLoaded) {
                        $voicePill.find('.tv-pill__voice-name').text(t('tv_loading_source').replace('{name}', chosenVoice.name));
                        netOnlineVoice.clear();
                        OnlineProviders.loadVoice(movie, parsedPost, selectedSeasonIdx, selectedVoiceIdx, netOnlineVoice, function () {
                            if (destroyed) return;
                            finishVoiceSelect();
                        });
                    } else {
                        finishVoiceSelect();
                    }
                },
                onBack: function () {
                    self.toggle();
                }
            });
        });

        $fxPill.on('hover:focus hover:hover hover:touch', function () {
            activeRow = 0;
            lastHeaderEl = $fxPill[0];
            if (callbacks.onActive) callbacks.onActive();
        }).on('hover:enter', function () {
            openSourceSwitcher();
        });

        this.openSourceSwitcher = openSourceSwitcher;

        this.setStatusText = function (txt) {
            if (destroyed || parsedPost) return;
            $seasonPill.removeClass('hide').addClass('selector');
            $seasonPill.find('.tv-pill__text').text(txt);
            $seasonPill.find('.tv-pill__chev').addClass('hide');
            $voicePill.addClass('hide');
        };

        this.resetForReload = function (txt) {
            if (destroyed) return;
            parsedPost = null;
            selectedSeasonIdx = 0;
            selectedVoiceIdx = 0;
            epScroll.clear();
            $cardsWrap.addClass('hide');
            $seasonsWrap.empty().addClass('hide');
            $seasonPill.removeClass('hide').addClass('selector');
            $seasonPill.find('.tv-pill__text').text(txt || t('tv_loading_filmix'));
            $seasonPill.find('.tv-pill__chev').addClass('hide');
            $voicePill.addClass('hide');
        };

        this.setFilmixData = function (parsed) {
            if (destroyed) return;
            parsedPost = parsed;
            if (isSerial && parsed && parsed.isSerial && parsed.seasons.length) {
                var resume = Filmix.findResumeTarget(movie, parsed);
                if (resume) {
                    selectedSeasonIdx = resume.seasonIndex;
                    selectedVoiceIdx = resume.voiceIndex;
                } else {
                    var ch = Filmix.getChoice(movie.id);
                    selectedSeasonIdx = (ch.season >= 0 && ch.season < parsed.seasons.length) ? ch.season : 0;
                    var vm = Filmix.findVoiceInSeason(parsed.seasons[selectedSeasonIdx], ch.voice_name);
                    selectedVoiceIdx = vm ? vm.index : 0;
                }
            } else if (!isSerial && parsed && !parsed.isSerial && parsed.movies && parsed.movies.length) {
                activeRow = 1;
            }
            updatePillsUI();
            renderCards();
            notifyChange();
        };

        this.refreshProgress = function () {
            if (destroyed || !parsedPost) return;
            if (!isSerial) {
                var moviesList = (!parsedPost.isSerial && Array.isArray(parsedPost.movies)) ? parsedPost.movies : [];
                if (moviesList.length) drawMovieVoiceCards(moviesList);
                return;
            }
            var curVoice = getCurrentVoice();
            var voiceName = curVoice ? curVoice.name : '';
            epScroll.body().find('.tv-ep-card[data-episode]').each(function () {
                var $c = $(this);
                var sNum = parseInt($c.attr('data-season'), 10);
                var eNum = parseInt($c.attr('data-episode'), 10);
                var runtime = parseInt($c.attr('data-runtime'), 10) || 0;
                var airDate = $c.attr('data-air') || '';
                var tl = getEpisodeTimeline(movie, sNum, eNum);
                var pct = tl && tl.percent ? Math.min(100, Math.max(0, Math.round(tl.percent))) : 0;
                var isMarked = Filmix.isEpisodeMarked(movie, sNum, eNum, voiceName);
                if (!pct && isMarked) pct = 100;
                var $prog = $c.find('.tv-ep-card__progress');
                $prog.toggleClass('hide', pct <= 0);
                $prog.find('.tv-ep-card__progress-fill').css('width', pct + '%');
                var metaText = buildEpisodeMetaLine(airDate, runtime, pct, isMarked);
                $c.find('.tv-ep-card__meta').text(metaText).toggleClass('hide', !metaText);
            });
        };

        this.getTmdbMapForSeason = function (seasonNum) {
            var eps = tmdbSeasonCache.seasons && tmdbSeasonCache.seasons[seasonNum];
            if (!eps) return {};
            var map = {};
            for (var i = 0; i < eps.length; i++) map[eps[i].episode_number] = eps[i];
            return map;
        };

        this.use = function (mod) {
            if (!mod) return;
            if (mod.onDown) callbacks.onDown = mod.onDown;
            if (mod.onUp) callbacks.onUp = mod.onUp;
            if (mod.onBack) callbacks.onBack = mod.onBack;
            if (mod.onLeft) callbacks.onLeft = mod.onLeft;
            if (mod.onActive) callbacks.onActive = mod.onActive;
            if (mod.onToggle) callbacks.onToggle = mod.onToggle;
        };

        this.emit = function () {};

        this.toggle = function () {
            if (destroyed) return;
            Lampa.Controller.add(ctrlName, {
                link: self,
                toggle: function () {
                    refreshControllerCollection();
                    if (callbacks.onToggle) callbacks.onToggle();
                },
                right: function () {
                    Navigator.move('right');
                },
                left: function () {
                    if (Navigator.canmove('left')) Navigator.move('left');
                    else if (callbacks.onLeft) callbacks.onLeft();
                },
                up: function () {
                    if (activeRow === 1) {
                        activeRow = 0;
                        refreshControllerCollection();
                    } else if (callbacks.onUp) {
                        callbacks.onUp();
                    }
                },
                down: function () {
                    if (activeRow === 0 && epScroll.body().find('.selector').length) {
                        activeRow = 1;
                        refreshControllerCollection();
                    } else if (callbacks.onDown) {
                        callbacks.onDown();
                    }
                },
                back: function () {
                    if (callbacks.onBack) callbacks.onBack();
                }
            });
            Lampa.Controller.toggle(ctrlName);
        };

        this.render = function (js) {
            return js ? $html[0] : $html;
        };

        this.destroy = function () {
            destroyed = true;
            netTmdb.clear();
            netBwaSeason.clear();
            netOnlineVoice.clear();
            epScroll.destroy();
            $html.remove();
        };
    }

    /* ------------------------------------------------------------------ *
     * Переработка блока "Подробно" (.full-descr) — Жанры раскрыты сразу
     * ------------------------------------------------------------------ */

    function enhanceDescriptionBlock($descrRoot, movie, descrItem) {
        if (!$descrRoot || !$descrRoot.length || !movie) return;
        var $descr = $descrRoot.hasClass('full-descr') ? $descrRoot : $descrRoot.find('.full-descr');
        if (!$descr.length || $descr.data('tv-enhanced')) return;
        $descr.data('tv-enhanced', true);
        $descr.addClass('tv-descr');

        // Заменяем заголовок "Подробно" над описанием на название фильма/сериала
        var movieTitle = movie.title || movie.name || movie.original_title || movie.original_name || '';
        if (movieTitle) {
            var $lineTitle = $descr.closest('.items-line').find('.items-line__title').first();
            if (!$lineTitle.length && descrItem && descrItem.render) {
                $lineTitle = $(descrItem.render()).find('.items-line__title').first();
            }
            if ($lineTitle.length) $lineTitle.text(movieTitle);
        }

        var $left = $descr.find('.full-descr__left');
        var $details = $descr.find('.full-descr__details');
        var $tags = $descr.find('.full-descr__tags');
        var media = isSerialMovie(movie) ? 'tv' : 'movie';

        // Переносим .full-descr__details в отдельную правую стеклянную карточку фактов (Figma 181:3460)
        var $right = $descr.find('.tv-descr__right');
        if (!$right.length) {
            $right = $('<div class="tv-descr__right"></div>');
            $descr.append($right);
        }
        if ($details.length) {
            // Дополняем карточку фактов сезонами/сериями и статусом для сериалов, если ещё нет
            if (isSerialMovie(movie)) {
                var sCnt = parseInt(movie.number_of_seasons, 10) || 0;
                var eCnt = parseInt(movie.number_of_episodes, 10) || 0;
                if ((sCnt || eCnt) && !$details.find('.tv-fact--seasons').length) {
                    var seParts = [];
                    if (sCnt) seParts.push(formatSeasonsCount(sCnt));
                    if (eCnt) seParts.push(formatEpisodesCount(eCnt));
                    $details.append('<div class="full-descr__info tv-fact--seasons"><div class="full-descr__info-name">' +
                        escapeHtml(t('tv_seasons_and_eps')) + '</div><div class="full-descr__info-body">' +
                        escapeHtml(seParts.join(' • ')) + '</div></div>');
                }
                if (movie.status && !$details.find('.tv-fact--status').length) {
                    var stKey = 'tv_status_' + String(movie.status).toLowerCase().replace(/ /g, '_');
                    var stText = t(stKey, movie.status);
                    $details.append('<div class="full-descr__info tv-fact--status"><div class="full-descr__info-name">' +
                        escapeHtml(t('tv_status_label')) + '</div><div class="full-descr__info-body">' +
                        escapeHtml(stText) + '</div></div>');
                }
            }
            $right.append($details);
        }

        // Создаём блок жанров (раскрытых) + остальных тегов (Производство, Теги) в едином стиле стеклянных чипов
        var $tagsArea = $('<div class="tv-descr__tags-area"></div>');
        var $tagsRow = $('<div class="tv-descr__tags-row"></div>');
        var $genresGroup = $('<div class="tv-descr__genres-list"></div>');
        var $otherTagsGroup = $('<div class="tv-descr__other-tags"></div>');

        var genres = Array.isArray(movie.genres) ? movie.genres : [];
        if (genres.length) {
            for (var i = 0; i < genres.length; i++) {
                (function (genre) {
                    if (!genre || !genre.name) return;
                    var $pill = $('<div class="tag-count tv-genre-pill selector"><div class="tag-count__name">' + escapeHtml(Lampa.Utils.capitalizeFirstLetter(genre.name)) + '</div></div>');
                    $pill.on('hover:focus hover:hover hover:touch', function (ev) {
                        if (descrItem) descrItem.last = ev.target;
                    }).on('hover:enter', function () {
                        Lampa.Activity.push({
                            url: genre.url || media,
                            title: Lampa.Utils.capitalizeFirstLetter(genre.name),
                            component: movie.source === 'cub' ? 'category' : 'category_full',
                            genres: genre.id,
                            source: movie.source,
                            page: 1
                        });
                    });
                    $genresGroup.append($pill);
                })(genres[i]);
            }
        }

        // Переносим все .tag-count из .full-descr__tags, КРОМЕ "Жанры" (они уже раскрыты)
        var genreTagName = Lampa.Lang.translate('full_genre');
        $tags.find('.tag-count').each(function () {
            var $tag = $(this);
            var tagTitle = $tag.find('.tag-count__name').text().trim();
            if (tagTitle === genreTagName) {
                $tag.remove();
            } else {
                $otherTagsGroup.append($tag);
            }
        });
        $tags.remove();

        if ($genresGroup.children().length) {
            $tagsRow.append($genresGroup);
        }
        if ($otherTagsGroup.children().length) {
            $tagsRow.append($otherTagsGroup);
        }
        if ($tagsRow.children().length) {
            $tagsArea.append($tagsRow);
            $left.append($tagsArea);
        }
    }

    /* ------------------------------------------------------------------ *
     * Инициализация карточки фильма / сериала (full:complite / full:build)
     * ------------------------------------------------------------------ */

    function setupFullCard(e) {
        var movie = e.data && e.data.movie;
        var link = e.link;
        if (!movie || !link || !e.object || !e.object.activity) return;

        var $activityRoot = e.object.activity.render();
        var $start = $activityRoot.find('.full-start-new');
        if (!$start.length) return;

        $start.addClass('tv-card');
        var cardBgMode = String(Lampa.Storage.value('tv_card_bg_mode', 'full') || 'full');
        var isCompactBg = cardBgMode === 'compact' || cardBgMode === 'compact_center';
        $activityRoot.toggleClass('tv-card-bg--compact', isCompactBg);
        var $bgEl = $activityRoot.find('.full-start__background').addClass('tv-card__background');
        if (!$activityRoot.find('.tv-card__scrim').length) {
            var $scrim = $('<div class="tv-card__scrim"><div class="tv-card__scrim-x"></div><div class="tv-card__scrim-y"></div><div class="tv-card__scrim-corner"></div></div>');
            if ($bgEl.length) $bgEl.after($scrim);
            else $activityRoot.prepend($scrim);
        }

        // Активируем прозрачную шапку и чистый фон #111214 (в стиле новой главной)
        try {
            var curAct = Lampa.Activity && typeof Lampa.Activity.active === 'function' ? Lampa.Activity.active() : null;
            if (!curAct || curAct.activity === e.object.activity) {
                $('body').removeClass('tv-home-active tv-home-scrolled-native').addClass('tv-full-active');
            }
        } catch (errAct) {}

        // 1. Верхняя строка Eyebrow (Figma 181:3460): [ОНГОИНГ] США, Великобритания • Криминал • Драма
        var release = String(movie.release_date || movie.first_air_date || '');
        var year = release ? release.slice(0, 4) : '';
        var countries = (Lampa.Api && Lampa.Api.sources && Lampa.Api.sources.tmdb && Lampa.Api.sources.tmdb.parseCountries)
            ? Lampa.Api.sources.tmdb.parseCountries(movie)
            : (movie.production_countries || []).map(function (c) { return c.name || c.iso_3166_1; });

        var genreNames = [];
        if (Array.isArray(movie.genres)) {
            for (var gIdx = 0; gIdx < movie.genres.length && genreNames.length < 3; gIdx++) {
                if (movie.genres[gIdx] && movie.genres[gIdx].name) {
                    genreNames.push(Lampa.Utils.capitalizeFirstLetter(movie.genres[gIdx].name));
                }
            }
        }

        var eyebrowParts = [];
        if (countries && countries.length) eyebrowParts.push(countries.slice(0, 2).join(', '));
        for (var gnIdx = 0; gnIdx < genreNames.length; gnIdx++) {
            eyebrowParts.push(genreNames[gnIdx]);
        }

        var $statusEl = $start.find('.full-start__status');
        if ($statusEl.length) {
            $statusEl.toggleClass('tv-status--ongoing', isOngoingStatus(movie.status));
        }

        var $eyebrowText = $start.find('.tv-card-eyebrow__text');
        if (eyebrowParts.length) {
            $eyebrowText.text(eyebrowParts.join(' • ')).removeClass('hide');
        } else {
            $eyebrowText.addClass('hide');
        }

        var hasVisibleStatus = $statusEl.length && !$statusEl.hasClass('hide') && $.trim($statusEl.text()).length > 0;
        $start.find('.tv-card-eyebrow').toggleClass('hide', !hasVisibleStatus && !eyebrowParts.length);

        // 2. Скрываем стандартную кнопку .button--play и .button--priority (перенесены в Options)
        $start.find('.button--play').removeClass('selector').addClass('hide');
        $start.find('.button--priority').removeClass('selector').addClass('hide');

        // Додаємо кнопку «Онлайн» у прихований .buttons--container, щоб вона відображалась у меню Options (...)
        var $btnContainer = $start.find('.buttons--container');
        if ($btnContainer.length && !$btnContainer.find('.view--tv-filmix').length) {
            var $fxSrcBtn = $('<div class="full-start__button selector view--tv-filmix" data-subtitle="' + escapeHtml(t('tv_online_subtitle')) + '">' +
                SVG.filmixIcon + '<span>' + escapeHtml(t('tv_online_name')) + '</span></div>');
            $fxSrcBtn.on('hover:enter', function () {
                var curProv = (loadedFilmixPost && loadedFilmixPost.provider) ? loadedFilmixPost.provider : '';
                Filmix.openFilmixPage(movie, curProv);
            });
            $btnContainer.prepend($fxSrcBtn);
        }

        // 3. Монохромная строка меты (IMDb • 8.3 | 2025 • 3 сезона • 21 серия | 18+ | 4K), строка следующей серии и синопсис
        var serial = isSerialMovie(movie);
        var cardDestroyed = false;
        var tmdbDetailsNet = new Lampa.Reguest();
        var tmdbGroupsNet = new Lampa.Reguest();

        var $metaYear = $start.find('.tv-card-meta__year');
        var $metaStats = $start.find('.tv-card-meta__stats');
        var $metaQuality = $start.find('.tv-card-meta__quality');
        var $nextEpLine = $start.find('.tv-card-next-ep');
        var $synopsisEl = $start.find('.tv-card-synopsis');

        if (year) {
            $metaYear.text(year).removeClass('hide');
        } else {
            $metaYear.addClass('hide');
        }

        var displayedSeasons = parseInt(movie.number_of_seasons, 10) || 0;
        var displayedEpisodes = parseInt(movie.number_of_episodes, 10) || 0;

        function renderHeroStats() {
            var parts = [];
            if (serial) {
                if (displayedSeasons > 0) parts.push(formatSeasonsCount(displayedSeasons));
                if (displayedEpisodes > 0) parts.push(formatEpisodesCount(displayedEpisodes));
            } else if (movie.runtime > 0) {
                var rt = formatRuntimeText(movie.runtime);
                if (rt) parts.push(rt);
            }
            if (!parts.length) {
                $metaStats.empty().addClass('hide');
                return;
            }
            var html = '';
            for (var pi = 0; pi < parts.length; pi++) {
                if (pi > 0 || year) html += '<span class="tv-card-meta__dot">•</span>';
                html += '<span>' + escapeHtml(parts[pi]) + '</span>';
            }
            $metaStats.html(html).removeClass('hide');
        }

        renderHeroStats();

        function setQualityChip(qVal) {
            if (!qVal || !$metaQuality.length) return;
            var cleaned = String(qVal).toUpperCase();
            if (!cleaned) return;
            $metaQuality.text(cleaned).removeClass('hide');
        }

        var initialQuality = movie.release_quality || movie.quality || '';
        if (initialQuality) setQualityChip(initialQuality);

        // Краткий синопсис (3 строки, как в Hero на главной)
        var overviewText = String(movie.overview || '').replace(/\s+/g, ' ').trim();
        if (overviewText) {
            $synopsisEl.text(overviewText).removeClass('hide');
        } else {
            $synopsisEl.addClass('hide');
        }

        function updateHeroSeasonsAndEpisodes(seasonsCount, episodesCount) {
            var changed = false;
            if (seasonsCount && seasonsCount > displayedSeasons) {
                displayedSeasons = seasonsCount;
                changed = true;
            }
            if (episodesCount && episodesCount > displayedEpisodes) {
                displayedEpisodes = episodesCount;
                changed = true;
            }
            if (changed) {
                renderHeroStats();
                // Также обновим строку в карточке фактов, если описание уже отрендерено
                var $factSe = $activityRoot.find('.tv-fact--seasons .full-descr__info-body');
                if ($factSe.length) {
                    var fParts = [];
                    if (displayedSeasons) fParts.push(formatSeasonsCount(displayedSeasons));
                    if (displayedEpisodes) fParts.push(formatEpisodesCount(displayedEpisodes));
                    $factSe.text(fParts.join(' • '));
                }
            }
        }

        function extractMaxSeasonFromData(dataObj) {
            var maxS = 0;
            if (!dataObj || !dataObj.episodes) return 0;
            var epBlock = dataObj.episodes;
            if (epBlock.seasons_count && epBlock.seasons_count > maxS) maxS = epBlock.seasons_count;
            if (epBlock.season_number && epBlock.season_number > maxS) maxS = epBlock.season_number;
            if (epBlock.name) {
                var mName = String(epBlock.name).match(/(?:сезон|season)\s*(\d+)|(\d+)\s*(?:сезон|season)/i);
                var parsedN = mName ? (parseInt(mName[1] || mName[2], 10) || 0) : 0;
                if (parsedN > maxS) maxS = parsedN;
            }
            if (Array.isArray(epBlock.episodes)) {
                for (var ei = 0; ei < epBlock.episodes.length; ei++) {
                    var sn = epBlock.episodes[ei] && epBlock.episodes[ei].season_number;
                    if (sn && sn > maxS) maxS = sn;
                }
            }
            return maxS;
        }

        var hasNextEpRendered = false;
        function renderNextEpisodeBadge(nextInfo) {
            if (!nextInfo || !nextInfo.air_date || !$nextEpLine.length) return;
            var text = formatNextEpisodeLine(nextInfo.air_date, nextInfo.days);
            hasNextEpRendered = true;
            $nextEpLine.find('.tv-card-next-ep__text').text(text);
            $nextEpLine.removeClass('hide');
        }

        if (serial) {
            // 1) Уточняем число сезонов по e.data.episodes (если CUB/Lampa знает более высокий сезон, чем movie.number_of_seasons)
            var dataMaxSeason = extractMaxSeasonFromData(e.data);
            if (dataMaxSeason > displayedSeasons) {
                updateHeroSeasonsAndEpisodes(dataMaxSeason, 0);
            }

            // 2) Для аниме/сериалов, где TMDB слил несколько сезонов в 1 (напр. 1 сезон / 60 серий), проверяем TMDB episode_groups ("Seasons", type=6)
            if (displayedSeasons <= 1 && displayedEpisodes >= 14 && movie.id && Lampa.TMDB && Lampa.TMDB.api) {
                var egListUrl = Lampa.TMDB.api('tv/' + movie.id + '/episode_groups?api_key=' + Lampa.TMDB.key());
                tmdbGroupsNet.timeout(10000);
                tmdbGroupsNet['native'](egListUrl, function (egJson) {
                    if (cardDestroyed || !egJson || !Array.isArray(egJson.results) || !egJson.results.length) return;
                    var seasonGroup = null;
                    for (var gi = 0; gi < egJson.results.length; gi++) {
                        var g = egJson.results[gi];
                        if (g && g.type === 6) {
                            seasonGroup = g;
                            break;
                        }
                    }
                    if (!seasonGroup) {
                        for (var gj = 0; gj < egJson.results.length; gj++) {
                            if (egJson.results[gj] && /season/i.test(String(egJson.results[gj].name || ''))) {
                                seasonGroup = egJson.results[gj];
                                break;
                            }
                        }
                    }
                    if (!seasonGroup || !seasonGroup.id) return;

                    var egDetailUrl = Lampa.TMDB.api('tv/episode_group/' + seasonGroup.id + '?api_key=' + Lampa.TMDB.key());
                    tmdbGroupsNet.timeout(10000);
                    tmdbGroupsNet['native'](egDetailUrl, function (detailJson) {
                        if (cardDestroyed || !detailJson || !Array.isArray(detailJson.groups)) return;
                        var realSeasons = 0;
                        var totalEps = 0;
                        for (var k = 0; k < detailJson.groups.length; k++) {
                            var grp = detailJson.groups[k];
                            if (!grp || !grp.order || grp.order <= 0) continue; // пропускаем order=0 (Specials)
                            var epCount = Array.isArray(grp.episodes) ? grp.episodes.length : 0;
                            if (epCount > 0) {
                                realSeasons++;
                                totalEps += epCount;
                            }
                        }
                        if (realSeasons > displayedSeasons) {
                            updateHeroSeasonsAndEpisodes(realSeasons, totalEps);
                        }
                    }, function () {});
                }, function () {});
            }

            // 3) Строка "Следующая: <дата> / Осталось дней: <N>"
            var nextEpInfo = findNextUpcomingAirDate(movie, e.data, null);
            if (nextEpInfo) {
                renderNextEpisodeBadge(nextEpInfo);
            } else if (movie.id && Lampa.TMDB && Lampa.TMDB.api) {
                var statusLower = String(movie.status || '').toLowerCase();
                var mayHaveNext = (typeof movie.next_episode_to_air === 'undefined') ||
                    (statusLower !== 'ended' && statusLower !== 'canceled');
                if (mayHaveNext) {
                    var tvInfoUrl = Lampa.TMDB.api('tv/' + movie.id + '?api_key=' + Lampa.TMDB.key() + '&language=' + getTmdbLang());
                    tmdbDetailsNet.timeout(10000);
                    tmdbDetailsNet['native'](tvInfoUrl, function (tvJson) {
                        if (cardDestroyed || !tvJson) return;
                        if (tvJson.next_episode_to_air && tvJson.next_episode_to_air.air_date) {
                            movie.next_episode_to_air = tvJson.next_episode_to_air;
                            var found = findNextUpcomingAirDate(tvJson, e.data, null);
                            if (found) renderNextEpisodeBadge(found);
                        }
                    }, function () {});
                }
            }
        }

        var $tvPlay = $start.find('.button--tv-play');
        var $tvPlayLabel = $tvPlay.find('span');
        var loadedFilmixPost = null;
        var sourceLoading = true;
        var seriesSection = null;
        var filmixNet = new Lampa.Reguest();

        function findPreferredMovieVoice(parsed) {
            if (!parsed || parsed.isSerial || !Array.isArray(parsed.movies) || !parsed.movies.length) return null;
            var savedVoice = Filmix.getChoice(movie.id).movie_voice_name || '';
            if (savedVoice) {
                for (var i = 0; i < parsed.movies.length; i++) {
                    if (parsed.movies[i] && parsed.movies[i].translation === savedVoice) return parsed.movies[i];
                }
            }
            return parsed.movies[0];
        }

        function updateHeroPlayLabel() {
            if (sourceLoading) {
                $tvPlayLabel.text(t('tv_searching'));
                return;
            }
            if (!serial) {
                $tvPlayLabel.text(t('tv_watch'));
                return;
            }
            if (loadedFilmixPost && loadedFilmixPost.isSerial) {
                var resume = Filmix.findResumeTarget(movie, loadedFilmixPost);
                if (resume) {
                    $tvPlayLabel.text(t('tv_season_short') + ' ' + resume.season.num + ', ' + t('tv_episode_short') + ' ' + resume.episode.episode);
                    return;
                }
            }
            var saved = Filmix.getChoice(movie.id);
            var sNum = saved.last_season || 1;
            var eNum = saved.last_episode || 1;
            $tvPlayLabel.text(t('tv_season_short') + ' ' + sNum + ', ' + t('tv_episode_short') + ' ' + eNum);
        }

        updateHeroPlayLabel();

        // Ставим начальный фокус в start-секции на нашу кнопку .button--tv-play
        if (link.items && link.items[0]) {
            link.items[0].last = $tvPlay[0];
            if (typeof link.items[0].use === 'function') {
                link.items[0].use({
                    onGroupButtons: function () {
                        $start.find('.full-start-new__buttons > .button--priority').remove();
                        $start.find('.button--play').removeClass('selector');
                    }
                });
            }
        }

        $tvPlay.on('hover:focus hover:hover hover:touch', function () {
            if (link.items && link.items[0]) link.items[0].last = $tvPlay[0];
        }).on('hover:enter', function () {
            if (!serial) {
                var targetMovieVoice = findPreferredMovieVoice(loadedFilmixPost);
                if (targetMovieVoice) {
                    var afterMovieLaunch = function () {
                        updateHeroPlayLabel();
                        if (seriesSection) seriesSection.refreshProgress();
                    };
                    if (loadedFilmixPost.provider === 'bwa') {
                        BwaFallback.playMovie(movie, loadedFilmixPost, targetMovieVoice, { onAfterPlay: afterMovieLaunch });
                    } else if (OnlineProviders.isBuiltIn(loadedFilmixPost.provider)) {
                        OnlineProviders.playMovie(movie, loadedFilmixPost, targetMovieVoice, { onAfterPlay: afterMovieLaunch });
                    } else {
                        Filmix.playMovie(movie, loadedFilmixPost, targetMovieVoice, { onAfterPlay: afterMovieLaunch });
                    }
                    return;
                }
                if (seriesSection && typeof seriesSection.openSourceSwitcher === 'function') {
                    seriesSection.openSourceSwitcher();
                } else if (loadedFilmixPost && loadedFilmixPost.provider === 'bwa') {
                    BwaFallback.openBwaPage(movie);
                } else {
                    Filmix.openFilmixPage(movie);
                }
                return;
            }
            if (loadedFilmixPost && loadedFilmixPost.isSerial) {
                var resume = Filmix.findResumeTarget(movie, loadedFilmixPost);
                if (resume) {
                    var tmdbMap = seriesSection ? seriesSection.getTmdbMapForSeason(resume.season.num) : {};
                    var curProv = loadedFilmixPost.provider || 'filmix';
                    var savePatch = {
                        provider: curProv,
                        season: resume.seasonIndex,
                        voice: resume.voiceIndex,
                        voice_name: resume.voice.name,
                        last_season: resume.season.num,
                        last_episode: resume.episode.episode
                    };
                    if (curProv === 'filmix') savePatch.filmix_id = loadedFilmixPost.id;
                    Filmix.saveChoice(movie.id, savePatch);

                    var afterLaunch = function () {
                        updateHeroPlayLabel();
                        if (seriesSection) seriesSection.refreshProgress();
                    };

                    if (curProv === 'bwa') {
                        BwaFallback.playEpisode(movie, loadedFilmixPost, resume.voice, resume.episodeIndex, tmdbMap, afterLaunch);
                    } else if (OnlineProviders.isBuiltIn(curProv)) {
                        OnlineProviders.playEpisode(movie, loadedFilmixPost, resume.voice, resume.episodeIndex, tmdbMap, afterLaunch);
                    } else {
                        Filmix.playEpisode(movie, resume.voice, resume.episodeIndex, tmdbMap, afterLaunch);
                    }
                    return;
                }
            }
            if (seriesSection && typeof seriesSection.openSourceSwitcher === 'function') {
                seriesSection.openSourceSwitcher();
            } else if (filmixResolved && BwaFallback.isInstalled()) {
                BwaFallback.openBwaPage(movie);
            } else {
                Filmix.openFilmixPage(movie);
            }
        });

        // 4. Вставляем секцию выбора серій (для серіалів) або озвучок (для фільмів) з урахуванням налаштувань
        var pendingSeriesInsertIndex = -1;

        function mountSeriesSectionAt(insertIdx) {
            if (!seriesSection || !link.items || !link.items.length) return;
            var clamped = Math.max(1, Math.min(insertIdx, link.items.length));
            var parentNode = link.items[0].render(true) && link.items[0].render(true).parentNode;
            if (parentNode) {
                if (clamped < link.items.length) {
                    var refEl = link.items[clamped].render(true);
                    parentNode.insertBefore(seriesSection.render(true), refEl || null);
                } else {
                    var prevEl = link.items[clamped - 1].render(true);
                    parentNode.insertBefore(seriesSection.render(true), prevEl ? prevEl.nextSibling : null);
                }
            }
            // Синхронно вставляем в link.items и link.rows, чтобы lazy-скролл full.js не пропустил ни одной секции!
            link.items.splice(clamped, 0, seriesSection);
            if (Array.isArray(link.rows)) {
                link.rows.splice(clamped, 0, 'tv_series_choice_placeholder');
            }
            pendingSeriesInsertIndex = -1;
        }

        if (link.items && link.items.length && CardSections.shouldShowSeriesChoice()) {
            seriesSection = new SeriesChoiceSection(link, movie, function () {
                updateHeroPlayLabel();
            }, function (tmdbEps) {
                if (!serial || cardDestroyed || hasNextEpRendered) return;
                var nextFromSeason = findNextUpcomingAirDate(movie, e.data, tmdbEps);
                if (nextFromSeason) renderNextEpisodeBadge(nextFromSeason);
            }, function (chosenProviderId) {
                loadFilmixData(chosenProviderId || '');
            });

            // Привязываем стандартные переходы как в items.js
            seriesSection.use({
                onDown: function () { link.emit('down'); },
                onUp: function () { link.emit('up'); },
                onBack: function () { link.emit('back'); },
                onLeft: function () { link.emit('left'); },
                onActive: function () {
                    var idx = link.items.indexOf(seriesSection);
                    if (idx !== -1) link.active = idx;
                },
                onToggle: function () {
                    if (link.scroll) link.scroll.update(seriesSection.render(true));
                }
            });

            var targetIdx = CardSections.getSeriesChoiceInsertIndex(link, e.data);
            if (targetIdx <= link.items.length) {
                mountSeriesSectionAt(targetIdx);
            } else {
                pendingSeriesInsertIndex = targetIdx;
            }
        }

        // 5. Завантажуємо дані джерел: вбудовані провайдери (Filmix / Collaps / Kodik / AniLibria / AnimeVost / Eneyida / UASerials / HDRezka) + BWA як резерв
        var loadedFilmixId = 0;
        var filmixResolved = false;
        var bwaNet = new Lampa.Reguest();
        var onlineNet = new Lampa.Reguest();
        var loadRunSeq = 0;

        function applyResolvedSource(parsed) {
            sourceLoading = false;
            loadedFilmixPost = parsed;
            var pId = parsed ? (parsed.provider || 'filmix') : '';
            loadedFilmixId = (parsed && pId === 'filmix') ? parsed.id : 0;

            updateHeroPlayLabel();
            if (seriesSection) seriesSection.setFilmixData(parsed);

            if (serial) {
                if (parsed && parsed.isSerial && Array.isArray(parsed.seasons) && parsed.seasons.length) {
                    var srcSeasons = 0;
                    var srcEpisodes = 0;
                    var bestSerialQ = 0;
                    for (var si = 0; si < parsed.seasons.length; si++) {
                        var sObj = parsed.seasons[si];
                        if (!sObj || sObj.num <= 0) continue;
                        srcSeasons++;
                        var bestVoiceEps = 0;
                        if (Array.isArray(sObj.voices)) {
                            for (var vi = 0; vi < sObj.voices.length; vi++) {
                                var vObj = sObj.voices[vi];
                                var vLen = (vObj && Array.isArray(vObj.episodes)) ? vObj.episodes.length : 0;
                                if (vLen > bestVoiceEps) bestVoiceEps = vLen;
                                if (vObj && vObj.maxQuality > bestSerialQ) bestSerialQ = vObj.maxQuality;
                            }
                        }
                        srcEpisodes += bestVoiceEps;
                    }
                    updateHeroSeasonsAndEpisodes(srcSeasons, srcEpisodes);
                    if (!initialQuality && bestSerialQ > 0) {
                        setQualityChip(formatQualityBadge(bestSerialQ));
                    }
                }
            } else if (parsed && parsed.movies && parsed.movies.length) {
                // Якщо у фільму не вказана якість у деталях — додамо макс. якість зі знайденого джерела
                if (!initialQuality) {
                    var bestQ = 0;
                    for (var i = 0; i < parsed.movies.length; i++) {
                        if (parsed.movies[i].quality > bestQ) bestQ = parsed.movies[i].quality;
                    }
                    var qText = formatQualityBadge(bestQ);
                    if (qText) setQualityChip(qText);
                }
            }
        }

        function resolveOneProvider(pid, seq, onHit, onMiss) {
            if (cardDestroyed || seq !== loadRunSeq) return;
            var label = OnlineProviders.getProviderName(pid);
            if (seriesSection) {
                seriesSection.setStatusText(pid === 'filmix' ? t('tv_loading_filmix') : (pid === 'bwa' ? t('tv_loading_bwa') : t('tv_loading_source').replace('{name}', label)));
            }

            if (pid === 'filmix') {
                Filmix.resolveForMovie(movie, filmixNet, function (parsed) {
                    if (cardDestroyed || seq !== loadRunSeq) return;
                    if (parsed) {
                        parsed.provider = 'filmix';
                        parsed.sourceName = t('tv_filmix_name');
                        onHit(parsed);
                    } else {
                        onMiss();
                    }
                });
                return;
            }

            if (pid === 'bwa') {
                if (!BwaFallback.isInstalled()) return onMiss();
                BwaFallback.resolveForMovie(movie, bwaNet, function (srcName) {
                    if (cardDestroyed || seq !== loadRunSeq) return;
                    if (seriesSection) seriesSection.setStatusText('BWA: ' + srcName + '...');
                }, function (bwaParsed) {
                    if (cardDestroyed || seq !== loadRunSeq) return;
                    if (bwaParsed) onHit(bwaParsed);
                    else onMiss();
                });
                return;
            }

            OnlineProviders.resolveSingleProvider(pid, movie, onlineNet, function (parsed) {
                if (cardDestroyed || seq !== loadRunSeq) return;
                if (parsed) onHit(parsed);
                else onMiss();
            });
        }

        function loadFilmixData(forcedProviderId) {
            loadRunSeq++;
            var seq = loadRunSeq;
            filmixNet.clear();
            bwaNet.clear();
            onlineNet.clear();
            filmixResolved = false;
            sourceLoading = true;
            if (seriesSection && forcedProviderId !== undefined) {
                var initTxt = forcedProviderId
                    ? t('tv_loading_source').replace('{name}', OnlineProviders.getProviderName(forcedProviderId))
                    : t('tv_loading_filmix');
                seriesSection.resetForReload(initTxt);
            }
            updateHeroPlayLabel();

            // Ручне перемикання на конкретне джерело з картки
            if (forcedProviderId) {
                resolveOneProvider(forcedProviderId, seq, function (parsed) {
                    filmixResolved = true;
                    if (movie && movie.id) {
                        Filmix.saveChoice(movie.id, { provider: forcedProviderId });
                    }
                    applyResolvedSource(parsed);
                }, function () {
                    filmixResolved = true;
                    Lampa.Noty.show(t('tv_sources_not_found_in').replace('{name}', OnlineProviders.getProviderName(forcedProviderId)));
                    applyResolvedSource(null);
                });
                return;
            }

            // Автоматичний перебір за пріоритетом (спочатку збережене джерело для цього тайтла, далі вбудовані, в кінці BWA як перестраховка)
            var queue = [];
            var savedProvider = Filmix.getChoice(movie.id).provider || '';
            var canUseBwa = BwaFallback.isInstalled() && OnlineProviders.isProviderEnabled('bwa');

            if (savedProvider) {
                if (savedProvider === 'bwa') {
                    if (canUseBwa) queue.push('bwa');
                } else if (OnlineProviders.isProviderEnabled(savedProvider)) {
                    queue.push(savedProvider);
                }
            }

            var ordered = OnlineProviders.getOrderedProviderIds(movie, false);
            for (var oi = 0; oi < ordered.length; oi++) {
                if (queue.indexOf(ordered[oi]) === -1) queue.push(ordered[oi]);
            }

            if (canUseBwa && queue.indexOf('bwa') === -1) {
                queue.push('bwa');
            }

            var qIdx = 0;
            function stepQueue() {
                if (cardDestroyed || seq !== loadRunSeq) return;
                if (qIdx >= queue.length) {
                    filmixResolved = true;
                    applyResolvedSource(null);
                    return;
                }
                var pid = queue[qIdx++];
                resolveOneProvider(pid, seq, function (parsed) {
                    filmixResolved = true;
                    applyResolvedSource(parsed);
                }, stepQueue);
            }

            stepQueue();
        }

        loadFilmixData();

        // 6. Обновляем правую колонку рейтингов и подписываемся на асинхронные изменения (Shikimori, IMDB, Reactions)
        updateRightColumnRatings($start, movie, e.data);

        var observers = [];
        var ratingsDebounceTimer = null;
        function scheduleRatingsUpdate() {
            if (cardDestroyed) return;
            clearTimeout(ratingsDebounceTimer);
            ratingsDebounceTimer = setTimeout(function () {
                if (cardDestroyed) return;
                updateRightColumnRatings($start, movie, e.data);
            }, 90);
        }
        if (typeof MutationObserver !== 'undefined') {
            var rateLineEl = $start.find('.full-start-new__rate-line')[0];
            if (rateLineEl) {
                var rateObs = new MutationObserver(scheduleRatingsUpdate);
                rateObs.observe(rateLineEl, { childList: true, subtree: true, characterData: true });
                observers.push(rateObs);
            }

            var reactEl = $start.find('.full-start-new__reactions')[0];
            if (reactEl) {
                var reactObs = new MutationObserver(scheduleRatingsUpdate);
                reactObs.observe(reactEl, { childList: true, subtree: true });
                observers.push(reactObs);
            }
        }

        // 7. Улучшаем блок описания (если уже отрендерен)
        var descrItem = null;
        if (link.items) {
            for (var di = 0; di < link.items.length; di++) {
                if (link.items[di] && link.items[di].render && $(link.items[di].render()).find('.full-descr').length) {
                    descrItem = link.items[di];
                    break;
                }
            }
        }
        enhanceDescriptionBlock($activityRoot, movie, descrItem);

        // 8. Ротация задников (кеш 24ч, старт со стандартного), логотип (TMDB /images), индикатор слайдов и фоновый трейлер
        var $mediaStatus = $start.find('.tv-card-media-status');
        var $trailerPill = $start.find('.tv-card-trailer-pill');
        var $slideDots = $start.find('.tv-card-slide-dots');
        var trailerVisibleNow = false;
        var slidesTotalCount = 0;

        function syncMediaStatusVisibility() {
            var showTrailer = trailerVisibleNow;
            var showDots = !showTrailer && slidesTotalCount > 1;
            $trailerPill.toggleClass('hide', !showTrailer);
            $slideDots.toggleClass('hide', !showDots);
            $mediaStatus.toggleClass('hide', !showTrailer && !showDots);
        }

        function updateSlideDotsUI(activeIdx, totalCount) {
            slidesTotalCount = totalCount || 0;
            if (slidesTotalCount <= 1) {
                $slideDots.empty();
                syncMediaStatusVisibility();
                return;
            }
            var dotCount = Math.min(slidesTotalCount, 5);
            var activeDot = activeIdx % dotCount;
            if ($slideDots.children().length !== dotCount) {
                $slideDots.empty();
                for (var d = 0; d < dotCount; d++) {
                    $slideDots.append('<span class="tv-card-slide-dot"></span>');
                }
            }
            $slideDots.children().each(function (idx) {
                $(this).toggleClass('is-active', idx === activeDot);
            });
            syncMediaStatusVisibility();
        }

        var compactResizeTimer = null;
        var bgTrailer = null;

        // Розрахунок меж компактного фону (+15%, у правому верхньому куті з плавним згасанням)
        function syncCompactBgBounds() {
            if (!isCompactBg || cardDestroyed) return;
            var rootEl = $activityRoot[0];
            if (!rootEl || !rootEl.getBoundingClientRect) return;
            if ((window.innerWidth || 1280) <= 767) return;
            if ($activityRoot.find('.full-start__background').hasClass('dim')) return;

            try {
                var rootRect = rootEl.getBoundingClientRect();
                var rootW = rootRect.width || window.innerWidth || 1280;
                var winH = window.innerHeight || 720;
                var baseFont = parseFloat($('body').css('font-size')) || 16;

                // Лівий край: за ~22% до правого краю логотипа / заголовка (+15% до площі)
                var leftPx = Math.round(rootW * 0.21);
                var logoEl = $start.find('.tv-title-logo')[0];
                var titleEl = $start.find('.full-start-new__title')[0];
                var brandRect = null;

                if (logoEl && logoEl.getBoundingClientRect) {
                    var lr = logoEl.getBoundingClientRect();
                    if (lr.width > 20) brandRect = lr;
                }
                if (!brandRect && titleEl && titleEl.getBoundingClientRect) {
                    if (document.createRange && titleEl.firstChild) {
                        try {
                            var rng = document.createRange();
                            rng.selectNodeContents(titleEl);
                            var tr = rng.getBoundingClientRect();
                            if (tr && tr.width > 20) brandRect = tr;
                        } catch (eRng) {}
                    }
                    if (!brandRect) brandRect = titleEl.getBoundingClientRect();
                }

                if (brandRect && brandRect.width > 20) {
                    var relLeft = Math.max(0, brandRect.left - rootRect.left);
                    var effW = Math.min(brandRect.width, rootW * 0.44);
                    leftPx = Math.round(relLeft + effW * 0.78);
                }
                leftPx = Math.max(Math.round(rootW * 0.11), Math.min(Math.round(rootW * 0.36), leftPx));

                // Нижній край: із запасом під ряд оцінок (+15% для більшої площі)
                var metaEl = $start.find('.tv-card-meta')[0];
                var metaBottom = (metaEl && metaEl.getBoundingClientRect) ? metaEl.getBoundingClientRect().bottom : (winH * 0.48);
                var curBgEl = $activityRoot.find('.full-start__background')[0];
                var bgTop = (curBgEl && curBgEl.getBoundingClientRect) ? curBgEl.getBoundingClientRect().top : (rootRect.top - baseFont * 5.5);
                var heightPx = Math.round(winH * 0.68);
                if (metaBottom > bgTop + 100) {
                    heightPx = Math.round(((metaBottom - bgTop) + baseFont * 5.2) * 1.15);
                }
                heightPx = Math.max(Math.round(winH * 0.56), Math.min(Math.round(winH * 0.80), heightPx));

                rootEl.style.setProperty('--tv-compact-bg-left', leftPx + 'px');
                rootEl.style.setProperty('--tv-compact-bg-height', heightPx + 'px');

                if (bgTrailer && typeof bgTrailer.resize === 'function') bgTrailer.resize();
            } catch (errBounds) {}
        }

        function onCompactWindowResize() {
            if (!isCompactBg || cardDestroyed) return;
            clearTimeout(compactResizeTimer);
            compactResizeTimer = setTimeout(syncCompactBgBounds, 80);
        }

        if (isCompactBg) {
            $(window).on('resize', onCompactWindowResize);
            setTimeout(syncCompactBgBounds, 40);
            setTimeout(syncCompactBgBounds, 260);
        }

        var tmdbImagesNet = new Lampa.Reguest();
        var tmdbImagesCtrl = loadTmdbImagesForCard(movie, e.object, $activityRoot, $start, tmdbImagesNet, function () {
            return cardDestroyed;
        }, updateSlideDotsUI, syncCompactBgBounds);

        bgTrailer = new BackgroundTrailer(e.object, link, $activityRoot, e.data, function (vis) {
            trailerVisibleNow = !!vis;
            syncMediaStatusVisibility();
        });
        bgTrailer.start();

        // Возвращаем задник при скролле вниз, затемняем шапку и при необходимости подставляем отложенный series_choice
        if (link.scroll) {
            var origOnScroll = link.scroll.onScroll;
            link.scroll.onScroll = function (pos) {
                if (typeof origOnScroll === 'function') origOnScroll.apply(this, arguments);
                var isDown = Math.abs(pos) > 5;
                $('body').toggleClass('tv-head-scrolled', isDown);
                bgTrailer.onScrollState(isDown);
                if (pendingSeriesInsertIndex > 0 && link.items && link.items.length >= pendingSeriesInsertIndex) {
                    mountSeriesSectionAt(pendingSeriesInsertIndex);
                }
            };
        }

        // 9. Обновление прогресса и кнопки Play после возврата из встроенного или внешнего плеера
        var timelineRefreshTimer = null;
        function onPlayerClose() {
            if (cardDestroyed) return;
            updateHeroPlayLabel();
            if (seriesSection) seriesSection.refreshProgress();
        }
        function onTimelineUpdate() {
            if (cardDestroyed) return;
            clearTimeout(timelineRefreshTimer);
            timelineRefreshTimer = setTimeout(function () {
                if (cardDestroyed) return;
                updateHeroPlayLabel();
                if (seriesSection) seriesSection.refreshProgress();
            }, 150);
        }
        if (Lampa.Player && Lampa.Player.listener) {
            Lampa.Player.listener.follow('close', onPlayerClose);
        }
        if (Lampa.Timeline && Lampa.Timeline.listener) {
            Lampa.Timeline.listener.follow('update', onTimelineUpdate);
        }

        // 10. Очистка ресурсов и синхронизация при возврате на экран карточки (напр. со страницы Filmix)
        function onActivityLifecycle(ev) {
            if (!ev || !ev.object || ev.object.activity !== e.object.activity) return;

            if (ev.type === 'start') {
                $('body').toggleClass('tv-head-scrolled', $activityRoot.find('.full-start__background').hasClass('dim'));
                var savedCh = Filmix.getChoice(movie.id);
                var curBwaSrcMap = Lampa.Storage.get('bwa_title_src', {}) || {};
                var curBwaBalanser = curBwaSrcMap[movie.id] || '';
                var loadedBwaBalanser = (loadedFilmixPost && loadedFilmixPost.provider === 'bwa' && loadedFilmixPost.bwaSource)
                    ? loadedFilmixPost.bwaSource.balanser
                    : '';
                var loadedProvider = loadedFilmixPost
                    ? (loadedFilmixPost.provider || 'filmix')
                    : '';

                if (savedCh.provider && loadedProvider && savedCh.provider !== loadedProvider) {
                    loadFilmixData();
                } else if (savedCh.filmix_id && savedCh.filmix_id !== loadedFilmixId && (!savedCh.provider || savedCh.provider === 'filmix')) {
                    loadFilmixData();
                } else if (BwaFallback.isInstalled() && curBwaBalanser && curBwaBalanser !== loadedBwaBalanser && (!loadedFilmixPost || loadedFilmixPost.provider === 'bwa')) {
                    loadFilmixData();
                } else if (loadedFilmixPost) {
                    if (seriesSection) seriesSection.setFilmixData(loadedFilmixPost);
                    updateHeroPlayLabel();
                }
            } else if (ev.type === 'destroy') {
                cardDestroyed = true;
                clearTimeout(timelineRefreshTimer);
                clearTimeout(compactResizeTimer);
                clearTimeout(ratingsDebounceTimer);
                if (isCompactBg) $(window).off('resize', onCompactWindowResize);
                Lampa.Listener.remove('activity', onActivityLifecycle);
                if (Lampa.Player && Lampa.Player.listener) {
                    Lampa.Player.listener.remove('close', onPlayerClose);
                }
                if (Lampa.Timeline && Lampa.Timeline.listener) {
                    Lampa.Timeline.listener.remove('update', onTimelineUpdate);
                }
                filmixNet.clear();
                bwaNet.clear();
                onlineNet.clear();
                tmdbDetailsNet.clear();
                tmdbGroupsNet.clear();
                tmdbImagesNet.clear();
                if (tmdbImagesCtrl && tmdbImagesCtrl.destroy) tmdbImagesCtrl.destroy();
                bgTrailer.destroy();
                for (var oi = 0; oi < observers.length; oi++) {
                    try { observers[oi].disconnect(); } catch (err) {}
                }
            }
        }
        Lampa.Listener.follow('activity', onActivityLifecycle);
    }

    /* ------------------------------------------------------------------ *
     * Перенос источников кнопки "Смотреть" в меню Options (.button--options)
     * ------------------------------------------------------------------ */

    function onFullOptions(e) {
        if (!e || !e.link || !e.link.html || !Array.isArray(e.options)) return;

        var $btns = e.link.html.find('.buttons--container > .full-start__button').not('.hide');
        if (!$btns.length) return;

        var sourceItems = [];
        $btns.each(function () {
            var $btn = $(this);
            var title = $btn.find('span').text().trim() || $btn.text().trim();
            if (!title) return;
            var subtitle = $btn.data('subtitle') || '';
            var iconHtml = $btn.find('svg').prop('outerHTML');

            var item = {
                title: escapeHtml(title),
                onSelect: function () {
                    Lampa.Controller.toggle('content');
                    $btn.trigger('hover:enter', [{}]);
                }
            };
            if (subtitle) item.subtitle = subtitle;
            if (iconHtml && iconHtml !== 'undefined') {
                item.template = 'selectbox_icon';
                item.icon = iconHtml;
            }
            sourceItems.push(item);
        });

        if (!sourceItems.length) return;

        var prepend = [{ title: t('tv_sources_separator'), separator: true }].concat(sourceItems);
        if (e.options.length) {
            prepend.push({ title: t('tv_other_separator'), separator: true });
        }

        for (var i = prepend.length - 1; i >= 0; i--) {
            e.options.unshift(prepend[i]);
        }
    }

    /* ------------------------------------------------------------------ *
     * Управление разделами карточки (интеграция card-sections.js)
     * ------------------------------------------------------------------ */

    var CardSections = (function () {
        var CS_ID = 'card_sections';
        var SUB_COMPONENT = 'tv_plugin_sections';

        var SECTIONS = [
            { id: 'series_choice', langKey: 'card_sections_name_series_choice', fallback: 'Выбор серий (Filmix)', descrKey: 'card_sections_descr_series_choice' },
            { id: 'description', langKey: 'full_detail', fallback: 'Подробно', descrKey: 'card_sections_descr_description' },
            { id: 'discuss', langKey: 'title_comments', fallback: 'Комментарии', descrKey: 'card_sections_descr_discuss' },
            { id: 'metadata_chart', langKey: 'title_metadata', fallback: 'Метаданные', descrKey: 'card_sections_descr_metadata_chart' },
            { id: 'metadata_tags', langKey: 'title_moods', fallback: 'Настроения', descrKey: 'card_sections_descr_metadata_tags' },
            { id: 'episodes', langKey: 'full_series_release', fallback: 'Выход серий', descrKey: 'card_sections_descr_episodes' },
            { id: 'directors', langKey: 'title_producer', fallback: 'Режиссер', descrKey: 'card_sections_descr_directors' },
            { id: 'actors', langKey: 'title_actors', fallback: 'Актеры', descrKey: 'card_sections_descr_actors' },
            { id: 'collection', langKey: 'title_collection', fallback: 'Коллекция', descrKey: 'card_sections_descr_collection' },
            { id: 'recomend', langKey: 'title_recomendations', fallback: 'Рекомендации', descrKey: 'card_sections_descr_recomend' },
            { id: 'simular', langKey: 'title_similar', fallback: 'Похожие', descrKey: 'card_sections_descr_simular' }
        ];

        var SECTIONS_BY_ID = {};
        for (var i = 0; i < SECTIONS.length; i++) {
            SECTIONS_BY_ID[SECTIONS[i].id] = SECTIONS[i];
        }

        function csKey(name) {
            return CS_ID + '_' + name;
        }

        function csBool(name, def) {
            var val = Lampa.Storage.get(csKey(name), def);
            if (val === true || val === 'true') return true;
            if (val === false || val === 'false') return false;
            return !!def;
        }

        function isPluginEnabled() {
            return csBool('enabled', true);
        }

        function isSectionEnabled(sectionId) {
            return csBool('show_' + sectionId, true);
        }

        function shouldShowSeriesChoice() {
            if (!isPluginEnabled()) return true;
            return isSectionEnabled('series_choice');
        }

        function isArr(val) {
            return Object.prototype.toString.call(val) === '[object Array]';
        }

        function hasCustomOrder() {
            var raw = Lampa.Storage.get(csKey('order'), '');
            if (!raw) return false;
            if (isArr(raw)) return raw.length > 0;
            return String(raw).replace(/\s+/g, '').length > 0;
        }

        function getOrder() {
            var raw = Lampa.Storage.get(csKey('order'), '');
            var parsed = [];
            if (isArr(raw)) parsed = raw;
            else if (raw && typeof raw === 'string') parsed = raw.split(',');

            var result = [];
            var seen = {};
            var idx, id;
            for (idx = 0; idx < parsed.length; idx++) {
                id = String(parsed[idx]).replace(/^\s+|\s+$/g, '');
                if (id && SECTIONS_BY_ID[id] && !seen[id]) {
                    seen[id] = true;
                    result.push(id);
                }
            }
            for (idx = 0; idx < SECTIONS.length; idx++) {
                id = SECTIONS[idx].id;
                if (!seen[id]) {
                    seen[id] = true;
                    result.push(id);
                }
            }
            return result;
        }

        function getOrderRankMap() {
            var order = getOrder();
            var rank = {};
            for (var r = 0; r < order.length; r++) rank[order[r]] = r;
            return rank;
        }

        function saveOrder(orderIds) {
            Lampa.Storage.set(csKey('order'), orderIds.join(','));
            markSettingsDirty();
        }

        function moveInOrder(fromIndex, toIndex) {
            var order = getOrder();
            if (fromIndex < 0 || fromIndex >= order.length) return order;
            if (toIndex < 0 || toIndex >= order.length) return order;
            if (fromIndex === toIndex) return order;
            var moved = order.splice(fromIndex, 1)[0];
            order.splice(toIndex, 0, moved);
            saveOrder(order);
            return order;
        }

        function sectionTitle(sectionId) {
            var sec = SECTIONS_BY_ID[sectionId];
            if (!sec) return sectionId;
            return t(sec.langKey, sec.fallback);
        }

        function isDirectorList(list) {
            if (!isArr(list) || !list.length) return false;
            return !!(list[0] && list[0].job === 'Director');
        }

        function identifySection(name, rowData, fullData, legacyParams) {
            if (!name || name === 'start') return null;
            if (name === 'tv_series_choice_placeholder') return 'series_choice';
            if (name === 'description' || name === 'descr') return 'description';
            if (name === 'metadata_chart') return 'metadata_chart';
            if (name === 'metadata_tags') return 'metadata_tags';
            if (name === 'episodes') return 'episodes';
            if (name === 'discuss' || name === 'comments') return 'discuss';
            if (name === 'simular') return 'simular';

            if (name === 'persons') {
                var persons = fullData && fullData.persons;
                if (rowData && !isArr(rowData)) {
                    if (persons && rowData.results === persons.cast) return 'actors';
                    if (rowData.title && rowData.title === t('title_producer', '')) return 'directors';
                    if (rowData.title && rowData.title === t('title_actors', '')) return 'actors';
                    if (isDirectorList(rowData.results)) return 'directors';
                    return null;
                }
                if (persons && rowData === persons.cast) return 'actors';
                if (legacyParams && legacyParams.title && legacyParams.title === t('title_producer', '')) return 'directors';
                if (isDirectorList(rowData)) return 'directors';
                if (isArr(rowData)) return 'actors';
                return null;
            }

            if (name === 'cards' || name === 'recomend') {
                if (fullData && rowData) {
                    if (rowData === fullData.collection) return 'collection';
                    if (rowData === fullData.recomend) return 'recomend';
                    if (rowData === fullData.simular) return 'simular';
                }
                if (rowData && rowData.title) {
                    if (rowData.title === t('title_collection', '')) return 'collection';
                    if (rowData.title === t('title_recomendations', '')) return 'recomend';
                    if (rowData.title === t('title_similar', '')) return 'simular';
                }
                if (name === 'recomend') return 'recomend';
                return null;
            }

            return null;
        }

        function shouldKeepSection(sectionId, fullData) {
            if (!sectionId) return true;
            if (sectionId === 'description' && fullData && fullData.movie && fullData.movie.adult) return true;
            return isSectionEnabled(sectionId);
        }

        function sortEntries(entries) {
            var rank = getOrderRankMap();
            var fallbackBase = SECTIONS.length + 100;
            entries.sort(function (a, b) {
                var ra = a.sectionId && typeof rank[a.sectionId] === 'number' ? rank[a.sectionId] : fallbackBase + a.index;
                var rb = b.sectionId && typeof rank[b.sectionId] === 'number' ? rank[b.sectionId] : fallbackBase + b.index;
                if (ra !== rb) return ra - rb;
                return a.index - b.index;
            });
            return entries;
        }

        function processRows(rows, fullData) {
            if (!isArr(rows)) return rows;
            var startRows = [];
            var entries = [];
            var idx;

            for (idx = 0; idx < rows.length; idx++) {
                var row = rows[idx];
                var name = isArr(row) ? row[0] : row;
                var rowData = isArr(row) ? row[1] : null;
                if (name === 'start') {
                    startRows.push(row);
                    continue;
                }
                var sectionId = identifySection(name, rowData, fullData, null);
                if (shouldKeepSection(sectionId, fullData)) {
                    entries.push({ item: row, sectionId: sectionId, index: idx });
                }
            }

            if (hasCustomOrder()) sortEntries(entries);

            var result = startRows.slice();
            for (idx = 0; idx < entries.length; idx++) result.push(entries[idx].item);
            return result;
        }

        function getSeriesChoiceInsertIndex(link, fullData) {
            if (!isPluginEnabled() || !hasCustomOrder() || !link || !isArr(link.rows)) return 1;
            var rank = getOrderRankMap();
            var myRank = typeof rank.series_choice === 'number' ? rank.series_choice : 0;
            var fallbackBase = SECTIONS.length + 100;

            for (var idx = 1; idx < link.rows.length; idx++) {
                var row = link.rows[idx];
                var name = isArr(row) ? row[0] : row;
                var rowData = isArr(row) ? row[1] : null;
                var secId = identifySection(name, rowData, fullData, null);
                var r = (secId && typeof rank[secId] === 'number') ? rank[secId] : (fallbackBase + idx);
                if (r > myRank) return idx;
            }
            return link.rows.length;
        }

        function hookModernFull(link, fullData) {
            if (link.__card_sections_patched) return;
            link.__card_sections_patched = true;

            var origBuild = link.build;
            link.build = function () {
                link.build = origBuild;
                if (isPluginEnabled()) {
                    try {
                        link.rows = processRows(link.rows, fullData);
                    } catch (err) {}
                }
                var limit = typeof this.view === 'number' && this.view > 0 ? this.view : link.rows.length;
                return origBuild.call(this, link.rows.slice(0, limit));
            };
        }

        function hookLegacyFull(comp, fullData) {
            if (comp.__card_sections_patched) return;
            comp.__card_sections_patched = true;

            var origBuild = comp.build;
            var origVisible = typeof comp.visible === 'function' ? comp.visible : null;
            var useCustomOrder = hasCustomOrder() && !!origVisible;
            var queue = [];
            var seq = 0;
            var flushed = false;

            function restoreAndFlush() {
                if (flushed) return;
                flushed = true;
                comp.build = origBuild;
                if (origVisible) comp.visible = origVisible;
                delete comp.__card_sections_flush;
                if (queue.length) {
                    sortEntries(queue);
                    for (var q = 0; q < queue.length; q++) origBuild.apply(comp, queue[q].item);
                    queue = [];
                }
            }

            comp.__card_sections_flush = restoreAndFlush;
            comp.build = function (name, rowData, params) {
                if (!isPluginEnabled() || name === 'start') return origBuild.apply(this, arguments);
                var sectionId = null;
                try {
                    sectionId = identifySection(name, rowData, fullData, params);
                    if (!shouldKeepSection(sectionId, fullData)) return;
                } catch (err) {}
                if (useCustomOrder) {
                    var argsCopy = [];
                    for (var a = 0; a < arguments.length; a++) argsCopy.push(arguments[a]);
                    queue.push({ item: argsCopy, sectionId: sectionId, index: seq++ });
                    return;
                }
                return origBuild.apply(this, arguments);
            };

            if (useCustomOrder) {
                comp.visible = function () {
                    restoreAndFlush();
                    return origVisible.apply(this, arguments);
                };
            }
        }

        function onFullEvent(e) {
            if (!e) return;
            if (e.type === 'start') {
                if (!isPluginEnabled()) return;
                try {
                    if (e.link && isArr(e.link.rows) && typeof e.link.build === 'function') {
                        hookModernFull(e.link, e.data);
                        return;
                    }
                    var comp = e.object && e.object.activity && typeof e.object.activity.component === 'function'
                        ? e.object.activity.component()
                        : null;
                    if (comp && typeof comp.build === 'function') hookLegacyFull(comp, e.data);
                } catch (err) {}
            } else if (e.type === 'complite') {
                try {
                    var legacyComp = !e.link && e.object && e.object.activity && typeof e.object.activity.component === 'function'
                        ? e.object.activity.component()
                        : null;
                    if (legacyComp && typeof legacyComp.__card_sections_flush === 'function') {
                        legacyComp.__card_sections_flush();
                    }
                } catch (err2) {}
            }
        }

        function refreshSubsectionView(backIndex) {
            var $body = $('.settings__body');
            var $sels = $body.find('.selector');
            var lastIdx = $sels.index($body.find('.selector.focus'));
            if (lastIdx < 0) lastIdx = 0;
            Lampa.Settings.create(SUB_COMPONENT, {
                last_index: lastIdx,
                onBack: function () {
                    Lampa.Settings.create(PLUGIN_ID, { last_index: backIndex });
                    $('.settings__title').text(t('tv_settings_title'));
                }
            });
            $('.settings__title').text(t('card_sections_title'));
        }

        function rebuildSettingsParams(backIndex) {
            try {
                if (Lampa.SettingsApi && typeof Lampa.SettingsApi.removeParams === 'function') {
                    Lampa.SettingsApi.removeParams(SUB_COMPONENT);
                    addSettingsParams(backIndex);
                    return true;
                }
            } catch (e) {}
            return false;
        }

        function setAllSections(visible, backIndex) {
            for (var s = 0; s < SECTIONS.length; s++) {
                Lampa.Storage.set(csKey('show_' + SECTIONS[s].id), !!visible);
            }
            markSettingsDirty();
            refreshSubsectionView(backIndex);
            Lampa.Noty.show(t(visible ? 'card_sections_noty_shown' : 'card_sections_noty_hidden'));
        }

        function resetOrder(silentSettingsUpdate, backIndex) {
            Lampa.Storage.set(csKey('order'), '');
            markSettingsDirty();
            if (!silentSettingsUpdate) {
                rebuildSettingsParams(backIndex);
                refreshSubsectionView(backIndex);
            }
            Lampa.Noty.show(t('card_sections_noty_order_reset'));
        }

        function openOrderEditor(pickedId, focusId, changedInModal, backIndex) {
            if (!Lampa.Select || typeof Lampa.Select.show !== 'function') return;
            var order = getOrder();
            var pickedIndex = pickedId ? order.indexOf(pickedId) : -1;
            var items = [];

            for (var idx = 0; idx < order.length; idx++) {
                (function (secId, index) {
                    var visible = isSectionEnabled(secId);
                    var title = (index + 1) + '. ' + sectionTitle(secId);
                    var subtitle = '';

                    if (pickedIndex >= 0) {
                        subtitle = index === pickedIndex
                            ? t('card_sections_order_cancel')
                            : (t('card_sections_order_place_here') + ' ' + (index + 1));
                    } else {
                        subtitle = visible
                            ? t('card_sections_order_pick_hint')
                            : (t('card_sections_order_hidden_tag') + ' · ' + t('card_sections_order_pick_hint'));
                    }

                    items.push({
                        title: escapeHtml(title),
                        subtitle: escapeHtml(subtitle),
                        selected: focusId ? secId === focusId : (pickedIndex >= 0 && index === pickedIndex),
                        picked: pickedIndex >= 0 && index === pickedIndex,
                        ghost: !visible,
                        onSelect: function () {
                            if (pickedIndex < 0) openOrderEditor(secId, secId, changedInModal, backIndex);
                            else if (index === pickedIndex) openOrderEditor(null, secId, changedInModal, backIndex);
                            else {
                                moveInOrder(pickedIndex, index);
                                openOrderEditor(null, pickedId, true, backIndex);
                            }
                        }
                    });
                })(order[idx], idx);
            }

            if (pickedIndex < 0) {
                items.push({ title: escapeHtml(t('card_sections_group_actions')), separator: true });
                items.push({
                    title: escapeHtml(t('card_sections_reset_order')),
                    subtitle: escapeHtml(t('card_sections_reset_order_descr')),
                    onSelect: function () {
                        resetOrder(true, backIndex);
                        openOrderEditor(null, null, true, backIndex);
                    }
                });
            }

            var modalTitle = pickedIndex >= 0
                ? (t('card_sections_order_move_title') + ' ' + sectionTitle(pickedId))
                : t('card_sections_order');

            Lampa.Select.show({
                title: modalTitle,
                items: items,
                onBack: function () {
                    if (pickedIndex >= 0) {
                        openOrderEditor(null, pickedId, changedInModal, backIndex);
                        return;
                    }
                    try { Lampa.Controller.toggle('settings_component'); } catch (e) {}
                    if (changedInModal && rebuildSettingsParams(backIndex)) {
                        refreshSubsectionView(backIndex);
                    }
                }
            });
        }

        function addSettingsParams(backIndex) {
            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: { name: csKey('enabled'), type: 'trigger', 'default': true },
                field: {
                    name: t('card_sections_enabled'),
                    description: t('card_sections_enabled_descr')
                },
                onChange: markSettingsDirty
            });

            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: { name: csKey('order_editor'), type: 'button' },
                field: {
                    name: t('card_sections_order'),
                    description: t('card_sections_order_descr')
                },
                onChange: function () {
                    openOrderEditor(null, null, false, backIndex);
                }
            });

            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: { name: csKey('title_sections'), type: 'title' },
                field: { name: t('card_sections_group_sections') }
            });

            var order = getOrder();
            for (var idx = 0; idx < order.length; idx++) {
                var sec = SECTIONS_BY_ID[order[idx]];
                if (!sec) continue;
                Lampa.SettingsApi.addParam({
                    component: SUB_COMPONENT,
                    param: { name: csKey('show_' + sec.id), type: 'trigger', 'default': true },
                    field: {
                        name: (idx + 1) + '. ' + t(sec.langKey, sec.fallback),
                        description: t(sec.descrKey)
                    },
                    onChange: markSettingsDirty
                });
            }

            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: { name: csKey('title_actions'), type: 'title' },
                field: { name: t('card_sections_group_actions') }
            });

            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: { name: csKey('show_all'), type: 'button' },
                field: {
                    name: t('card_sections_show_all'),
                    description: t('card_sections_show_all_descr')
                },
                onChange: function () { setAllSections(true, backIndex); }
            });

            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: { name: csKey('hide_all'), type: 'button' },
                field: {
                    name: t('card_sections_hide_all'),
                    description: t('card_sections_hide_all_descr')
                },
                onChange: function () { setAllSections(false, backIndex); }
            });

            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: { name: csKey('reset_order'), type: 'button' },
                field: {
                    name: t('card_sections_reset_order'),
                    description: t('card_sections_reset_order_descr')
                },
                onChange: function () { resetOrder(false, backIndex); }
            });
        }

        return {
            SUB_COMPONENT: SUB_COMPONENT,
            onFullEvent: onFullEvent,
            shouldShowSeriesChoice: shouldShowSeriesChoice,
            getSeriesChoiceInsertIndex: getSeriesChoiceInsertIndex,
            addSettingsParams: addSettingsParams
        };
    })();

    /* ------------------------------------------------------------------ *
     * Настройка элементов шапки (интеграция head_filter.js)
     * ------------------------------------------------------------------ */

    var HeadFilter = (function () {
        var SUB_COMPONENT = 'tv_plugin_head';
        var DEFAULTS_VER_KEY = 'tv_head_defaults_v2';

        var ITEMS = [
            { key: 'head_filter_show_search', lang: 'tv_head_search', selector: '.open--search', def: true },
            { key: 'head_filter_show_settings', lang: 'tv_head_settings', selector: '.open--settings', def: true },
            { key: 'head_filter_show_shikimori_filter', lang: 'tv_head_shikimori_filter', selector: '.shikimori_catalog__filter', def: true },
            { key: 'head_filter_show_profile', lang: 'tv_head_profile', selector: '.open--profile', def: false },
            { key: 'head_filter_show_notice', lang: 'tv_head_notice', selector: '.notice--icon', def: false },
            { key: 'head_filter_show_feed', lang: 'tv_head_feed', selector: '.open--feed', def: false },
            { key: 'head_filter_show_broadcast', lang: 'tv_head_broadcast', selector: '.open--broadcast', def: false },
            { key: 'head_filter_show_premium', lang: 'tv_head_premium', selector: '.open--premium', def: false },
            { key: 'head_filter_show_fullscreen', lang: 'tv_head_fullscreen', selector: '.full--screen, .full-screen', def: false },
            { key: 'head_filter_show_reload', lang: 'tv_head_reload', selector: '.m-reload-screen', def: false },
            { key: 'head_filter_show_blackfriday', lang: 'tv_head_blackfriday', selector: '.black-friday__button', def: false },
            { key: 'head_filter_show_other', lang: 'tv_head_other', selector: '', def: false, isOther: true },
            { key: 'head_filter_show_split', lang: 'tv_head_split', selector: '.head__split', def: false, nonAction: true },
            { key: 'head_filter_show_time', lang: 'tv_head_time', selector: '.head__time', def: false, nonAction: true }
        ];

        var ITEMS_BY_KEY = {};
        for (var i = 0; i < ITEMS.length; i++) {
            ITEMS_BY_KEY[ITEMS[i].key] = ITEMS[i];
        }

        function migrateDefaultsIfNeeded() {
            try {
                if (Lampa.Storage.get(DEFAULTS_VER_KEY, '') === '1') return;
                tvInternalMigrationActive = true;
                try {
                    for (var idx = 0; idx < ITEMS.length; idx++) {
                        Lampa.Storage.set(ITEMS[idx].key, !!ITEMS[idx].def);
                    }
                    Lampa.Storage.set(DEFAULTS_VER_KEY, '1');
                } finally {
                    tvInternalMigrationActive = false;
                }
            } catch (e) {}
        }

        function matchKnownItem($el) {
            for (var idx = 0; idx < ITEMS.length; idx++) {
                var it = ITEMS[idx];
                if (!it.selector || it.isOther) continue;
                var sels = it.selector.split(',');
                for (var s = 0; s < sels.length; s++) {
                    var cls = $.trim(sels[s]).replace(/^\./, '');
                    if (cls && $el.hasClass(cls)) return it;
                }
            }
            return null;
        }

        function applyOtherActions() {
            var showOther = getBoolSetting('head_filter_show_other', false);
            $('.head .head__actions > .head__action').each(function () {
                var $el = $(this);
                if (matchKnownItem($el)) return;
                $el.toggleClass('tv-head-hidden', !showOther);
            });
        }

        function applyItem(item) {
            if (!item) return;
            if (item.isOther) {
                applyOtherActions();
                return;
            }
            var show = getBoolSetting(item.key, !!item.def);
            var sels = item.selector.split(',');
            for (var s = 0; s < sels.length; s++) {
                var sel = $.trim(sels[s]);
                if (!sel) continue;
                $('.head ' + sel + ', ' + sel).toggleClass('tv-head-hidden', !show);
            }
        }

        function applyAll() {
            for (var idx = 0; idx < ITEMS.length; idx++) {
                applyItem(ITEMS[idx]);
            }
            setupMarkersButton();
        }

        function isNativelyHiddenByLampa(el) {
            if (!el) return true;
            var $el = $(el);
            if ($el.hasClass('hide')) return true;
            if (el.style && el.style.display === 'none') return true;
            return false;
        }

        function extractActionIconHtml($el) {
            var $svg = $el.find('svg').first();
            if ($svg.length) {
                var svgHtml = $svg.prop('outerHTML');
                if (svgHtml && svgHtml !== 'undefined') return svgHtml;
            }
            var $img = $el.find('img').first();
            if ($img.length) {
                var src = $img.attr('src') || '';
                if (src) return '<img class="tv-head-drawer-avatar" src="' + escapeHtml(src) + '" alt="" />';
            }
            return SVG.options;
        }

        function extractActionTitle($el, knownItem) {
            if (knownItem) return t(knownItem.lang);
            var attrTitle = $el.attr('data-title') || $el.attr('title') || $el.attr('aria-label') || '';
            if (attrTitle && $.trim(attrTitle)) return $.trim(attrTitle);
            var txt = $.trim($el.text());
            if (txt && txt.length <= 28) return txt;
            var clsList = String($el.attr('class') || '').split(/\s+/);
            for (var c = 0; c < clsList.length; c++) {
                var cn = clsList[c];
                if (!cn || cn === 'head__action' || cn === 'selector' || cn === 'tv-head-hidden' || cn === 'focus' || cn === 'hover') continue;
                var clean = cn.replace(/^open--|^head--|^button--/i, '').replace(/[-_]+/g, ' ').trim();
                if (clean) return Lampa.Utils.capitalizeFirstLetter(clean);
            }
            return t('tv_head_plugin_btn');
        }

        function openHiddenDrawer() {
            if (!Lampa.Select || typeof Lampa.Select.show !== 'function') return;

            var prevCtrl = (Lampa.Controller && typeof Lampa.Controller.enabled === 'function' && Lampa.Controller.enabled())
                ? Lampa.Controller.enabled().name
                : 'head';

            var drawerItems = [];

            // Если часы скрыты в шапке — покажем текущее время и дату в верхней части боковой панели
            var $timeEl = $('.head .head__time').first();
            if ($timeEl.length && $timeEl.hasClass('tv-head-hidden')) {
                var nowStr = $.trim($timeEl.find('.time--clock').text());
                var dateStr = $.trim($timeEl.find('.time--full').text());
                var weekStr = $.trim($timeEl.find('.time--week').text());
                var timeLine = [nowStr, weekStr, dateStr].filter(Boolean).join(' • ');
                if (timeLine) {
                    drawerItems.push({ title: escapeHtml(timeLine), separator: true });
                }
            }

            // Собираем все скрытые нашей настройкой кнопки в .head__actions (которые не отключены самой Lampa)
            $('.head .head__actions > .head__action').each(function () {
                var el = this;
                var $el = $(el);
                if (!$el.hasClass('tv-head-hidden')) return;
                if (isNativelyHiddenByLampa(el)) return;

                var known = matchKnownItem($el);
                var title = extractActionTitle($el, known);
                var iconHtml = extractActionIconHtml($el);
                var subtitle = '';

                if ($el.hasClass('notice--icon')) {
                    var badgeTxt = $.trim($el.find('.notice__count, .head__action-count').text() || $el.text());
                    if (badgeTxt && badgeTxt !== '0') subtitle = badgeTxt;
                }

                var entry = {
                    title: escapeHtml(title),
                    template: 'selectbox_icon',
                    icon: iconHtml,
                    onSelect: function () {
                        var isInstant = $el.hasClass('full--screen') || $el.hasClass('full-screen') || $el.hasClass('m-reload-screen');
                        if (isInstant) {
                            try { Lampa.Controller.toggle(prevCtrl || 'head'); } catch (e1) {}
                            $el.trigger('hover:enter', [{}]);
                            return;
                        }
                        try { Lampa.Controller.toggle('head'); } catch (e2) {}
                        setTimeout(function () {
                            try {
                                $el.trigger('hover:enter', [{}]);
                            } catch (e3) {}
                        }, 20);
                    }
                };
                if (subtitle) entry.subtitle = escapeHtml(subtitle);
                drawerItems.push(entry);
            });

            if (!drawerItems.length || (drawerItems.length === 1 && drawerItems[0].separator)) {
                drawerItems.push({
                    title: escapeHtml(t('tv_head_empty_hidden')),
                    ghost: true,
                    onSelect: function () {
                        try { Lampa.Controller.toggle(prevCtrl || 'head'); } catch (e) {}
                    }
                });
            }

            // Быстрый переход к настройкам шапки
            drawerItems.push({ title: escapeHtml(t('tv_settings_title')), separator: true });
            drawerItems.push({
                title: escapeHtml(t('tv_head_configure')),
                subtitle: escapeHtml(t('tv_head_descr')),
                template: 'selectbox_icon',
                icon: SVG.settings,
                onSelect: function () {
                    try {
                        Lampa.Settings.create(SUB_COMPONENT, {
                            onBack: function () {
                                Lampa.Controller.toggle(prevCtrl || 'content');
                            }
                        });
                        $('.settings__title').text(t('tv_head_title'));
                    } catch (e) {}
                }
            });

            Lampa.Select.show({
                title: t('tv_head_menu_title'),
                items: drawerItems,
                onBack: function () {
                    try {
                        Lampa.Controller.toggle(prevCtrl || 'head');
                    } catch (e) {}
                }
            });
        }

        function setupMarkersButton() {
            var $markers = $('.head .head__markers').first();
            if (!$markers.length) return;
            $markers.addClass('selector tv-head-markers-btn');
            if ($markers.data('tv-markers-bound')) return;
            $markers.data('tv-markers-bound', true);

            $markers.on('hover:enter', function () {
                openHiddenDrawer();
            });
            $markers.on('click', function (ev) {
                if (ev && ev.stopPropagation) ev.stopPropagation();
                if (!Lampa.Select || !Lampa.Select.opened || !Lampa.Select.opened()) {
                    openHiddenDrawer();
                }
            });
        }

        function observeHeadActions() {
            if (typeof MutationObserver === 'undefined') return;
            var actionsEl = $('.head .head__actions')[0];
            if (!actionsEl || actionsEl.__tvHeadObserved) return;
            actionsEl.__tvHeadObserved = true;
            var headObsTimer = null;
            var obs = new MutationObserver(function () {
                clearTimeout(headObsTimer);
                headObsTimer = setTimeout(applyAll, 60);
            });
            obs.observe(actionsEl, { childList: true });
        }

        function init() {
            migrateDefaultsIfNeeded();
            applyAll();
            observeHeadActions();
            setTimeout(function () { applyAll(); observeHeadActions(); }, 600);
            setTimeout(function () { applyAll(); observeHeadActions(); }, 1800);

            Lampa.Storage.listener.follow('change', function (event) {
                try {
                    if (!event || !event.name) return;
                    if (event.name === 'activity') {
                        setTimeout(applyAll, 300);
                    } else if (ITEMS_BY_KEY[event.name]) {
                        applyItem(ITEMS_BY_KEY[event.name]);
                    }
                } catch (e) {}
            });

            Lampa.Listener.follow('activity', function (event) {
                try {
                    if (event && event.type === 'start') {
                        setTimeout(applyAll, 150);
                    }
                } catch (e) {}
            });
        }

        function addSettingsParams() {
            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: { type: 'title' },
                field: { name: t('tv_head_group') }
            });

            for (var idx = 0; idx < ITEMS.length; idx++) {
                (function (item) {
                    Lampa.SettingsApi.addParam({
                        component: SUB_COMPONENT,
                        param: {
                            name: item.key,
                            type: 'trigger',
                            'default': !!item.def
                        },
                        field: {
                            name: t(item.lang)
                        },
                        onChange: function () {
                            applyItem(item);
                        }
                    });
                })(ITEMS[idx]);
            }
        }

        return {
            SUB_COMPONENT: SUB_COMPONENT,
            init: init,
            applyAll: applyAll,
            openHiddenDrawer: openHiddenDrawer,
            addSettingsParams: addSettingsParams
        };
    })();

    /* ------------------------------------------------------------------ *
     * Встроенный каталог Shikimori (перенос shikimori-catalog.js v1.6.2)
     * ------------------------------------------------------------------ */

    var ShikimoriCatalog = (function () {

        var ID = 'shikimori_catalog';
        var VERSION = '1.6.2';
        var COMPONENT = 'shikimori_catalog';

        /** Дзеркала Shikimori: при мережевій помилці пробуємо наступне. */
        var MIRRORS = ['shiki-mori.com', 'shikimori.net', 'shikimori.io', 'shikimori.one'];

        /** Максимум, который отдаёт API Shikimori за запрос. */
        var PAGE_LIMIT = 50;

        /** Сколько сопоставлений Shikimori -> TMDB хранить. */
        var CACHE_LIMIT = 500;

        var ARM_URL = 'https://arm.haglund.dev/api/v2/ids?source=myanimelist&id=';

        /** Сколько поисковых запросов к TMDB максимум делаем на один тайтл. */
        var MAX_QUERIES = 6;

        /** Порог очков: выше — открываем сразу, ниже ACCEPT — спрашиваем пользователя. */
        var CONFIDENT = 6;
        var ACCEPT = 5;

        var KINDS = {
            tv: 'tv',
            tv_ona: 'tv,ona',
            all: 'tv,ona,ova,movie,special,tv_special'
        };

        var KIND_NAMES = {
            tv: 'Только TV-сериалы',
            tv_ona: 'TV + ONA (веб-сериалы)',
            all: 'Все, включая фильмы и OVA'
        };

        var ORDERS = {
            popularity: 'По популярности',
            ranked: 'По рейтингу',
            aired_on: 'По дате выхода',
            soon: 'Скоро выйдут (по календарю)'
        };

        var SECTIONS = {
            ongoing: 'Онгоинги',
            anons: 'Анонсы',
            released: 'Недавно завершённые',
            top: 'Топ'
        };

        /** status для раздела; у «Топа» — всё, что уже выходит или вышло. */
        var STATUSES = {
            ongoing: 'ongoing',
            anons: 'anons',
            released: 'released',
            top: 'ongoing,released'
        };

        /** Карточек в ряду на главной. */
        var ROW_LIMIT = 20;

        /** Пауза между фоновыми поисками постеров в TMDB. */
        var POSTER_GAP = 400;

        /** «Скоро выйдут» собирает список целиком: не больше 10 страниц по 50. */
        var SOON_MAX_PAGES = 10;

        /** Рейтинг в полной карточке: найденный храним 3 дня, «не нашли» — сутки. */
        var RATING_TTL = 1000 * 60 * 60 * 24 * 3;
        var RATING_MISS_TTL = 1000 * 60 * 60 * 24;

        /** Календарь серий обновляется не чаще раза в полчаса. */
        var CALENDAR_TTL = 1000 * 60 * 30;

        /** Минимальная оценка: Shikimori принимает целое 1–9 (score >= N). */
        var SCORES = ['9', '8', '7', '6', '5'];

        /**
         * Жанры v2, которые Shikimori прячет при censored=true (GenreV2::CENSORED_IDS,
         * аниме): эротика, хентай, яой, юри, сёнэн-ай, сёдзё-ай. С включённым
         * «Скрывать 18+» выбор такого жанра дал бы пустой каталог.
         */
        var CENSORED_GENRES = ['539', '12', '33', '34', '133', '129'];

        var SEASON_NAMES = { winter: 'зима', spring: 'весна', summer: 'лето', fall: 'осень' };
        var SEASON_ORDER = ['winter', 'spring', 'summer', 'fall'];

        /** Список жанров меняется редко — держим неделю. */
        var GENRES_TTL = 1000 * 60 * 60 * 24 * 7;

        var ICON = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><g fill="currentColor">' +
            '<circle cx="12" cy="5.6" r="3.6"/><circle cx="18.1" cy="10" r="3.6"/><circle cx="15.8" cy="17.2" r="3.6"/>' +
            '<circle cx="8.2" cy="17.2" r="3.6"/><circle cx="5.9" cy="10" r="3.6"/></g></svg>';

        /* ------------------------------------------------------------------ *
         * Утилиты
         * ------------------------------------------------------------------ */

        function key(name) { return ID + '_' + name; }
        function get(name, def) { return Lampa.Storage.get(key(name), def); }

        function isArray(value) {
            return Object.prototype.toString.call(value) === '[object Array]';
        }

        /** Внешние строки уходят в шаблоны Lampa (Template.get, Noty) как HTML. */
        function escape(text) {
            return String(text || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');
        }

        function yearOf(date) {
            var year = parseInt(String(date || '').slice(0, 4), 10);
            return year > 1900 ? year : 0;
        }

        /** Источник для полной карточки: id из TMDB понимают только tmdb и cub. */
        function cardSource() {
            var active = Lampa.Storage.field('source');
            return active === 'cub' || active === 'tmdb' ? active : 'tmdb';
        }

        /* ------------------------------------------------------------------ *
         * Сеть
         * ------------------------------------------------------------------ */

        /** Последнее зеркало, ответившее в этой сессии. */
        var aliveMirror = '';

        function mirrorList() {
            var saved = get('domain', MIRRORS[0]);
            var preferred = aliveMirror || (MIRRORS.indexOf(saved) >= 0 ? saved : MIRRORS[0]);
            var list = [preferred];

            for (var i = 0; i < MIRRORS.length; i++) {
                if (MIRRORS[i] !== preferred) list.push(MIRRORS[i]);
            }

            return list;
        }

        /** post — об'єкт форми: jQuery відправить його як x-www-form-urlencoded. */
        function request(net, url, timeout, ok, fail, post) {
            net.timeout(timeout);
            net.silent(url, ok, fail, post);
        }

        /**
         * Запит до API Shikimori з перебором дзеркал.
         * На 404/422 дзеркала не перебираємо: відповідь осмислена, інший домен її не змінить.
         */
        function shikimori(net, path, ok, fail, post) {
            var list = mirrorList();
            var index = 0;

            function next(xhr) {
                if (aliveMirror === list[index]) aliveMirror = '';
                index++;

                if (index < list.length) attempt();
                else fail(xhr);
            }

            function attempt() {
                var host = list[index];
                var timeout = index < list.length - 1 ? 8000 : 15000;

                request(net, 'https://' + host + path, timeout, function (json) {
                    // Якщо дзеркало повернуло HTML-заглушку або порожню відповідь замість JSON — пробуємо наступне.
                    if (!json || typeof json !== 'object') {
                        return next({ status: 0, responseText: typeof json === 'string' ? json : '' });
                    }

                    aliveMirror = host;
                    ok(json, host);
                }, function (xhr) {
                    var status = xhr && xhr.status;
                    var retry = !status || status === 403 || status === 408 || status === 429 || status >= 500;

                    if (retry) next(xhr);
                    else fail(xhr);
                }, post);
            }

            attempt();
        }

        /** Запрос к TMDB через Lampa: учитывает прокси TMDB из настроек Lampa. */
        function tmdb(net, path, ok, fail) {
            var lang = Lampa.Storage.field('tmdb_lang') || 'ru';
            var url = path + (path.indexOf('?') >= 0 ? '&' : '?') +
                'api_key=' + Lampa.TMDB.key() + '&language=' + encodeURIComponent(lang);

            request(net, Lampa.TMDB.api(url), 10000, ok, fail);
        }

        /* ------------------------------------------------------------------ *
         * Каталог Shikimori
         * ------------------------------------------------------------------ */

        /** Текущий раздел каталога. */
        function currentSection() {
            var section = get('section', 'ongoing');
            return SECTIONS[section] ? section : 'ongoing';
        }

        /**
         * Сортировка для раздела. «Топ» — всегда по рейтингу (в этом его смысл),
         * «Скоро выйдут» — только там, где есть календарь: онгоинги и анонсы.
         */
        function orderFor(section) {
            var order = get('order', 'popularity');

            if (section === 'top') return 'ranked';
            if (order === 'soon' && section !== 'ongoing' && section !== 'anons') return 'popularity';

            return ORDERS[order] ? order : 'popularity';
        }

        /** Последние два сезона: «недавно завершённые» без своего фильтра года. */
        function recentSeasons() {
            var current = seasonOf(new Date());
            return previousSeason(current) + ',' + current;
        }

        /**
         * Запрос списка Shikimori.
         * options.section — раздел (по умолчанию текущий), options.plain — без
         * пользовательских фильтров (ряд на главной), options.order — своя сортировка.
         */
        function listPath(page, options) {
            options = options || {};

            var section = options.section || currentSection();
            var order = options.order || orderFor(section);
            var filter = options.plain ? { genres: [], season: '', score: '' } : filterState();

            var params = [
                'page=' + page,
                'limit=' + PAGE_LIMIT,
                // «Скоро выйдут» сортируется у нас по календарю, сервер отдаёт по популярности.
                'order=' + (order === 'soon' ? 'popularity' : order),
                'kind=' + (KINDS[get('kind', 'tv_ona')] || KINDS.tv_ona)
            ];

            if (STATUSES[section]) params.push('status=' + STATUSES[section]);
            if (get('censored', true)) params.push('censored=true');

            // genre_v2: жанры, которые сейчас использует сайт; несколько id — «все сразу».
            if (filter.genres.length) params.push('genre_v2=' + filter.genres.join(','));
            if (filter.score) params.push('score=' + filter.score);

            if (filter.season) params.push('season=' + filter.season);
            else if (section === 'released') params.push('season=' + recentSeasons());

            return '/api/animes?' + params.join('&');
        }

        function toCard(anime, host, modern) {
            var cached = cacheGet(anime.id);
            var chain = posterChain(anime, host, cached);

            var card = {
                // Пока нет сопоставления — строковый id: числовой мог бы совпасть
                // с id TMDB и подхватить чужие закладки. После — настоящий id TMDB (linkCard).
                id: 'shikimori_' + anime.id,
                shikimori: anime,
                title: anime.russian || anime.name,
                poster: chain[0] || '',
                // Запасные постеры: следующий пробуется, если текущий не загрузился.
                poster_chain: chain.slice(1),
                // Ни Shikimori, ни TMDB постера не знают — найдём в TMDB в фоне.
                poster_missing: !chain.length,
                release_date: anime.aired_on || '',
                // Оценка Shikimori: Lampa рисует её родной плашкой справа снизу.
                vote_average: parseFloat(anime.score) || 0
            };

            // Lampa 3: модули отрисовки, событий и «просмотренных серий» (Watched).
            // Без избранного и контекстного меню: до сопоставления они бы писали
            // в закладки данные Shikimori вместо TMDB.
            if (modern) {
                var mask = Lampa.Maker.module('Card');
                card.params = { module: mask.only('Card', 'Release', 'Ratting', 'Style', 'Watched', 'Callback') };
            }

            if (cached) linkCard(card, cached);

            return card;
        }

        /**
         * Подходит ли тайтл разделу. Онгоинги без вышедших серий не показываем —
         * смотреть там пока нечего.
         */
        function fits(anime, hidden, section) {
            if (!anime || !anime.id || hidden[anime.id]) return false;
            if (section === 'ongoing') return (anime.episodes_aired || 0) > 0;
            return true;
        }

        /**
         * Страница каталога в формате Lampa: {results, page, more}.
         * Shikimori не отдаёт общее количество, поэтому признак «есть ещё» —
         * полная страница.
         */
        function loadPage(net, page, modern, ok, fail, options) {
            var section = (options && options.section) || currentSection();

            shikimori(net, listPath(page, options), function (json, host) {
                var list = isArray(json) ? json : [];
                var hidden = hiddenAll();
                var shown = [];

                for (var i = 0; i < list.length && i < PAGE_LIMIT; i++) {
                    if (fits(list[i], hidden, section)) shown.push(list[i]);
                }

                loadPosters(net, shown, function () {
                    var results = [];
                    for (var j = 0; j < shown.length; j++) results.push(toCard(shown[j], host, modern));

                    ok({
                        results: results,
                        page: page,
                        more: list.length >= PAGE_LIMIT
                    });
                });
            }, fail);
        }

        /**
         * «Скоро выйдут»: сервер не умеет сортировать по следующей серии, поэтому
         * забираем весь отфильтрованный список (онгоингов — несколько страниц)
         * и сортируем по календарю. Без даты в календаре — в конце, по популярности.
         * done(list, host) — все тайтлы сразу; по страницам (и с постерами) режет pager.
         */
        function loadSoon(net, done, fail) {
            var section = currentSection();
            var hidden = hiddenAll();
            var collected = [];
            var page = 1;
            var host = '';

            loadCalendar(net, function (map) {
                function next() {
                    shikimori(net, listPath(page), function (json, answered) {
                        var list = isArray(json) ? json : [];
                        host = answered;

                        for (var i = 0; i < list.length && i < PAGE_LIMIT; i++) {
                            if (fits(list[i], hidden, section)) collected.push(list[i]);
                        }

                        if (list.length >= PAGE_LIMIT && page < SOON_MAX_PAGES) {
                            page++;
                            next();
                        }
                        else finish(map);
                    }, function (xhr) {
                        // Первая страница не пришла — это ошибка, последующие — просто конец.
                        if (collected.length) finish(map);
                        else fail(xhr);
                    });
                }

                next();
            });

            function finish(map) {
                var order = [];

                for (var i = 0; i < collected.length; i++) {
                    var entry = map[collected[i].id];
                    order.push({ anime: collected[i], at: entry && entry.at > Date.now() ? entry.at : Infinity, index: i });
                }

                // Сортировка устойчивая вручную: Array.sort в старых движках не обязан её сохранять.
                order.sort(function (a, b) {
                    if (a.at !== b.at) return a.at < b.at ? -1 : 1;
                    return a.index - b.index;
                });

                var list = [];
                for (var j = 0; j < order.length; j++) list.push(order[j].anime);

                done(list, host);
            }
        }

        /* ------------------------------------------------------------------ *
         * Постеры
         *
         * REST /api/animes отдаёт в image старое вложение. У тайтлов, чей постер
         * загружен только в новую систему Shikimori (Poster, CDN), там заглушка
         * или несуществующий файл — отсюда «404» на карточках. Новые постеры
         * берём из GraphQL одним запросом на страницу. mainAlt — формат исходника
         * (обычно JPEG): main — WebP, его не показывают старые Tizen и WebOS.
         * ------------------------------------------------------------------ */

        /** id Shikimori -> URL нового постера ('' — нет). На сессию. */
        var posters = {};

        /** done() — всегда, даже при ошибке: тогда останутся старые постеры. */
        function loadPosters(net, list, done) {
            var ids = [];

            for (var i = 0; i < list.length; i++) {
                if (list[i] && list[i].id && !(list[i].id in posters)) ids.push(list[i].id);
            }

            if (!ids.length) return done();

            shikimori(net, '/api/graphql', function (json, host) {
                var found = json && json.data && isArray(json.data.animes) ? json.data.animes : [];

                for (var j = 0; j < found.length; j++) {
                    var anime = found[j];
                    var url = anime && anime.poster && anime.poster.mainAltUrl;
                    var resolved = '';

                    if (typeof url === 'string') {
                        if (/^https?:\/\//.test(url)) resolved = url;
                        else if (url.indexOf('//') === 0) resolved = 'https:' + url;
                        else if (url.charAt(0) === '/' && host) resolved = 'https://' + host + url;
                    }

                    if (anime && anime.id) posters[anime.id] = resolved;
                }

                // Не вернулся — значит, постера нет; не спрашиваем снова.
                for (var k = 0; k < ids.length; k++) {
                    if (!(ids[k] in posters)) posters[ids[k]] = '';
                }

                done();
            }, function () {
                done();
            }, { query: '{ animes(ids: "' + ids.join(',') + '", limit: ' + ids.length + ') { id poster { mainAltUrl } } }' });
        }

        /** Старый постер из REST; заглушку missing_* сразу отбрасываем. */
        function legacyPoster(anime, host) {
            var image = anime.image ? anime.image.original || anime.image.preview || '' : '';

            if (!image || /\/missing_/.test(image)) return '';

            return image.indexOf('http') === 0 ? image : 'https://' + host + image;
        }

        /** Постер из Lampa: TMDB, если тайтл уже сопоставлен (см. cacheSet). */
        function tmdbPoster(cached) {
            if (!cached || !cached.poster || !Lampa.Api || !Lampa.Api.img) return '';
            return Lampa.Api.img(cached.poster);
        }

        /**
         * Постеры по порядку предпочтения, без пустых и повторов.
         * «Shikimori»: новый -> старый -> TMDB. «Lampa»: TMDB -> новый -> старый.
         */
        function posterChain(anime, host, cached) {
            var fresh = posters[anime.id] || '';
            var legacy = legacyPoster(anime, host);
            var lampa = tmdbPoster(cached);
            var order = get('posters', 'shikimori') === 'tmdb' ? [lampa, fresh, legacy] : [fresh, legacy, lampa];
            var chain = [];

            for (var i = 0; i < order.length; i++) {
                if (order[i] && chain.indexOf(order[i]) < 0) chain.push(order[i]);
            }

            return chain;
        }

        /**
         * Постер не загрузился — пробуем следующий из цепочки, и только когда
         * она кончилась, отдаём ошибку Lampa (её заглушка с «404»).
         * Обёртываем onerror, который Lampa ставит картинке при создании карточки.
         */
        function posterFallback(img, card) {
            if (!img || img.__shikimori_fallback) return;

            var original = img.onerror;

            img.__shikimori_fallback = true;
            img.onerror = function () {
                var next = card.poster_chain && card.poster_chain.shift();

                if (next) {
                    // Lampa при повторе берёт data.poster — держим его в согласии.
                    card.poster = next;
                    img.src = next;
                    return;
                }

                // Все источники не загрузились — последняя надежда на TMDB.
                requestPoster(card, img);

                if (original) original.apply(this, arguments);
            };

            if (card.poster_missing) requestPoster(card, img);
        }

        /* ------------------------------------------------------------------ *
         * Постер из Lampa (TMDB) для тайтлов без постера на Shikimori
         *
         * У свежих анонсов и продолжений постера на Shikimori часто ещё нет
         * (их заглушка — картинка «404 not found»), а в TMDB продолжения живут
         * внутри основного сериала, и постер там есть. Находим тайтл тем же
         * сопоставлением, что и при открытии (только уверенные совпадения),
         * сохраняем его — заодно потом карточка откроется сразу и появится
         * история просмотра. Очередь по одному: часть запросов идёт в Shikimori.
         * ------------------------------------------------------------------ */

        var posterQueue = { ids: [], tasks: {}, misses: {}, busy: false, net: null };

        function requestPoster(card, img) {
            var id = card.shikimori && card.shikimori.id;
            if (!id || posterQueue.misses[id]) return;

            if (!posterQueue.tasks[id]) {
                posterQueue.tasks[id] = [];
                posterQueue.ids.push(id);
            }

            posterQueue.tasks[id].push({ card: card, img: img });
            pumpPosters();
        }

        function pumpPosters() {
            if (posterQueue.busy) return;

            var id = posterQueue.ids.shift();
            if (!id) return;

            var tasks = posterQueue.tasks[id] || [];
            if (!tasks.length) return pumpPosters();

            posterQueue.busy = true;
            posterQueue.net = posterQueue.net || new Lampa.Reguest();

            resolvePoster(posterQueue.net, tasks[0].card.shikimori, function (path) {
                delete posterQueue.tasks[id];

                if (path) {
                    var url = Lampa.Api.img(path);
                    var entry = cacheGet(id);

                    for (var i = 0; i < tasks.length; i++) {
                        var task = tasks[i];

                        task.card.poster = url;
                        task.card.poster_missing = false;
                        if (entry) linkCard(task.card, entry);
                        if (task.img) task.img.src = url;
                    }
                }
                else posterQueue.misses[id] = true;

                setTimeout(function () {
                    posterQueue.busy = false;
                    pumpPosters();
                }, POSTER_GAP);
            });
        }

        /** done(poster_path | ''). Сопоставление сохраняется в кэш. */
        function resolvePoster(net, anime, done) {
            var cached = cacheGet(anime.id);

            if (cached && cached.poster) return done(cached.poster);

            function save(match, path) {
                cacheSet(anime.id, {
                    id: match.id,
                    method: match.method,
                    title: match.title || '',
                    original: match.original || '',
                    poster: path
                });

                done(path);
            }

            function withMatch(match) {
                if (!match) return done('');

                if (match.card && match.card.poster_path && match.original) return save(match, match.card.poster_path);

                // Нет постера или названия (ARM -> сезон, старый кэш) — карточка TMDB.
                tmdb(net, match.method + '/' + encodeURIComponent(match.id), function (json) {
                    if (!json || !json.id) return done('');

                    save({
                        id: json.id,
                        method: match.method,
                        title: json.name || json.title || match.title,
                        original: json.original_name || json.original_title || match.original
                    }, json.poster_path || '');
                }, function () {
                    done('');
                });
            }

            if (cached) return withMatch(cached);

            autoMatch(net, anime, function (result) {
                withMatch(result.match);
            });
        }

        /** Плашка слева сверху: серии онгоинга, «Анонс» или число серий. */
        function badgeText(anime) {
            if (anime.status === 'anons') return 'Анонс';
            if (anime.kind === 'movie') return 'Фильм';
            if (anime.status === 'ongoing') return (anime.episodes_aired || 0) + (anime.episodes ? '/' + anime.episodes : '') + ' эп.';

            var total = anime.episodes || anime.episodes_aired;
            return total ? total + ' эп.' : '';
        }

        function addBadge(root, card) {
            if (!root || !root.querySelector) return;

            var view = root.querySelector('.card__view');
            var anime = card.shikimori;
            if (!view || !anime) return;

            // Lampa 2 сама рисует «TV» для карточек с original_name — заменяем своей плашкой.
            var old = view.querySelector('.card__type');
            if (old) old.parentNode.removeChild(old);

            var text = badgeText(anime);
            if (!text) return;

            var badge = document.createElement('div');
            badge.className = 'card__type';
            badge.textContent = text;
            view.appendChild(badge);
        }

        /* ------------------------------------------------------------------ *
         * Расписание серий: календарь Shikimori
         *
         * /api/calendar одним запросом отдаёт онгоинги и ближайшие анонсы (TV/ONA)
         * с next_episode и next_episode_at. Грузится в фоне и не задерживает
         * каталог: плашки дорисовываются, когда карточка снова появляется на экране.
         * ------------------------------------------------------------------ */

        var calendar = { map: null, time: 0, waiting: [] };

        /**
         * ISO-дата Shikimori («2026-10-27T18:30:00.000+03:00») в мс.
         * Свой разбор: Date.parse со смещением ненадёжен в старых движках ТВ.
         */
        function parseIso(value) {
            var m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::(\d\d))?(?:\.\d+)?(Z|([+-])(\d\d):?(\d\d))?$/.exec(String(value || ''));
            if (!m) return NaN;

            var time = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0));

            if (m[8]) time -= (m[8] === '-' ? -1 : 1) * ((+m[9]) * 60 + (+m[10])) * 60000;

            return time;
        }

        /** done(map) — {[shikimoriId]: {episode, at}}; при ошибке — пустой или прошлый. */
        function loadCalendar(net, done) {
            if (calendar.map && Date.now() - calendar.time < CALENDAR_TTL) return done(calendar.map);

            calendar.waiting.push(done);
            if (calendar.waiting.length > 1) return;

            function resolve(map) {
                var waiting = calendar.waiting;
                calendar.waiting = [];
                for (var i = 0; i < waiting.length; i++) waiting[i](map);
            }

            shikimori(net, '/api/calendar' + (get('censored', true) ? '?censored=true' : ''), function (json) {
                var map = {};
                var list = isArray(json) ? json : [];

                for (var i = 0; i < list.length; i++) {
                    var entry = list[i];
                    var at = entry ? parseIso(entry.next_episode_at) : NaN;

                    if (entry && entry.anime && entry.anime.id && !isNaN(at)) {
                        map[entry.anime.id] = { episode: entry.next_episode || 0, at: at };
                    }
                }

                calendar.map = map;
                calendar.time = Date.now();
                resolve(map);
            }, function () {
                resolve(calendar.map || {});
            });
        }

        var MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

        function plural(n, one, few, many) {
            var mod10 = n % 10;
            var mod100 = n % 100;

            if (mod10 === 1 && mod100 !== 11) return one;
            if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
            return many;
        }

        function pad(n) {
            return (n < 10 ? '0' : '') + n;
        }

        /** «Сегодня 18:30», «Завтра», «Через 3 дня», «12 ноя». */
        function whenText(at, now) {
            var date = new Date(at);
            var today = new Date(now);
            var days = Math.round((
                new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() -
                new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
            ) / 86400000);

            if (days <= 0) return 'Сегодня ' + pad(date.getHours()) + ':' + pad(date.getMinutes());
            if (days === 1) return 'Завтра';
            if (days < 7) return 'Через ' + days + ' ' + plural(days, 'день', 'дня', 'дней');

            return date.getDate() + ' ' + MONTHS[date.getMonth()] + (date.getFullYear() !== today.getFullYear() ? ' ' + date.getFullYear() : '');
        }

        /** Текст плашки расписания или '' (нечего показать). */
        function scheduleText(anime, now) {
            now = now || Date.now();

            if (anime.status !== 'ongoing' && anime.status !== 'anons') return '';

            var entry = calendar.map ? calendar.map[anime.id] : null;
            var prefix = anime.status === 'anons' ? 'Старт ' : '';

            if (entry && entry.at > now) {
                var text = whenText(entry.at, now);
                return prefix ? prefix + text.charAt(0).toLowerCase() + text.slice(1) : text;
            }

            // Анонс без даты в календаре (дальше месяца) — по дате начала показа.
            if (anime.status === 'anons' && /^\d{4}-\d\d-\d\d$/.test(anime.aired_on || '')) {
                var parts = anime.aired_on.split('-');
                var startAt = new Date(+parts[0], +parts[1] - 1, +parts[2]).getTime();

                if (startAt > now) return prefix + whenText(startAt, now).toLowerCase().replace(/^сегодня.*/, 'сегодня');
            }

            return '';
        }

        /** Жёлтая плашка расписания: место «качества», у аниме оно свободно. */
        function refreshSchedule(root, card) {
            if (!root || !root.querySelector || !card.shikimori) return;

            var view = root.querySelector('.card__view');
            if (!view) return;

            var text = scheduleText(card.shikimori);
            var badge = view.querySelector('.' + ID + '__schedule');

            if (!text) {
                if (badge) badge.parentNode.removeChild(badge);
                return;
            }

            if (!badge) {
                badge = document.createElement('div');
                badge.className = 'card__quality ' + ID + '__schedule';
                view.appendChild(badge);
            }

            badge.textContent = text;
        }

        /* ------------------------------------------------------------------ *
         * История просмотра
         *
         * Прогресс в Lampa привязан к карточке TMDB: Timeline ищет по id и хэшу
         * оригинального названия, онлайн-плагины пишут последнюю серию в
         * online_watched_last по хэшу original_name (фильм — original_title).
         * Поэтому сопоставленной карточке отдаём поля TMDB — и родной модуль
         * Watched, и наша метка читают те же данные, что и у обычных карточек.
         * ------------------------------------------------------------------ */

        function linkCard(card, entry) {
            if (!entry || !entry.original) return;

            card.id = entry.id;
            card.source = cardSource();
            card.original_title = entry.original;

            // original_name есть только у сериалов: по нему Lampa отличает их от фильмов.
            if (entry.method === 'tv') card.original_name = entry.original;
            else delete card.original_name;
        }

        function unlinkCard(card) {
            card.id = 'shikimori_' + card.shikimori.id;
            delete card.source;
            delete card.original_name;
            delete card.original_title;
        }

        function isLinked(card) {
            return typeof card.id === 'number' && !!card.original_title;
        }

        var watchedLast = null;
        var watchedLastTime = 0;

        /**
         * online_watched_last целиком: Storage.get каждый раз парсит JSON, а метка
         * обновляется при каждом появлении карточки — держим копию пару секунд.
         */
        function readWatchedLast() {
            var now = Date.now();

            if (!watchedLast || now - watchedLastTime > 2000) {
                var all = Lampa.Storage.get('online_watched_last', '{}');
                watchedLast = all && typeof all === 'object' ? all : {};
                watchedLastTime = now;
            }

            return watchedLast;
        }

        /** Текст метки прогресса или '' — если карточку ещё не смотрели. */
        function progressText(card) {
            if (!isLinked(card)) return '';

            var serial = !!card.original_name;
            var saved = readWatchedLast()[Lampa.Utils.hash(card.original_title)];

            if (serial && saved && saved.episode) {
                return (saved.season > 1 ? 'S' + saved.season + ' · ' : '') + 'Эп. ' + saved.episode;
            }

            if (!Lampa.Timeline || !Lampa.Timeline.watched) return '';

            try {
                if (serial) {
                    // Серии 1-го сезона с прогрессом: [{ep, view}] — берём последнюю.
                    var list = Lampa.Timeline.watched(card, true);
                    if (isArray(list) && list.length) return 'Эп. ' + list[list.length - 1].ep;
                }
                else {
                    var time = Lampa.Timeline.watched(card, true);
                    if (time && time.percent) return time.percent >= 90 ? 'Просмотрено' : time.percent + '%';
                }
            }
            catch (error) {}

            return '';
        }

        /** Обновить плашки, зависящие от времени и истории: прогресс и расписание. */
        function refreshCard(root, card) {
            refreshProgress(root, card);
            refreshSchedule(root, card);
        }

        /** Постоянная метка «на какой серии остановился» внизу постера. */
        function refreshProgress(root, card) {
            if (!root || !root.querySelector) return;

            var view = root.querySelector('.card__view');
            if (!view) return;

            var text = progressText(card);
            var marker = view.querySelector('.' + ID + '__progress');

            if (!text) {
                if (marker) marker.parentNode.removeChild(marker);
                return;
            }

            if (!marker) {
                // Родные классы маркера закладок: так метка выглядит как «Смотрю» у обычных карточек.
                marker = document.createElement('div');
                marker.className = 'card__marker card__marker--look ' + ID + '__progress';
                marker.appendChild(document.createElement('span'));
                view.appendChild(marker);
            }

            marker.firstChild.textContent = text;
        }

        /* ------------------------------------------------------------------ *
         * Кэш сопоставлений
         * ------------------------------------------------------------------ */

        function cacheAll() {
            var all = Lampa.Storage.get(key('map'), '{}');
            return all && typeof all === 'object' ? all : {};
        }

        function cacheGet(shikimoriId) {
            var entry = cacheAll()[shikimoriId];
            return entry && entry.id && (entry.method === 'tv' || entry.method === 'movie') ? entry : null;
        }

        function cacheSet(shikimoriId, match) {
            var all = cacheAll();
            var ids = [];

            all[shikimoriId] = {
                id: match.id,
                method: match.method,
                title: match.title || '',
                // Оригинальное название TMDB — ключ истории просмотра (см. linkCard).
                original: match.original || '',
                // Постер TMDB — «постер из Lampa» для каталога (см. posterChain).
                poster: match.poster || (match.card && match.card.poster_path) || '',
                time: Date.now()
            };

            for (var id in all) ids.push(id);

            if (ids.length > CACHE_LIMIT) {
                ids.sort(function (a, b) { return (all[a].time || 0) - (all[b].time || 0); });
                for (var i = 0; i < ids.length - CACHE_LIMIT; i++) delete all[ids[i]];
            }

            Lampa.Storage.set(key('map'), all);
        }

        function cacheRemove(shikimoriId) {
            var all = cacheAll();
            delete all[shikimoriId];
            Lampa.Storage.set(key('map'), all);
        }

        /* ------------------------------------------------------------------ *
         * Скрытые аниме: { [shikimoriId]: {title, time} }
         * ------------------------------------------------------------------ */

        function hiddenAll() {
            var all = Lampa.Storage.get(key('hidden'), '{}');
            return all && typeof all === 'object' ? all : {};
        }

        function hideAnime(card) {
            var all = hiddenAll();
            all[card.shikimori.id] = { title: card.title, time: Date.now() };
            Lampa.Storage.set(key('hidden'), all);
        }

        function unhideAnime(shikimoriId) {
            var all = hiddenAll();
            delete all[shikimoriId];
            Lampa.Storage.set(key('hidden'), all);
        }

        /** Список скрытых из настроек: выбор возвращает тайтл в каталог. */
        function showHidden() {
            var controller = Lampa.Controller.enabled().name;
            var all = hiddenAll();
            var ids = [];
            var id;

            for (id in all) ids.push(id);

            if (!ids.length) {
                Lampa.Noty.show('Скрытых аниме нет');
                return;
            }

            ids.sort(function (a, b) { return (all[b].time || 0) - (all[a].time || 0); });

            var items = [];

            if (ids.length > 1) items.push({ title: 'Вернуть все (' + ids.length + ')', all: true });

            for (var i = 0; i < ids.length; i++) {
                items.push({ title: escape(all[ids[i]].title || 'Shikimori #' + ids[i]), id: ids[i] });
            }

            Lampa.Select.show({
                title: 'Скрытые аниме',
                items: items,
                onSelect: function (item) {
                    if (item.all) Lampa.Storage.set(key('hidden'), {});
                    else unhideAnime(item.id);

                    Lampa.Noty.show('Вернётся в каталог при следующем открытии');
                    Lampa.Controller.toggle(controller);
                },
                onBack: function () {
                    Lampa.Controller.toggle(controller);
                }
            });
        }

        /* ------------------------------------------------------------------ *
         * Фильтры каталога
         *
         * Хранятся в Storage, а не в объекте активности: каталог открывается
         * из меню, и выбранные фильтры должны сохраняться между запусками.
         * Сортировка и формат — те же ключи, что в настройках плагина.
         * ------------------------------------------------------------------ */

        /** Сезон Shikimori, к которому относится дата: 'fall_2026'. */
        function seasonOf(date) {
            return SEASON_ORDER[Math.floor(date.getMonth() / 3)] + '_' + date.getFullYear();
        }

        function previousSeason(code) {
            var parts = code.split('_');
            var index = SEASON_ORDER.indexOf(parts[0]) - 1;
            var year = parseInt(parts[1], 10);

            return index < 0 ? 'fall_' + (year - 1) : SEASON_ORDER[index] + '_' + year;
        }

        function seasonLabel(code) {
            var parts = code.split('_');
            return SEASON_NAMES[parts[0]] + ' ' + parts[1];
        }

        /** Варианты «Год начала»: текущий и прошлый сезон, 6 последних лет и диапазоны. */
        function seasonOptions() {
            var now = new Date();
            var year = now.getFullYear();
            var current = seasonOf(now);
            var previous = previousSeason(current);
            var list = [
                { value: '', title: 'Любой' },
                { value: current, title: 'Текущий сезон (' + seasonLabel(current) + ')' },
                { value: previous, title: 'Прошлый сезон (' + seasonLabel(previous) + ')' }
            ];

            for (var i = 0; i < 6; i++) list.push({ value: String(year - i), title: String(year - i) });

            list.push({ value: (year - 10) + '_' + (year - 6), title: (year - 10) + '–' + (year - 6) });
            list.push({ value: '2000_' + (year - 11), title: '2000–' + (year - 11) });
            list.push({ value: '1900_1999', title: 'До 2000' });

            return list;
        }

        /** Форматы season, которые понимает Shikimori (Animes::Filters::BySeason). */
        function validSeason(value) {
            return /^([a-z]+_\d{4}|\d{4}|\d{4}_\d{4}|\d{3}x|ancient)$/.test(value);
        }

        function seasonTitle(value) {
            var options = seasonOptions();

            for (var i = 0; i < options.length; i++) {
                if (options[i].value === value) return options[i].title.replace(/^Текущий сезон \((.+)\)$/, '$1').replace(/^Прошлый сезон \((.+)\)$/, '$1');
            }

            // Сохранённый сезон мог выпасть из списка (сменился год) — показываем как есть.
            if (/^[a-z]+_\d{4}$/.test(value) && SEASON_NAMES[value.split('_')[0]]) return seasonLabel(value);

            return value.replace('_', '–');
        }

        function scoreTitle(value) {
            return value ? 'от ' + value : 'Любой';
        }

        function filterState() {
            var raw = String(get('genres', '') || '');
            var genres = [];
            var parts = raw ? raw.split(',') : [];

            for (var i = 0; i < parts.length; i++) {
                if (/^\d+$/.test(parts[i]) && genres.indexOf(parts[i]) < 0) genres.push(parts[i]);
            }

            var season = String(get('season', '') || '');
            var minScore = String(get('score', '') || '');

            return {
                genres: genres,
                season: validSeason(season) ? season : '',
                score: /^[1-9]$/.test(minScore) ? minScore : ''
            };
        }

        function activeFilters() {
            var state = filterState();
            return state.genres.length + (state.season ? 1 : 0) + (state.score ? 1 : 0);
        }

        /** Заголовок каталога: «Shikimori — онгоинги · Драма · 2026 · от 7». */
        function catalogTitle() {
            var state = filterState();
            var parts = [];

            if (state.genres.length) parts.push(genreNames(state.genres));
            if (state.season) parts.push(seasonTitle(state.season));
            if (state.score) parts.push(scoreTitle(state.score));

            var section = currentSection();

            if (orderFor(section) === 'soon') parts.unshift('скоро выйдут');

            return 'Shikimori — ' + SECTIONS[section].toLowerCase() + (parts.length ? ' · ' + parts.join(' · ') : '');
        }

        /* ---------------------------- Жанры ------------------------------- */

        var genresList = null;

        function storedGenres() {
            var stored = Lampa.Storage.get(key('genres_list'), '{}');
            return stored && isArray(stored.list) ? stored : { time: 0, list: [] };
        }

        function genreNames(ids) {
            var list = genresList || storedGenres().list;
            var names = [];

            for (var i = 0; i < ids.length; i++) {
                var title = '';

                for (var j = 0; j < list.length; j++) {
                    if (list[j].id === ids[i]) title = list[j].title;
                }

                if (title) names.push(title);
            }

            return names.length === ids.length ? names.join(', ') : 'выбрано: ' + ids.length;
        }

        /**
         * Жанры v2 из GraphQL Shikimori: REST /api/genres отдаёт старые жанры (v1),
         * а сайт и фильтр genre_v2 работают с новыми. GraphQL принимает и обычную
         * форму (params[:query]) — без JSON-тела и без CORS preflight.
         * done(list | null)
         */
        function loadGenres(net, done) {
            var stored = storedGenres();

            if (genresList) return done(genresList);

            if (stored.list.length && Date.now() - stored.time < GENRES_TTL) {
                genresList = stored.list;
                return done(genresList);
            }

            shikimori(net, '/api/graphql', function (json) {
                var raw = json && json.data && isArray(json.data.genres) ? json.data.genres : [];
                var list = [];

                for (var i = 0; i < raw.length; i++) {
                    var genre = raw[i];

                    if (genre && /^\d+$/.test(String(genre.id))) {
                        list.push({ id: String(genre.id), title: genre.russian || genre.name, kind: genre.kind || 'genre' });
                    }
                }

                if (!list.length) return done(stored.list.length ? stored.list : null);

                list.sort(function (a, b) { return String(a.title).localeCompare(String(b.title)); });

                genresList = list;
                Lampa.Storage.set(key('genres_list'), { time: Date.now(), list: list });
                done(list);
            }, function () {
                // Сеть не ответила — устаревший список лучше, чем никакой.
                done(stored.list.length ? stored.list : null);
            }, { query: '{ genres(entryType: Anime) { id name russian kind } }' });
        }

        /* ----------------------------- Меню ------------------------------- */

        /**
         * Меню фильтра. Каждое изменение сразу сохраняется, а каталог
         * перезагружается один раз — при выходе из меню (onApply).
         */
        function openFilter(onApply) {
            var curCtrl = Lampa.Controller && typeof Lampa.Controller.enabled === 'function' ? Lampa.Controller.enabled() : null;
            var controller = (curCtrl && curCtrl.name) || 'content';
            var net = new Lampa.Reguest();
            var changed = false;

            function save(name, value) {
                Lampa.Storage.set(key(name), value);
                changed = true;
            }

            function close() {
                net.clear();
                Lampa.Controller.toggle(controller);
                if (changed && onApply) onApply();
            }

            function single(title, options, current, name) {
                var items = [];

                for (var i = 0; i < options.length; i++) {
                    items.push({ title: options[i].title, value: options[i].value, selected: options[i].value === current });
                }

                Lampa.Select.show({
                    title: title,
                    items: items,
                    onSelect: function (item) {
                        if (item.value !== current) save(name, item.value);
                        main();
                    },
                    onBack: main
                });
            }

            function genres() {
                withLoading(function (loadNet, finish) {
                    loadGenres(loadNet, finish);
                }, function (list) {
                    if (!list) {
                        Lampa.Noty.show('Не удалось загрузить жанры Shikimori');
                        return main();
                    }

                    showGenres(list);
                });
            }

            /** Список жанров с чекбоксами; focus — id жанра, на котором встать. */
            function showGenres(list, focus) {
                var selected = filterState().genres;
                var censored = get('censored', true);
                var groups = [['genre', 'Жанры'], ['theme', 'Темы'], ['demographic', 'Аудитория']];
                var items = [];

                function toggle(id, checked) {
                    var at = selected.indexOf(id);

                    if (checked && at < 0) selected.push(id);
                    if (!checked && at >= 0) selected.splice(at, 1);

                    save('genres', selected.join(','));
                }

                if (selected.length) items.push({ title: 'Снять все (' + selected.length + ')', clear: true });

                for (var g = 0; g < groups.length; g++) {
                    var group = [];

                    for (var i = 0; i < list.length; i++) {
                        var genre = list[i];
                        if (genre.kind !== groups[g][0]) continue;
                        if (censored && CENSORED_GENRES.indexOf(genre.id) >= 0) continue;

                        group.push({
                            title: escape(genre.title),
                            id: genre.id,
                            checkbox: true,
                            checked: selected.indexOf(genre.id) >= 0,
                            selected: genre.id === focus
                        });
                    }

                    if (group.length) items = items.concat([{ title: groups[g][1], separator: true }], group);
                }

                Lampa.Select.show({
                    title: 'Жанры: нужны все отмеченные',
                    items: items,
                    // Чекбокс переключается на месте, меню остаётся открытым.
                    onCheck: function (item) {
                        toggle(item.id, item.checked);
                    },
                    onSelect: function (item) {
                        if (item.clear) {
                            save('genres', '');
                            return main();
                        }

                        // Старый Select без чекбоксов: нажатие закрывает меню —
                        // переключаем жанр сами и открываем список снова.
                        if (item.id) {
                            toggle(item.id, selected.indexOf(item.id) < 0);
                            return showGenres(list, item.id);
                        }

                        main();
                    },
                    onBack: main
                });
            }

            function main() {
                var state = filterState();
                var section = currentSection();
                var order = orderFor(section);
                var kind = get('kind', 'tv_ona');
                var scores = [{ value: '', title: 'Любой' }];

                for (var i = 0; i < SCORES.length; i++) scores.push({ value: SCORES[i], title: 'от ' + SCORES[i] });

                var sections = [];
                for (var n in SECTIONS) sections.push({ value: n, title: SECTIONS[n] });

                // «Скоро выйдут» есть только у разделов с календарём.
                var calendarSection = section === 'ongoing' || section === 'anons';
                var orders = [];
                for (var o in ORDERS) {
                    if (o !== 'soon' || calendarSection) orders.push({ value: o, title: ORDERS[o] });
                }

                var kinds = [];
                for (var k in KIND_NAMES) kinds.push({ value: k, title: KIND_NAMES[k] });

                var items = [
                    { title: 'Раздел', subtitle: SECTIONS[section], action: 'section' },
                    { title: 'Жанры и темы', subtitle: state.genres.length ? escape(genreNames(state.genres)) : 'Любые', action: 'genres' },
                    {
                        title: 'Год начала показа',
                        subtitle: state.season ? seasonTitle(state.season) : section === 'released' ? 'Два последних сезона' : 'Любой',
                        action: 'season'
                    },
                    { title: 'Оценка Shikimori', subtitle: scoreTitle(state.score), action: 'score' }
                ];

                // У «Топа» сортировка одна — по рейтингу.
                if (section !== 'top') items.push({ title: 'Сортировка', subtitle: ORDERS[order], action: 'order' });

                items.push({ title: 'Формат', subtitle: KIND_NAMES[kind] || KIND_NAMES.tv_ona, action: 'kind' });

                if (activeFilters()) items.push({ title: 'Сбросить фильтры', action: 'reset' });

                Lampa.Select.show({
                    title: 'Фильтр',
                    items: items,
                    onSelect: function (item) {
                        if (item.action === 'section') single('Раздел', sections, section, 'section');
                        if (item.action === 'genres') genres();
                        if (item.action === 'season') single('Год начала показа', seasonOptions(), state.season, 'season');
                        if (item.action === 'score') single('Оценка Shikimori', scores, state.score, 'score');
                        if (item.action === 'order') single('Сортировка', orders, order, 'order');
                        if (item.action === 'kind') single('Формат', kinds, kind, 'kind');
                        if (item.action === 'reset') {
                            save('genres', '');
                            save('season', '');
                            save('score', '');
                            main();
                        }
                    },
                    onBack: close
                });
            }

            main();
        }

        /**
         * Применить фильтр: пересоздать экран каталога с первой страницы.
         * Фильтр открыли не из каталога (ряд на главной) — открываем каталог.
         */
        function applyFilter() {
            var active = Lampa.Activity.active();

            if (active && active.component === COMPONENT) Lampa.Activity.replace({ page: 1, title: catalogTitle() });
            else openCatalog();
        }

        /**
         * Кнопка фильтра в шапке, пока открыт каталог (как фильтр «Истории» в Lampa 3).
         * Счётчик показывает число активных условий.
         */
        function addFilterButton() {
            var count = activeFilters();
            var button = $(
                '<div class="head__action selector ' + ID + '__filter" data-title="' + escape(t('tv_head_shikimori_filter')) + '" style="position:relative">' +
                '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M3 4h18l-7 8.5V19l-4 2v-8.5L3 4z" fill="currentColor"/></svg>' +
                '</div>'
            );

            if (count) {
                button.append(
                    '<span style="position:absolute;top:0;right:0;min-width:1.3em;padding:0 0.25em;border-radius:1em;' +
                    'background:#e33;color:#fff;font-size:0.7em;line-height:1.3em;text-align:center">' + count + '</span>'
                );
            }

            var action = function () { openFilter(applyFilter); };

            if (Lampa.Head && Lampa.Head.addElement) Lampa.Head.addElement(button, action);
            else {
                $('.head .head__actions').eq(0).prepend(button);
                button.on('hover:enter', action);
            }

            try {
                if (typeof HeadFilter !== 'undefined' && HeadFilter && typeof HeadFilter.applyAll === 'function') {
                    HeadFilter.applyAll();
                }
            } catch (e) {}

            return button;
        }

        /**
         * Відкривати фільтри при натисканні вправо на правому краї сітки (як меню при натисканні вліво).
         */
        function bindRightFilterOnContent() {
            setTimeout(function () {
                try {
                    var active = Lampa.Activity && typeof Lampa.Activity.active === 'function' ? Lampa.Activity.active() : null;
                    if (!active || active.component !== COMPONENT) return;
                    var cur = Lampa.Controller && typeof Lampa.Controller.enabled === 'function' ? Lampa.Controller.enabled() : null;
                    if (!cur || cur.name !== 'content' || !cur.controller || cur.controller.__shiki_right_filter) return;
                    var origRight = cur.controller.right;
                    cur.controller.__shiki_right_filter = true;
                    cur.controller.right = function () {
                        if (typeof window.Navigator !== 'undefined' && typeof window.Navigator.canmove === 'function' && window.Navigator.canmove('right')) {
                            if (typeof origRight === 'function') origRight.apply(this, arguments);
                            else window.Navigator.move('right');
                        } else {
                            openFilter(applyFilter);
                        }
                    };
                } catch (e) {}
            }, 0);
        }

        /* ------------------------------------------------------------------ *
         * Сопоставление с TMDB: названия
         * ------------------------------------------------------------------ */

        /**
         * Маркеры продолжений. \b в ES5 не работает с кириллицей,
         * поэтому границы слов заданы пробелом/началом строки.
         */
        var SEQUEL_PATTERNS = [
            /(^|\s)\d+(st|nd|rd|th)\s+season/gi,
            /(^|\s)(season|part|cour)\s*\d+/gi,
            /(^|\s)\d+[\s-]*(й|ий|ой)?\s*сезон/gi,
            /(^|\s)(сезон|часть)\s*\d+/gi,
            /\s*第\s*[0-9０-９一二三四五六七八九十]+\s*(期|シーズン|クール|部|章)/g,
            /\s+(ii|iii|iv|v|vi)$/i
        ];

        function cleanTitle(title) {
            var result = String(title || '');

            for (var i = 0; i < SEQUEL_PATTERNS.length; i++) {
                result = result.replace(SEQUEL_PATTERNS[i], ' ');
            }

            return result.replace(/[\s:：\-–—(（]+$/, '').replace(/\s{2,}/g, ' ').trim();
        }

        /** Для сравнения: регистр, пунктуация и пробелы не важны. */
        function normalize(title) {
            return String(title || '')
                .toLowerCase()
                .replace(/ё/g, 'е')
                .replace(/[\s.,:;!?'"`‘’«»“”„()\[\]{}\/\\|~_*&^%$#@+=<>\-–—・、。！？：（）「」『』【】☆★♪×]/g, '');
        }

        function first(list) {
            return isArray(list) && list.length ? list[0] : '';
        }

        /**
         * Контекст поиска: запросы, все варианты названий для сравнения, год и тип.
         * Порядок запросов: названия без маркеров продолжения (так тайтл называется
         * в TMDB), затем часть до двоеточия, и только потом исходные названия.
         * Японское первым: в TMDB оно лежит в original_name и совпадает точно.
         */
        function searchContext(anime) {
            var names = [first(anime.japanese), anime.name, first(anime.english), anime.russian];
            var cleanedQueries = [];
            var colonQueries = [];
            var rawQueries = [];
            var norms = {};
            var sequel = false;
            var i;

            function addQuery(list, query) {
                query = String(query || '').trim();
                if (query.length >= 2 && list.indexOf(query) < 0) list.push(query);
            }

            function addNorm(title) {
                var n = normalize(title);
                if (n.length >= 2) norms[n] = true;
            }

            for (i = 0; i < names.length; i++) {
                if (!names[i]) continue;

                var cleaned = cleanTitle(names[i]);
                if (cleaned !== names[i]) sequel = true;

                addQuery(cleanedQueries, cleaned);
                addQuery(rawQueries, names[i]);
                addNorm(names[i]);
                addNorm(cleaned);

                // «Тайтл: подзаголовок» — в TMDB часто только «Тайтл».
                var colon = cleaned.split(/[:：]/)[0].trim();
                if (colon !== cleaned && colon.length >= 4) {
                    addNorm(colon);
                    addQuery(colonQueries, colon);
                }
            }

            var extra = (anime.synonyms || []).concat(anime.english || [], anime.japanese || []);
            if (anime.license_name_ru) extra.push(anime.license_name_ru);
            for (i = 0; i < extra.length; i++) addNorm(extra[i]);

            var queries = [];
            var all = cleanedQueries.concat(colonQueries, rawQueries);
            for (i = 0; i < all.length; i++) addQuery(queries, all[i]);

            return {
                queries: queries.slice(0, MAX_QUERIES),
                norms: norms,
                year: yearOf(anime.aired_on),
                movie: anime.kind === 'movie',
                sequel: sequel
            };
        }

        function hasGenre(item, id) {
            var genres = item.genre_ids || [];
            for (var i = 0; i < genres.length; i++) if (genres[i] === id) return true;
            return false;
        }

        /**
         * Очки кандидата TMDB. -1 — точно не аниме (игровая экранизация и т.п.).
         * Точное название даёт 4, «анимация» и азиатский язык — по 1, совпадение
         * типа — 1, года — 2. Так экранизации и одноимённые фильмы не перебивают сериал.
         */
        function score(item, ctx) {
            var method = item.media_type;
            var lang = item.original_language;
            var anime = hasGenre(item, 16);
            var asian = lang === 'ja' || lang === 'zh' || lang === 'ko';

            if (method !== 'tv' && method !== 'movie') return -1;
            if (!anime && !asian) return -1;

            var points = (anime ? 1 : 0) + (asian ? 1 : 0);
            var titles = [item.name, item.original_name, item.title, item.original_title];
            var exact = false;
            var partial = false;

            for (var i = 0; i < titles.length; i++) {
                var n = normalize(titles[i]);
                if (!n) continue;
                if (ctx.norms[n]) exact = true;

                for (var known in ctx.norms) {
                    if (known.length >= 4 && n.length >= 4 && (known.indexOf(n) >= 0 || n.indexOf(known) >= 0)) partial = true;
                }
            }

            if (exact) points += 4;
            else if (partial) points += 1;

            if ((method === 'movie') === ctx.movie) points += 1;

            var year = yearOf(item.first_air_date || item.release_date);

            if (year && ctx.year) {
                if (year === ctx.year) points += 2;
                else if (ctx.sequel && year < ctx.year) points += 1;
                else if (Math.abs(year - ctx.year) > 1) points -= 2;
            }

            return points;
        }

        function toMatch(item, method, points) {
            return {
                id: item.id,
                method: method,
                title: item.name || item.title || item.original_name || item.original_title || '',
                original: item.original_name || item.original_title || '',
                year: yearOf(item.first_air_date || item.release_date),
                score: points || 0,
                card: item
            };
        }

        /**
         * Перебирает запросы к TMDB search/multi.
         * stopEarly: остановиться на первом уверенном совпадении (обычное открытие);
         * без него собираются все кандидаты (ручной выбор).
         */
        function searchByTitles(net, anime, stopEarly, done) {
            var ctx = searchContext(anime);
            var found = {};
            var list = [];
            var index = 0;

            function finish() {
                list.sort(function (a, b) { return b.score - a.score; });
                done(list);
            }

            function next() {
                if (index >= ctx.queries.length) return finish();

                var query = ctx.queries[index++];

                tmdb(net, 'search/multi?include_adult=false&query=' + encodeURIComponent(query), function (json) {
                    var results = json && isArray(json.results) ? json.results : [];
                    var confident = false;

                    for (var i = 0; i < results.length; i++) {
                        var item = results[i];
                        var points = score(item, ctx);
                        if (points < 0) continue;

                        var uid = item.media_type + item.id;

                        if (!found[uid]) {
                            found[uid] = toMatch(item, item.media_type, points);
                            list.push(found[uid]);
                        }
                        else if (points > found[uid].score) found[uid].score = points;

                        if (points >= CONFIDENT) confident = true;
                    }

                    if (confident && stopEarly) finish();
                    else next();
                }, next);
            }

            next();
        }

        /* ------------------------------------------------------------------ *
         * Сопоставление с TMDB: ARM (MyAnimeList -> imdb / tvdb)
         * ------------------------------------------------------------------ */

        function pickFound(json, movie) {
            if (!json) return null;

            var movies = json.movie_results || [];
            var shows = json.tv_results || [];
            var seasons = (json.tv_season_results || []).concat(json.tv_episode_results || []);

            if (movie && movies.length) return toMatch(movies[0], 'movie');
            if (shows.length) return toMatch(shows[0], 'tv');
            if (seasons.length && seasons[0].show_id) return { id: seasons[0].show_id, method: 'tv', title: '' };
            if (movies.length) return toMatch(movies[0], 'movie');

            return null;
        }

        function searchByArm(net, anime, done) {
            if (!get('arm', true)) return done(null);

            request(net, ARM_URL + encodeURIComponent(anime.id), 6000, function (ids) {
                if (!ids || typeof ids !== 'object') return done(null);

                var movie = anime.kind === 'movie';
                var lookups = [];

                if (ids.imdb) lookups.push(['imdb_id', ids.imdb]);
                if (ids.thetvdb) lookups.push(['tvdb_id', ids.thetvdb]);

                function next() {
                    var lookup = lookups.shift();

                    if (!lookup) {
                        // Прямой id TMDB берём только для фильмов: тип id в ARM не указан.
                        return done(movie && ids.themoviedb ? { id: ids.themoviedb, method: 'movie', title: '' } : null);
                    }

                    tmdb(net, 'find/' + encodeURIComponent(lookup[1]) + '?external_source=' + lookup[0], function (json) {
                        var match = pickFound(json, movie);
                        if (match) done(match);
                        else next();
                    }, next);
                }

                next();
            }, function () {
                done(null);
            });
        }

        /* ------------------------------------------------------------------ *
         * Полная информация о тайтле (английское и японское названия)
         * ------------------------------------------------------------------ */

        function loadDetails(net, anime, done) {
            if (anime.japanese || anime.english) return done(anime);

            shikimori(net, '/api/animes/' + encodeURIComponent(anime.id), function (full) {
                done(full && full.id ? full : anime);
            }, function () {
                done(anime);
            });
        }

        /* ------------------------------------------------------------------ *
         * Открытие карточки
         * ------------------------------------------------------------------ */

        /** Карточка каталога, для которой открыта полная карточка TMDB (см. onFullLoaded). */
        var opened = null;

        /** Запомнить сопоставление и сразу привязать карточку каталога к TMDB. */
        function remember(card, match) {
            cacheSet(card.shikimori.id, match);
            linkCard(card, cacheGet(card.shikimori.id));
        }

        function openFull(match, catalogCard) {
            var source = cardSource();
            var card = match.card || { id: match.id };

            card.source = source;

            opened = catalogCard ? { card: catalogCard, id: match.id } : null;

            // Оценку тайтла из каталога знаем точно — полной карточке не придётся искать.
            if (catalogCard && catalogCard.shikimori) rememberRating(match.method, match.id, catalogCard.shikimori);

            Lampa.Activity.push({
                url: '',
                component: 'full',
                id: match.id,
                method: match.method,
                card: card,
                source: source
            });
        }

        /**
         * Полная карточка загрузилась: дописываем в кэш оригинальное название
         * и постер TMDB. Нужно, когда TMDB id пришёл без них (ARM -> сезон
         * или фильм) или сопоставление сохранено старой версией плагина.
         */
        function onFullLoaded(movie) {
            if (!opened || !movie || movie.id !== opened.id) return;

            var card = opened.card;
            var original = movie.original_name || movie.original_title;
            var poster = movie.poster_path || '';
            var entry = cacheGet(card.shikimori.id);

            opened = null;

            if (!entry || entry.id !== movie.id || !original) return;
            if (entry.original === original && (entry.poster === poster || !poster)) return;

            remember(card, {
                id: movie.id,
                method: movie.original_name ? 'tv' : 'movie',
                title: movie.name || movie.title || entry.title,
                original: original,
                poster: poster || entry.poster
            });
        }

        /* ------------------------------------------------------------------ *
         * Рейтинг Shikimori в полной карточке
         *
         * Для тайтлов из каталога оценка известна сразу. Для аниме, открытых
         * откуда угодно ещё (поиск, история, раздел «Аниме»), ищем на Shikimori
         * по оригинальному названию и году. Результат — и «не нашли» тоже —
         * кэшируется, чтобы не ходить в сеть при каждом открытии.
         * ------------------------------------------------------------------ */

        function ratingKey(method, id) {
            return method + '_' + id;
        }

        var ratingsMemo = null;

        /**
         * Кэш оценок держим и в памяти: маленькие карточки спрашивают его
         * при каждом создании, а Storage.get каждый раз парсит JSON заново.
         */
        function ratingsAll() {
            if (!ratingsMemo) {
                var all = Lampa.Storage.get(key('ratings'), '{}');
                ratingsMemo = all && typeof all === 'object' ? all : {};
            }

            return ratingsMemo;
        }

        /** Свежая запись кэша или null; «не нашли» живёт меньше, чем найденное. */
        function ratingCached(method, id) {
            var cached = ratingsAll()[ratingKey(method, id)];
            if (!cached) return null;

            var ttl = cached.score ? RATING_TTL : RATING_MISS_TTL;
            return Date.now() - (cached.time || 0) < ttl ? cached : null;
        }

        function ratingSave(method, id, value) {
            var all = ratingsAll();
            var keys = [];

            value.time = Date.now();
            all[ratingKey(method, id)] = value;

            for (var k in all) keys.push(k);

            if (keys.length > CACHE_LIMIT) {
                keys.sort(function (a, b) { return (all[a].time || 0) - (all[b].time || 0); });
                for (var i = 0; i < keys.length - CACHE_LIMIT; i++) delete all[keys[i]];
            }

            Lampa.Storage.set(key('ratings'), all);
        }

        function rememberRating(method, id, anime) {
            var value = parseFloat(anime.score) || 0;
            if (value > 0) ratingSave(method, id, { shikimori: anime.id, score: value });
        }

        function isAnimeMovie(movie) {
            var lang = movie.original_language;
            var genres = movie.genres || [];
            var animation = false;

            for (var i = 0; i < genres.length; i++) {
                if (genres[i] === 16 || (genres[i] && genres[i].id === 16)) animation = true;
            }

            return animation && (lang === 'ja' || lang === 'zh' || lang === 'ko');
        }

        /**
         * Лучший кандидат из поиска Shikimori. Год обязан совпасть (±1 — сдвиг
         * премьеры между странами), дальше очки за название, тип и позицию в выдаче.
         * Для сериала из нескольких сезонов это первый сезон — его год и есть год TMDB.
         */
        function pickShikimori(list, movie) {
            var serial = !!movie.original_name;
            var year = yearOf(movie.first_air_date || movie.release_date);
            var names = {};
            var best = null;
            var bestPoints = 0;

            var titles = [movie.original_name, movie.original_title, movie.name, movie.title];
            for (var t = 0; t < titles.length; t++) {
                var n = normalize(titles[t]);
                if (n) names[n] = true;
            }

            for (var i = 0; i < list.length; i++) {
                var anime = list[i];
                if (!anime || !anime.id) continue;

                var aired = yearOf(anime.aired_on);
                if (!year || !aired || Math.abs(aired - year) > 1) continue;

                var points = aired === year ? 2 : 0;

                if (names[normalize(anime.russian)] || names[normalize(anime.name)]) points += 3;
                if ((anime.kind === 'movie') === !serial) points += 1;
                if (i === 0) points += 1;

                if (points > bestPoints) {
                    best = anime;
                    bestPoints = points;
                }
            }

            return bestPoints >= 3 ? best : null;
        }

        /**
         * done(anime | null, failed). Сначала оригинальное (японское) название,
         * потом локализованное. failed — не нашли из-за ошибки сети/лимита:
         * такое «не нашли» кэшировать нельзя, иначе рейтинг пропадёт на сутки.
         */
        function findOnShikimori(net, movie, done) {
            var failed = false;
            var queries = [];
            var candidates = [movie.original_name || movie.original_title, movie.name || movie.title];

            for (var i = 0; i < candidates.length; i++) {
                var q = String(candidates[i] || '').trim();
                if (q.length >= 2 && queries.indexOf(q) < 0) queries.push(q);
            }

            function next() {
                var query = queries.shift();
                if (!query) return done(null, failed);

                shikimori(net, '/api/animes?limit=10&search=' + encodeURIComponent(query) +
                    (get('censored', true) ? '&censored=true' : ''), function (json) {
                    var found = pickShikimori(isArray(json) ? json : [], movie);
                    if (found) done(found, false);
                    else next();
                }, function () {
                    failed = true;
                    next();
                });
            }

            next();
        }

        function showRating(render, value) {
            var root = $(render);
            var line = root.find('.full-start-new__rate-line');
            if (!line.length) line = root.find('.full-start__rate-line');
            if (!line.length || line.find('.rate--shikimori').length) return;

            // Разметка как у родных TMDB/IMDB/KP — стили Lampa подхватят.
            var rate = $('<div class="full-start__rate rate--shikimori"><div></div><div class="source--name">Shikimori</div></div>');
            rate.find('div').eq(0).text(value >= 10 ? '10' : String(value));

            line.removeClass('hide').append(rate);
            try {
                if (typeof updateRightColumnRatings === 'function' && render && render.__tv_movie_ref) {
                    updateRightColumnRatings(root, render.__tv_movie_ref, render.__tv_full_data || null);
                }
            } catch (err) {}
        }

        function onFullRating(e) {
            if (!get('full_rating', true)) return;

            var movie = e.data && e.data.movie;
            if (!movie || !movie.id) return;

            var render = e.body || (e.object && e.object.activity && e.object.activity.render());
            if (!render) return;

            var method = movie.original_name ? 'tv' : 'movie';
            var cached = ratingCached(method, movie.id);

            try {
                render.__tv_movie_ref = movie;
                render.__tv_full_data = e.data;
            } catch (err) {}

            if (cached) {
                if (cached.score) showRating(render, cached.score);
                return;
            }

            if (!isAnimeMovie(movie)) return;

            findOnShikimori(new Lampa.Reguest(), movie, function (anime, failed) {
                var value = anime ? parseFloat(anime.score) || 0 : 0;

                if (anime || !failed) ratingSave(method, movie.id, { shikimori: anime ? anime.id : 0, score: value });
                if (value > 0) showRating(render, value);
            });
        }

        /**
         * Долгая операция под слоем загрузки с отменой по «Назад».
         * work(net, finish): finish срабатывает один раз; после отмены результат игнорируется.
         */
        function withLoading(work, after) {
            var net = new Lampa.Reguest();
            var done = false;

            Lampa.Loading.start(function () {
                done = true;
                net.clear();
                Lampa.Loading.stop();
            });

            work(net, function (result) {
                if (done) return;

                done = true;
                Lampa.Loading.stop();
                after(result);
            });
        }

        function chooseMatch(card, matches) {
            var controller = Lampa.Controller.enabled().name;
            var items = [];

            for (var i = 0; i < matches.length && i < 15; i++) {
                var m = matches[i];

                items.push({
                    title: escape(m.title + (m.year ? ' (' + m.year + ')' : '')),
                    subtitle: escape((m.method === 'tv' ? 'Сериал' : 'Фильм') + (m.original && m.original !== m.title ? ' · ' + m.original : '')),
                    match: m
                });
            }

            Lampa.Select.show({
                title: 'TMDB: ' + card.title,
                items: items,
                onSelect: function (item) {
                    remember(card, item.match);
                    openFull(item.match, card);
                },
                onBack: function () {
                    Lampa.Controller.toggle(controller);
                }
            });
        }

        function notFound(card) {
            Lampa.Noty.show('Не нашёл «' + escape(card.title) + '» в TMDB');
        }

        /**
         * Сопоставление без участия пользователя: ARM, затем поиск по названиям.
         * done({match, list}) — match только уверенный (ARM или очки >= ACCEPT).
         */
        function autoMatch(net, anime, done) {
            searchByArm(net, anime, function (match) {
                if (match) return done({ match: match, list: [] });

                loadDetails(net, anime, function (full) {
                    searchByTitles(net, full, true, function (list) {
                        var best = list[0];
                        done({ match: best && best.score >= ACCEPT ? best : null, list: list });
                    });
                });
            });
        }

        function openCard(card) {
            var anime = card.shikimori;
            var cached = cacheGet(anime.id);

            if (cached) return openFull(cached, card);

            withLoading(function (net, finish) {
                autoMatch(net, anime, finish);
            }, function (result) {
                if (result.match) {
                    remember(card, result.match);
                    openFull(result.match, card);
                }
                else if (result.list.length) chooseMatch(card, result.list);
                else notFound(card);
            });
        }

        function chooseManually(card) {
            withLoading(function (net, finish) {
                loadDetails(net, card.shikimori, function (full) {
                    searchByTitles(net, full, false, finish);
                });
            }, function (list) {
                if (list.length) chooseMatch(card, list);
                else notFound(card);
            });
        }

        /**
         * Меню по долгому нажатию.
         * onHide(): убрать карточку с экрана — у Lampa 3 и 2 это делается по-разному.
         */
        function showMenu(card, onHide) {
            var controller = Lampa.Controller.enabled().name;
            var anime = card.shikimori;
            var cached = cacheGet(anime.id);

            var items = [
                { title: 'Открыть карточку', action: 'open' },
                { title: 'Скрыть', subtitle: 'Вернуть можно в Настройки → TV интерфейс → Shikimori', action: 'hide' },
                { title: 'Подобрать в TMDB вручную', subtitle: 'Если открылось не то аниме', action: 'manual' },
                { title: 'Фильтр каталога', subtitle: 'Жанры, год, оценка, сортировка', action: 'filter' }
            ];

            if (cached) {
                items.push({
                    title: 'Сбросить сопоставление',
                    subtitle: escape('Сейчас: ' + (cached.title || 'TMDB #' + cached.id)),
                    action: 'reset'
                });
            }

            Lampa.Select.show({
                title: card.title,
                items: items,
                onSelect: function (item) {
                    Lampa.Controller.toggle(controller);

                    if (item.action === 'open') openCard(card);
                    if (item.action === 'manual') chooseManually(card);
                    if (item.action === 'filter') openFilter(applyFilter);
                    if (item.action === 'hide') {
                        hideAnime(card);
                        if (onHide) onHide();
                        Lampa.Noty.show('«' + escape(card.title) + '» скрыто');
                    }
                    if (item.action === 'reset') {
                        cacheRemove(anime.id);
                        unlinkCard(card);
                        Lampa.Noty.show('Сопоставление сброшено');
                    }
                },
                onBack: function () {
                    Lampa.Controller.toggle(controller);
                }
            });
        }

        /* ------------------------------------------------------------------ *
         * Компонент каталога
         * ------------------------------------------------------------------ */

        function isModern() {
            return !!(Lampa.Maker && Lampa.Maker.make && Lampa.Manifest && Lampa.Manifest.app_digital >= 300);
        }

        /**
         * Общая логика страниц. Точного числа страниц Shikimori не отдаёт: пока
         * страницы полные, обещаем ещё. После последней отвечаем пустым списком
         * без сети — категория продолжает звать «следующую» при прокрутке до конца.
         */
        function pager(net, modern) {
            var ended = false;
            var soon = orderFor(currentSection()) === 'soon';
            var all = null;
            var host = '';

            // Календарь — в фоне: плашки расписания появятся, когда он придёт.
            if (!soon) loadCalendar(net, function () {});

            /** Страница «Скоро выйдут»: постеры — только для её тайтлов. */
            function slice(page, ok) {
                var part = all.slice((page - 1) * PAGE_LIMIT, page * PAGE_LIMIT);
                ended = page * PAGE_LIMIT >= all.length;

                loadPosters(net, part, function () {
                    var results = [];
                    for (var i = 0; i < part.length; i++) results.push(toCard(part[i], host, modern));

                    ok({ results: results, page: page, total_pages: ended ? page : page + 100 });
                });
            }

            return function (page, ok, fail) {
                if (ended) return ok({ results: [], page: page, total_pages: page });

                if (soon) {
                    if (all) return slice(page, ok);

                    return loadSoon(net, function (list, answered) {
                        all = list;
                        host = answered;
                        slice(page, ok);
                    }, fail);
                }

                loadPage(net, page, modern, function (data) {
                    ended = !data.more;
                    data.total_pages = ended ? page : page + 100;
                    ok(data);
                }, fail);
            };
        }

        /**
         * Lampa 3: убрать карточку из сетки на лету. Готового метода в категории нет,
         * поэтому чистим её списки (items, pages) сами: иначе навигация пультом
         * и подгрузка страниц продолжали бы видеть удалённый элемент.
         * Фокус переходит на соседнюю карточку.
         */
        function removeItem(comp, item, controller) {
            var index = comp.items ? comp.items.indexOf(item) : -1;
            if (index < 0) return;

            var neighbour = comp.items[index + 1] || comp.items[index - 1] || null;

            comp.items.splice(index, 1);

            for (var page in comp.pages) {
                var list = comp.pages[page].items;
                var at = list.indexOf(item);
                if (at >= 0) list.splice(at, 1);
            }

            item.destroy();

            comp.last = neighbour ? neighbour.render(true) : null;
            comp.active = neighbour ? comp.items.indexOf(neighbour) : 0;

            // Контроллер категории пересобирает коллекцию из DOM и фокусирует comp.last.
            Lampa.Controller.toggle(controller);
        }

        /** Lampa 3.x: модульная категория (как «Релизы» в самой Lampa). */
        function componentModern(object) {
            var comp = Lampa.Maker.make('Category', object);
            var net = new Lampa.Reguest();
            var load = pager(net, true);

            comp.use({
                onCreate: function () {
                    load(object.page || 1, this.build.bind(this), this.empty.bind(this));
                },
                onNext: function (resolve, reject) {
                    var self = this;

                    load(object.page, function (data) {
                        // Модуль Next сам total_pages не обновляет — останавливаем подгрузку.
                        if (data.total_pages <= object.page) self.total_pages = object.page;
                        resolve.call(self, data);
                    }, reject.bind(this));
                },
                onInstance: function (item, card) {
                    var self = this;

                    item.use({
                        onCreate: function () {
                            posterFallback(this.img, card);
                            addBadge(this.html, card);
                            refreshCard(this.html, card);
                        },
                        // Watched шлёт update, когда меняется прогресс просмотра.
                        onUpdate: function () {
                            refreshCard(this.html, card);
                        },
                        onFocus: function () {
                            refreshCard(this.html, card);
                            Lampa.Background.change(Lampa.Utils.cardImgBackground(card));
                        },
                        onEnter: function () {
                            openCard(card);
                        },
                        onLong: function () {
                            var controller = Lampa.Controller.enabled().name;

                            showMenu(card, function () {
                                removeItem(self, item, controller);
                            });
                        }
                    });
                },
                // Кнопка фильтра живёт в шапке, пока каталог на экране.
                onStart: function () {
                    showButton();
                    bindRightFilterOnContent();
                },
                // Пустой результат: Empty подменяет start(), onStart не придёт, а кнопка
                // нужна именно здесь — чтобы ослабить фильтр.
                onEmpty: function () {
                    showButton();
                    bindRightFilterOnContent();
                    if (activeFilters()) Lampa.Noty.show('Ничего не найдено — измените фильтр (кнопка в шапке)');
                },
                onPause: hideButton,
                onDestroy: function () {
                    hideButton();
                    net.clear();
                }
            });

            var button = null;

            function showButton() {
                hideButton();
                button = addFilterButton();
            }

            function hideButton() {
                if (button) button.remove();
                button = null;
            }

            return comp;
        }

        /**
         * Lampa 2: список карточек старой категории закрыт в замыкании, и удалённый
         * элемент остался бы в навигации — фокус мог бы уйти на невидимую карточку.
         * Поэтому только гасим её; при следующем открытии каталога её не будет.
         */
        function fadeHidden(root) {
            if (!root || !root.querySelector) return;

            root.style.opacity = '0.3';

            var view = root.querySelector('.card__view');
            if (!view || view.querySelector('.' + ID + '__hidden')) return;

            var marker = document.createElement('div');
            marker.className = 'card__marker card__marker--thrown ' + ID + '__hidden';
            marker.appendChild(document.createElement('span'));
            marker.firstChild.textContent = 'Скрыто';
            view.appendChild(marker);
        }

        /** Lampa 2.x: классическая категория. */
        function componentLegacy(object) {
            var comp = new Lampa.InteractionCategory(object);
            var net = new Lampa.Reguest();
            var load = pager(net, false);
            var destroy = comp.destroy;

            comp.create = function () {
                this.activity.loader(true);
                load(object.page || 1, this.build.bind(this), this.empty.bind(this));
                return this.render();
            };

            comp.nextPageReuest = function (params, resolve, reject) {
                load(params.page, resolve.bind(comp), reject.bind(comp));
            };

            comp.cardRender = function (params, card, item) {
                var focus = item.onFocus;

                item.onEnter = function () { openCard(card); };
                item.onMenu = function () {
                    showMenu(card, function () { fadeHidden(item.render(true)); });
                };
                item.onFocus = function (target, data) {
                    refreshCard(item.render(true), card);
                    if (focus) focus.call(item, target, data);
                };

                posterFallback(item.img, card);
                addBadge(item.render(true), card);
                refreshCard(item.render(true), card);
            };

            var button = null;
            var baseStart = comp.start;
            var pause = comp.pause;
            var empty = comp.empty;

            function showButton() {
                hideButton();
                button = addFilterButton();
            }

            function hideButton() {
                if (button) button.remove();
                button = null;
            }

            comp.start = function () {
                showButton();
                baseStart.call(comp);
                bindRightFilterOnContent();
            };

            comp.pause = function () {
                hideButton();
                if (pause) pause.call(comp);
            };

            // empty() подменяет this.start — кнопку ставим здесь же.
            comp.empty = function () {
                empty.apply(comp, arguments);
                showButton();
                bindRightFilterOnContent();
                if (activeFilters()) Lampa.Noty.show('Ничего не найдено — измените фильтр (кнопка в шапке)');
            };

            comp.destroy = function () {
                hideButton();
                net.clear();
                destroy.call(comp);
            };

            return comp;
        }

        /* ------------------------------------------------------------------ *
         * Меню и настройки
         * ------------------------------------------------------------------ */

        function openCatalog() {
            Lampa.Activity.push({
                url: '',
                title: catalogTitle(),
                component: COMPONENT,
                page: 1
            });
        }

        /**
         * Ряд «Онгоинги Shikimori» на главной и вверху встроенного раздела «Аниме»
         * (Lampa 3, ContentRows). Lampa сама добавляет для ряда переключатель
         * в Настройки -> «Каналы». Нажатие на карточку и «Ещё» перехватываем
         * через onlyEnter/onlyMore: иначе Lampa открыла бы их как карточки TMDB.
         */
        function addMainRow() {
            if (!isModern() || !Lampa.ContentRows || !Lampa.ContentRows.add) return;

            Lampa.ContentRows.add({
                name: ID + '_ongoing',
                title: 'Shikimori: онгоинги',
                index: 1,
                screen: ['main', 'category'],
                call: function (params, screen) {
                    if (screen === 'category' && (!params || params.url !== 'anime')) return;

                    return function (call) {
                        var net = new Lampa.Reguest();

                        loadCalendar(net, function () {});

                        loadPage(net, 1, true, function (data) {
                            var results = data.results.slice(0, ROW_LIMIT);

                            for (var i = 0; i < results.length; i++) results[i].params.emit = rowEmit(results[i]);

                            call({
                                title: 'Онгоинги Shikimori',
                                results: results,
                                // total_pages > 1 — Lampa покажет «Ещё».
                                total_pages: 2,
                                params: { emit: { onlyMore: openOngoing } }
                            });
                        }, function () {
                            call({ title: 'Онгоинги Shikimori', results: [] });
                        }, { section: 'ongoing', order: 'popularity', plain: true });
                    };
                }
            });
        }

        /** «Ещё» у ряда онгоингов ведёт именно в онгоинги, а не в последний раздел. */
        function openOngoing() {
            Lampa.Storage.set(key('section'), 'ongoing');
            openCatalog();
        }

        /** Обработчики карточки ряда: те же, что в каталоге. */
        function rowEmit(card) {
            return {
                onCreate: function () {
                    posterFallback(this.img, card);
                    addBadge(this.html, card);
                    refreshCard(this.html, card);
                },
                onUpdate: function () {
                    refreshCard(this.html, card);
                },
                onFocus: function () {
                    refreshCard(this.html, card);
                },
                onlyEnter: function () {
                    openCard(card);
                },
                onlyLong: function () {
                    var html = this.html;

                    showMenu(card, function () { fadeHidden(html); });
                }
            };
        }

        function addMenu() {
            if ($('.menu .menu__item[data-action="' + ID + '"]').length) return;

            var button = $(
                '<li class="menu__item selector" data-action="' + ID + '">' +
                '<div class="menu__ico">' + ICON + '</div>' +
                '<div class="menu__text">Shikimori</div>' +
                '</li>'
            );

            button.on('hover:enter', openCatalog);

            // Рядом с родным «Аниме», если оно есть в меню.
            var anime = $('.menu .menu__item[data-action="anime"]').eq(0);

            if (anime.length) anime.after(button);
            else $('.menu .menu__list').eq(0).append(button);
        }

        var SUB_COMPONENT = 'tv_plugin_shikimori';

        function addSettingsParams() {
            function param(name, type, def, title, description, values, onChange) {
                Lampa.SettingsApi.addParam({
                    component: SUB_COMPONENT,
                    param: { name: key(name), type: type, values: values, 'default': def },
                    field: { name: title, description: description },
                    onChange: onChange
                });
            }

            var domains = {};
            for (var i = 0; i < MIRRORS.length; i++) domains[MIRRORS[i]] = MIRRORS[i];

            param('section', 'select', 'ongoing', 'Раздел каталога', '', SECTIONS, function () {
                if (typeof markHomeSettingsDirty === 'function') markHomeSettingsDirty();
            });
            param('order', 'select', 'popularity', 'Сортировка', '', ORDERS, function () {
                if (typeof markHomeSettingsDirty === 'function') markHomeSettingsDirty();
            });
            param('kind', 'select', 'tv_ona', 'Форматы', '', KIND_NAMES, function () {
                if (typeof markHomeSettingsDirty === 'function') markHomeSettingsDirty();
            });
            param('posters', 'select', 'shikimori', 'Постеры', 'Lampa (TMDB) — для аниме, которые уже открывались. ' +
                'Если постер не загрузился, пробуется другой источник', {
                shikimori: 'Shikimori',
                tmdb: 'Lampa (TMDB), если найдено'
            }, function () {
                if (typeof markHomeSettingsDirty === 'function') markHomeSettingsDirty();
            });
            param('censored', 'trigger', true, 'Скрывать 18+', '', undefined, function () {
                if (typeof markHomeSettingsDirty === 'function') markHomeSettingsDirty();
            });
            param('full_rating', 'trigger', true, 'Рейтинг Shikimori в карточке',
                'Оценка Shikimori рядом с TMDB и IMDb в полной карточке аниме', undefined, function () {
                    if (typeof markSettingsDirty === 'function') markSettingsDirty();
                });
            param('domain', 'select', MIRRORS[0], 'Домен Shikimori',
                'При недоступности автоматически пробуются остальные зеркала', domains, function () {
                    aliveMirror = '';
                });
            param('arm', 'trigger', true, 'Точное сопоставление через ARM',
                'Ищет TMDB по id MyAnimeList (arm.haglund.dev). Выключите, если сервис недоступен');
            param('hidden', 'button', '', 'Скрытые аниме',
                'Вернуть в каталог то, что скрыто долгим нажатием на карточку', undefined, showHidden);
            param('reset', 'button', '', 'Сбросить все сопоставления',
                'Карточки будут заново найдены в TMDB', undefined, function () {
                    Lampa.Storage.set(key('map'), {});
                    Lampa.Noty.show('Сопоставления сброшены');
                });
        }

        /* ------------------------------------------------------------------ *
         * Старт
         * ------------------------------------------------------------------ */

        function onFullEvent(e) {
            if (!e || e.type !== 'complite' || !e.data) return;

            onFullLoaded(e.data.movie);

            try {
                onFullRating(e);
            }
            catch (error) {
                if (window.console && console.log) console.log('Shikimori', 'rating error', error);
            }
        }

        function init() {
            if (window.__shikimori_catalog_ready) return;
            window.__shikimori_catalog_ready = true;

            Lampa.Component.add(COMPONENT, isModern() ? componentModern : componentLegacy);

            addMenu();

            try {
                addMainRow();
            }
            catch (error) {
                if (window.console && console.log) console.log('Shikimori', 'row error', error);
            }

            // Для отладки из консоли: shikimori_catalog.clean('Sousou no Frieren 2nd Season')
            window.shikimori_catalog = {
                version: VERSION,
                clean: cleanTitle,
                normalize: normalize,
                context: searchContext,
                score: score,
                progress: progressText,
                filter: function () { openFilter(applyFilter); },
                badge: badgeText,
                schedule: scheduleText,
                when: whenText,
                parseIso: parseIso,
                open: openCatalog
            };
        }

        return {
            SUB_COMPONENT: SUB_COMPONENT,
            COMPONENT: COMPONENT,
            init: init,
            addSettingsParams: addSettingsParams,
            onFullEvent: onFullEvent,
            openCard: openCard,
            showMenu: showMenu,
            openOngoing: openOngoing,
            openCatalog: openCatalog,
            openFilter: function () { openFilter(applyFilter); },
            addFilterButton: addFilterButton,
            activeFilters: activeFilters,
            currentSection: currentSection,
            sectionTitle: function () { return SECTIONS[currentSection()] || ''; },
            catalogTitle: catalogTitle,
            createPager: function (net) { return pager(net, true); },
            syncCardLink: function (card) {
                if (!card || !card.shikimori || isLinked(card)) return;
                var cached = cacheGet(card.shikimori.id);
                if (cached) linkCard(card, cached);
            },
            posterFallback: posterFallback,
            badgeText: badgeText,
            scheduleText: scheduleText,
            progressText: progressText,
            loadCalendar: loadCalendar,
            cacheGet: cacheGet,
            isLinked: isLinked
        };

    })();

    /* ------------------------------------------------------------------ *
     * Глобальная кнопка «Еще» в контекстном меню (долгое нажатие на карточку)
     * Работает во всём приложении во всех горизонтальных рядах с «Еще»
     * ------------------------------------------------------------------ */

    var GlobalMoreMenu = (function () {
        var initialized = false;
        var lastCardContext = { lineEl: null, cardEl: null, ts: 0 };
        var lastLongPressTs = 0;

        function dispatchHoverEnter(dom) {
            if (!dom) return;
            var el = dom.jquery ? dom[0] : dom;
            if (!el) return;
            try {
                var ev;
                if (typeof CustomEvent === 'function') {
                    ev = new CustomEvent('hover:enter', { bubbles: true, cancelable: true });
                } else if (document.createEvent) {
                    ev = document.createEvent('Event');
                    ev.initEvent('hover:enter', true, true);
                }
                if (ev && el.dispatchEvent) {
                    el.dispatchEvent(ev);
                    return;
                }
            } catch (e) {}
            try { $(el).trigger('hover:enter'); } catch (e2) {}
        }

        function findLineContainer(el) {
            if (!el) return null;
            var $el = el.jquery ? el : $(el);
            if (!$el.length) return null;
            if ($el.hasClass('card-more') || $el.closest('.card-more').length) return null;
            var $line = $el.closest('.items-line, .tv-home-row');
            return $line.length ? $line : null;
        }

        function isCardLike(el) {
            if (!el) return false;
            var $el = el.jquery ? el : $(el);
            if (!$el.length) return false;
            if ($el.hasClass('card-more') || $el.closest('.card-more').length) return false;
            return $el.hasClass('card') ||
                $el.hasClass('card-episode') ||
                $el.hasClass('tv-home-card') ||
                $el.hasClass('tv-home-wide') ||
                $el.hasClass('selector') && $el.closest('.items-line__body, .tv-home-row__track').length > 0;
        }

        function resolveActiveLine() {
            var $focused = $('.items-line .focus, .tv-home-row .focus').first();
            if ($focused.length && isCardLike($focused)) {
                var $fl = findLineContainer($focused);
                if ($fl && $fl.length) return $fl;
            }
            if (lastCardContext.lineEl && (Date.now() - lastCardContext.ts) < 2500) {
                var $ll = $(lastCardContext.lineEl);
                if ($ll.length && document.body && document.body.contains($ll[0])) {
                    return $ll;
                }
            }
            return null;
        }

        function getMoreHandler($line) {
            if (!$line || !$line.length) return null;

            var customMore = $line.data('tv_more_fn');
            if (typeof customMore === 'function') {
                return customMore;
            }

            var lineRef = $line.data('tv_line_ref');
            var $moreBtn = $line.find('.items-line__more, .card-more').first();

            if (lineRef) {
                var hasPages = lineRef.data && parseInt(lineRef.data.total_pages, 10) > 1;
                var hasMoreObj = !!lineRef.more;
                if (hasPages || hasMoreObj || $moreBtn.length) {
                    return function () {
                        if (typeof lineRef.emit === 'function') {
                            lineRef.emit('more', lineRef.data);
                        } else if ($moreBtn.length) {
                            dispatchHoverEnter($moreBtn[0]);
                        }
                    };
                }
            }

            if ($moreBtn.length) {
                return function () {
                    dispatchHoverEnter($moreBtn[0]);
                };
            }

            return null;
        }

        function getLineTitle($line) {
            if (!$line || !$line.length) return '';
            var title = $line.find('.items-line__title, .tv-home-row__title').first().text();
            if (title) title = String(title).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
            if (!title) {
                var lineRef = $line.data('tv_line_ref');
                if (lineRef && lineRef.data && lineRef.data.title) {
                    title = String(lineRef.data.title);
                }
            }
            return title || '';
        }

        function injectMoreItem(selectObj) {
            if (!selectObj || !Array.isArray(selectObj.items) || !selectObj.items.length) return;
            if (selectObj.__tv_skip_more) return;

            for (var i = 0; i < selectObj.items.length; i++) {
                if (selectObj.items[i] && selectObj.items[i].__tv_more_action) return;
            }

            var $line = resolveActiveLine();
            if (!$line || !$line.length) return;

            var invokeMore = getMoreHandler($line);
            if (typeof invokeMore !== 'function') return;

            var moreTitle = (Lampa.Lang && Lampa.Lang.translate('more')) || t('tv_home_more_action');
            var lineTitle = getLineTitle($line);

            var moreAction = {
                title: moreTitle,
                subtitle: lineTitle || t('tv_home_more_all'),
                __tv_more_action: true,
                onSelect: function () {
                    setTimeout(function () {
                        try {
                            invokeMore();
                        } catch (err) {
                            if (window.console && console.error) console.error('[TV More]', err);
                        }
                    }, 35);
                }
            };

            selectObj.items.unshift(moreAction);
        }

        function isContextMenuForSearch(selectObj) {
            if (!selectObj || !Array.isArray(selectObj.items) || !selectObj.items.length) return false;
            if (selectObj.__tv_skip_search) return false;
            if (!Lampa.Search || typeof Lampa.Search.open !== 'function') return false;

            try {
                if ($('body').hasClass('search--open')) return false;
            } catch (e) {}

            try {
                if (Lampa.Player && typeof Lampa.Player.opened === 'function' && Lampa.Player.opened()) return false;
            } catch (e2) {}

            var ctrlName = '';
            try {
                var en = Lampa.Controller && typeof Lampa.Controller.enabled === 'function' ? Lampa.Controller.enabled() : null;
                ctrlName = en && en.name ? String(en.name) : '';
            } catch (e3) {}

            if (ctrlName === 'settings' || ctrlName === 'settings_component' || ctrlName === 'modal' || ctrlName === 'search' || ctrlName === 'player') {
                return false;
            }

            for (var i = 0; i < selectObj.items.length; i++) {
                if (selectObj.items[i] && selectObj.items[i].__tv_search_action) return false;
            }

            if ((Date.now() - lastLongPressTs) <= 1000) return true;

            var actionTitle = (Lampa.Lang && typeof Lampa.Lang.translate === 'function')
                ? String(Lampa.Lang.translate('title_action') || '')
                : '';
            if (actionTitle && selectObj.title && String(selectObj.title) === actionTitle) return true;

            return false;
        }

        function injectSearchItem(selectObj) {
            if (!isContextMenuForSearch(selectObj)) return;

            var prevCtrl = '';
            try {
                var en = Lampa.Controller && typeof Lampa.Controller.enabled === 'function' ? Lampa.Controller.enabled() : null;
                if (en && en.name && en.name !== 'select' && en.name !== 'search') prevCtrl = en.name;
            } catch (e) {}

            var searchTitle = (Lampa.Lang && Lampa.Lang.translate('search')) || t('tv_search_open_action');
            var searchAction = {
                title: searchTitle,
                subtitle: t('tv_search_open_sub'),
                __tv_search_action: true,
                onSelect: function () {
                    setTimeout(function () {
                        try {
                            if (Lampa.Search && typeof Lampa.Search.open === 'function') {
                                if (prevCtrl && prevCtrl !== 'content') {
                                    Lampa.Search.open({
                                        onBack: function () {
                                            Lampa.Controller.toggle(prevCtrl);
                                        }
                                    });
                                } else {
                                    Lampa.Search.open();
                                }
                            }
                        } catch (err) {
                            if (window.console && console.error) console.error('[TV Search]', err);
                        }
                    }, 35);
                }
            };

            var insertAt = 0;
            while (insertAt < selectObj.items.length &&
                selectObj.items[insertAt] &&
                (selectObj.items[insertAt].__tv_more_action || selectObj.items[insertAt].__tv_mark_watched_action)) {
                insertAt++;
            }
            selectObj.items.splice(insertAt, 0, searchAction);
        }

        function onSelectPreshow(selectObj) {
            injectMoreItem(selectObj);
            injectSearchItem(selectObj);
        }

        function recordLongPressTarget(target) {
            lastLongPressTs = Date.now();
            if (!target) return;
            var $line = findLineContainer(target);
            if ($line && $line.length && isCardLike(target)) {
                lastCardContext = { lineEl: $line[0], cardEl: target, ts: lastLongPressTs };
            }
        }

        function init() {
            if (initialized) return;
            initialized = true;

            if (Lampa.Listener && typeof Lampa.Listener.follow === 'function') {
                Lampa.Listener.follow('line', function (e) {
                    try {
                        if (e && e.line && e.line.html) {
                            $(e.line.html).data('tv_line_ref', e.line);
                        }
                    } catch (err) {}
                });
            }

            try {
                document.addEventListener('hover:long', function (ev) {
                    recordLongPressTarget(ev && ev.target ? ev.target : null);
                }, true);

                document.addEventListener('contextmenu', function (ev) {
                    recordLongPressTarget(ev && ev.target ? ev.target : null);
                }, true);

                document.addEventListener('hover:focus', function (ev) {
                    var target = ev && ev.target ? ev.target : null;
                    if (!target) return;
                    var $line = findLineContainer(target);
                    if ($line && $line.length && isCardLike(target)) {
                        lastCardContext = { lineEl: $line[0], cardEl: target, ts: Date.now() };
                    }
                }, true);
            } catch (e) {}

            try {
                $(document).on('hover:long contextmenu', function (ev) {
                    recordLongPressTarget(ev && ev.target ? ev.target : null);
                });
            } catch (e2) {}

            if (Lampa.Select && Lampa.Select.listener && typeof Lampa.Select.listener.follow === 'function') {
                Lampa.Select.listener.follow('preshow', function (e) {
                    try {
                        if (e && e.active) onSelectPreshow(e.active);
                    } catch (err) {}
                });
            } else if (Lampa.Select && typeof Lampa.Select.show === 'function' && !Lampa.Select.__tv_more_wrapped) {
                Lampa.Select.__tv_more_wrapped = true;
                var origShow = Lampa.Select.show;
                Lampa.Select.show = function (params) {
                    try { onSelectPreshow(params); } catch (err) {}
                    return origShow.apply(this, arguments);
                };
            }
        }

        return {
            init: init,
            injectMoreItem: injectMoreItem,
            injectSearchItem: injectSearchItem,
            recordLongPressTarget: recordLongPressTarget,
            dispatchHoverEnter: dispatchHoverEnter
        };
    })();

    /* ------------------------------------------------------------------ *
     * IMDb-рейтинги карточек (кэш 7 дней + приоритет IMDb) и жанры TMDB
     * ------------------------------------------------------------------ */

    var ImdbCardRatings = (function () {
        var CACHE_KEY = 'tv_imdb_rating_cache';
        var CACHE_TTL = 7 * 24 * 60 * 60 * 1000;
        var CACHE_MAX = 300;
        var memCache = null;

        var GENRES_RU = {
            28: 'Боевик', 12: 'Приключения', 16: 'Мультфильм', 35: 'Комедия',
            80: 'Криминал', 99: 'Документальный', 18: 'Драма', 10751: 'Семейный',
            14: 'Фэнтези', 36: 'История', 27: 'Ужасы', 10402: 'Музыка',
            9648: 'Детектив', 10749: 'Мелодрама', 878: 'Фантастика', 10770: 'ТВ фильм',
            53: 'Триллер', 10752: 'Военный', 37: 'Вестерн',
            10759: 'Боевик и приключения', 10762: 'Детский', 10763: 'Новости',
            10764: 'Реалити', 10765: 'Фантастика', 10766: 'Мелодрама',
            10767: 'Ток-шоу', 10768: 'Военный'
        };

        var GENRES_EN = {
            28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy',
            80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family',
            14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music',
            9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 10770: 'TV Movie',
            53: 'Thriller', 10752: 'War', 37: 'Western',
            10759: 'Action & Adventure', 10762: 'Kids', 10763: 'News',
            10764: 'Reality', 10765: 'Sci-Fi & Fantasy', 10766: 'Soap',
            10767: 'Talk', 10768: 'War & Politics'
        };

        function loadCache() {
            if (memCache) return memCache;
            var stored = null;
            try { stored = Lampa.Storage.get(CACHE_KEY, null); } catch (e) {}
            memCache = (stored && typeof stored === 'object' && !Array.isArray(stored)) ? stored : {};
            return memCache;
        }

        function saveCache(store) {
            var now = Date.now();
            var keys = Object.keys(store);
            var valid = [];
            for (var i = 0; i < keys.length; i++) {
                var k = keys[i];
                var e = store[k];
                if (!e || !e.ts || (now - e.ts) > CACHE_TTL) delete store[k];
                else valid.push(k);
            }
            if (valid.length > CACHE_MAX) {
                valid.sort(function (a, b) { return (store[a].ts || 0) - (store[b].ts || 0); });
                var over = valid.length - CACHE_MAX;
                for (var r = 0; r < over; r++) delete store[valid[r]];
            }
            memCache = store;
            try { Lampa.Storage.set(CACHE_KEY, store); } catch (e) {}
        }

        function cardKey(card) {
            if (!card || !card.id) return '';
            return (isSerialMovie(card) ? 'tv_' : 'mv_') + card.id;
        }

        function formatScore(val) {
            var n = parseFloat(val);
            if (!n || isNaN(n) || n <= 0) return '';
            return n >= 10 ? '10' : n.toFixed(1);
        }

        function remember(card, score) {
            var k = cardKey(card);
            var sc = formatScore(score);
            if (!k || !sc) return;
            var store = loadCache();
            if (store[k] && store[k].s === sc && (Date.now() - (store[k].ts || 0)) < 24 * 60 * 60 * 1000) return;
            store[k] = { s: sc, ts: Date.now() };
            saveCache(store);
        }

        function readExternalRatingPluginCache(card) {
            if (!card || !card.id) return '';
            try {
                var ext = Lampa.Storage.cache('kp_rating', 500, {});
                if (ext && ext[card.id] && ext[card.id].imdb) {
                    var f = formatScore(ext[card.id].imdb);
                    if (f) return f;
                }
            } catch (e) {}
            try {
                var favCard = Lampa.Favorite && typeof Lampa.Favorite.find === 'function' ? Lampa.Favorite.find({ id: card.id }) : null;
                if (favCard && favCard.imdb_rating) {
                    var ff = formatScore(favCard.imdb_rating);
                    if (ff) return ff;
                }
            } catch (e2) {}
            return '';
        }

        function getRating(card) {
            if (!card) return { score: '', source: '' };

            if (card.imdb_rating) {
                var direct = formatScore(card.imdb_rating);
                if (direct) {
                    remember(card, direct);
                    return { score: direct, source: 'IMDb' };
                }
            }

            var k = cardKey(card);
            var store = loadCache();
            if (k && store[k] && store[k].s && (Date.now() - (store[k].ts || 0)) <= CACHE_TTL) {
                return { score: store[k].s, source: 'IMDb' };
            }

            var ext = readExternalRatingPluginCache(card);
            if (ext) {
                remember(card, ext);
                return { score: ext, source: 'IMDb' };
            }

            if (card.vote_average) {
                var tmdb = formatScore(card.vote_average);
                if (tmdb) return { score: tmdb, source: 'TMDB' };
            }

            return { score: '', source: '' };
        }

        function getCardGenres(card, maxCount) {
            var out = [];
            if (!card) return out;
            var limit = maxCount || 3;
            var lang = getTmdbLang();
            var map = (lang === 'en') ? GENRES_EN : GENRES_RU;

            if (Array.isArray(card.genres) && card.genres.length) {
                for (var i = 0; i < card.genres.length && out.length < limit; i++) {
                    var g = card.genres[i];
                    var name = g && g.name ? String(g.name) : (typeof g === 'string' ? g : '');
                    if (name) {
                        name = name.charAt(0).toUpperCase() + name.slice(1);
                        out.push(name);
                    }
                }
            } else if (Array.isArray(card.genre_ids) && card.genre_ids.length) {
                for (var j = 0; j < card.genre_ids.length && out.length < limit; j++) {
                    var gid = card.genre_ids[j];
                    if (map[gid]) out.push(map[gid]);
                }
            }
            return out;
        }

        return {
            remember: remember,
            getRating: getRating,
            getCardGenres: getCardGenres,
            formatScore: formatScore
        };
    })();

    /* ------------------------------------------------------------------ *
     * «Продолжить просмотр» (фильтр <= 80% + скрытие по «Просмотрено»)
     * ------------------------------------------------------------------ */

    var ContinueWatching = (function () {
        var HIDDEN_KEY = 'tv_home_watched_hidden';
        var HIDDEN_MAX = 250;
        var MAX_PERCENT = 80;

        function loadHidden() {
            var stored = null;
            try { stored = Lampa.Storage.get(HIDDEN_KEY, null); } catch (e) {}
            return (stored && typeof stored === 'object' && !Array.isArray(stored)) ? stored : {};
        }

        function saveHidden(map) {
            var keys = Object.keys(map);
            if (keys.length > HIDDEN_MAX) {
                keys.sort(function (a, b) {
                    return ((map[a] && map[a].ts) || 0) - ((map[b] && map[b].ts) || 0);
                });
                var over = keys.length - HIDDEN_MAX;
                for (var i = 0; i < over; i++) delete map[keys[i]];
            }
            try { Lampa.Storage.set(HIDDEN_KEY, map); } catch (e) {}
        }

        function isHiddenEntry(hiddenMap, cardId, sig, updatedTs) {
            var entry = hiddenMap[String(cardId)];
            if (!entry) return false;
            if (entry.sig !== sig) return false;
            if (updatedTs && entry.ts && updatedTs > entry.ts + 2000) return false;
            return true;
        }

        function makeEpisodeHash(card, season, episode) {
            var orig = card.original_name || card.original_title || card.name || card.title || '';
            return Lampa.Utils.hash([season, season > 10 ? ':' : '', episode, orig].join(''));
        }

        function formatRemainingTime(timeSec, durSec) {
            var tSec = parseFloat(timeSec) || 0;
            var dSec = parseFloat(durSec) || 0;
            if (dSec <= 0 || dSec <= tSec) return '';
            var leftMin = Math.max(1, Math.round((dSec - tSec) / 60));
            var h = Math.floor(leftMin / 60);
            var m = leftMin % 60;
            var lang = getTmdbLang();
            var hWord = (lang === 'en') ? 'h' : ((lang === 'uk') ? 'год' : 'ч');
            var mWord = (lang === 'en') ? 'm' : ((lang === 'uk') ? 'хв' : 'мин');
            if (h > 0 && m > 0) return t('tv_home_remaining') + ' ' + h + ' ' + hWord + ' ' + m + ' ' + mWord;
            if (h > 0) return t('tv_home_remaining') + ' ' + h + ' ' + hWord;
            return t('tv_home_remaining') + ' ' + m + ' ' + mWord;
        }

        function findBestSeriesEpisode(card) {
            var best = null;
            var checked = {};

            function consider(s, e, tl, stillPath) {
                if (!s || !e || !tl) return;
                var pct = parseFloat(tl.percent) || 0;
                if (pct <= 0) return;
                var upd = parseFloat(tl.updated) || 0;
                var score = upd > 0 ? upd : (s * 10000 + e);
                if (!best || score > best._score) {
                    best = {
                        season: s,
                        episode: e,
                        percent: Math.min(100, Math.round(pct)),
                        time: parseFloat(tl.time) || 0,
                        duration: parseFloat(tl.duration) || 0,
                        updated: upd,
                        still_path: stillPath || '',
                        hash: makeEpisodeHash(card, s, e),
                        _score: score
                    };
                }
            }

            function checkSE(s, e, stillPath) {
                var key = s + ':' + e;
                if (checked[key]) return;
                checked[key] = true;
                var tl = getEpisodeTimeline(card, s, e);
                if (tl && tl.percent > 0) {
                    consider(s, e, tl, stillPath);
                }
            }

            // 1. Проверяем последний сохранённый выбор Filmix (если есть)
            try {
                if (typeof Filmix !== 'undefined' && Filmix && typeof Filmix.getChoice === 'function') {
                    var choice = Filmix.getChoice(card);
                    if (choice && choice.season && choice.episode) {
                        var cs = parseInt(choice.season, 10);
                        var ce = parseInt(choice.episode, 10);
                        if (cs > 0 && ce > 0) {
                            checkSE(cs, ce, '');
                            if (ce > 1) checkSE(cs, ce - 1, '');
                            checkSE(cs, ce + 1, '');
                        }
                    }
                }
            } catch (e1) {}

            // 2. Проверяем эпизоды из Lampa.TimeTable (если есть)
            try {
                if (Lampa.TimeTable && typeof Lampa.TimeTable.get === 'function') {
                    var tt = Lampa.TimeTable.get(card);
                    if (Array.isArray(tt)) {
                        for (var i = 0; i < tt.length; i++) {
                            var ep = tt[i];
                            if (ep && ep.season_number && ep.episode_number) {
                                checkSE(ep.season_number, ep.episode_number, ep.still_path || '');
                            }
                        }
                    }
                }
            } catch (e2) {}

            // 3. Проверяем встроенный Lampa.Timeline.watched (1-й сезон)
            try {
                if (Lampa.Timeline && typeof Lampa.Timeline.watched === 'function') {
                    var wList = Lampa.Timeline.watched(card, true);
                    if (Array.isArray(wList)) {
                        for (var w = 0; w < wList.length; w++) {
                            var entry = wList[w];
                            if (entry && entry.ep && entry.view && entry.view.percent > 0) {
                                consider(1, entry.ep, entry.view, '');
                            }
                        }
                    }
                }
            } catch (e3) {}

            // 4. Быстрый ограниченный проход по сезонам (если ещё не найдено или сезонов > 1)
            var maxSeasons = Math.min(parseInt(card.number_of_seasons, 10) || 4, 10);
            var maxEps = 24;
            for (var s = 1; s <= maxSeasons; s++) {
                var misses = 0;
                for (var e = 1; e <= maxEps; e++) {
                    var k = s + ':' + e;
                    if (checked[k]) continue;
                    checked[k] = true;
                    var tl = getEpisodeTimeline(card, s, e);
                    if (tl && tl.percent > 0) {
                        consider(s, e, tl, '');
                        misses = 0;
                    } else {
                        misses++;
                        if (misses >= 6 && e > 6) break;
                    }
                }
            }

            return best;
        }

        function inspectMovieProgress(card) {
            var hash = makeMovieTimelineHash(card);
            var tl = null;
            try {
                if (Lampa.Timeline && typeof Lampa.Timeline.view === 'function') {
                    tl = Lampa.Timeline.view(hash);
                }
            } catch (e) {}

            if ((!tl || !tl.percent) && Lampa.Timeline && typeof Lampa.Timeline.watched === 'function') {
                try {
                    var w = Lampa.Timeline.watched(card, true);
                    if (w && typeof w === 'object' && w.percent > 0) tl = w;
                } catch (e2) {}
            }

            if (!tl) return null;
            var pct = parseFloat(tl.percent) || 0;
            if (pct <= 0) return null;

            return {
                percent: Math.min(100, Math.round(pct)),
                time: parseFloat(tl.time) || 0,
                duration: parseFloat(tl.duration) || 0,
                updated: parseFloat(tl.updated) || 0,
                hash: hash
            };
        }

        function matchesMediaFilter(card, mediaFilter) {
            if (!mediaFilter || mediaFilter === 'all') return true;
            var serial = isSerialMovie(card);
            var anime = isAnimeMovie(card);
            if (mediaFilter === 'movie') return !serial;
            if (mediaFilter === 'anime') return anime;
            if (mediaFilter === 'tv') return serial && !anime;
            return true;
        }

        function collectItems(mediaFilter) {
            var out = [];
            if (!Lampa.Favorite || typeof Lampa.Favorite.get !== 'function') return out;

            var history = Lampa.Favorite.get({ type: 'history' }) || [];
            var continued = Lampa.Favorite.get({ type: 'continued' }) || [];
            var viewed = Lampa.Favorite.get({ type: 'viewed' }) || [];
            var thrown = Lampa.Favorite.get({ type: 'thrown' }) || [];
            var hiddenMap = loadHidden();

            var excludedIds = {};
            var idx;
            for (idx = 0; idx < viewed.length; idx++) {
                if (viewed[idx] && viewed[idx].id) excludedIds[String(viewed[idx].id)] = true;
            }
            for (idx = 0; idx < thrown.length; idx++) {
                if (thrown[idx] && thrown[idx].id) excludedIds[String(thrown[idx].id)] = true;
            }

            var merged = [];
            var seenIds = {};
            for (idx = 0; idx < history.length; idx++) {
                var hc = history[idx];
                if (hc && hc.id && !seenIds[String(hc.id)]) {
                    seenIds[String(hc.id)] = true;
                    merged.push(hc);
                }
            }
            for (idx = 0; idx < continued.length; idx++) {
                var cc = continued[idx];
                if (cc && cc.id && !seenIds[String(cc.id)]) {
                    seenIds[String(cc.id)] = true;
                    merged.push(cc);
                }
            }

            for (idx = 0; idx < merged.length && out.length < 20; idx++) {
                var card = merged[idx];
                if (!card || !card.id) continue;
                if (excludedIds[String(card.id)]) continue;
                if (!matchesMediaFilter(card, mediaFilter)) continue;

                var serial = isSerialMovie(card);
                if (serial) {
                    var ep = findBestSeriesEpisode(card);
                    if (!ep || ep.percent <= 0 || ep.percent > MAX_PERCENT) continue;
                    var epSig = 's' + ep.season + 'e' + ep.episode;
                    if (isHiddenEntry(hiddenMap, card.id, epSig, ep.updated)) continue;

                    var remEp = formatRemainingTime(ep.time, ep.duration);
                    var subEp = t('tv_home_season_word') + ' ' + ep.season + ', ' + t('tv_home_episode_word') + ' ' + ep.episode;
                    if (remEp) subEp += ' • ' + remEp;
                    else subEp += ' • ' + ep.percent + '%';

                    out.push({
                        card: card,
                        isSerial: true,
                        season: ep.season,
                        episode: ep.episode,
                        percent: ep.percent,
                        time: ep.time,
                        duration: ep.duration,
                        hash: ep.hash,
                        sig: epSig,
                        badge: 'S' + ep.season + ' • E' + ep.episode,
                        subtitle: subEp,
                        still_path: ep.still_path || ''
                    });
                } else {
                    var mv = inspectMovieProgress(card);
                    if (!mv || mv.percent <= 0 || mv.percent > MAX_PERCENT) continue;
                    var mvSig = 'movie';
                    if (isHiddenEntry(hiddenMap, card.id, mvSig, mv.updated)) continue;

                    var remMv = formatRemainingTime(mv.time, mv.duration);
                    var subMv = remMv || (t('tv_home_watched_pct') + ' ' + mv.percent + '%');
                    var qual = card.release_quality ? String(card.release_quality).toUpperCase() : '';

                    out.push({
                        card: card,
                        isSerial: false,
                        season: 0,
                        episode: 0,
                        percent: mv.percent,
                        time: mv.time,
                        duration: mv.duration,
                        hash: mv.hash,
                        sig: mvSig,
                        badge: qual,
                        subtitle: subMv,
                        still_path: ''
                    });
                }
            }

            return out;
        }

        function markAsWatched(item) {
            if (!item || !item.card || !item.card.id) return;

            // 1. Обновляем Lampa.Timeline до 100%
            try {
                if (Lampa.Timeline && typeof Lampa.Timeline.update === 'function' && item.hash) {
                    var dur = item.duration > 0 ? item.duration : 100;
                    Lampa.Timeline.update({
                        hash: item.hash,
                        percent: 100,
                        time: dur,
                        duration: dur,
                        profile: 0
                    });
                }
            } catch (e) {}

            // 2. Сохраняем в локальный список скрытых просмотренных для надёжного скрытия
            var hiddenMap = loadHidden();
            hiddenMap[String(item.card.id)] = {
                sig: item.sig || (item.isSerial ? ('s' + item.season + 'e' + item.episode) : 'movie'),
                ts: Date.now()
            };
            saveHidden(hiddenMap);
        }

        function formatCountSubtitle(count) {
            var n = Math.abs(parseInt(count, 10) || 0);
            var lang = getTmdbLang();
            if (lang === 'en') return n + (n === 1 ? ' title' : ' titles');
            if (lang === 'uk') {
                var m10u = n % 10;
                var m100u = n % 100;
                if (m10u === 1 && m100u !== 11) return n + ' фільм або серіал';
                return n + ' фільмів і серіалів';
            }
            var m10 = n % 10;
            var m100 = n % 100;
            if (m10 === 1 && m100 !== 11) return n + ' фильм или сериал';
            return n + ' фильмов и сериалов';
        }

        return {
            MAX_PERCENT: MAX_PERCENT,
            collectItems: collectItems,
            markAsWatched: markAsWatched,
            formatCountSubtitle: formatCountSubtitle
        };
    })();

    /* ------------------------------------------------------------------ *
     * Настройки главного экрана: порядок и скрытие блоков (HomeSections)
     * ------------------------------------------------------------------ */

    var HomeSections = (function () {
        var HS_PREFIX = 'tv_home_';
        var SUB_COMPONENT = 'tv_plugin_home';
        var KNOWN_KEY = 'tv_home_known_blocks';

        var BASE_BLOCKS = [
            { id: 'now_watch', langKey: 'tv_home_block_now_watch', fallback: 'Сейчас смотрят' },
            { id: 'continue_watching', langKey: 'tv_home_continue_title', fallback: 'Продолжить просмотр' },
            { id: 'new_episodes', langKey: 'tv_home_new_episodes_title', fallback: 'Новые серии' },
            { id: 'upcoming_episodes', langKey: 'tv_home_block_upcoming_episodes', fallback: 'Ближайшие выходы эпизодов' },
            { id: 'shikimori_ongoing', langKey: 'tv_home_block_shikimori_ongoing', fallback: 'Онгоинги Shikimori' },
            { id: 'shots', langKey: 'tv_home_block_shots', fallback: 'Shots' },
            { id: 'latest', langKey: 'tv_home_block_latest', fallback: 'Новинки' },
            { id: 'fire', langKey: 'tv_home_block_fire', fallback: 'В огне' },
            { id: 'high_quality', langKey: 'tv_home_block_high_quality', fallback: 'В высоком качестве' },
            { id: 'top_movies', langKey: 'tv_home_block_top_movies', fallback: 'Топ 100 — Фильмы' },
            { id: 'top_tv', langKey: 'tv_home_block_top_tv', fallback: 'Топ 100 — Сериалы' },
            { id: 'trend_day', langKey: 'tv_home_block_trend_day', fallback: 'В тренде за день' },
            { id: 'trend_week', langKey: 'tv_home_block_trend_week', fallback: 'В тренде за неделю' },
            { id: 'upcoming', langKey: 'tv_home_block_upcoming', fallback: 'Скоро на экранах' },
            { id: 'popular_movie', langKey: 'tv_home_block_popular_movie', fallback: 'Популярные фильмы' },
            { id: 'popular_tv', langKey: 'tv_home_block_popular_tv', fallback: 'Популярные сериалы' }
        ];

        var BASE_BY_ID = {};
        for (var i = 0; i < BASE_BLOCKS.length; i++) {
            BASE_BY_ID[BASE_BLOCKS[i].id] = BASE_BLOCKS[i];
        }

        function hsBool(key, def) {
            var val = Lampa.Storage.get(HS_PREFIX + key, def);
            if (val === true || val === 'true') return true;
            if (val === false || val === 'false') return false;
            return !!def;
        }

        function isHomeEnabled() {
            return hsBool('enabled', true);
        }

        function isHeroCarouselEnabled() {
            return hsBool('hero_carousel', true);
        }

        function getCardSize() {
            var val = String(Lampa.Storage.get(HS_PREFIX + 'card_size', 'default') || 'default');
            if (val === 'small' || val === 'default' || val === 'large' || val === 'xlarge') return val;
            return 'default';
        }

        function getRowsMode() {
            var val = String(Lampa.Storage.get(HS_PREFIX + 'rows_mode', 'standard') || 'standard');
            return val === 'extended' ? 'extended' : 'standard';
        }

        function isExtendedRowsMode() {
            return getRowsMode() === 'extended';
        }

        function applyCardSizeClass($target) {
            var size = getCardSize();
            var $body = $('body');
            if ($body && $body.length) {
                $body.toggleClass('tv-u-cards-on', isHomeEnabled());
                $body.removeClass('tv-size-small tv-size-default tv-size-large tv-size-xlarge')
                    .addClass('tv-size-' + size);
            }
            var $els = $target && $target.length ? $target : $('.tv-home');
            if (!$els || !$els.length) return;
            $els.removeClass('tv-home--size-small tv-home--size-default tv-home--size-large tv-home--size-xlarge')
                .addClass('tv-home--size-' + size);
            $els.each(function () {
                var fn = $(this).data('tv_shiki_reflow');
                if (typeof fn === 'function') fn(true);
            });
        }

        function isBlockEnabled(blockId) {
            return hsBool('show_' + blockId, true);
        }

        function isObsoleteDynamicTitle(title) {
            var n = normalizeStr(title);
            if (!n) return false;
            if (isNativeContinueRow({ title: title })) return true;
            if (n.indexOf('shikimori') >= 0) return true;
            if (n === 'shots') return true;
            var upTitle = normalizeStr(Lampa.Lang && Lampa.Lang.translate('title_upcoming_episodes'));
            if (n === upTitle || n === 'ближайшие выходы эпизодов' || n === 'найближчі виходи епізодів' || n === 'upcoming episodes') {
                return true;
            }
            return false;
        }

        function loadKnownDynamic() {
            var stored = null;
            try { stored = Lampa.Storage.get(KNOWN_KEY, null); } catch (e) {}
            var map = (stored && typeof stored === 'object' && !Array.isArray(stored)) ? stored : {};
            var keys = Object.keys(map);
            var changed = false;
            for (var i = 0; i < keys.length; i++) {
                var k = keys[i];
                if (BASE_BY_ID[k] || isObsoleteDynamicTitle(map[k])) {
                    delete map[k];
                    changed = true;
                }
            }
            if (changed) saveKnownDynamic(map);
            return map;
        }

        function saveKnownDynamic(map) {
            try { Lampa.Storage.set(KNOWN_KEY, map); } catch (e) {}
        }

        function registerDiscoveredBlock(blockId, title) {
            if (!blockId || BASE_BY_ID[blockId]) return;
            var map = loadKnownDynamic();
            if (map[blockId] === title) return;
            map[blockId] = title || blockId;
            saveKnownDynamic(map);
        }

        function getAllKnownBlocks() {
            var list = [];
            var seen = {};
            var idx;
            for (idx = 0; idx < BASE_BLOCKS.length; idx++) {
                list.push({
                    id: BASE_BLOCKS[idx].id,
                    title: t(BASE_BLOCKS[idx].langKey, BASE_BLOCKS[idx].fallback)
                });
                seen[BASE_BLOCKS[idx].id] = true;
            }
            var dyn = loadKnownDynamic();
            var keys = Object.keys(dyn);
            for (idx = 0; idx < keys.length; idx++) {
                var k = keys[idx];
                if (!seen[k]) {
                    seen[k] = true;
                    list.push({ id: k, title: dyn[k] || k });
                }
            }
            return list;
        }

        function getBlockTitle(blockId) {
            if (BASE_BY_ID[blockId]) {
                return t(BASE_BY_ID[blockId].langKey, BASE_BY_ID[blockId].fallback);
            }
            var dyn = loadKnownDynamic();
            return dyn[blockId] || blockId;
        }

        function getOrder() {
            var all = getAllKnownBlocks();
            var allById = {};
            var idx;
            for (idx = 0; idx < all.length; idx++) allById[all[idx].id] = true;

            var raw = Lampa.Storage.get(HS_PREFIX + 'order', '');
            var parsed = [];
            if (Array.isArray(raw)) parsed = raw;
            else if (raw && typeof raw === 'string') parsed = raw.split(',');

            var result = [];
            var seen = {};
            for (idx = 0; idx < parsed.length; idx++) {
                var id = String(parsed[idx]).replace(/^\s+|\s+$/g, '');
                if (id && allById[id] && !seen[id]) {
                    seen[id] = true;
                    result.push(id);
                }
            }
            for (idx = 0; idx < all.length; idx++) {
                var bid = all[idx].id;
                if (!seen[bid]) {
                    seen[bid] = true;
                    result.push(bid);
                }
            }
            return result;
        }

        function saveOrder(orderIds) {
            Lampa.Storage.set(HS_PREFIX + 'order', orderIds.join(','));
            markHomeSettingsDirty();
        }

        function getRankMap() {
            var order = getOrder();
            var rank = {};
            for (var r = 0; r < order.length; r++) rank[order[r]] = r;
            return rank;
        }

        function normalizeStr(str) {
            return String(str || '').toLowerCase().replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
        }

        function isNativeContinueRow(rowData) {
            if (!rowData) return false;
            if (rowData.name === 'continue_watch' || rowData.name === 'timetable_recently') return true;
            var title = normalizeStr(rowData.title);
            var contTitle = normalizeStr(Lampa.Lang && Lampa.Lang.translate('title_continue'));
            var watchedTitle = normalizeStr(Lampa.Lang && Lampa.Lang.translate('title_watched'));
            var recentEpTitle = normalizeStr(Lampa.Lang && Lampa.Lang.translate('title_recent_episodes'));
            if (title && (
                title === contTitle ||
                title === watchedTitle ||
                title === recentEpTitle ||
                title === 'продолжить просмотр' ||
                title === 'продовжити перегляд' ||
                title === 'continue watching' ||
                title === 'недавние выходы эпизодов' ||
                title === 'нещодавні виходи епізодів' ||
                title === 'recent episodes'
            )) {
                return true;
            }
            return false;
        }

        function identifyApiRowBlockId(rowData) {
            if (!rowData) return '';
            var title = normalizeStr(rowData.title);
            var url = normalizeStr(rowData.url);

            function matchLang(key) {
                var val = Lampa.Lang ? normalizeStr(Lampa.Lang.translate(key)) : '';
                return val && title === val;
            }

            if (title === 'shots' || (Array.isArray(rowData.results) && rowData.results[0] && rowData.results[0].screen && rowData.results[0].card_title)) {
                return 'shots';
            }
            if (title.indexOf('shikimori') >= 0 || (Array.isArray(rowData.results) && rowData.results[0] && rowData.results[0].shikimori)) {
                return 'shikimori_ongoing';
            }
            if (matchLang('title_upcoming_episodes') || title === 'ближайшие выходы эпизодов' || title === 'найближчі виходи епізодів' || title === 'upcoming episodes') {
                return 'upcoming_episodes';
            }
            if (matchLang('title_now_watch') || url.indexOf('now_playing') >= 0) return 'now_watch';
            if (matchLang('title_latest') || url.indexOf('sort=latest') >= 0 && url.indexOf('uhd=true') < 0) return 'latest';
            if (matchLang('title_fire') || url.indexOf('top/fire') >= 0) return 'fire';
            if (matchLang('title_in_high_quality') || url.indexOf('uhd=true') >= 0) return 'high_quality';
            if (url.indexOf('top/hundred/movie') >= 0 || (title.indexOf('100') >= 0 && title.indexOf('фильм') >= 0)) return 'top_movies';
            if (url.indexOf('top/hundred/tv') >= 0 || (title.indexOf('100') >= 0 && title.indexOf('сериал') >= 0)) return 'top_tv';
            if (matchLang('title_trend_day') || url.indexOf('trending/movie/day') >= 0) return 'trend_day';
            if (matchLang('title_trend_week') || url.indexOf('trending/movie/week') >= 0) return 'trend_week';
            if (matchLang('title_upcoming') || url.indexOf('movie/upcoming') >= 0) return 'upcoming';
            if (matchLang('title_popular_movie') || url.indexOf('movie/popular') >= 0) return 'popular_movie';
            if (matchLang('title_popular_tv') || url.indexOf('trending/tv/week') >= 0 || url.indexOf('tv/popular') >= 0) return 'popular_tv';

            var slugSrc = title || url || 'row';
            var id = 'dyn_' + Lampa.Utils.hash(slugSrc);
            registerDiscoveredBlock(id, rowData.title || id);
            return id;
        }

        function moveInOrder(fromIndex, toIndex) {
            var order = getOrder();
            if (fromIndex < 0 || fromIndex >= order.length) return order;
            if (toIndex < 0 || toIndex >= order.length) return order;
            if (fromIndex === toIndex) return order;
            var moved = order.splice(fromIndex, 1)[0];
            order.splice(toIndex, 0, moved);
            saveOrder(order);
            return order;
        }

        function refreshSubsectionView(backIndex) {
            Lampa.Settings.create(SUB_COMPONENT, {
                onBack: function () {
                    Lampa.Settings.create(PLUGIN_ID, { last_index: backIndex });
                    $('.settings__title').text(t('tv_settings_title'));
                }
            });
            $('.settings__title').text(t('tv_home_title'));
        }

        function rebuildDynamicSettingsParams(backIndex) {
            try {
                if (Lampa.SettingsApi && typeof Lampa.SettingsApi.removeParams === 'function') {
                    Lampa.SettingsApi.removeParams(SUB_COMPONENT);
                }
            } catch (e) {}
            addSettingsParams(backIndex);
        }

        function openOrderEditor(backIndex) {
            var pickedIndex = -1;
            var activeIndex = 0;
            var modalBody = $('<div class="cs-order-editor"></div>');
            var hintEl = $('<div class="cs-order-hint"></div>');
            var listEl = $('<div class="cs-order-list"></div>');
            modalBody.append(hintEl).append(listEl);

            var modalOpen = false;
            var scrollBox = null;

            function syncFocusAndScroll(targetEl) {
                if (!targetEl) return;
                Lampa.Controller.collectionFocus(targetEl, modalBody);
                if (scrollBox && typeof scrollBox.update === 'function') {
                    scrollBox.update($(targetEl), true);
                }
            }

            function renderList() {
                var order = getOrder();
                if (activeIndex < 0) activeIndex = 0;
                if (activeIndex >= order.length) activeIndex = order.length - 1;

                hintEl.text(pickedIndex >= 0 ? t('tv_home_order_move_hint') : t('tv_home_order_pick_hint'));
                listEl.empty();

                var items = [];
                for (var idx = 0; idx < order.length; idx++) {
                    (function (i, bid) {
                        var enabled = isBlockEnabled(bid);
                        var isPicked = (i === pickedIndex);
                        var row = $('<div class="cs-order-item selector"></div>');
                        if (!enabled) row.addClass('is-hidden-sec');
                        if (isPicked) row.addClass('is-picked');

                        var arrows = isPicked ? '<span class="cs-order-arrows">▲▼</span>' : '';
                        var stateBadge = !enabled ? '<span class="cs-order-badge">' + t('card_sections_hidden_badge') + '</span>' : '';

                        row.html(
                            '<span class="cs-order-num">' + (i + 1) + '</span>' +
                            '<span class="cs-order-name"></span>' +
                            stateBadge + arrows
                        );
                        row.find('.cs-order-name').text(getBlockTitle(bid));

                        row.on('hover:focus', function () {
                            activeIndex = i;
                            if (scrollBox && typeof scrollBox.update === 'function') {
                                scrollBox.update(row, true);
                            }
                        });

                        row.on('hover:enter', function () {
                            if (pickedIndex === -1) {
                                pickedIndex = i;
                                activeIndex = i;
                                renderList();
                            } else {
                                pickedIndex = -1;
                                activeIndex = i;
                                renderList();
                            }
                        });

                        listEl.append(row);
                        items.push(row[0]);
                    })(idx, order[idx]);
                }

                if (modalOpen) {
                    Lampa.Controller.collectionSet(modalBody);
                    if (items[activeIndex]) syncFocusAndScroll(items[activeIndex]);
                }
            }

            function moveStep(delta) {
                var order = getOrder();
                if (!order.length) return;
                if (pickedIndex >= 0) {
                    var target = pickedIndex + delta;
                    if (target < 0 || target >= order.length) return;
                    moveInOrder(pickedIndex, target);
                    pickedIndex = target;
                    activeIndex = target;
                    renderList();
                } else {
                    var next = activeIndex + delta;
                    if (next < 0 || next >= order.length) return;
                    activeIndex = next;
                    var el = listEl.find('.cs-order-item').eq(activeIndex)[0];
                    if (el) syncFocusAndScroll(el);
                }
            }

            function closeEditor() {
                modalOpen = false;
                Lampa.Modal.close();
                Lampa.Controller.toggle('settings_component');
            }

            renderList();

            Lampa.Modal.open({
                title: t('tv_home_order_btn'),
                html: modalBody,
                size: 'medium',
                onBack: function () {
                    if (pickedIndex >= 0) {
                        pickedIndex = -1;
                        renderList();
                    } else {
                        closeEditor();
                    }
                }
            });

            modalOpen = true;
            scrollBox = modalBody.closest('.scroll').data('scroll') || null;

            Lampa.Controller.add('modal', {
                toggle: function () {
                    Lampa.Controller.collectionSet(modalBody);
                    var el = listEl.find('.cs-order-item').eq(activeIndex)[0];
                    if (el) syncFocusAndScroll(el);
                },
                up: function () { moveStep(-1); },
                down: function () { moveStep(1); },
                left: function () {
                    if (pickedIndex >= 0) {
                        pickedIndex = -1;
                        renderList();
                    }
                },
                right: function () {},
                back: function () {
                    if (pickedIndex >= 0) {
                        pickedIndex = -1;
                        renderList();
                    } else {
                        closeEditor();
                    }
                }
            });
            Lampa.Controller.toggle('modal');
        }

        function addSettingsParams(backIndex) {
            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: {
                    name: HS_PREFIX + 'enabled',
                    type: 'trigger',
                    'default': true
                },
                field: {
                    name: t('tv_home_enabled_title'),
                    description: t('tv_home_enabled_descr')
                },
                onChange: markHomeSettingsDirty
            });

            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: {
                    name: HS_PREFIX + 'hero_carousel',
                    type: 'trigger',
                    'default': true
                },
                field: {
                    name: t('tv_home_carousel_title'),
                    description: t('tv_home_carousel_descr')
                },
                onChange: markHomeSettingsDirty
            });

            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: {
                    name: HS_PREFIX + 'card_size',
                    type: 'select',
                    values: {
                        small: t('tv_home_card_size_small'),
                        'default': t('tv_home_card_size_default'),
                        large: t('tv_home_card_size_large'),
                        xlarge: t('tv_home_card_size_xlarge')
                    },
                    'default': 'default'
                },
                field: {
                    name: t('tv_home_card_size_title'),
                    description: t('tv_home_card_size_descr')
                },
                onChange: function () {
                    applyCardSizeClass();
                    markHomeSettingsDirty();
                }
            });

            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: {
                    name: HS_PREFIX + 'rows_mode',
                    type: 'select',
                    values: {
                        standard: t('tv_home_rows_mode_standard'),
                        extended: t('tv_home_rows_mode_extended')
                    },
                    'default': 'standard'
                },
                field: {
                    name: t('tv_home_rows_mode_title'),
                    description: t('tv_home_rows_mode_descr')
                },
                onChange: markHomeSettingsDirty
            });

            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: {
                    name: HS_PREFIX + 'order_editor',
                    type: 'button'
                },
                field: {
                    name: t('tv_home_order_btn'),
                    description: t('tv_home_order_descr')
                },
                onChange: function () {
                    openOrderEditor(backIndex);
                }
            });

            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: { type: 'title' },
                field: { name: t('tv_home_blocks_title') }
            });

            var order = getOrder();
            for (var idx = 0; idx < order.length; idx++) {
                (function (bid) {
                    Lampa.SettingsApi.addParam({
                        component: SUB_COMPONENT,
                        param: {
                            name: HS_PREFIX + 'show_' + bid,
                            type: 'trigger',
                            'default': true
                        },
                        field: {
                            name: getBlockTitle(bid)
                        },
                        onChange: markHomeSettingsDirty
                    });
                })(order[idx]);
            }

            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: {
                    name: HS_PREFIX + 'show_all',
                    type: 'button'
                },
                field: { name: t('card_sections_show_all') },
                onChange: function () {
                    var all = getAllKnownBlocks();
                    for (var i = 0; i < all.length; i++) {
                        Lampa.Storage.set(HS_PREFIX + 'show_' + all[i].id, true);
                    }
                    markHomeSettingsDirty();
                    refreshSubsectionView(backIndex);
                }
            });

            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: {
                    name: HS_PREFIX + 'hide_all',
                    type: 'button'
                },
                field: { name: t('card_sections_hide_all') },
                onChange: function () {
                    var all = getAllKnownBlocks();
                    for (var i = 0; i < all.length; i++) {
                        Lampa.Storage.set(HS_PREFIX + 'show_' + all[i].id, false);
                    }
                    markHomeSettingsDirty();
                    refreshSubsectionView(backIndex);
                }
            });

            Lampa.SettingsApi.addParam({
                component: SUB_COMPONENT,
                param: {
                    name: HS_PREFIX + 'reset_order',
                    type: 'button'
                },
                field: { name: t('card_sections_reset_order') },
                onChange: function () {
                    Lampa.Storage.set(HS_PREFIX + 'order', '');
                    markHomeSettingsDirty();
                    refreshSubsectionView(backIndex);
                }
            });
        }

        return {
            SUB_COMPONENT: SUB_COMPONENT,
            isHomeEnabled: isHomeEnabled,
            isHeroCarouselEnabled: isHeroCarouselEnabled,
            getCardSize: getCardSize,
            getRowsMode: getRowsMode,
            isExtendedRowsMode: isExtendedRowsMode,
            applyCardSizeClass: applyCardSizeClass,
            isBlockEnabled: isBlockEnabled,
            getOrder: getOrder,
            getRankMap: getRankMap,
            getBlockTitle: getBlockTitle,
            isNativeContinueRow: isNativeContinueRow,
            identifyApiRowBlockId: identifyApiRowBlockId,
            registerDiscoveredBlock: registerDiscoveredBlock,
            rebuildDynamicSettingsParams: rebuildDynamicSettingsParams,
            addSettingsParams: addSettingsParams
        };
    })();

    /* ------------------------------------------------------------------ *
     * Netflix-стиль главного экрана (Figma 169:3460 / 169:3501 / 169:3542)
     * ------------------------------------------------------------------ */

    var HomeScreen = (function () {
        var origMainComponent = null;
        var origCategoryComponent = null;
        var origShikimoriComponent = null;
        var initialized = false;

        function resolveImgUrl(path, size) {
            if (!path) return '';
            var p = String(path);
            if (p.indexOf('http://') === 0 || p.indexOf('https://') === 0) return p;
            if (p.charAt(0) !== '/') p = '/' + p;
            try {
                if (Lampa.TMDB && typeof Lampa.TMDB.image === 'function') {
                    return Lampa.TMDB.image('t/p/' + (size || 'w500') + p);
                }
                if (Lampa.Api && typeof Lampa.Api.img === 'function') {
                    return Lampa.Api.img(p, size || 'w500');
                }
            } catch (e) {}
            return 'https://image.tmdb.org/t/p/' + (size || 'w500') + p;
        }

        function getCardTitle(card) {
            if (!card) return '';
            return card.title || card.name || card.card_title || card.original_title || card.original_name || '';
        }

        function getCardYear(card) {
            if (!card) return '';
            var d = card.release_date || card.first_air_date || card.card_year || '';
            return d ? String(d).slice(0, 4) : '';
        }

        function getCardQualityBadge(card) {
            if (!card) return '';
            var q = card.release_quality || card.quality || '';
            if (!q) return '';
            q = String(q).toUpperCase().replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
            if (q.length > 8) q = q.slice(0, 8);
            return q;
        }

        var LAST_EP_CACHE_KEY = 'tv_last_season_ep_cache';
        var LAST_EP_CACHE_TTL = 6 * 60 * 60 * 1000;
        var LAST_EP_CACHE_MAX = 250;
        var lastEpMemCache = null;
        var lastEpQueue = [];
        var lastEpPending = {};
        var lastEpInFlight = 0;
        var lastEpNet = null;

        function loadLastEpCache() {
            if (lastEpMemCache) return lastEpMemCache;
            var stored = null;
            try { stored = Lampa.Storage.get(LAST_EP_CACHE_KEY, null); } catch (e) {}
            lastEpMemCache = (stored && typeof stored === 'object' && !Array.isArray(stored)) ? stored : {};
            return lastEpMemCache;
        }

        var lastEpSaveTimer = null;

        function saveLastEpCache(store) {
            var now = Date.now();
            var keys = Object.keys(store);
            var valid = [];
            for (var i = 0; i < keys.length; i++) {
                var k = keys[i];
                var e = store[k];
                if (!e || !e.ts || (now - e.ts) > LAST_EP_CACHE_TTL) delete store[k];
                else valid.push(k);
            }
            if (valid.length > LAST_EP_CACHE_MAX) {
                valid.sort(function (a, b) { return (store[a].ts || 0) - (store[b].ts || 0); });
                var over = valid.length - LAST_EP_CACHE_MAX;
                for (var r = 0; r < over; r++) delete store[valid[r]];
            }
            lastEpMemCache = store;
            // Відкладаємо запис у localStorage, щоб пачка відповідей TMDB не блокувала головний потік
            clearTimeout(lastEpSaveTimer);
            lastEpSaveTimer = setTimeout(function () {
                try { Lampa.Storage.set(LAST_EP_CACHE_KEY, lastEpMemCache || store); } catch (e) {}
            }, 600);
        }

        function parseAirDateMs(str) {
            if (!str) return NaN;
            var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(str));
            if (m) return new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10)).getTime();
            var d = new Date(str);
            return isNaN(d.getTime()) ? NaN : d.getTime();
        }

        function getTodayEndMs() {
            var now = new Date();
            return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).getTime();
        }

        function computeLastSeasonInfo(data) {
            if (!data) return null;
            var todayEnd = getTodayEndMs();
            var seasons = Array.isArray(data.seasons) ? data.seasons : [];
            var realSeasons = [];
            var i;
            for (i = 0; i < seasons.length; i++) {
                if (seasons[i] && parseInt(seasons[i].season_number, 10) > 0) {
                    realSeasons.push(seasons[i]);
                }
            }

            var lastEp = data.last_episode_to_air && parseInt(data.last_episode_to_air.season_number, 10) > 0
                ? data.last_episode_to_air
                : null;
            var nextEp = data.next_episode_to_air && parseInt(data.next_episode_to_air.season_number, 10) > 0
                ? data.next_episode_to_air
                : null;

            var seasonNum = 0;
            var aired = 0;
            var total = 0;

            if (lastEp) {
                seasonNum = parseInt(lastEp.season_number, 10) || 0;
                aired = parseInt(lastEp.episode_number, 10) || 0;
                for (i = 0; i < realSeasons.length; i++) {
                    if (parseInt(realSeasons[i].season_number, 10) === seasonNum) {
                        total = parseInt(realSeasons[i].episode_count, 10) || 0;
                        break;
                    }
                }
                if (nextEp && parseInt(nextEp.season_number, 10) === seasonNum) {
                    var nextNum = parseInt(nextEp.episode_number, 10) || 0;
                    if (nextNum > total) total = nextNum;
                    // Если следующая серия в этом сезоне запланирована, но total == aired — точное общее число неизвестно
                    if (total > 0 && aired >= total) total = 0;
                }
            } else if (nextEp && parseInt(nextEp.episode_number, 10) > 1) {
                seasonNum = parseInt(nextEp.season_number, 10) || 0;
                aired = (parseInt(nextEp.episode_number, 10) || 1) - 1;
                for (i = 0; i < realSeasons.length; i++) {
                    if (parseInt(realSeasons[i].season_number, 10) === seasonNum) {
                        total = parseInt(realSeasons[i].episode_count, 10) || 0;
                        break;
                    }
                }
            } else if (realSeasons.length) {
                // Ищем последний сезон с датой выхода <= сегодня
                var picked = null;
                for (i = realSeasons.length - 1; i >= 0; i--) {
                    var s = realSeasons[i];
                    var ec = parseInt(s.episode_count, 10) || 0;
                    if (ec <= 0) continue;
                    var airMs = parseAirDateMs(s.air_date);
                    if (!isNaN(airMs) && airMs <= todayEnd) {
                        picked = s;
                        break;
                    }
                }
                if (picked) {
                    seasonNum = parseInt(picked.season_number, 10) || 0;
                    var pCount = parseInt(picked.episode_count, 10) || 0;
                    var st = String(data.status || '').toLowerCase();
                    if (st === 'ended' || st === 'canceled') {
                        aired = pCount;
                        total = pCount;
                    } else {
                        aired = pCount;
                        total = 0;
                    }
                }
            }

            if (aired <= 0) return null;
            if (total > 0 && aired > total) total = 0;
            return { season: seasonNum, aired: aired, total: total };
        }

        function computeFromTimeTable(card) {
            if (!card || !Lampa.TimeTable || typeof Lampa.TimeTable.get !== 'function') return null;
            try {
                var eps = Lampa.TimeTable.get(card);
                if (!Array.isArray(eps) || !eps.length) return null;
                var todayEnd = getTodayEndMs();
                var bySeason = {};
                var maxAiredSeason = 0;
                for (var i = 0; i < eps.length; i++) {
                    var ep = eps[i];
                    if (!ep) continue;
                    var sn = parseInt(ep.season_number, 10) || 0;
                    var en = parseInt(ep.episode_number, 10) || 0;
                    if (sn <= 0 || en <= 0) continue;
                    if (!bySeason[sn]) bySeason[sn] = { aired: 0, total: 0, maxEp: 0 };
                    bySeason[sn].total++;
                    if (en > bySeason[sn].maxEp) bySeason[sn].maxEp = en;
                    var airMs = parseAirDateMs(ep.air_date);
                    if (!isNaN(airMs) && airMs <= todayEnd) {
                        bySeason[sn].aired++;
                        if (sn > maxAiredSeason) maxAiredSeason = sn;
                    }
                }
                if (maxAiredSeason <= 0) return null;
                var bucket = bySeason[maxAiredSeason];
                if (!bucket || bucket.aired <= 0) return null;
                var total = Math.max(bucket.total, bucket.maxEp);
                if (bucket.aired > total) total = 0;
                return { season: maxAiredSeason, aired: bucket.aired, total: total };
            } catch (e) {
                return null;
            }
        }

        function formatLastSeasonBadge(info) {
            if (!info || !info.aired || info.aired <= 0) return '';
            var shortWord = t('tv_home_ep_short');
            if (info.total && info.total > 0 && info.aired <= info.total) {
                return info.aired + '/' + info.total + ' ' + shortWord;
            }
            return info.aired + ' ' + shortWord;
        }

        function rememberSeriesEpisodes(movie) {
            if (!movie || !movie.id || !isSerialMovie(movie)) return null;
            var idStr = String(movie.id);
            if (!/^\d+$/.test(idStr)) return null;
            var info = computeLastSeasonInfo(movie);
            if (!info) return null;
            var store = loadLastEpCache();
            store[idStr] = { s: info.season, a: info.aired, t: info.total, ts: Date.now() };
            saveLastEpCache(store);
            return info;
        }

        function getImmediateLastSeasonBadge(card) {
            if (!card || !isSerialMovie(card)) return '';

            // 1. Поля самой карточки (если есть last_episode_to_air / seasons)
            var direct = computeLastSeasonInfo(card);
            if (direct) {
                rememberSeriesEpisodes(card);
                return formatLastSeasonBadge(direct);
            }

            // 2. Lampa.TimeTable (уже содержит расписание последнего сезона)
            var fromTT = computeFromTimeTable(card);
            if (fromTT) {
                return formatLastSeasonBadge(fromTT);
            }

            // 3. Кэш 6 часов
            var idStr = String(card.id || '');
            if (/^\d+$/.test(idStr)) {
                var store = loadLastEpCache();
                var cached = store[idStr];
                if (cached && cached.ts && (Date.now() - cached.ts) <= LAST_EP_CACHE_TTL) {
                    return cached.a > 0 ? formatLastSeasonBadge({ season: cached.s, aired: cached.a, total: cached.t }) : '';
                }
            }

            return '';
        }

        function pumpLastEpQueue() {
            if (lastEpInFlight >= 2 || !lastEpQueue.length) return;
            if (typeof Lampa.TMDB === 'undefined' || typeof Lampa.TMDB.api !== 'function') {
                lastEpQueue = [];
                lastEpPending = {};
                return;
            }

            var idStr = lastEpQueue.shift();
            var callbacks = lastEpPending[idStr];
            if (!callbacks || !callbacks.length) {
                delete lastEpPending[idStr];
                pumpLastEpQueue();
                return;
            }

            lastEpInFlight++;
            if (!lastEpNet) lastEpNet = new Lampa.Reguest();
            var url = Lampa.TMDB.api('tv/' + idStr + '?api_key=' + Lampa.TMDB.key() + '&language=' + getTmdbLang());

            function finish(info) {
                lastEpInFlight = Math.max(0, lastEpInFlight - 1);
                var cbs = lastEpPending[idStr] || [];
                delete lastEpPending[idStr];

                var store = loadLastEpCache();
                store[idStr] = info
                    ? { s: info.season, a: info.aired, t: info.total, ts: Date.now() }
                    : { s: 0, a: 0, t: 0, ts: Date.now() };
                saveLastEpCache(store);

                var badge = info ? formatLastSeasonBadge(info) : '';
                if (badge) {
                    for (var i = 0; i < cbs.length; i++) {
                        try { cbs[i](badge, info); } catch (e) {}
                    }
                }
                setTimeout(pumpLastEpQueue, 80);
            }

            lastEpNet.silent(url, function (json) {
                finish(computeLastSeasonInfo(json));
            }, function () {
                finish(null);
            });
        }

        function resolveLastSeasonBadgeAsync(card, onReady) {
            if (!card || !isSerialMovie(card) || card.shikimori) return;
            var idStr = String(card.id || '');
            if (!/^\d+$/.test(idStr)) return;

            var store = loadLastEpCache();
            var cached = store[idStr];
            if (cached && cached.ts && (Date.now() - cached.ts) <= LAST_EP_CACHE_TTL) {
                var b = cached.a > 0 ? formatLastSeasonBadge({ season: cached.s, aired: cached.a, total: cached.t }) : '';
                if (b && typeof onReady === 'function') onReady(b);
                return;
            }

            if (!lastEpPending[idStr]) {
                lastEpPending[idStr] = [];
                lastEpQueue.push(idStr);
            }
            if (typeof onReady === 'function') lastEpPending[idStr].push(onReady);
            pumpLastEpQueue();
        }

        function getCardWatchPercent(card) {
            if (!card) return 0;
            try {
                if (!isSerialMovie(card)) {
                    var tl = Lampa.Timeline && typeof Lampa.Timeline.view === 'function'
                        ? Lampa.Timeline.view(makeMovieTimelineHash(card))
                        : null;
                    return tl && tl.percent > 0 ? Math.min(100, Math.round(tl.percent)) : 0;
                }
                if (Lampa.Timeline && typeof Lampa.Timeline.watched === 'function') {
                    var w = Lampa.Timeline.watched(card, true);
                    if (Array.isArray(w) && w.length) {
                        var last = w[w.length - 1];
                        if (last && last.view && last.view.percent > 0) {
                            return Math.min(100, Math.round(last.view.percent));
                        }
                    }
                }
            } catch (e) {}
            return 0;
        }

        function formatShortDate(dateStr) {
            if (!dateStr) return '';
            try {
                var d = Lampa.Utils && typeof Lampa.Utils.parseToDate === 'function'
                    ? Lampa.Utils.parseToDate(dateStr)
                    : new Date(dateStr);
                if (!d || isNaN(d.getTime())) return '';
                var monthsRu = ['Января', 'Февраля', 'Марта', 'Апреля', 'Мая', 'Июня', 'Июля', 'Августа', 'Сентября', 'Октября', 'Ноября', 'Декабря'];
                var monthsUk = ['Січня', 'Лютого', 'Березня', 'Квітня', 'Травня', 'Червня', 'Липня', 'Серпня', 'Вересня', 'Жовтня', 'Листопада', 'Грудня'];
                var monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                var lang = getTmdbLang();
                var mArr = lang === 'en' ? monthsEn : (lang === 'uk' ? monthsUk : monthsRu);
                return d.getDate() + ' ' + mArr[d.getMonth()];
            } catch (e) {
                return '';
            }
        }

        function formatHeroRuntime(card) {
            if (!card) return '';
            if (isSerialMovie(card)) {
                var seasons = parseInt(card.number_of_seasons, 10) || 0;
                if (seasons > 0) {
                    var lang = getTmdbLang();
                    if (lang === 'en') return seasons + (seasons === 1 ? ' season' : ' seasons');
                    var m10 = seasons % 10;
                    var m100 = seasons % 100;
                    if (m10 === 1 && m100 !== 11) return seasons + ' сезон';
                    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return seasons + ' сезона';
                    return seasons + ' сезонов';
                }
                return '';
            }
            var rt = parseInt(card.runtime, 10) || 0;
            if (rt <= 0) return '';
            var h = Math.floor(rt / 60);
            var m = rt % 60;
            var l = getTmdbLang();
            var hw = l === 'en' ? 'h' : (l === 'uk' ? 'год' : 'ч');
            var mw = l === 'en' ? 'm' : (l === 'uk' ? 'хв' : 'мин');
            if (h > 0 && m > 0) return h + ' ' + hw + ' ' + m + ' ' + mw;
            if (h > 0) return h + ' ' + hw;
            return m + ' ' + mw;
        }

        function openMovieCard(card) {
            if (!card) return;
            if (Lampa.Router && typeof Lampa.Router.call === 'function') {
                Lampa.Router.call('full', card);
                return;
            }
            Lampa.Activity.push({
                url: card.url || '',
                component: 'full',
                id: card.id,
                method: isSerialMovie(card) ? 'tv' : 'movie',
                card: card,
                source: card.source || Lampa.Storage.field('source')
            });
        }

        function openRowMore(rowData, sourceFallback) {
            if (!rowData) return;
            if (Lampa.Router && typeof Lampa.Router.call === 'function') {
                Lampa.Router.call('category_full', rowData);
                return;
            }
            Lampa.Activity.push({
                url: rowData.url || '',
                title: rowData.title || Lampa.Lang.translate('title_category'),
                component: 'category_full',
                genres: rowData.genres || '',
                keywords: rowData.keywords || '',
                companies: rowData.companies || '',
                query: rowData.query || '',
                filter: rowData.filter || '',
                source: rowData.source || sourceFallback || Lampa.Storage.field('source'),
                page: rowData.page || 1
            });
        }

        function collectNewEpisodes(mediaFilter) {
            var list = [];
            if (mediaFilter === 'movie') return list;
            try {
                if (Lampa.TimeTable && typeof Lampa.TimeTable.recently === 'function') {
                    var recent = Lampa.TimeTable.recently() || [];
                    for (var i = 0; i < recent.length && list.length < 18; i++) {
                        var r = recent[i];
                        if (!r || !r.card || !r.episode) continue;
                        if (mediaFilter === 'anime' && !isAnimeMovie(r.card)) continue;
                        if (mediaFilter === 'tv' && isAnimeMovie(r.card)) continue;
                        list.push({
                            card: r.card,
                            episode: r.episode,
                            badge: 'S' + (r.episode.season_number || 1) + ' • E' + (r.episode.episode_number || 1),
                            dateText: formatShortDate(r.episode.air_date),
                            still_path: r.episode.still_path || ''
                        });
                    }
                }
            } catch (e) {}
            return list;
        }

        function toggleFavoriteMark(type, card) {
            if (!Lampa.Favorite || !card) return;
            try {
                if (typeof Lampa.Favorite.toggle === 'function') {
                    Lampa.Favorite.toggle(type, card);
                } else if (typeof Lampa.Favorite.add === 'function') {
                    Lampa.Favorite.add(type, card);
                }
            } catch (e) {}
        }

        function hasFavoriteMark(type, card) {
            if (!Lampa.Favorite || !card) return false;
            try {
                if (typeof Lampa.Favorite.check === 'function') {
                    var res = Lampa.Favorite.check(card);
                    return !!(res && res[type]);
                }
            } catch (e) {}
            return false;
        }

        function NetflixMainComponent(object, mode) {
            var self = this;
            this.__is_tv_home = true;
            var screenMode = mode === 'category' ? 'category' : (mode === 'shikimori' ? 'shikimori' : 'main');
            var isShikimoriMode = screenMode === 'shikimori';
            var categoryUrl = (object && object.url) ? String(object.url).toLowerCase() : '';
            var mediaFilter = '';
            if (screenMode === 'category') {
                if (categoryUrl === 'movie' || categoryUrl === 'movies') mediaFilter = 'movie';
                else if (categoryUrl === 'tv' || categoryUrl === 'series') mediaFilter = 'tv';
                else if (categoryUrl === 'anime') mediaFilter = 'anime';
            }

            var destroyed = false;
            var paused = false;
            var built = false;
            var nextBatchFn = null;
            var loadingNext = false;
            var isExtended = HomeSections.isExtendedRowsMode();

            var shikiNet = null;
            var shikiPager = null;
            var shikiPage = 0;
            var shikiEnded = false;
            var shikiCols = 6;
            var shikiFilterBtn = null;
            var $shikiGrid = null;
            var shikiItems = [];
            var shikiElements = [];
            var shikiActiveIdx = 0;
            var shikiResizeTimer = null;

            var rows = [];
            var seenBlockIds = {};
            var activeRow = 0;
            var heroSeq = 0;
            var heroDebounceTimer = null;
            var lowerBgTimer = null;
            var carouselTimer = null;
            var carouselSlides = [];
            var carouselIdx = 0;
            var currentHeroCardId = null;
            var activeBgUrl = '';
            var activeDecodedImg = null;
            var bgTransitionSeq = 0;
            var tmdbNetwork = null;

            var heroMarkup =
                '<div class="tv-home-hero">' +
                    '<div class="tv-home-hero__eyebrow hide">' +
                        '<span class="tv-home-hero__top-pill hide"></span>' +
                        '<span class="tv-home-hero__eyebrow-text"></span>' +
                    '</div>' +
                    '<div class="tv-home-hero__brand">' +
                        '<div class="tv-home-hero__title"></div>' +
                        '<img class="tv-home-hero__logo hide" alt="" />' +
                    '</div>' +
                    '<div class="tv-home-hero__meta"></div>' +
                    '<div class="tv-home-hero__desc"></div>' +
                '</div>';

            var isHomeCompactBg = function () {
                var v = String(Lampa.Storage.value('tv_card_bg_mode', 'full') || 'full');
                return v === 'compact' || v === 'compact_center';
            };
            var $root = $(
                '<div class="tv-home tv-home--size-' + HomeSections.getCardSize() + (isExtended ? ' tv-home--extended' : '') + (isShikimoriMode ? ' tv-home--shikimori' : '') + (isHomeCompactBg() ? ' tv-home--compact-bg' : '') + '">' +
                    '<div class="tv-home__bg">' +
                        '<img class="tv-home__bg-img" alt="" />' +
                        '<div class="tv-home__bg-grad-x"></div>' +
                        '<div class="tv-home__bg-grad-y"></div>' +
                        '<div class="tv-home__bg-corner"></div>' +
                    '</div>' +
                    (isExtended ? heroMarkup : '') +
                    '<div class="tv-home__viewport">' +
                        '<div class="tv-home__scroll">' +
                            (isExtended ? '' : heroMarkup) +
                            '<div class="tv-home__rows"></div>' +
                        '</div>' +
                    '</div>' +
                '</div>'
            );

            var $bgImg = $root.find('.tv-home__bg-img');
            var $scroll = $root.find('.tv-home__scroll');
            var $hero = $root.find('.tv-home-hero');
            var $eyebrow = $hero.find('.tv-home-hero__eyebrow');
            var $topPill = $hero.find('.tv-home-hero__top-pill');
            var $eyebrowText = $hero.find('.tv-home-hero__eyebrow-text');
            var $heroTitle = $hero.find('.tv-home-hero__title');
            var $heroLogo = $hero.find('.tv-home-hero__logo');
            var $heroMeta = $hero.find('.tv-home-hero__meta');
            var $heroDesc = $hero.find('.tv-home-hero__desc');
            var $rowsWrap = $root.find('.tv-home__rows');
            var homeCompactResizeTimer = null;

            // Синхронізація меж компактного фону в Hero-блоці (той самий розмір і згасання, що й на сторінці картки)
            function syncHomeCompactBgBounds() {
                if (destroyed) return;
                var compactOn = isHomeCompactBg();
                $root.toggleClass('tv-home--compact-bg', compactOn);
                if (!compactOn) return;
                if ((window.innerWidth || 1280) <= 767) return;

                var rootEl = $root[0];
                if (!rootEl || !rootEl.getBoundingClientRect) return;

                try {
                    var rootRect = rootEl.getBoundingClientRect();
                    var rootW = rootRect.width || window.innerWidth || 1280;
                    var winH = window.innerHeight || 720;
                    var baseFont = parseFloat($('body').css('font-size')) || 16;

                    var leftPx = Math.round(rootW * 0.21);
                    var logoEl = $heroLogo[0];
                    var titleEl = $heroTitle[0];
                    var brandRect = null;

                    if (logoEl && !$heroLogo.hasClass('hide') && logoEl.getBoundingClientRect) {
                        var lr = logoEl.getBoundingClientRect();
                        if (lr.width > 20) brandRect = lr;
                    }
                    if (!brandRect && titleEl && titleEl.getBoundingClientRect) {
                        if (document.createRange && titleEl.firstChild) {
                            try {
                                var rng = document.createRange();
                                rng.selectNodeContents(titleEl);
                                var tr = rng.getBoundingClientRect();
                                if (tr && tr.width > 20) brandRect = tr;
                            } catch (eRng) {}
                        }
                        if (!brandRect) brandRect = titleEl.getBoundingClientRect();
                    }

                    if (brandRect && brandRect.width > 20) {
                        var relLeft = Math.max(0, brandRect.left - rootRect.left);
                        var effW = Math.min(brandRect.width, rootW * 0.44);
                        leftPx = Math.round(relLeft + effW * 0.78);
                    }
                    leftPx = Math.max(Math.round(rootW * 0.11), Math.min(Math.round(rootW * 0.36), leftPx));

                    var metaEl = $heroMeta[0];
                    var heroEl = $hero[0];
                    var metaBottom = (metaEl && metaEl.getBoundingClientRect) ? metaEl.getBoundingClientRect().bottom : (winH * 0.44);
                    var heroBottom = (heroEl && heroEl.getBoundingClientRect) ? heroEl.getBoundingClientRect().bottom : metaBottom;
                    var bgTop = rootRect.top || 0;
                    var targetBottom = Math.max(metaBottom + baseFont * 5.2, heroBottom + baseFont * 2.4);
                    var heightPx = Math.round(winH * 0.64);
                    if (targetBottom > bgTop + 120) {
                        heightPx = Math.round((targetBottom - bgTop) * 1.15);
                    }
                    heightPx = Math.max(Math.round(winH * 0.56), Math.min(Math.round(winH * 0.76), heightPx));

                    rootEl.style.setProperty('--tv-compact-bg-left', leftPx + 'px');
                    rootEl.style.setProperty('--tv-compact-bg-height', heightPx + 'px');
                } catch (errHomeBounds) {}
            }

            function onHomeCompactResize() {
                if (destroyed) return;
                clearTimeout(homeCompactResizeTimer);
                homeCompactResizeTimer = setTimeout(syncHomeCompactBgBounds, 80);
            }
            $(window).on('resize', onHomeCompactResize);

            function stopCarousel() {
                if (carouselTimer) {
                    clearInterval(carouselTimer);
                    carouselTimer = null;
                }
            }

            function abortTmdbNet() {
                if (tmdbNetwork && typeof tmdbNetwork.clear === 'function') {
                    try { tmdbNetwork.clear(); } catch (e) {}
                }
            }

            function showShikimoriFilterButton() {
                if (!isShikimoriMode) return;
                hideShikimoriFilterButton();
                shikiFilterBtn = ShikimoriCatalog.addFilterButton();
            }

            function hideShikimoriFilterButton() {
                if (shikiFilterBtn) {
                    try { shikiFilterBtn.remove(); } catch (e) {}
                }
                shikiFilterBtn = null;
            }

            function computeShikimoriCols() {
                var wrapEl = $rowsWrap[0];
                var cs = (wrapEl && window.getComputedStyle) ? window.getComputedStyle(wrapEl) : null;
                var fontPx = (cs && parseFloat(cs.fontSize)) || parseFloat($('body').css('font-size')) || 16;
                var isMobile = window.innerWidth <= 767;
                var padL = (cs && parseFloat(cs.paddingLeft)) || 0;
                var padR = (cs && parseFloat(cs.paddingRight)) || 0;
                var availPx = (wrapEl && wrapEl.clientWidth > 0)
                    ? Math.max(0, wrapEl.clientWidth - padL - padR)
                    : Math.max(320, (window.innerWidth || 1280) - fontPx * (isMobile ? 2.4 : 7.2));
                var size = HomeSections.getCardSize();
                var targetEm = isMobile ? 8.6 : (size === 'small' ? 8.4 : (size === 'large' ? 12.4 : (size === 'xlarge' ? 14.4 : 10.4)));
                var gapPx = 1.15 * fontPx;
                var targetPx = targetEm * fontPx;
                var cols = Math.ceil((availPx + gapPx) / (targetPx + gapPx));
                return Math.max(2, cols);
            }

            function getShikiCellWidthPct(cols) {
                var c = Math.max(2, cols || 6);
                return (Math.floor(1000000 / c) / 10000) + '%';
            }

            function syncShikimoriGridLayout(realign) {
                if (!isShikimoriMode || destroyed) return;
                var nextCols = computeShikimoriCols();
                var changed = nextCols !== shikiCols;
                shikiCols = nextCols;
                if ($shikiGrid && $shikiGrid.length) {
                    var pct = getShikiCellWidthPct(shikiCols);
                    var cells = $shikiGrid[0].children;
                    for (var i = 0; i < cells.length; i++) {
                        cells[i].style.width = pct;
                    }
                }
                if (realign && changed && shikiElements.length && !paused) {
                    updateShikimoriScrollAndHero();
                }
            }

            function onShikiWindowResize() {
                if (!isShikimoriMode || destroyed) return;
                if (shikiResizeTimer) clearTimeout(shikiResizeTimer);
                shikiResizeTimer = setTimeout(function () {
                    shikiResizeTimer = null;
                    syncShikimoriGridLayout(true);
                }, 120);
            }

            function shikiKindLabel(kind) {
                var map = {
                    tv: 'TV',
                    ona: 'ONA',
                    ova: 'OVA',
                    movie: 'Movie',
                    special: 'Special',
                    tv_special: 'TV Special'
                };
                return map[kind] || '';
            }

            function preloadAndDecodeHomeImage(url, onReady, onError) {
                if (!url) {
                    if (typeof onError === 'function') onError();
                    return;
                }
                var img = new Image();
                img.onload = function () {
                    if (destroyed || !img.naturalWidth) {
                        if (typeof onError === 'function') onError();
                        return;
                    }
                    if (typeof img.decode === 'function') {
                        try {
                            var p = img.decode();
                            if (p && typeof p.then === 'function') {
                                p.then(function () {
                                    if (!destroyed && typeof onReady === 'function') onReady(img);
                                }, function () {
                                    if (!destroyed && typeof onReady === 'function') onReady(img);
                                });
                                return;
                            }
                        } catch (e) {}
                    }
                    if (typeof onReady === 'function') onReady(img);
                };
                img.onerror = function () {
                    if (typeof onError === 'function') onError();
                };
                img.src = url;
            }

            function setHeroBackgroundSmooth(url, immediate) {
                if (!url || destroyed) return;
                if (url === activeBgUrl && $bgImg.hasClass('is-ready')) return;
                var mySeq = ++bgTransitionSeq;

                function releaseHomeDecodedImg() {
                    if (!activeDecodedImg) return;
                    try {
                        activeDecodedImg.onload = null;
                        activeDecodedImg.onerror = null;
                        activeDecodedImg.src = '';
                    } catch (e) {}
                    activeDecodedImg = null;
                }

                function applyDecoded(decodedImg) {
                    if (destroyed || mySeq !== bgTransitionSeq) {
                        if (decodedImg) {
                            try { decodedImg.src = ''; } catch (e) {}
                        }
                        return;
                    }
                    activeBgUrl = url;
                    releaseHomeDecodedImg();
                    activeDecodedImg = decodedImg || null;

                    var wasReady = $bgImg.hasClass('is-ready');
                    if (immediate || !wasReady) {
                        $bgImg.removeClass('is-fading');
                        $bgImg.attr('src', url);
                        requestAnimationFrame(function () {
                            if (destroyed || mySeq !== bgTransitionSeq) return;
                            $bgImg.addClass('is-ready');
                            releaseHomeDecodedImg();
                        });
                        return;
                    }

                    $bgImg.addClass('is-fading');
                    setTimeout(function () {
                        if (destroyed || mySeq !== bgTransitionSeq) return;
                        var el = $bgImg[0];
                        function reveal() {
                            if (destroyed || mySeq !== bgTransitionSeq) return;
                            requestAnimationFrame(function () {
                                requestAnimationFrame(function () {
                                    if (destroyed || mySeq !== bgTransitionSeq) return;
                                    $bgImg.removeClass('is-fading').addClass('is-ready');
                                    releaseHomeDecodedImg();
                                });
                            });
                        }
                        if (el) {
                            el.onload = function () {
                                el.onload = null;
                                if (typeof el.decode === 'function') {
                                    el.decode().then(reveal, reveal);
                                } else {
                                    reveal();
                                }
                            };
                            el.src = url;
                            if (el.complete && el.naturalWidth > 0) {
                                el.onload = null;
                                reveal();
                            }
                        } else {
                            reveal();
                        }
                    }, 380);
                }

                preloadAndDecodeHomeImage(url, applyDecoded, function () {});
            }

            function isHeroRow(rowObj) {
                if (!rowObj) return false;
                if (!isExtended) return rows.indexOf(rowObj) === 0;
                return rowObj.type === 'poster';
            }

            function isActiveHeroView() {
                if (isShikimoriMode) {
                    return isExtended || Math.floor(shikiActiveIdx / Math.max(1, shikiCols)) === 0;
                }
                return isHeroRow(rows[activeRow]);
            }

            function startCarousel(slides) {
                stopCarousel();
                carouselSlides = Array.isArray(slides) ? slides : [];
                carouselIdx = 0;
                if (!carouselSlides.length) return;

                setHeroBackgroundSmooth(carouselSlides[0], !activeBgUrl);

                if (!HomeSections.isHeroCarouselEnabled() || carouselSlides.length <= 1 || !isActiveHeroView() || paused || destroyed) {
                    return;
                }

                carouselTimer = setInterval(function () {
                    if (destroyed || paused || !isActiveHeroView() || carouselSlides.length <= 1) {
                        stopCarousel();
                        return;
                    }
                    carouselIdx = (carouselIdx + 1) % carouselSlides.length;
                    setHeroBackgroundSmooth(carouselSlides[carouselIdx], false);
                }, TMDB_BACKDROP_ROTATE_MS);
            }

            function showHeroLogo(logoUrl) {
                if (!logoUrl || destroyed) return;
                var mySeq = heroSeq;
                preloadAndDecodeHomeImage(logoUrl, function () {
                    if (destroyed || mySeq !== heroSeq) return;
                    $heroLogo.attr('src', logoUrl).removeClass('hide');
                    requestAnimationFrame(function () {
                        if (destroyed || mySeq !== heroSeq) return;
                        $heroLogo.addClass('is-visible');
                        $heroTitle.addClass('is-hidden');
                        syncHomeCompactBgBounds();
                    });
                }, function () {});
            }

            function resetHeroBrandToTitle(titleText) {
                $heroTitle.text(titleText || '').removeClass('is-hidden');
                $heroLogo.removeClass('is-visible').addClass('hide').attr('src', '');
            }

            function applyCachedOrFetchedTmdbMedia(card, mySeq) {
                if (!card || !card.id || destroyed || mySeq !== heroSeq) return;
                var cached = getCachedTmdbImages(card);
                if (cached) {
                    if (cached.logo && getBoolSetting('tv_show_logo', true)) {
                        showHeroLogo(Lampa.TMDB.image('t/p/w500' + cached.logo));
                    }
                    var cachedSlides = buildBackdropSlides(card, cached.backdrops, $root);
                    if (cachedSlides.length) startCarousel(cachedSlides);
                    return;
                }

                if (typeof Lampa.TMDB === 'undefined' || typeof Lampa.TMDB.api !== 'function') return;
                abortTmdbNet();
                if (!tmdbNetwork) tmdbNetwork = new Lampa.Reguest();
                var method = isSerialMovie(card) ? 'tv' : 'movie';
                var url = Lampa.TMDB.api(method + '/' + card.id + '/images?api_key=' + Lampa.TMDB.key() + '&include_image_language=' + getTmdbLang() + ',en,ru,null');
                tmdbNetwork.silent(url, function (data) {
                    if (destroyed || mySeq !== heroSeq) return;
                    var bestLogo = pickBestLogo(card, data && data.logos);
                    setCachedTmdbImages(card, data && data.backdrops, bestLogo);

                    if (bestLogo && getBoolSetting('tv_show_logo', true)) {
                        showHeroLogo(Lampa.TMDB.image('t/p/w500' + bestLogo));
                    }
                    var slides = buildBackdropSlides(card, data && data.backdrops, $root);
                    if (slides.length) startCarousel(slides);
                }, function () {});
            }

            function updateHeroForCard(card, cardIndex) {
                if (!card || destroyed) return;
                var cardKeyStr = (isSerialMovie(card) ? 'tv_' : 'mv_') + card.id;
                if (cardKeyStr === currentHeroCardId && $heroTitle.text()) return;
                currentHeroCardId = cardKeyStr;

                var mySeq = ++heroSeq;
                if (heroDebounceTimer) {
                    clearTimeout(heroDebounceTimer);
                    heroDebounceTimer = null;
                }
                stopCarousel();

                // 1. Eyebrow (ТОП-10 + жанри; для каталогу Shikimori — розділ та формат)
                var genres = ImdbCardRatings.getCardGenres(card, 3);
                var shikiAnime = card.shikimori || null;
                var rankNum = (typeof cardIndex === 'number' && cardIndex >= 0 && cardIndex < 10) ? (cardIndex + 1) : 0;
                var eyebrowParts = [];
                if (isShikimoriMode && shikiAnime) {
                    var shikiSec = ShikimoriCatalog.currentSection();
                    var shikiKind = shikiKindLabel(shikiAnime.kind);
                    if (shikiSec === 'top' && rankNum > 0) {
                        $topPill.text(t('tv_home_top10_badge')).removeClass('hide');
                        eyebrowParts.push('№' + rankNum);
                    } else {
                        $topPill.addClass('hide');
                        var secTitle = ShikimoriCatalog.sectionTitle();
                        if (secTitle) eyebrowParts.push(secTitle);
                    }
                    if (shikiKind) eyebrowParts.push(shikiKind);
                } else {
                    if (rankNum > 0) {
                        $topPill.text(t('tv_home_top10_badge')).removeClass('hide');
                        eyebrowParts.push('№' + rankNum + ' ' + t('tv_home_top_today'));
                    } else {
                        $topPill.addClass('hide');
                    }
                    for (var g = 0; g < genres.length; g++) eyebrowParts.push(genres[g]);
                }
                if (eyebrowParts.length) {
                    $eyebrowText.text(eyebrowParts.join(' • '));
                    $eyebrow.removeClass('hide');
                } else {
                    $eyebrow.addClass('hide');
                }

                // 2. Название / кэшированный логотип
                resetHeroBrandToTitle(getCardTitle(card));

                // 3. Мета-строка (Shikimori / IMDb • 8.6, год, хронометраж/сезоны, PG, качество)
                var metaHtml = '';
                if (shikiAnime) {
                    var shikiScore = ImdbCardRatings.formatScore(shikiAnime.score || card.vote_average);
                    if (shikiScore) {
                        metaHtml += '<span class="tv-home-hero__chip tv-home-hero__chip--rate">Shikimori • ' +
                            escapeHtml(shikiScore) + '</span>';
                    }
                } else {
                    var ratingInfo = ImdbCardRatings.getRating(card);
                    if (ratingInfo.score) {
                        metaHtml += '<span class="tv-home-hero__chip tv-home-hero__chip--rate">' +
                            escapeHtml(ratingInfo.source) + ' • ' + escapeHtml(ratingInfo.score) +
                            '</span>';
                    }
                }
                var yr = getCardYear(card);
                if (yr) {
                    metaHtml += '<span class="tv-home-hero__year">' + escapeHtml(yr) + '</span>';
                }
                if (shikiAnime) {
                    var shikiEp = ShikimoriCatalog.badgeText(shikiAnime);
                    if (shikiEp) {
                        metaHtml += '<span class="tv-home-hero__dot">•</span><span class="tv-home-hero__runtime">' + escapeHtml(shikiEp) + '</span>';
                    }
                    var shikiSched = ShikimoriCatalog.scheduleText(shikiAnime);
                    if (shikiSched) {
                        metaHtml += '<span class="tv-home-hero__chip">' + escapeHtml(shikiSched) + '</span>';
                    }
                } else {
                    var rt = formatHeroRuntime(card);
                    if (rt) {
                        metaHtml += '<span class="tv-home-hero__dot">•</span><span class="tv-home-hero__runtime">' + escapeHtml(rt) + '</span>';
                    }
                    if (card.pg) {
                        metaHtml += '<span class="tv-home-hero__chip">' + escapeHtml(String(card.pg)) + '</span>';
                    }
                    var qual = getCardQualityBadge(card);
                    if (qual) {
                        metaHtml += '<span class="tv-home-hero__chip">' + escapeHtml(qual) + '</span>';
                    }
                }
                $heroMeta.html(metaHtml);

                // 4. Опис (3 рядки); для Shikimori без опису показуємо оригінальну назву
                var heroDescText = card.overview || '';
                if (!heroDescText && shikiAnime && shikiAnime.name && shikiAnime.name !== getCardTitle(card)) {
                    heroDescText = shikiAnime.name;
                }
                $heroDesc.text(heroDescText);
                syncHomeCompactBgBounds();

                // 5. Негайний фон із картки + дебаунс на TMDB /images (лише для числового TMDB id)
                var hasNumericTmdbId = (typeof card.id === 'number' || /^\d+$/.test(String(card.id || '')));
                if (!hasNumericTmdbId) {
                    var shikiCandidates = [];
                    var primaryBg = resolveImgUrl(card.backdrop_path || card.poster || card.poster_path || card.img, 'w780');
                    if (primaryBg) shikiCandidates.push(primaryBg);
                    if (Array.isArray(card.poster_chain)) {
                        for (var pc = 0; pc < card.poster_chain.length; pc++) {
                            var altBg = resolveImgUrl(card.poster_chain[pc], 'w780');
                            if (altBg && shikiCandidates.indexOf(altBg) < 0) shikiCandidates.push(altBg);
                        }
                    }
                    (function tryShikiBg(idx) {
                        if (destroyed || mySeq !== heroSeq || idx >= shikiCandidates.length) return;
                        preloadAndDecodeHomeImage(shikiCandidates[idx], function () {
                            if (destroyed || mySeq !== heroSeq) return;
                            setHeroBackgroundSmooth(shikiCandidates[idx], !activeBgUrl);
                        }, function () {
                            tryShikiBg(idx + 1);
                        });
                    })(0);
                    return;
                }

                var cached = getCachedTmdbImages(card);
                if (cached) {
                    applyCachedOrFetchedTmdbMedia(card, mySeq);
                } else {
                    var immediateBg = card.backdrop_path
                        ? resolveImgUrl(card.backdrop_path, 'w1280')
                        : resolveImgUrl(card.poster || card.poster_path || card.img, 'w780');
                    if (immediateBg) {
                        setHeroBackgroundSmooth(immediateBg, !activeBgUrl);
                    }
                    heroDebounceTimer = setTimeout(function () {
                        heroDebounceTimer = null;
                        applyCachedOrFetchedTmdbMedia(card, mySeq);
                    }, 180);
                }
            }

            function updateHorizontalScroll(rowObj) {
                if (!rowObj || !rowObj.$track || !rowObj.elements.length) return;
                var idx = rowObj.activeCardIdx;
                if (idx < 0) idx = 0;
                if (idx >= rowObj.elements.length) idx = rowObj.elements.length - 1;
                var cardEl = rowObj.elements[idx];
                if (!cardEl) return;

                var viewportW = rowObj.$viewport ? rowObj.$viewport[0].clientWidth : window.innerWidth;
                var trackW = rowObj.$track[0].scrollWidth;
                var maxX = Math.max(0, trackW - viewportW);
                var targetX = Math.max(0, cardEl.offsetLeft - 8);
                if (targetX > maxX) targetX = maxX;
                rowObj.$track.css({
                    '-webkit-transform': 'translate3d(' + (-Math.round(targetX)) + 'px, 0, 0)',
                    'transform': 'translate3d(' + (-Math.round(targetX)) + 'px, 0, 0)'
                });
            }

            function getLampaBgMode() {
                try {
                    if (Lampa.Storage && typeof Lampa.Storage.field === 'function') {
                        if (Lampa.Storage.field('background') === false) return 'off';
                        var bt = String(Lampa.Storage.field('background_type') || 'simple');
                        if (bt === 'poster') return 'poster';
                        return 'native'; // 'simple' (градиент цветов) или 'complex' (градиент + боке)
                    }
                } catch (e) {}
                return 'native';
            }

            function syncScrolledBackgroundClasses(isFirst) {
                var mode = getLampaBgMode();
                var useNative = !isFirst && mode === 'native';
                var usePoster = !isFirst && mode === 'poster';
                $root.toggleClass('tv-home--scrolled', !isFirst);
                $root.toggleClass('tv-home--bg-native', useNative);
                $root.toggleClass('tv-home--bg-poster', usePoster);
                $('body').toggleClass('tv-home-scrolled-native', useNative);
                $('body').toggleClass('tv-head-scrolled', !isFirst);
            }

            function updateLowerRowBackground(card, extraItem) {
                if (destroyed || paused || isActiveHeroView() || !card) return;

                if (lowerBgTimer) {
                    clearTimeout(lowerBgTimer);
                    lowerBgTimer = null;
                }

                var mode = getLampaBgMode();
                syncScrolledBackgroundClasses(false);
                if (mode === 'off') return;

                if (mode === 'native') {
                    // Встроенный градиент Lampa (Простой / Сложный) по цветам заставки/постера
                    try {
                        if (Lampa.Background && typeof Lampa.Background.change === 'function') {
                            var imgForGrad = '';
                            if (Lampa.Utils && typeof Lampa.Utils.cardImgBackground === 'function') {
                                imgForGrad = Lampa.Utils.cardImgBackground(card) || '';
                            }
                            if (!imgForGrad) {
                                var p = (extraItem && (extraItem.still_path || extraItem.screen)) || card.screen || card.poster_path || card.backdrop_path || card.poster || card.card_poster || card.img || '';
                                if (p) imgForGrad = resolveImgUrl(p, 'w300');
                            }
                            Lampa.Background.change(imgForGrad);
                        }
                    } catch (e) {}
                    return;
                }

                // Режим «Картинка» (poster): плавно подгружаем задник выбранной карточки
                currentHeroCardId = null;
                lowerBgTimer = setTimeout(function () {
                    lowerBgTimer = null;
                    if (destroyed || paused || isActiveHeroView()) return;
                    var rawPath = card.backdrop_path ||
                        (extraItem && (extraItem.still_path || extraItem.screen)) ||
                        card.screen ||
                        card.background_image ||
                        card.poster ||
                        card.card_poster ||
                        card.poster_path ||
                        card.img || '';
                    if (!rawPath) return;
                    var bgUrl = resolveImgUrl(rawPath, 'w1280');
                    if (bgUrl) setHeroBackgroundSmooth(bgUrl, false);
                }, 160);
            }

            function updateVerticalScroll() {
                if (!rows.length) return;
                var curRowObj = rows[activeRow];
                var showHero = isHeroRow(curRowObj);

                if (isExtended) {
                    $root.toggleClass('tv-home--hero-hidden', !showHero);
                    syncScrolledBackgroundClasses(showHero);

                    if (showHero) {
                        if (lowerBgTimer) {
                            clearTimeout(lowerBgTimer);
                            lowerBgTimer = null;
                        }
                        var extY = (curRowObj && curRowObj.$el && curRowObj.$el[0]) ? Math.max(0, curRowObj.$el[0].offsetTop) : 0;
                        $scroll.css({
                            '-webkit-transform': 'translate3d(0, ' + (-Math.round(extY)) + 'px, 0)',
                            'transform': 'translate3d(0, ' + (-Math.round(extY)) + 'px, 0)'
                        });
                        if (!carouselTimer && carouselSlides.length > 1 && HomeSections.isHeroCarouselEnabled() && !paused && !destroyed) {
                            startCarousel(carouselSlides);
                        }
                        return;
                    }

                    // Широкие ряды (Продолжить просмотр, Новые серии, Ближайшие выходы эпизодов, Shots) — без Hero, в обычном виде
                    stopCarousel();
                    if (!curRowObj || !curRowObj.$el || !curRowObj.$el[0]) return;
                    var bfExt = parseFloat($('body').css('font-size')) || 16;
                    var headOffExt = Math.round(bfExt * 5.2);
                    var vpHExt = ($root[0] && $root[0].clientHeight) || window.innerHeight || 720;
                    var rElExt = curRowObj.$el[0];
                    var rTopExt = ($rowsWrap[0] ? $rowsWrap[0].offsetTop : 0) + rElExt.offsetTop;
                    var rHExt = rElExt.offsetHeight || Math.round(bfExt * 14);
                    var desTopExt = Math.round((vpHExt - rHExt) * 0.34);
                    var maxTopExt = Math.max(headOffExt, Math.round(vpHExt * 0.28));
                    if (desTopExt > maxTopExt) desTopExt = maxTopExt;
                    if (desTopExt < headOffExt) desTopExt = headOffExt;
                    var tYExt = Math.max(0, rTopExt - desTopExt);
                    $scroll.css({
                        '-webkit-transform': 'translate3d(0, ' + (-Math.round(tYExt)) + 'px, 0)',
                        'transform': 'translate3d(0, ' + (-Math.round(tYExt)) + 'px, 0)'
                    });
                    return;
                }

                var isFirst = (activeRow === 0);
                syncScrolledBackgroundClasses(isFirst);

                if (isFirst) {
                    if (lowerBgTimer) {
                        clearTimeout(lowerBgTimer);
                        lowerBgTimer = null;
                    }
                    $scroll.css({
                        '-webkit-transform': 'translate3d(0, 0, 0)',
                        'transform': 'translate3d(0, 0, 0)'
                    });
                    if (!carouselTimer && carouselSlides.length > 1 && HomeSections.isHeroCarouselEnabled() && !paused && !destroyed) {
                        startCarousel(carouselSlides);
                    }
                    return;
                }

                stopCarousel();
                var rowObj = rows[activeRow];
                if (!rowObj || !rowObj.$el || !rowObj.$el[0]) return;

                var baseFont = parseFloat($('body').css('font-size')) || 16;
                var headOffset = Math.round(baseFont * 5.2);
                var viewportH = ($root[0] && $root[0].clientHeight) || window.innerHeight || 720;
                var rowEl = rowObj.$el[0];
                var rowTop = ($rowsWrap[0] ? $rowsWrap[0].offsetTop : 0) + rowEl.offsetTop;
                var rowH = rowEl.offsetHeight || Math.round(baseFont * 18);

                var desiredTop = Math.round((viewportH - rowH) * 0.34);
                var maxTop = Math.max(headOffset, Math.round(viewportH * 0.28));
                if (desiredTop > maxTop) desiredTop = maxTop;
                if (desiredTop < headOffset) desiredTop = headOffset;

                var bottomMargin = Math.round(baseFont * 1.2);
                if (desiredTop + rowH + bottomMargin > viewportH) {
                    desiredTop = Math.max(headOffset, viewportH - rowH - bottomMargin);
                }

                var targetY = Math.max(0, rowTop - desiredTop);
                $scroll.css({
                    '-webkit-transform': 'translate3d(0, ' + (-Math.round(targetY)) + 'px, 0)',
                    'transform': 'translate3d(0, ' + (-Math.round(targetY)) + 'px, 0)'
                });
            }

            function openCardContextMenu(rowObj, card, cwItem, cardEl) {
                if (!card) return;
                var menu = [];

                if (cwItem) {
                    menu.push({
                        title: t('tv_home_mark_watched'),
                        subtitle: t('tv_home_mark_watched_sub'),
                        __tv_mark_watched_action: true,
                        onSelect: function () {
                            ContinueWatching.markAsWatched(cwItem);
                            removeContinueCard(rowObj, cardEl);
                            Lampa.Noty.show(t('tv_home_marked_watched_noty'));
                        }
                    });
                }

                menu.push({
                    title: t('tv_home_open_card'),
                    onSelect: function () {
                        openMovieCard(card);
                    }
                });

                var marks = [
                    { type: 'book', label: Lampa.Lang.translate('title_book') || 'Закладки' },
                    { type: 'wath', label: Lampa.Lang.translate('title_wath') || 'Позже' },
                    { type: 'like', label: Lampa.Lang.translate('title_like') || 'Нравится' }
                ];
                for (var m = 0; m < marks.length; m++) {
                    (function (mk) {
                        var active = hasFavoriteMark(mk.type, card);
                        menu.push({
                            title: mk.label,
                            subtitle: active ? '✓' : '',
                            onSelect: function () {
                                toggleFavoriteMark(mk.type, card);
                            }
                        });
                    })(marks[m]);
                }

                // Плагины с контекстным меню (например, Filmix)
                try {
                    if (Lampa.Manifest && Array.isArray(Lampa.Manifest.plugins)) {
                        for (var p = 0; p < Lampa.Manifest.plugins.length; p++) {
                            var pl = Lampa.Manifest.plugins[p];
                            if (pl && pl.type === 'video' && typeof pl.onContextMenu === 'function' && typeof pl.onContextLauch === 'function') {
                                (function (plugin) {
                                    var meta = plugin.onContextMenu(card) || {};
                                    menu.push({
                                        title: meta.name || plugin.name || 'Plugin',
                                        subtitle: meta.description || '',
                                        onSelect: function () {
                                            plugin.onContextLauch(card);
                                        }
                                    });
                                })(pl);
                            }
                        }
                    }
                } catch (e) {}

                var prevCtrl = Lampa.Controller.enabled() ? Lampa.Controller.enabled().name : 'content';

                Lampa.Select.show({
                    title: Lampa.Lang.translate('title_action') || 'Действие',
                    items: menu,
                    onBack: function () {
                        Lampa.Controller.toggle(prevCtrl);
                    },
                    onBeforeClose: function () {
                        Lampa.Controller.toggle(prevCtrl);
                        return true;
                    }
                });
            }

            function removeContinueCard(rowObj, cardEl) {
                if (!rowObj || !cardEl) return;
                var idx = rowObj.elements.indexOf(cardEl);
                if (idx === -1) return;

                rowObj.elements.splice(idx, 1);
                if (rowObj.items && rowObj.items.length > idx) {
                    rowObj.items.splice(idx, 1);
                }
                $(cardEl).remove();

                if (!rowObj.elements.length) {
                    // Вся строка «Продолжить просмотр» стала пустой — удаляем строку и переводим фокус
                    var rIdx = rows.indexOf(rowObj);
                    if (rIdx >= 0) {
                        rowObj.$el.remove();
                        rows.splice(rIdx, 1);
                        if (rows.length) {
                            var nextRow = Math.min(rIdx, rows.length - 1);
                            focusRowCard(nextRow, rows[nextRow].activeCardIdx || 0);
                        }
                    }
                    return;
                }

                // Обновляем счётчик в заголовке (для «Продолжить просмотр») и смещаем фокус на соседнюю карточку
                if (rowObj.type === 'continue' && rowObj.$sub) {
                    rowObj.$sub.text(ContinueWatching.formatCountSubtitle(rowObj.elements.length));
                }
                var nextIdx = Math.min(idx, rowObj.elements.length - 1);
                rowObj.activeCardIdx = nextIdx;
                var curRowIdx = rows.indexOf(rowObj);
                if (curRowIdx >= 0) {
                    focusRowCard(curRowIdx, nextIdx);
                }
            }

            function refreshShikimoriHomeCard($card, card) {
                if (!$card || !card || !card.shikimori) return;
                var sched = ShikimoriCatalog.scheduleText(card.shikimori);
                var $schedEl = $card.find('.tv-home-card__badge--schedule');
                if (sched) {
                    if (!$schedEl.length) {
                        $schedEl = $('<div class="tv-home-card__badge tv-home-card__badge--schedule"></div>');
                        $card.find('.tv-home-card__top-right').append($schedEl);
                    }
                    $schedEl.text(sched);
                } else if ($schedEl.length) {
                    $schedEl.remove();
                }

                var prog = ShikimoriCatalog.progressText(card);
                if (prog) {
                    var yr = getCardYear(card);
                    var mText = yr ? (yr + ' • ' + prog) : prog;
                    var $meta = $card.find('.tv-home-card__meta');
                    if (!$meta.length) {
                        $meta = $('<div class="tv-home-card__meta"></div>');
                        $card.append($meta);
                    }
                    $meta.text(mText);
                }
            }

            function bindCardEvents($card, rowObj, card, cardIdx, cwItem, onEnterFn) {
                var dom = $card[0];
                $card.on('hover:focus', function () {
                    var rIdx = rows.indexOf(rowObj);
                    if (rIdx >= 0) activeRow = rIdx;
                    var cIdx = rowObj.elements.indexOf(dom);
                    if (cIdx >= 0) rowObj.activeCardIdx = cIdx;

                    if (card && card.shikimori) {
                        refreshShikimoriHomeCard($card, card);
                    }

                    updateHorizontalScroll(rowObj);
                    updateVerticalScroll();

                    if (isHeroRow(rowObj) && card) {
                        updateHeroForCard(card, activeRow === 0 ? (cIdx >= 0 ? cIdx : cardIdx) : -1);
                    } else if (card) {
                        var rawItem = rowObj.items && rowObj.items[cIdx >= 0 ? cIdx : cardIdx];
                        updateLowerRowBackground(card, rawItem || cwItem || null);
                    }

                    if (activeRow >= rows.length - 2) {
                        maybeLoadNextBatch();
                    }
                });

                $card.on('hover:enter', function () {
                    if (typeof onEnterFn === 'function') onEnterFn();
                    else if (card && card.shikimori) ShikimoriCatalog.openCard(card);
                    else if (card && card.params && card.params.emit && typeof card.params.emit.onlyEnter === 'function') card.params.emit.onlyEnter();
                    else if (card) openMovieCard(card);
                });

                function handleCardLong() {
                    if (!card) return;
                    if (card.shikimori) {
                        ShikimoriCatalog.showMenu(card, function () {
                            removeContinueCard(rowObj, dom);
                        });
                        return;
                    }
                    if (card.params && card.params.emit && typeof card.params.emit.onlyLong === 'function') {
                        card.params.emit.onlyLong.call({ html: dom });
                        return;
                    }
                    openCardContextMenu(rowObj, card, cwItem || null, dom);
                }

                $card.on('hover:long', handleCardLong);

                $card.on('contextmenu', function (ev) {
                    if (ev && ev.preventDefault) ev.preventDefault();
                    handleCardLong();
                });
            }

            function removeShikimoriCard(cardEl) {
                var idx = shikiElements.indexOf(cardEl);
                if (idx < 0) return;
                shikiElements.splice(idx, 1);
                shikiItems.splice(idx, 1);
                $(cardEl).closest('.tv-shiki-grid__cell').remove();
                if (!shikiElements.length) {
                    shikiActiveIdx = 0;
                    $rowsWrap.append('<div class="tv-home__empty">' + escapeHtml(Lampa.Lang.translate('empty_title') || 'Порожньо') + '</div>');
                    Lampa.Controller.collectionSet($root);
                    return;
                }
                var nextIdx = Math.min(idx, shikiElements.length - 1);
                focusShikimoriCard(nextIdx);
            }

            function bindShikimoriCardEvents($card, card) {
                var dom = $card[0];
                $card.on('hover:focus', function () {
                    var cIdx = shikiElements.indexOf(dom);
                    if (cIdx >= 0) shikiActiveIdx = cIdx;
                    if (card && card.shikimori) {
                        refreshShikimoriHomeCard($card, card);
                    }
                    updateShikimoriScrollAndHero();
                    var cols = Math.max(1, shikiCols);
                    var rowIdx = Math.floor(shikiActiveIdx / cols);
                    var totalRows = Math.ceil(shikiElements.length / cols);
                    if (rowIdx >= totalRows - 2) {
                        maybeLoadNextBatch();
                    }
                });

                $card.on('hover:enter', function () {
                    if (card && card.shikimori) ShikimoriCatalog.openCard(card);
                    else if (card) openMovieCard(card);
                });

                function handleShikiLong() {
                    if (!card) return;
                    ShikimoriCatalog.showMenu(card, function () {
                        removeShikimoriCard(dom);
                    });
                }

                $card.on('hover:long', handleShikiLong);
                $card.on('contextmenu', function (ev) {
                    if (ev && ev.preventDefault) ev.preventDefault();
                    handleShikiLong();
                });
            }

            function createPosterCard(card, rowObj, cardIdx) {
                var isShiki = !!(card && card.shikimori);
                var innerCard = (card && card.card && !card.poster_path && !card.poster) ? card.card : card;
                var posterUrl = resolveImgUrl(
                    card.poster_path || card.poster || card.img || card.screen || card.card_poster || card.still_path ||
                    (innerCard ? (innerCard.poster_path || innerCard.poster || innerCard.backdrop_path || innerCard.img) : ''),
                    'w342'
                );
                var ratingScore = isShiki
                    ? ImdbCardRatings.formatScore(card.shikimori.score || card.vote_average)
                    : ImdbCardRatings.getRating(card).score;
                var quality = isShiki ? '' : getCardQualityBadge(card);
                var epBadge = isShiki ? ShikimoriCatalog.badgeText(card.shikimori) : getImmediateLastSeasonBadge(card);
                var shikiSched = isShiki ? ShikimoriCatalog.scheduleText(card.shikimori) : '';
                var watchPct = getCardWatchPercent(card);
                var title = getCardTitle(card);
                var year = getCardYear(card);
                var metaText = '';
                if (isShiki) {
                    var shikiProg = ShikimoriCatalog.progressText(card);
                    metaText = year && shikiProg ? (year + ' • ' + shikiProg) : (shikiProg || year || '');
                } else {
                    var genres = ImdbCardRatings.getCardGenres(card, 1);
                    metaText = year && genres.length ? (year + ' • ' + genres[0]) : (year || (genres[0] || ''));
                }

                var $card = $(
                    '<div class="tv-home-card selector">' +
                        '<div class="tv-home-card__box">' +
                            '<img class="tv-home-card__img" loading="lazy" alt="" />' +
                            (ratingScore ? '<div class="tv-home-card__rating">' + escapeHtml(ratingScore) + '</div>' : '') +
                            '<div class="tv-home-card__top-right"></div>' +
                            (watchPct > 0 ? '<div class="tv-home-card__progress"><div class="tv-home-card__progress-bar" style="width:' + watchPct + '%"></div></div>' : '') +
                        '</div>' +
                        '<div class="tv-home-card__title"></div>' +
                        (metaText ? '<div class="tv-home-card__meta"></div>' : '') +
                    '</div>'
                );

                var $tr = $card.find('.tv-home-card__top-right');
                if (epBadge) $tr.append('<div class="tv-home-card__badge tv-home-card__badge--ep">' + escapeHtml(epBadge) + '</div>');
                if (quality) $tr.append('<div class="tv-home-card__badge tv-home-card__badge--quality">' + escapeHtml(quality) + '</div>');
                if (shikiSched) $tr.append('<div class="tv-home-card__badge tv-home-card__badge--schedule">' + escapeHtml(shikiSched) + '</div>');

                if (!isShiki && !epBadge && isSerialMovie(card)) {
                    resolveLastSeasonBadgeAsync(card, function (resolvedBadge) {
                        if (destroyed || !resolvedBadge) return;
                        var $existing = $tr.find('.tv-home-card__badge--ep');
                        if ($existing.length) $existing.text(resolvedBadge);
                        else $tr.prepend('<div class="tv-home-card__badge tv-home-card__badge--ep">' + escapeHtml(resolvedBadge) + '</div>');
                    });
                }

                var $img = $card.find('.tv-home-card__img');
                $img.on('load', function () { $img.addClass('is-loaded'); });
                if (isShiki) {
                    ShikimoriCatalog.posterFallback($img[0], card);
                }
                if (posterUrl) {
                    $img.attr('src', posterUrl);
                    if ($img[0] && $img[0].complete && $img[0].naturalWidth > 0) {
                        $img.addClass('is-loaded');
                    }
                }
                $card.find('.tv-home-card__title').text(title);
                if (metaText) $card.find('.tv-home-card__meta').text(metaText);

                if (isShikimoriMode && !rowObj) {
                    bindShikimoriCardEvents($card, card);
                } else {
                    bindCardEvents($card, rowObj, card, cardIdx, null, function () {
                        if (isShiki) ShikimoriCatalog.openCard(card);
                        else if (card && card.params && card.params.emit && typeof card.params.emit.onlyEnter === 'function') card.params.emit.onlyEnter();
                        else openMovieCard(card);
                    });
                }

                return $card;
            }

            function createContinueCard(cwItem, rowObj, cardIdx) {
                var card = cwItem.card;
                var imgPath = cwItem.still_path || card.backdrop_path || card.poster_path;
                var imgUrl = resolveImgUrl(imgPath, 'w500');
                var pct = Math.max(2, Math.min(80, cwItem.percent || 0));

                var $card = $(
                    '<div class="tv-home-wide selector">' +
                        '<div class="tv-home-wide__box">' +
                            '<img class="tv-home-wide__img" loading="lazy" alt="" />' +
                            '<div class="tv-home-wide__vignette"></div>' +
                            (cwItem.badge ? '<div class="tv-home-wide__badge">' + escapeHtml(cwItem.badge) + '</div>' : '') +
                            '<div class="tv-home-wide__progress">' +
                                '<div class="tv-home-wide__progress-bar" style="width:' + pct + '%"></div>' +
                            '</div>' +
                        '</div>' +
                        '<div class="tv-home-wide__title"></div>' +
                        '<div class="tv-home-wide__sub"></div>' +
                    '</div>'
                );

                var $img = $card.find('.tv-home-wide__img');
                if (imgUrl) {
                    $img.on('load', function () { $img.addClass('is-loaded'); });
                    $img.attr('src', imgUrl);
                }
                $card.find('.tv-home-wide__title').text(getCardTitle(card));
                $card.find('.tv-home-wide__sub').text(cwItem.subtitle || '');

                bindCardEvents($card, rowObj, card, cardIdx, cwItem, function () {
                    openMovieCard(card);
                });

                return $card;
            }

            function createNewEpisodeCard(epItem, rowObj, cardIdx) {
                var card = epItem.card;
                var imgPath = epItem.still_path || card.backdrop_path || card.poster_path || card.poster || card.img;
                var imgUrl = resolveImgUrl(imgPath, 'w500');

                var $card = $(
                    '<div class="tv-home-wide tv-home-wide--ep selector">' +
                        '<div class="tv-home-wide__box">' +
                            '<img class="tv-home-wide__img" loading="lazy" alt="" />' +
                            '<div class="tv-home-wide__vignette"></div>' +
                            (epItem.badge ? '<div class="tv-home-wide__badge">' + escapeHtml(epItem.badge) + '</div>' : '') +
                            (epItem.dateText ? '<div class="tv-home-wide__date">' + escapeHtml(epItem.dateText) + '</div>' : '') +
                        '</div>' +
                        '<div class="tv-home-wide__title"></div>' +
                    '</div>'
                );

                var $img = $card.find('.tv-home-wide__img');
                if (imgUrl) {
                    $img.on('load', function () { $img.addClass('is-loaded'); });
                    $img.attr('src', imgUrl);
                    if ($img[0] && $img[0].complete && $img[0].naturalWidth > 0) {
                        $img.addClass('is-loaded');
                    }
                }
                $card.find('.tv-home-wide__title').text(getCardTitle(card));

                bindCardEvents($card, rowObj, card, cardIdx, null, function () {
                    openMovieCard(card);
                });

                return $card;
            }

            function createShotCard(shotItem, rowObj, cardIdx) {
                var imgPath = shotItem.screen || shotItem.img || shotItem.card_poster || '';
                var imgUrl = resolveImgUrl(imgPath, 'w500');
                var title = shotItem.card_title || shotItem.title || '';
                var year = shotItem.card_year ? String(shotItem.card_year).slice(0, 4) : '';
                var likedCount = parseInt(shotItem.liked, 10) || 0;
                var likedBadge = '';
                if (likedCount > 0) {
                    var shortNum = (Lampa.Utils && typeof Lampa.Utils.bigNumberToShort === 'function')
                        ? Lampa.Utils.bigNumberToShort(likedCount)
                        : String(likedCount);
                    likedBadge = '♥ ' + shortNum;
                }

                var linkedCard = {
                    id: shotItem.card_id || shotItem.id,
                    title: title,
                    name: shotItem.card_type === 'tv' ? title : undefined,
                    original_name: shotItem.card_type === 'tv' ? title : undefined,
                    release_date: year,
                    poster_path: shotItem.card_poster || '',
                    screen: shotItem.screen || '',
                    card_poster: shotItem.card_poster || ''
                };

                var $card = $(
                    '<div class="tv-home-wide tv-home-wide--shot selector">' +
                        '<div class="tv-home-wide__box">' +
                            '<img class="tv-home-wide__img" loading="lazy" alt="" />' +
                            '<div class="tv-home-wide__vignette"></div>' +
                            (likedBadge ? '<div class="tv-home-wide__badge">' + escapeHtml(likedBadge) + '</div>' : '') +
                        '</div>' +
                        '<div class="tv-home-wide__title"></div>' +
                        (year ? '<div class="tv-home-wide__sub"></div>' : '') +
                    '</div>'
                );

                var $img = $card.find('.tv-home-wide__img');
                if (imgUrl) {
                    $img.on('load', function () { $img.addClass('is-loaded'); });
                    $img.attr('src', imgUrl);
                    if ($img[0] && $img[0].complete && $img[0].naturalWidth > 0) {
                        $img.addClass('is-loaded');
                    }
                }
                $card.find('.tv-home-wide__title').text(title);
                if (year) $card.find('.tv-home-wide__sub').text(year);

                bindCardEvents($card, rowObj, linkedCard, cardIdx, null, function () {
                    try {
                        if (shotItem.params && typeof shotItem.params.createInstance === 'function') {
                            var inst = shotItem.params.createInstance(shotItem);
                            if (inst && typeof inst.emit === 'function') {
                                inst.emit('enter');
                                return;
                            }
                        }
                    } catch (e) {}
                    if (linkedCard.id) openMovieCard(linkedCard);
                });

                return $card;
            }

            function createMoreTile(rowObj, isWide, onMoreFn) {
                var moreText = (Lampa.Lang && Lampa.Lang.translate('more')) || t('tv_home_more_action');
                var $tile = $(
                    '<div class="card-more tv-home-more selector' + (isWide ? ' tv-home-more--wide' : '') + '">' +
                        '<div class="card-more__box tv-home-more__box">' +
                            '<div class="card-more__title tv-home-more__title"></div>' +
                        '</div>' +
                    '</div>'
                );
                $tile.find('.tv-home-more__title').text(moreText);
                var dom = $tile[0];
                $tile.on('hover:focus', function () {
                    var rIdx = rows.indexOf(rowObj);
                    if (rIdx >= 0) activeRow = rIdx;
                    var cIdx = rowObj.elements.indexOf(dom);
                    if (cIdx >= 0) rowObj.activeCardIdx = cIdx;
                    updateHorizontalScroll(rowObj);
                    updateVerticalScroll();
                });
                $tile.on('hover:enter', function () {
                    if (typeof onMoreFn === 'function') onMoreFn();
                });
                return $tile;
            }

            function buildRowObject(spec, isFirstRow) {
                var $row = $(
                    '<div class="tv-home-row' + (isFirstRow ? ' tv-home-row--first' : '') + '" data-block-id="' + escapeHtml(spec.id) + '">' +
                        '<div class="tv-home-row__head' + ((isFirstRow || spec.hideHead) ? ' hide' : '') + '">' +
                            '<div class="tv-home-row__title"></div>' +
                            '<div class="tv-home-row__sub"></div>' +
                        '</div>' +
                        '<div class="tv-home-row__viewport">' +
                            '<div class="tv-home-row__track"></div>' +
                        '</div>' +
                    '</div>'
                );

                var $title = $row.find('.tv-home-row__title');
                var $sub = $row.find('.tv-home-row__sub');
                var $viewport = $row.find('.tv-home-row__viewport');
                var $track = $row.find('.tv-home-row__track');

                $title.text(spec.title || '');
                if (spec.subtitle) $sub.text(spec.subtitle);

                var rowObj = {
                    id: spec.id,
                    type: spec.type,
                    title: spec.title || '',
                    data: spec.data || null,
                    items: spec.items || [],
                    $el: $row,
                    $sub: $sub,
                    $viewport: $viewport,
                    $track: $track,
                    elements: [],
                    activeCardIdx: 0,
                    onMore: spec.onMore || null
                };

                if (typeof spec.onMore === 'function') {
                    $row.data('tv_more_fn', spec.onMore);
                }

                var i, $c;
                if (spec.type === 'continue') {
                    for (i = 0; i < spec.items.length; i++) {
                        $c = createContinueCard(spec.items[i], rowObj, i);
                        $track.append($c);
                        rowObj.elements.push($c[0]);
                    }
                } else if (spec.type === 'new_episodes') {
                    for (i = 0; i < spec.items.length; i++) {
                        $c = createNewEpisodeCard(spec.items[i], rowObj, i);
                        $track.append($c);
                        rowObj.elements.push($c[0]);
                    }
                } else if (spec.type === 'shots') {
                    var shotLimit = Math.min(spec.items.length, 24);
                    for (i = 0; i < shotLimit; i++) {
                        $c = createShotCard(spec.items[i], rowObj, i);
                        $track.append($c);
                        rowObj.elements.push($c[0]);
                    }
                } else {
                    var cards = spec.items || [];
                    var maxCards = Math.min(cards.length, 24);
                    for (i = 0; i < maxCards; i++) {
                        $c = createPosterCard(cards[i], rowObj, i);
                        $track.append($c);
                        rowObj.elements.push($c[0]);
                    }
                    if (typeof spec.onMore === 'function') {
                        var $more = createMoreTile(rowObj, false, spec.onMore);
                        $track.append($more);
                        rowObj.elements.push($more[0]);
                    }
                }

                return rowObj;
            }

            function focusRowCard(rowIdx, cardIdx) {
                if (!rows.length || destroyed) return;
                if (rowIdx < 0) rowIdx = 0;
                if (rowIdx >= rows.length) rowIdx = rows.length - 1;
                var rowObj = rows[rowIdx];
                if (!rowObj || !rowObj.elements.length) return;

                if (cardIdx < 0) cardIdx = 0;
                if (cardIdx >= rowObj.elements.length) cardIdx = rowObj.elements.length - 1;

                activeRow = rowIdx;
                rowObj.activeCardIdx = cardIdx;
                var targetEl = rowObj.elements[cardIdx];

                Lampa.Controller.collectionSet(rowObj.$track);
                Lampa.Controller.collectionFocus(targetEl, rowObj.$track);

                updateHorizontalScroll(rowObj);
                updateVerticalScroll();

                var curItem = rowObj.items && rowObj.items[cardIdx];
                var curCard = curItem && curItem.card ? curItem.card : curItem;
                if (isHeroRow(rowObj)) {
                    if (curCard) updateHeroForCard(curCard, activeRow === 0 ? cardIdx : -1);
                } else {
                    if (curCard) updateLowerRowBackground(curCard, curItem || null);
                }

                if (activeRow >= rows.length - 2) {
                    maybeLoadNextBatch();
                }
            }

            function appendSpecsOrdered(specs) {
                if (!specs || !specs.length) return;
                var rank = HomeSections.getRankMap();
                var fallbackBase = 1000;

                var filtered = [];
                for (var i = 0; i < specs.length; i++) {
                    var sp = specs[i];
                    if (!sp || !sp.id || !sp.items || !sp.items.length) continue;
                    var dedupeKey = screenMode === 'category' ? (sp.id + '_' + (sp.title || '')) : sp.id;
                    if (seenBlockIds[dedupeKey]) continue;

                    // На страницах категорий скрытие из настроек Главной применяем только к общим блокам
                    if (screenMode === 'main') {
                        if (!HomeSections.isBlockEnabled(sp.id)) continue;
                    } else if (sp.id === 'continue_watching' || sp.id === 'new_episodes' || sp.id === 'upcoming_episodes') {
                        if (!HomeSections.isBlockEnabled(sp.id)) continue;
                    }

                    seenBlockIds[dedupeKey] = true;
                    var itemRank;
                    if (screenMode === 'main') {
                        itemRank = typeof rank[sp.id] === 'number' ? rank[sp.id] : (fallbackBase + i);
                    } else {
                        // В категориях: 1-й ряд API сверху (Hero), затем Продолжить просмотр, Новые серии, Ближайшие, остальные по порядку
                        if (i === 0 && sp.type === 'poster' && rows.length === 0) itemRank = 0;
                        else if (sp.id === 'continue_watching') itemRank = 1;
                        else if (sp.id === 'new_episodes') itemRank = 2;
                        else if (sp.id === 'upcoming_episodes') itemRank = 3;
                        else itemRank = 10 + i;
                    }

                    filtered.push({
                        spec: sp,
                        rank: itemRank,
                        seq: i
                    });
                }

                filtered.sort(function (a, b) {
                    if (a.rank !== b.rank) return a.rank - b.rank;
                    return a.seq - b.seq;
                });

                for (var k = 0; k < filtered.length; k++) {
                    var isFirst = (rows.length === 0);
                    var rowObj = buildRowObject(filtered[k].spec, isFirst);
                    if (rowObj.elements.length) {
                        rows.push(rowObj);
                        $rowsWrap.append(rowObj.$el);
                    }
                }
            }

            function buildApiSpecs(apiRows) {
                var specs = [];
                if (!Array.isArray(apiRows)) return specs;
                for (var i = 0; i < apiRows.length; i++) {
                    var r = apiRows[i];
                    if (!r || !Array.isArray(r.results) || !r.results.length) continue;
                    if (HomeSections.isNativeContinueRow(r)) continue;

                    var blockId = HomeSections.identifyApiRowBlockId(r);
                    if (blockId === 'shots') {
                        specs.push({
                            id: 'shots',
                            type: 'shots',
                            title: r.title || 'Shots',
                            subtitle: '',
                            items: r.results,
                            data: r,
                            onMore: null
                        });
                        continue;
                    }
                    var isEpisodeRow = (blockId === 'upcoming_episodes') ||
                        !!(r.results[0] && r.results[0].card && r.results[0].episode);

                    if (isEpisodeRow) {
                        var epCards = [];
                        for (var eIdx = 0; eIdx < r.results.length && epCards.length < 20; eIdx++) {
                            var entry = r.results[eIdx];
                            if (!entry || !entry.card) continue;
                            var epObj = entry.episode || entry;
                            epCards.push({
                                card: entry.card,
                                episode: epObj,
                                badge: 'S' + (epObj.season_number || 1) + ' • E' + (epObj.episode_number || 1),
                                dateText: formatShortDate(epObj.air_date || entry.air_date),
                                still_path: epObj.still_path || entry.still_path || ''
                            });
                        }
                        if (epCards.length) {
                            specs.push({
                                id: blockId,
                                type: 'new_episodes',
                                title: r.title || HomeSections.getBlockTitle(blockId),
                                subtitle: '',
                                items: epCards,
                                data: r,
                                onMore: null
                            });
                        }
                        continue;
                    }

                    var customOnlyMore = r.params && r.params.emit && typeof r.params.emit.onlyMore === 'function'
                        ? r.params.emit.onlyMore
                        : null;
                    var hasMore = !!customOnlyMore || (parseInt(r.total_pages, 10) > 1) || !!r.url;
                    (function (rowData, bId, canMore, onlyMoreFn) {
                        specs.push({
                            id: bId,
                            type: 'poster',
                            title: rowData.title || HomeSections.getBlockTitle(bId),
                            subtitle: '',
                            items: rowData.results,
                            data: rowData,
                            onMore: canMore ? function () {
                                if (typeof onlyMoreFn === 'function') onlyMoreFn();
                                else {
                                    var moreObj = {};
                                    for (var rk in rowData) {
                                        if (Object.prototype.hasOwnProperty.call(rowData, rk)) moreObj[rk] = rowData[rk];
                                    }
                                    if (object && object.genres && !moreObj.genres) moreObj.genres = object.genres;
                                    openRowMore(moreObj, object && object.source);
                                }
                            } : null
                        });
                    })(r, blockId, hasMore, customOnlyMore);
                }
                return specs;
            }

            function updateShikimoriScrollAndHero() {
                if (!isShikimoriMode || !shikiElements.length || destroyed) return;
                if (shikiActiveIdx < 0) shikiActiveIdx = 0;
                if (shikiActiveIdx >= shikiElements.length) shikiActiveIdx = shikiElements.length - 1;

                var cols = Math.max(1, shikiCols);
                var rowIdx = Math.floor(shikiActiveIdx / cols);
                var colIdx = shikiActiveIdx % cols;
                var showHero = isExtended || rowIdx === 0;
                var cardEl = shikiElements[shikiActiveIdx];
                var cellEl = cardEl && cardEl.parentNode;
                var curCard = shikiItems[shikiActiveIdx];

                if (isExtended) {
                    $root.toggleClass('tv-home--hero-hidden', false);
                    syncScrolledBackgroundClasses(true);
                    if (lowerBgTimer) {
                        clearTimeout(lowerBgTimer);
                        lowerBgTimer = null;
                    }
                    var extY = (cellEl && typeof cellEl.offsetTop === 'number') ? Math.max(0, cellEl.offsetTop) : 0;
                    $scroll.css({
                        '-webkit-transform': 'translate3d(0, ' + (-Math.round(extY)) + 'px, 0)',
                        'transform': 'translate3d(0, ' + (-Math.round(extY)) + 'px, 0)'
                    });
                    if (!carouselTimer && carouselSlides.length > 1 && HomeSections.isHeroCarouselEnabled() && !paused && !destroyed) {
                        startCarousel(carouselSlides);
                    }
                } else {
                    syncScrolledBackgroundClasses(showHero);
                    if (showHero) {
                        if (lowerBgTimer) {
                            clearTimeout(lowerBgTimer);
                            lowerBgTimer = null;
                        }
                        $scroll.css({
                            '-webkit-transform': 'translate3d(0, 0, 0)',
                            'transform': 'translate3d(0, 0, 0)'
                        });
                        if (!carouselTimer && carouselSlides.length > 1 && HomeSections.isHeroCarouselEnabled() && !paused && !destroyed) {
                            startCarousel(carouselSlides);
                        }
                    } else {
                        stopCarousel();
                        if (cellEl) {
                            var baseFont = parseFloat($('body').css('font-size')) || 16;
                            var headOffset = Math.round(baseFont * 5.2);
                            var viewportH = ($root[0] && $root[0].clientHeight) || window.innerHeight || 720;
                            var rowTop = ($rowsWrap[0] ? $rowsWrap[0].offsetTop : 0) + cellEl.offsetTop;
                            var rowH = cellEl.offsetHeight || Math.round(baseFont * 18);
                            var desiredTop = Math.round((viewportH - rowH) * 0.34);
                            var maxTop = Math.max(headOffset, Math.round(viewportH * 0.28));
                            if (desiredTop > maxTop) desiredTop = maxTop;
                            if (desiredTop < headOffset) desiredTop = headOffset;
                            var bottomMargin = Math.round(baseFont * 1.2);
                            if (desiredTop + rowH + bottomMargin > viewportH) {
                                desiredTop = Math.max(headOffset, viewportH - rowH - bottomMargin);
                            }
                            var targetY = Math.max(0, rowTop - desiredTop);
                            $scroll.css({
                                '-webkit-transform': 'translate3d(0, ' + (-Math.round(targetY)) + 'px, 0)',
                                'transform': 'translate3d(0, ' + (-Math.round(targetY)) + 'px, 0)'
                            });
                        }
                    }
                }

                if (curCard) {
                    if (showHero) {
                        updateHeroForCard(curCard, rowIdx === 0 ? colIdx : -1);
                    } else {
                        updateLowerRowBackground(curCard, null);
                    }
                }
            }

            function focusShikimoriCard(idx) {
                if (!shikiElements.length || destroyed) return;
                if (idx < 0) idx = 0;
                if (idx >= shikiElements.length) idx = shikiElements.length - 1;
                shikiActiveIdx = idx;
                var targetEl = shikiElements[idx];

                Lampa.Controller.collectionSet($shikiGrid);
                Lampa.Controller.collectionFocus(targetEl, $shikiGrid);

                updateShikimoriScrollAndHero();

                var cols = Math.max(1, shikiCols);
                var rowIdx = Math.floor(shikiActiveIdx / cols);
                var totalRows = Math.ceil(shikiElements.length / cols);
                if (rowIdx >= totalRows - 2) {
                    maybeLoadNextBatch();
                }
            }

            function appendShikimoriCards(cards) {
                if (!Array.isArray(cards) || !cards.length) return;
                if (!$shikiGrid) {
                    $shikiGrid = $('<div class="tv-shiki-grid"></div>');
                    $rowsWrap.append($shikiGrid);
                }
                var pct = getShikiCellWidthPct(shikiCols);
                for (var i = 0; i < cards.length; i++) {
                    var cCard = cards[i];
                    var $cEl = createPosterCard(cCard, null, shikiItems.length);
                    var $cell = $('<div class="tv-shiki-grid__cell"></div>').css('width', pct);
                    $cell.append($cEl);
                    $shikiGrid.append($cell);
                    shikiItems.push(cCard);
                    shikiElements.push($cEl[0]);
                }
            }

            function refreshAllShikimoriRows() {
                if (!isShikimoriMode || !shikiElements.length) return;
                for (var c = 0; c < shikiItems.length; c++) {
                    var card = shikiItems[c];
                    var el = shikiElements[c];
                    if (!card || !el || !card.shikimori) continue;
                    ShikimoriCatalog.syncCardLink(card);
                    var $c = $(el);
                    refreshShikimoriHomeCard($c, card);
                    var pct = getCardWatchPercent(card);
                    var $bar = $c.find('.tv-home-card__progress');
                    if (pct > 0) {
                        if ($bar.length) $bar.find('.tv-home-card__progress-bar').css('width', pct + '%');
                        else $c.find('.tv-home-card__box').append('<div class="tv-home-card__progress"><div class="tv-home-card__progress-bar" style="width:' + pct + '%"></div></div>');
                    } else if ($bar.length) {
                        $bar.remove();
                    }
                }
            }

            function maybeLoadNextBatch() {
                if (isShikimoriMode) {
                    if (destroyed || loadingNext || shikiEnded || !shikiPager) return;
                    loadingNext = true;
                    var nextPage = shikiPage + 1;
                    shikiPager(nextPage, function (data) {
                        loadingNext = false;
                        if (destroyed) return;
                        shikiPage = nextPage;
                        var list = data && Array.isArray(data.results) ? data.results : [];
                        shikiEnded = !data || (typeof data.total_pages === 'number' && data.total_pages <= nextPage);
                        if (list.length) {
                            appendShikimoriCards(list);
                        } else if (!shikiEnded) {
                            maybeLoadNextBatch();
                        }
                    }, function () {
                        loadingNext = false;
                        shikiEnded = true;
                    });
                    return;
                }

                if (destroyed || loadingNext || typeof nextBatchFn !== 'function') return;
                loadingNext = true;
                try {
                    nextBatchFn(function (moreData) {
                        loadingNext = false;
                        if (destroyed) return;
                        var moreSpecs = buildApiSpecs(moreData);
                        if (moreSpecs.length) {
                            appendSpecsOrdered(moreSpecs);
                        }
                    }, function () {
                        loadingNext = false;
                        nextBatchFn = null;
                    });
                } catch (e) {
                    loadingNext = false;
                }
            }

            function refreshContinueRowLive() {
                if (destroyed || !built) return;
                if (!HomeSections.isBlockEnabled('continue_watching')) return;

                var existingIdx = -1;
                for (var i = 0; i < rows.length; i++) {
                    if (rows[i].id === 'continue_watching') {
                        existingIdx = i;
                        break;
                    }
                }

                var freshItems = ContinueWatching.collectItems(mediaFilter);
                if (!freshItems.length) {
                    if (existingIdx >= 0) {
                        rows[existingIdx].$el.remove();
                        rows.splice(existingIdx, 1);
                        if (activeRow >= rows.length) activeRow = Math.max(0, rows.length - 1);
                    }
                    return;
                }

                var newSpec = {
                    id: 'continue_watching',
                    type: 'continue',
                    title: t('tv_home_continue_title'),
                    subtitle: ContinueWatching.formatCountSubtitle(freshItems.length),
                    items: freshItems
                };

                if (existingIdx >= 0) {
                    var oldRow = rows[existingIdx];
                    var isFirst = (existingIdx === 0);
                    var rebuilt = buildRowObject(newSpec, isFirst);
                    rebuilt.activeCardIdx = Math.min(oldRow.activeCardIdx, Math.max(0, rebuilt.elements.length - 1));
                    oldRow.$el.replaceWith(rebuilt.$el);
                    rows[existingIdx] = rebuilt;
                }
            }

            function buildInitial(apiData) {
                if (destroyed) return;
                built = true;

                var initialSpecs = buildApiSpecs(apiData);

                var cwItems = ContinueWatching.collectItems(mediaFilter);
                if (cwItems.length) {
                    initialSpecs.push({
                        id: 'continue_watching',
                        type: 'continue',
                        title: t('tv_home_continue_title'),
                        subtitle: ContinueWatching.formatCountSubtitle(cwItems.length),
                        items: cwItems
                    });
                }

                var epItems = collectNewEpisodes(mediaFilter);
                if (epItems.length) {
                    initialSpecs.push({
                        id: 'new_episodes',
                        type: 'new_episodes',
                        title: t('tv_home_new_episodes_title'),
                        subtitle: t('tv_home_new_episodes_sub'),
                        items: epItems
                    });
                }

                appendSpecsOrdered(initialSpecs);

                if (!rows.length && initialSpecs.length) {
                    // Если пользователь скрыл все блоки — аккуратно покажем пустое состояние
                    $rowsWrap.append('<div class="tv-home__empty">' + escapeHtml(Lampa.Lang.translate('empty_title') || 'Нет отображаемых блоков') + '</div>');
                }

                if (self.activity) {
                    self.activity.loader(false);
                    self.activity.toggle();
                }

                if (rows.length) {
                    var firstItem = rows[0].items && rows[0].items[0];
                    var firstCard = firstItem && firstItem.card ? firstItem.card : firstItem;
                    if (firstCard) updateHeroForCard(firstCard, 0);
                    setTimeout(function () {
                        if (!destroyed && !paused && activeRow === 0) focusRowCard(0, rows[0].activeCardIdx || 0);
                    }, 30);
                }
            }

            function onWheelHandler(ev) {
                if (destroyed || paused) return;
                if (Lampa.Select && typeof Lampa.Select.opened === 'function' && Lampa.Select.opened()) return;
                var dy = ev.deltaY || (ev.originalEvent && ev.originalEvent.deltaY) || 0;
                if (Math.abs(dy) < 10) return;

                if (isShikimoriMode) {
                    if (!shikiElements.length) return;
                    var cols = Math.max(1, shikiCols);
                    var curRow = Math.floor(shikiActiveIdx / cols);
                    var totalRows = Math.ceil(shikiElements.length / cols);
                    if (dy > 0) {
                        if (curRow < totalRows - 1) focusShikimoriCard(Math.min(shikiElements.length - 1, shikiActiveIdx + cols));
                    } else {
                        if (curRow > 0) focusShikimoriCard(shikiActiveIdx - cols);
                    }
                    return;
                }

                if (!rows.length) return;
                if (dy > 0) {
                    if (activeRow < rows.length - 1) focusRowCard(activeRow + 1, rows[activeRow + 1].activeCardIdx || 0);
                } else {
                    if (activeRow > 0) focusRowCard(activeRow - 1, rows[activeRow - 1].activeCardIdx || 0);
                }
            }

            this.create = function () {
                if (self.activity) self.activity.loader(true);
                $root.on('wheel', onWheelHandler);

                if (isShikimoriMode) {
                    $root.data('tv_shiki_reflow', syncShikimoriGridLayout);
                    $(window).on('resize', onShikiWindowResize);
                    shikiCols = computeShikimoriCols();
                    shikiNet = new Lampa.Reguest();
                    shikiPager = ShikimoriCatalog.createPager(shikiNet);
                    shikiPage = (object && object.page) ? (parseInt(object.page, 10) || 1) : 1;
                    shikiEnded = false;

                    var emptyRetries = 0;
                    var loadInitialShiki = function (pageNum) {
                        shikiPager(pageNum, function (data) {
                            if (destroyed) return;
                            var list = data && Array.isArray(data.results) ? data.results : [];
                            shikiPage = pageNum;
                            shikiEnded = !data || (typeof data.total_pages === 'number' && data.total_pages <= pageNum);

                            if (!list.length && !shikiEnded && emptyRetries < 3) {
                                emptyRetries++;
                                loadInitialShiki(pageNum + 1);
                                return;
                            }

                            built = true;
                            syncShikimoriGridLayout(false);
                            appendShikimoriCards(list);

                            if (!shikiElements.length) {
                                $rowsWrap.append('<div class="tv-home__empty">' + escapeHtml(Lampa.Lang.translate('empty_title') || 'Порожньо') + '</div>');
                                if (ShikimoriCatalog.activeFilters()) {
                                    Lampa.Noty.show(t('tv_shiki_empty_filter'));
                                }
                            }

                            if (self.activity) {
                                self.activity.loader(false);
                                self.activity.toggle();
                            }

                            if (shikiElements.length) {
                                var firstCard = shikiItems[0];
                                if (firstCard) updateHeroForCard(firstCard, 0);
                                setTimeout(function () {
                                    if (!destroyed && !paused) {
                                        syncShikimoriGridLayout(false);
                                        focusShikimoriCard(shikiActiveIdx || 0);
                                    }
                                }, 30);
                                if (Math.ceil(shikiElements.length / Math.max(1, shikiCols)) <= 2 && !shikiEnded) {
                                    maybeLoadNextBatch();
                                }
                            }
                        }, function () {
                            if (destroyed) return;
                            built = true;
                            if (self.activity) {
                                self.activity.loader(false);
                                self.activity.toggle();
                            }
                            $rowsWrap.append('<div class="tv-home__empty">' + escapeHtml(Lampa.Lang.translate('empty_title') || 'Порожньо') + '</div>');
                        });
                    };

                    loadInitialShiki(shikiPage);
                    return;
                }

                var apiFn = (screenMode === 'category' && Lampa.Api && typeof Lampa.Api.category === 'function')
                    ? Lampa.Api.category
                    : Lampa.Api.main;
                var nextCall = apiFn.call(Lampa.Api, object || {}, function (data) {
                    buildInitial(data);
                }, function () {
                    if (destroyed) return;
                    if (self.activity) {
                        self.activity.loader(false);
                        self.activity.toggle();
                    }
                    $rowsWrap.append('<div class="tv-home__empty">' + escapeHtml(Lampa.Lang.translate('empty_title') || 'Пусто') + '</div>');
                });

                if (typeof nextCall === 'function') nextBatchFn = nextCall;
            };

            this.start = function () {
                paused = false;
                $('body').addClass('tv-home-active');
                HomeSections.applyCardSizeClass($root);
                syncHomeCompactBgBounds();
                showShikimoriFilterButton();

                if (isShikimoriMode) {
                    syncShikimoriGridLayout(false);
                    if (built) refreshAllShikimoriRows();

                    Lampa.Controller.add('content', {
                        toggle: function () {
                            syncShikimoriGridLayout(false);
                            if (shikiElements.length) {
                                focusShikimoriCard(Math.min(shikiActiveIdx, shikiElements.length - 1));
                            } else {
                                Lampa.Controller.collectionSet($root);
                            }
                        },
                        left: function () {
                            if (!shikiElements.length) {
                                Lampa.Controller.toggle('menu');
                                return;
                            }
                            var cols = Math.max(1, shikiCols);
                            if ((shikiActiveIdx % cols) > 0) {
                                focusShikimoriCard(shikiActiveIdx - 1);
                            } else {
                                Lampa.Controller.toggle('menu');
                            }
                        },
                        right: function () {
                            if (!shikiElements.length) {
                                ShikimoriCatalog.openFilter();
                                return;
                            }
                            var cols = Math.max(1, shikiCols);
                            var rowIdx = Math.floor(shikiActiveIdx / cols);
                            var rowEnd = Math.min(shikiElements.length - 1, (rowIdx + 1) * cols - 1);
                            if (shikiActiveIdx < rowEnd) {
                                focusShikimoriCard(shikiActiveIdx + 1);
                            } else {
                                ShikimoriCatalog.openFilter();
                            }
                        },
                        up: function () {
                            var cols = Math.max(1, shikiCols);
                            if (shikiActiveIdx >= cols) {
                                focusShikimoriCard(shikiActiveIdx - cols);
                            } else {
                                Lampa.Controller.toggle('head');
                            }
                        },
                        down: function () {
                            if (!shikiElements.length) return;
                            var cols = Math.max(1, shikiCols);
                            var rowIdx = Math.floor(shikiActiveIdx / cols);
                            var totalRows = Math.ceil(shikiElements.length / cols);
                            if (rowIdx < totalRows - 1) {
                                focusShikimoriCard(Math.min(shikiElements.length - 1, shikiActiveIdx + cols));
                            } else {
                                maybeLoadNextBatch();
                            }
                        },
                        back: function () {
                            var cols = Math.max(1, shikiCols);
                            if (shikiActiveIdx >= cols) {
                                focusShikimoriCard(0);
                            } else if (Lampa.Activity && typeof Lampa.Activity.all === 'function' && (Lampa.Activity.all() || []).length > 1) {
                                Lampa.Activity.backward();
                            } else {
                                Lampa.Controller.toggle('menu');
                            }
                        }
                    });

                    Lampa.Controller.toggle('content');
                    return;
                }

                if (built) {
                    refreshContinueRowLive();
                }

                Lampa.Controller.add('content', {
                    toggle: function () {
                        if (rows.length) {
                            var r = Math.min(activeRow, rows.length - 1);
                            var c = Math.min(rows[r].activeCardIdx || 0, Math.max(0, rows[r].elements.length - 1));
                            focusRowCard(r, c);
                        } else {
                            Lampa.Controller.collectionSet($root);
                        }
                    },
                    left: function () {
                        if (!rows.length) {
                            Lampa.Controller.toggle('menu');
                            return;
                        }
                        var rowObj = rows[activeRow];
                        if (rowObj && rowObj.activeCardIdx > 0) {
                            focusRowCard(activeRow, rowObj.activeCardIdx - 1);
                        } else {
                            Lampa.Controller.toggle('menu');
                        }
                    },
                    right: function () {
                        if (!rows.length) return;
                        var rowObj = rows[activeRow];
                        if (rowObj && rowObj.activeCardIdx < rowObj.elements.length - 1) {
                            focusRowCard(activeRow, rowObj.activeCardIdx + 1);
                        }
                    },
                    up: function () {
                        if (activeRow > 0) {
                            var targetRow = activeRow - 1;
                            focusRowCard(targetRow, rows[targetRow].activeCardIdx || 0);
                        } else {
                            Lampa.Controller.toggle('head');
                        }
                    },
                    down: function () {
                        if (activeRow < rows.length - 1) {
                            var targetRow = activeRow + 1;
                            focusRowCard(targetRow, rows[targetRow].activeCardIdx || 0);
                        } else {
                            maybeLoadNextBatch();
                        }
                    },
                    back: function () {
                        if (activeRow > 0) {
                            focusRowCard(0, rows[0].activeCardIdx || 0);
                        } else {
                            Lampa.Controller.toggle('menu');
                        }
                    }
                });

                Lampa.Controller.toggle('content');
            };

            this.pause = function () {
                paused = true;
                hideShikimoriFilterButton();
                stopCarousel();
                if (lowerBgTimer) {
                    clearTimeout(lowerBgTimer);
                    lowerBgTimer = null;
                }
                if (activeDecodedImg) {
                    try { activeDecodedImg.src = ''; } catch (e) {}
                    activeDecodedImg = null;
                }
                $('body').removeClass('tv-home-active tv-home-scrolled-native tv-head-scrolled');
            };

            this.stop = function () {
                paused = true;
                hideShikimoriFilterButton();
                stopCarousel();
                if (lowerBgTimer) {
                    clearTimeout(lowerBgTimer);
                    lowerBgTimer = null;
                }
                if (activeDecodedImg) {
                    try { activeDecodedImg.src = ''; } catch (e) {}
                    activeDecodedImg = null;
                }
                $('body').removeClass('tv-home-active tv-home-scrolled-native tv-head-scrolled');
            };

            this.render = function (js) {
                return js ? $root[0] : $root;
            };

            this.destroy = function () {
                destroyed = true;
                paused = true;
                hideShikimoriFilterButton();
                stopCarousel();
                abortTmdbNet();
                if (shikiNet && typeof shikiNet.clear === 'function') {
                    try { shikiNet.clear(); } catch (e) {}
                }
                shikiNet = null;
                if (shikiResizeTimer) {
                    clearTimeout(shikiResizeTimer);
                    shikiResizeTimer = null;
                }
                if (isShikimoriMode) {
                    $(window).off('resize', onShikiWindowResize);
                }
                clearTimeout(homeCompactResizeTimer);
                homeCompactResizeTimer = null;
                $(window).off('resize', onHomeCompactResize);
                if (heroDebounceTimer) {
                    clearTimeout(heroDebounceTimer);
                    heroDebounceTimer = null;
                }
                if (lowerBgTimer) {
                    clearTimeout(lowerBgTimer);
                    lowerBgTimer = null;
                }
                activeDecodedImg = null;
                $('body').removeClass('tv-home-active tv-home-scrolled-native tv-head-scrolled');
                $root.off('wheel', onWheelHandler);
                $root.remove();
            };
        }

        function enhanceNativeCard(cardEl, data) {
            if (!cardEl || !data || !data.id) return;
            if (!HomeSections.isHomeEnabled()) return;

            var $card = cardEl.jquery ? cardEl : $(cardEl);
            if (!$card.length || $card.hasClass('tv-u-card')) return;
            if ($card.hasClass('card--folder') || $card.hasClass('card--collection') || $card.hasClass('card--wide')) return;
            if (data.gender && !data.title && !data.name && !data.original_title && !data.original_name) return;

            var $view = $card.find('.card__view').first();
            if (!$view.length) return;

            $card.addClass('tv-u-card');

            var isShiki = !!data.shikimori;
            var ratingScore = isShiki
                ? ImdbCardRatings.formatScore(data.shikimori.score || data.vote_average)
                : ImdbCardRatings.getRating(data).score;
            var epBadge = isShiki ? ShikimoriCatalog.badgeText(data.shikimori) : getImmediateLastSeasonBadge(data);
            var quality = isShiki ? '' : getCardQualityBadge(data);
            var shikiSched = isShiki ? ShikimoriCatalog.scheduleText(data.shikimori) : '';
            var watchPct = getCardWatchPercent(data);

            // Сверху СЛЕВА: рейтинг (169:3674)
            if (ratingScore) {
                $view.append('<div class="tv-home-card__rating tv-u-card__rating">' + escapeHtml(ratingScore) + '</div>');
            }

            // Сверху СПРАВА: эпизоды, качество, расписание Shikimori (169:3674)
            var $tr = $('<div class="tv-home-card__top-right tv-u-card__top-right"></div>');
            if (epBadge) $tr.append('<div class="tv-home-card__badge tv-home-card__badge--ep">' + escapeHtml(epBadge) + '</div>');
            if (quality) $tr.append('<div class="tv-home-card__badge tv-home-card__badge--quality">' + escapeHtml(quality) + '</div>');
            if (shikiSched) $tr.append('<div class="tv-home-card__badge tv-home-card__badge--schedule">' + escapeHtml(shikiSched) + '</div>');
            $view.append($tr);

            // Снизу на постере: белая полоса прогресса
            if (watchPct > 0) {
                $view.append('<div class="tv-home-card__progress tv-u-card__progress"><div class="tv-home-card__progress-bar" style="width:' + watchPct + '%"></div></div>');
            }

            // Под постером: Год • Жанр (или Год • Прогресс для Shikimori)
            var year = getCardYear(data);
            var metaText = '';
            if (isShiki) {
                var prog = ShikimoriCatalog.progressText(data);
                metaText = year && prog ? (year + ' • ' + prog) : (prog || year || '');
            } else {
                var genres = ImdbCardRatings.getCardGenres(data, 1);
                metaText = year && genres.length ? (year + ' • ' + genres[0]) : (year || (genres[0] || ''));
            }
            if (metaText) {
                var $age = $card.find('.card__age').first();
                if ($age.length) $age.text(metaText).removeClass('hide');
            }

            // Асинхронный дозапрос серий последнего сезона для сериалов TMDB/CUB
            if (!isShiki && !epBadge && isSerialMovie(data)) {
                resolveLastSeasonBadgeAsync(data, function (resolvedBadge) {
                    if (!resolvedBadge) return;
                    var $existing = $tr.find('.tv-home-card__badge--ep');
                    if ($existing.length) $existing.text(resolvedBadge);
                    else $tr.prepend('<div class="tv-home-card__badge tv-home-card__badge--ep">' + escapeHtml(resolvedBadge) + '</div>');
                });
            }
        }

        function installGlobalCardUpgrade() {
            HomeSections.applyCardSizeClass();

            try {
                if (Lampa.Maker && typeof Lampa.Maker.map === 'function') {
                    var cardMap = Lampa.Maker.map('Card');
                    if (cardMap && cardMap.Card && typeof cardMap.Card.onCreate === 'function' && !cardMap.Card.__tv_u_patched) {
                        cardMap.Card.__tv_u_patched = true;
                        var origCardOnCreate = cardMap.Card.onCreate;
                        cardMap.Card.onCreate = function () {
                            var res = origCardOnCreate.apply(this, arguments);
                            var inst = this;
                            if (HomeSections.isHomeEnabled() && inst && inst.html && inst.data) {
                                setTimeout(function () {
                                    try {
                                        enhanceNativeCard(inst.html, inst.data);
                                    } catch (e) {}
                                }, 0);
                            }
                            return res;
                        };
                    }
                }
            } catch (e) {}
        }

        function init() {
            if (initialized) return;
            initialized = true;

            if (!Lampa.Component || typeof Lampa.Component.get !== 'function' || typeof Lampa.Component.add !== 'function') {
                return;
            }

            installGlobalCardUpgrade();

            origMainComponent = Lampa.Component.get('main');
            origCategoryComponent = Lampa.Component.get('category');
            origShikimoriComponent = Lampa.Component.get(ShikimoriCatalog.COMPONENT);

            Lampa.Component.add('main', function (object) {
                if (HomeSections.isHomeEnabled()) {
                    return new NetflixMainComponent(object, 'main');
                }
                if (origMainComponent) {
                    return new origMainComponent(object);
                }
                return new NetflixMainComponent(object, 'main');
            });

            Lampa.Component.add('category', function (object) {
                if (HomeSections.isHomeEnabled()) {
                    return new NetflixMainComponent(object, 'category');
                }
                if (origCategoryComponent) {
                    return new origCategoryComponent(object);
                }
                return new NetflixMainComponent(object, 'category');
            });

            // Підключаємо ті самі налаштування Netflix-рядів і карток до каталогу Shikimori
            Lampa.Component.add(ShikimoriCatalog.COMPONENT, function (object) {
                if (HomeSections.isHomeEnabled()) {
                    return new NetflixMainComponent(object, 'shikimori');
                }
                if (origShikimoriComponent) {
                    return new origShikimoriComponent(object);
                }
                return new NetflixMainComponent(object, 'shikimori');
            });

            // Якщо головний екран, категорія або каталог Shikimori вже відкриті — м'яко перезапускаємо в новому стилі
            try {
                if (HomeSections.isHomeEnabled() && Lampa.Activity && typeof Lampa.Activity.active === 'function') {
                    var act = Lampa.Activity.active();
                    if (act && (act.component === 'main' || act.component === 'category' || act.component === ShikimoriCatalog.COMPONENT)) {
                        var curComp = act.activity && typeof act.activity.component === 'function' ? act.activity.component() : null;
                        if (!curComp || !curComp.__is_tv_home) {
                            setTimeout(function () {
                                try {
                                    var nowAct = Lampa.Activity.active();
                                    if (nowAct && (nowAct.component === 'main' || nowAct.component === 'category' || nowAct.component === ShikimoriCatalog.COMPONENT)) {
                                        var nowComp = nowAct.activity && typeof nowAct.activity.component === 'function' ? nowAct.activity.component() : null;
                                        if (!nowComp || !nowComp.__is_tv_home) {
                                            Lampa.Activity.replace({});
                                        }
                                    }
                                } catch (e2) {}
                            }, 80);
                        }
                    }
                }
            } catch (e) {}
        }

        return {
            init: init,
            rememberSeriesEpisodes: rememberSeriesEpisodes,
            computeLastSeasonInfo: computeLastSeasonInfo,
            formatLastSeasonBadge: formatLastSeasonBadge
        };
    })();

    var tvInternalMigrationActive = false;

    /* ------------------------------------------------------------------ *
     * Синхронизация настроек плагина через CUB (Lampa.Storage.sync)
     * ------------------------------------------------------------------ */

    var SettingsSync = (function () {
        var SYNC_KEY = 'tv_plugin_settings_sync';
        var applyingSync = false;
        var initialized = false;
        var pendingPushTimer = null;
        var pendingKeys = {};

        var STATIC_KEYS = [
            'tv_show_logo',
            'tv_bg_trailer',
            'tv_bg_trailer_volume',
            'tv_card_bg_mode',
            'tv_show_imdb',
            'tv_show_shikimori',
            'tv_show_new_rating',
            'tv_show_badges',
            'card_sections_enabled',
            'card_sections_order',
            'tv_home_enabled',
            'tv_home_hero_carousel',
            'tv_home_card_size',
            'tv_home_rows_mode',
            'tv_home_order',
            'shikimori_catalog_section',
            'shikimori_catalog_order',
            'shikimori_catalog_kind',
            'shikimori_catalog_posters',
            'shikimori_catalog_censored',
            'shikimori_catalog_full_rating',
            'shikimori_catalog_domain',
            'shikimori_catalog_arm',
            'tv_sources_priority',
            'tv_src_hdrezka_mirror'
        ];

        function isSyncEnabled() {
            return getBoolSetting('tv_settings_cub_sync', true);
        }

        function isSyncableKey(name) {
            if (!name || typeof name !== 'string') return false;
            if (STATIC_KEYS.indexOf(name) !== -1) return true;
            if (name.indexOf('tv_src_') === 0) return true;
            if (name.indexOf('card_sections_show_') === 0) return true;
            if (name.indexOf('head_filter_show_') === 0) return true;
            if (name.indexOf('tv_home_show_') === 0) return true;
            return false;
        }

        function serializeVal(val) {
            if (val === true) return 'true';
            if (val === false) return 'false';
            if (val === null || typeof val === 'undefined') return '';
            return String(val);
        }

        function deserializeVal(str) {
            if (str === 'true' || str === true) return true;
            if (str === 'false' || str === false) return false;
            return str === null || typeof str === 'undefined' ? '' : String(str);
        }

        function getSyncStoreClone() {
            var raw = Lampa.Storage.get(SYNC_KEY, {});
            var out = {};
            if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
                for (var k in raw) {
                    if (Object.prototype.hasOwnProperty.call(raw, k) && isSyncableKey(k)) {
                        out[k] = serializeVal(raw[k]);
                    }
                }
            }
            return out;
        }

        function flushPendingPush() {
            pendingPushTimer = null;
            if (!isSyncEnabled() || applyingSync) {
                pendingKeys = {};
                return;
            }
            var keys = Object.keys(pendingKeys);
            pendingKeys = {};
            if (!keys.length) return;

            try {
                var store = getSyncStoreClone();
                var changed = false;
                for (var i = 0; i < keys.length; i++) {
                    var k = keys[i];
                    var cur = Lampa.Storage.get(k, undefined);
                    if (typeof cur === 'undefined') continue;
                    var serialized = serializeVal(cur);
                    if (store[k] !== serialized) {
                        store[k] = serialized;
                        changed = true;
                    }
                }
                if (changed) {
                    Lampa.Storage.set(SYNC_KEY, store);
                }
            } catch (e) {}
        }

        function scheduleKeyPush(key) {
            if (!isSyncEnabled() || applyingSync || tvInternalMigrationActive || !isSyncableKey(key)) return;
            pendingKeys[key] = true;
            if (pendingPushTimer) clearTimeout(pendingPushTimer);
            pendingPushTimer = setTimeout(flushPendingPush, 120);
        }

        function collectLocalSyncableKeys() {
            var found = {};
            for (var i = 0; i < STATIC_KEYS.length; i++) {
                found[STATIC_KEYS[i]] = true;
            }
            try {
                if (window.localStorage) {
                    for (var li = 0; li < window.localStorage.length; li++) {
                        var lk = window.localStorage.key(li);
                        if (isSyncableKey(lk)) found[lk] = true;
                    }
                }
            } catch (e) {}
            return Object.keys(found);
        }

        function pushAllCurrentSettings(notifyUser) {
            if (!isSyncEnabled()) {
                if (notifyUser) Lampa.Noty.show(t('tv_settings_cub_disabled'));
                return false;
            }
            try {
                var store = getSyncStoreClone();
                var keys = collectLocalSyncableKeys();
                var changed = false;
                for (var i = 0; i < keys.length; i++) {
                    var k = keys[i];
                    var val = Lampa.Storage.get(k, undefined);
                    if (typeof val === 'undefined' || val === null) continue;
                    var ser = serializeVal(val);
                    if (store[k] !== ser) {
                        store[k] = ser;
                        changed = true;
                    }
                }
                if (changed || notifyUser) {
                    Lampa.Storage.set(SYNC_KEY, store);
                }
                if (notifyUser) Lampa.Noty.show(t('tv_settings_cub_push_ok'));
                return true;
            } catch (e) {}
            return false;
        }

        function pullFromCub(remoteObj) {
            if (!isSyncEnabled() || applyingSync) return false;
            try {
                var data = (remoteObj && typeof remoteObj === 'object' && !Array.isArray(remoteObj))
                    ? remoteObj
                    : Lampa.Storage.get(SYNC_KEY, {});
                if (!data || typeof data !== 'object') return false;

                var headChanged = false;
                var homeChanged = false;
                var fullChanged = false;
                var anyChanged = false;

                applyingSync = true;
                try {
                    for (var k in data) {
                        if (!Object.prototype.hasOwnProperty.call(data, k) || !isSyncableKey(k)) continue;
                        var remoteStr = serializeVal(data[k]);
                        var localCur = Lampa.Storage.get(k, undefined);
                        if (typeof localCur !== 'undefined' && serializeVal(localCur) === remoteStr) continue;

                        Lampa.Storage.set(k, deserializeVal(remoteStr));
                        anyChanged = true;

                        if (k.indexOf('head_filter_show_') === 0) headChanged = true;
                        else if (k.indexOf('tv_home_') === 0 || k === 'shikimori_catalog_kind' || k === 'shikimori_catalog_posters' || k === 'shikimori_catalog_censored') homeChanged = true;
                        else fullChanged = true;
                    }
                } finally {
                    applyingSync = false;
                }

                if (!anyChanged) return false;

                if (headChanged) {
                    try {
                        Lampa.Storage.set('tv_head_defaults_v2', '1');
                        HeadFilter.applyAll();
                    } catch (e1) {}
                }
                if (homeChanged) {
                    try { HomeSections.applyCardSizeClass(); } catch (e2) {}
                    markHomeSettingsDirty();
                }
                if (fullChanged) {
                    markSettingsDirty();
                }

                var isSettingsOpen = $('body').hasClass('settings--open');
                if (!isSettingsOpen) {
                    maybeRefreshActiveCard();
                }
                return true;
            } catch (e) {}
            return false;
        }

        function init() {
            if (initialized) return;
            initialized = true;

            if (Lampa.Manifest && Lampa.Manifest.app_digital >= 177 && Lampa.Storage.sync) {
                try { Lampa.Storage.sync(SYNC_KEY, 'object_string'); } catch (e) {}
            }

            if (isSyncEnabled()) {
                pullFromCub();
            }

            Lampa.Listener.follow('worker_storage', function (ev) {
                if (ev && ev.name === SYNC_KEY) {
                    pullFromCub(ev.to || ev.from);
                }
            });

            Lampa.Storage.listener.follow('change', function (ev) {
                if (!ev || !ev.name) return;
                if (ev.name === SYNC_KEY) {
                    pullFromCub(ev.value);
                } else if (isSyncableKey(ev.name)) {
                    scheduleKeyPush(ev.name);
                }
            });
        }

        return {
            init: init,
            pushAllCurrentSettings: pushAllCurrentSettings,
            pullFromCub: pullFromCub,
            isSyncableKey: isSyncableKey
        };
    })();

    /* ------------------------------------------------------------------ *
     * Единый раздел настроек плагина с подразделами
     * ------------------------------------------------------------------ */

    var settingsDirty = false;
    var homeSettingsDirty = false;
    var settingsRefreshTimer = null;

    function markSettingsDirty() {
        settingsDirty = true;
    }

    function markHomeSettingsDirty() {
        homeSettingsDirty = true;
    }

    function refreshFullActivities() {
        var active = Lampa.Activity && typeof Lampa.Activity.active === 'function' ? Lampa.Activity.active() : null;

        if (Lampa.Activity && typeof Lampa.Activity.all === 'function') {
            var all = Lampa.Activity.all() || [];
            for (var i = 0; i < all.length; i++) {
                var item = all[i];
                if (!item || item.component !== 'full' || !item.activity || item === active) continue;
                try {
                    if (typeof item.activity.refresh === 'function') item.activity.refresh();
                    else if (typeof item.activity.needRefresh === 'function') item.activity.needRefresh();
                } catch (e) {}
            }
        }

        if (active && active.component === 'full') {
            try {
                if (typeof Lampa.Activity.replace === 'function') Lampa.Activity.replace({});
            } catch (e2) {}
        }
    }

    function refreshMainActivities() {
        HomeSections.applyCardSizeClass();
        var active = Lampa.Activity && typeof Lampa.Activity.active === 'function' ? Lampa.Activity.active() : null;
        var shikiComp = ShikimoriCatalog.COMPONENT;

        if (Lampa.Activity && typeof Lampa.Activity.all === 'function') {
            var all = Lampa.Activity.all() || [];
            for (var i = 0; i < all.length; i++) {
                var item = all[i];
                if (!item || (item.component !== 'main' && item.component !== 'category' && item.component !== shikiComp) || !item.activity || item === active) continue;
                try {
                    if (typeof item.activity.refresh === 'function') item.activity.refresh();
                    else if (typeof item.activity.needRefresh === 'function') item.activity.needRefresh();
                } catch (e) {}
            }
        }

        if (active && (active.component === 'main' || active.component === 'category' || active.component === shikiComp)) {
            try {
                if (typeof Lampa.Activity.replace === 'function') Lampa.Activity.replace({});
            } catch (e2) {}
        }
    }

    function maybeRefreshActiveCard() {
        if (!settingsDirty && !homeSettingsDirty) return;
        var doFull = settingsDirty;
        var doMain = homeSettingsDirty;
        settingsDirty = false;
        homeSettingsDirty = false;
        if (settingsRefreshTimer) clearTimeout(settingsRefreshTimer);
        settingsRefreshTimer = setTimeout(function () {
            settingsRefreshTimer = null;
            if (doFull) refreshFullActivities();
            if (doMain) refreshMainActivities();
        }, 60);
    }

    function registerSettings() {
        // Регистрируем значения по умолчанию для инпутов Filmix
        Lampa.Params.select('tv_filmix_token', '', '');
        Lampa.Params.select('tv_filmix_proxy', DEFAULT_PROXY, '');

        // Головний єдиний пункт плагіна — першим у меню налаштувань Lampa
        Lampa.SettingsApi.addComponent({
            component: PLUGIN_ID,
            name: t('tv_settings_title'),
            icon: SVG.settings,
            before: 'account'
        });

        // Шаблоны подразделов (не добавляются в главный список SettingsApi — открываются из TV)
        Lampa.Template.add('settings_tv_plugin_filmix', '<div>' +
            '<div class="settings-param" data-name="tv_filmix_profile" data-static="true"></div>' +
            '<div class="settings-param selector" data-name="tv_filmix_refresh" data-static="true"><div class="settings-param__name">#{tv_filmix_refresh}</div></div>' +
            '<div class="settings-param selector" data-name="tv_filmix_proxy" data-type="input" data-string="true" placeholder="https://cors.example.com/">' +
            '<div class="settings-param__name">#{tv_filmix_proxy_title}</div><div class="settings-param__value"></div><div class="settings-param__descr">#{tv_filmix_proxy_descr}</div></div>' +
            '<div class="settings-param selector" data-name="tv_filmix_token" data-type="input" data-string="true" placeholder="#{tv_filmix_token_placeholder}">' +
            '<div class="settings-param__name">#{tv_filmix_token_title}</div><div class="settings-param__value"></div><div class="settings-param__descr">#{tv_filmix_token_descr}</div></div>' +
            '<div class="settings-param selector" data-name="tv_filmix_add_device" data-static="true"><div class="settings-param__name">#{tv_filmix_add_device}</div></div>' +
            '</div>');

        Lampa.Template.add('settings_tv_plugin_ratings', '<div></div>');
        Lampa.Template.add('settings_tv_plugin_sections', '<div></div>');
        Lampa.Template.add('settings_tv_plugin_head', '<div></div>');
        Lampa.Template.add('settings_tv_plugin_home', '<div></div>');
        Lampa.Template.add('settings_tv_plugin_shikimori', '<div></div>');
        Lampa.Template.add('settings_tv_plugin_sources', '<div></div>');

        function openSubSection(subId, subTitle, backIndex) {
            Lampa.Settings.create(subId, {
                onBack: function () {
                    Lampa.Settings.create(PLUGIN_ID, { last_index: backIndex });
                    $('.settings__title').text(t('tv_settings_title'));
                }
            });
            $('.settings__title').text(subTitle);
        }

        // --- Главный экран настроек TV ---
        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: { type: 'title' },
            field: { name: t('tv_section_submenus') }
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: { type: 'static' },
            field: {
                name: t('tv_sub_filmix_title'),
                description: t('tv_sub_filmix_descr')
            },
            onRender: function (item) {
                item.on('hover:enter', function () {
                    openSubSection('tv_plugin_filmix', t('tv_sub_filmix_title'), 0);
                });
            }
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: { type: 'static' },
            field: {
                name: t('tv_sub_ratings_title'),
                description: t('tv_sub_ratings_descr')
            },
            onRender: function (item) {
                item.on('hover:enter', function () {
                    openSubSection('tv_plugin_ratings', t('tv_sub_ratings_title'), 1);
                });
            }
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: { type: 'static' },
            field: {
                name: t('card_sections_title'),
                description: t('card_sections_sub_descr')
            },
            onRender: function (item) {
                item.on('hover:enter', function () {
                    openSubSection(CardSections.SUB_COMPONENT, t('card_sections_title'), 2);
                });
            }
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: { type: 'static' },
            field: {
                name: t('tv_head_title'),
                description: t('tv_head_descr')
            },
            onRender: function (item) {
                item.on('hover:enter', function () {
                    openSubSection(HeadFilter.SUB_COMPONENT, t('tv_head_title'), 3);
                });
            }
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: { type: 'static' },
            field: {
                name: t('tv_home_title'),
                description: t('tv_home_descr')
            },
            onRender: function (item) {
                item.on('hover:enter', function () {
                    HomeSections.rebuildDynamicSettingsParams(4);
                    openSubSection(HomeSections.SUB_COMPONENT, t('tv_home_title'), 4);
                });
            }
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: { type: 'static' },
            field: {
                name: t('tv_sub_shikimori_title'),
                description: t('tv_sub_shikimori_descr')
            },
            onRender: function (item) {
                item.on('hover:enter', function () {
                    openSubSection(ShikimoriCatalog.SUB_COMPONENT, t('tv_sub_shikimori_title'), 5);
                });
            }
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: { type: 'static' },
            field: {
                name: t('tv_sub_sources_title'),
                description: t('tv_sub_sources_descr')
            },
            onRender: function (item) {
                item.on('hover:enter', function () {
                    openSubSection(OnlineProviders.SUB_COMPONENT, t('tv_sub_sources_title'), 6);
                });
            }
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: { type: 'title' },
            field: { name: t('tv_section_general') }
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: {
                name: 'tv_show_logo',
                type: 'trigger',
                'default': true
            },
            field: {
                name: t('tv_setting_show_logo'),
                description: t('tv_setting_show_logo_descr')
            },
            onChange: markSettingsDirty
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: {
                name: 'tv_bg_trailer',
                type: 'trigger',
                'default': true
            },
            field: {
                name: t('tv_setting_bg_trailer'),
                description: t('tv_setting_bg_trailer_descr')
            },
            onChange: markSettingsDirty
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: {
                name: 'tv_bg_trailer_volume',
                type: 'select',
                values: {
                    '0': '0%',
                    '10': '10%',
                    '20': '20%',
                    '30': '30%',
                    '40': '40%',
                    '50': '50%',
                    '60': '60%',
                    '70': '70%',
                    '80': '80%',
                    '90': '90%',
                    '100': '100%'
                },
                'default': '0'
            },
            field: {
                name: t('tv_setting_bg_trailer_volume'),
                description: t('tv_setting_bg_trailer_volume_descr')
            },
            onChange: markSettingsDirty
        });

        // Міграція старого тестового значення compact_center -> compact
        if (String(Lampa.Storage.value('tv_card_bg_mode', 'full') || '') === 'compact_center') {
            Lampa.Storage.set('tv_card_bg_mode', 'compact');
        }

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: {
                name: 'tv_card_bg_mode',
                type: 'select',
                values: {
                    full: t('tv_card_bg_full'),
                    compact: t('tv_card_bg_compact')
                },
                'default': 'full'
            },
            field: {
                name: t('tv_setting_card_bg_mode'),
                description: t('tv_setting_card_bg_mode_descr')
            },
            onChange: markSettingsDirty
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: {
                name: 'tv_settings_cub_sync',
                type: 'trigger',
                'default': true
            },
            field: {
                name: t('tv_settings_cub_sync_title'),
                description: t('tv_settings_cub_sync_descr')
            },
            onChange: function () {
                if (getBoolSetting('tv_settings_cub_sync', true)) {
                    SettingsSync.pullFromCub();
                }
            }
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: {
                name: 'tv_settings_cub_push_now',
                type: 'button'
            },
            field: {
                name: t('tv_settings_cub_push_title'),
                description: t('tv_settings_cub_push_descr')
            },
            onChange: function () {
                SettingsSync.pushAllCurrentSettings(true);
            }
        });

        // --- Подраздел: Рейтинги ---
        Lampa.SettingsApi.addParam({
            component: 'tv_plugin_ratings',
            param: {
                name: 'tv_show_imdb',
                type: 'trigger',
                'default': true
            },
            field: {
                name: t('tv_setting_show_imdb'),
                description: t('tv_setting_show_imdb_descr')
            },
            onChange: markSettingsDirty
        });

        Lampa.SettingsApi.addParam({
            component: 'tv_plugin_ratings',
            param: {
                name: 'tv_show_shikimori',
                type: 'trigger',
                'default': true
            },
            field: {
                name: t('tv_setting_show_shikimori'),
                description: t('tv_setting_show_shikimori_descr')
            },
            onChange: markSettingsDirty
        });

        Lampa.SettingsApi.addParam({
            component: 'tv_plugin_ratings',
            param: {
                name: 'tv_show_new_rating',
                type: 'trigger',
                'default': true
            },
            field: {
                name: t('tv_setting_show_new_rating'),
                description: t('tv_setting_show_new_rating_descr')
            },
            onChange: markSettingsDirty
        });

        Lampa.SettingsApi.addParam({
            component: 'tv_plugin_ratings',
            param: {
                name: 'tv_show_badges',
                type: 'trigger',
                'default': true
            },
            field: {
                name: t('tv_setting_show_badges')
            },
            onChange: markSettingsDirty
        });

        // --- Подраздел: Filmix — тумблер синхронизации через CUB ---
        Lampa.SettingsApi.addParam({
            component: 'tv_plugin_filmix',
            param: {
                name: 'tv_filmix_cub_sync_enabled',
                type: 'trigger',
                'default': true
            },
            field: {
                name: t('tv_filmix_cub_sync_title'),
                description: t('tv_filmix_cub_sync_descr')
            },
            onChange: function () {
                if (getBoolSetting('tv_filmix_cub_sync_enabled', true)) {
                    if (Filmix.getToken()) Filmix.pushCubSync(false);
                    else Filmix.pullCubSync();
                }
            }
        });

        // --- Обробники головного меню налаштувань та підрозділу Filmix ---
        Lampa.Settings.listener.follow('open', function (e) {
            try {
                // Гарантуємо, що «TV інтерфейс» завжди йде першим у списку розділів налаштувань
                if (e.name === 'main' && e.body) {
                    var $tvComp = e.body.find('[data-component="' + PLUGIN_ID + '"]').first();
                    if ($tvComp.length) {
                        var $parent = $tvComp.parent();
                        if ($parent.length && $parent.children().first()[0] !== $tvComp[0]) {
                            $parent.prepend($tvComp);
                        }
                    }
                    return;
                }
                if (e.name !== 'tv_plugin_filmix') return;

                Filmix.renderProfileBox();
                var tok = Filmix.getToken();
                if (tok) Filmix.fetchUserProfile(tok);

                e.body.find('[data-name="tv_filmix_refresh"]').unbind('hover:enter').on('hover:enter', function () {
                    var curToken = Filmix.getToken();
                    if (!curToken) {
                        Lampa.Noty.show(t('tv_filmix_nodevice'));
                        return;
                    }
                    Filmix.fetchUserProfile(curToken, function (profile) {
                        if (profile) Lampa.Noty.show(t('tv_filmix_profile_updated'));
                    });
                });

                e.body.find('[data-name="tv_filmix_add_device"]').unbind('hover:enter').on('hover:enter', function () {
                    Filmix.startDevicePairing(function (newToken) {
                        e.body.find('[data-name="tv_filmix_token"] .settings-param__value').text(newToken);
                        Filmix.resetCache();
                        markSettingsDirty();
                    });
                });
            } catch (err) {}
        });

        Lampa.Storage.listener.follow('change', function (e) {
            try {
                if (e.name === 'tv_filmix_proxy') {
                    Filmix.resetCache();
                    Filmix.pushCubSync(false);
                    markSettingsDirty();
                } else if (e.name === 'tv_filmix_token') {
                    Filmix.resetCache();
                    Filmix.pushCubSync(!e.value);
                    markSettingsDirty();
                    if (e.value) Filmix.fetchUserProfile(e.value);
                    else {
                        Lampa.Storage.set('tv_filmix_status', {});
                        Filmix.renderProfileBox();
                    }
                }
            } catch (err) {}
        });

        // --- Подраздел: Разделы карточки ---
        CardSections.addSettingsParams(2);

        // --- Подраздел: Настройка шапки ---
        HeadFilter.addSettingsParams();

        // --- Подраздел: Главный экран ---
        HomeSections.addSettingsParams(4);

        // --- Подраздел: Shikimori ---
        ShikimoriCatalog.addSettingsParams();

        // --- Підрозділ: Онлайн-джерела ---
        OnlineProviders.addSettingsParams();

        // Обновляем открытую карточку при выходе из настроек, если что-то меняли
        if (Lampa.Settings && Lampa.Settings.listener) {
            Lampa.Settings.listener.follow('close', maybeRefreshActiveCard);
        }
        Lampa.Controller.listener.follow('toggle', function (e) {
            if (e && e.name !== 'settings' && e.name !== 'settings_component' && e.name !== 'modal' && e.name !== 'keybord' && e.name !== 'select') {
                maybeRefreshActiveCard();
            }
        });
    }

    /* ------------------------------------------------------------------ *
     * Шаблон full_start_new и CSS-стили
     * ------------------------------------------------------------------ */

    function registerTemplatesAndStyles() {
        var fullStartTpl = '<div class="full-start-new tv-card">' +
            '<div class="full-start-new__body">' +
            '<div class="full-start-new__left hide">' +
            '<div class="full-start-new__poster"><img class="full-start-new__img full--poster" /></div>' +
            '</div>' +
            '<div class="full-start-new__right tv-hero__columns">' +
            '<div class="tv-hero__left">' +
            '<div class="tv-card-eyebrow">' +
            '<div class="full-start__status hide"></div>' +
            '<div class="tv-card-eyebrow__text hide"></div>' +
            '</div>' +
            '<div class="full-start-new__title">{title}</div>' +
            '<div class="tv-card-meta">' +
            '<div class="tv-main-rate tv-card-chip tv-card-chip--rate hide"><span class="tv-main-rate__label"></span><span class="tv-main-rate__sep">•</span><span class="tv-main-rate__score"></span></div>' +
            '<span class="tv-card-meta__year hide"></span>' +
            '<span class="tv-card-meta__stats hide"></span>' +
            '<div class="full-start__pg tv-card-chip hide"></div>' +
            '<span class="tv-card-chip tv-card-meta__quality hide"></span>' +
            '</div>' +
            '<div class="tv-card-next-ep hide"><span class="tv-card-next-ep__dot"></span><span class="tv-card-next-ep__text"></span></div>' +
            '<div class="tv-card-synopsis hide"></div>' +
            '<div class="full-start-new__buttons">' +
            '<div class="full-start__button selector button--tv-play">' + SVG.play + '<span>#{tv_watch}</span></div>' +
            '<div class="full-start__button selector button--book">' + SVG.book + '<span>#{settings_input_links}</span></div>' +
            '<div class="full-start__button selector button--reaction">' + SVG.reaction + '<span>#{title_reactions}</span></div>' +
            '<div class="full-start__button selector button--subscribe hide">' + SVG.subscribe + '<span>#{title_subscribe}</span></div>' +
            '<div class="full-start__button selector button--options">' + SVG.options + '</div>' +
            '</div>' +
            '</div>' +
            '<div class="tv-hero__right">' +
            '<div class="tv-card-media-status hide">' +
            '<div class="tv-card-trailer-pill hide"><svg viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.5 1.8L10 6L2.5 10.2V1.8Z" fill="currentColor"/></svg><span>#{tv_bg_trailer_badge}</span></div>' +
            '<div class="tv-card-slide-dots hide"></div>' +
            '</div>' +
            '<div class="tv-new-rating tv-card-audience hide">' +
            '<div class="tv-card-audience__top">' +
            '<span class="tv-card-audience__title">#{tv_audience_rating}</span>' +
            '<span class="tv-new-rating__total">0</span>' +
            '</div>' +
            '<div class="tv-new-rating__bar">' +
            '<div class="tv-new-rating__bar-pos"></div>' +
            '</div>' +
            '<div class="tv-card-audience__bottom">' +
            '<div class="tv-new-rating__side tv-new-rating__side--pos">' +
            '<span class="tv-new-rating__icon">' + SVG.like + '</span>' +
            '<span class="tv-new-rating__pct tv-new-rating__pct--pos">0%</span>' +
            '</div>' +
            '<div class="tv-new-rating__side tv-new-rating__side--neg">' +
            '<span class="tv-new-rating__pct tv-new-rating__pct--neg">0%</span>' +
            '<span class="tv-new-rating__icon">' + SVG.dislike + '</span>' +
            '</div>' +
            '</div>' +
            '</div>' +
            '</div>' +
            '</div>' +
            '</div>' +
            '<div class="hide tv-hidden-compat">' +
            '<div class="full-start-new__head"></div>' +
            '<div class="full-start-new__details"></div>' +
            '<div class="full-start__button button--play"><span>#{title_watch}</span></div>' +
            '<div class="full-start-new__reactions"><div>#{reactions_none}</div></div>' +
            '<div class="full-start-new__rate-line">' +
            '<div class="full-start__rate rate--tmdb hide"><div>{rating}</div><div>TMDB</div></div>' +
            '<div class="full-start__rate rate--imdb hide"><div></div><div>IMDB</div></div>' +
            '<div class="full-start__rate rate--kp hide"><div></div><div>KP</div></div>' +
            '</div>' +
            '</div>' +
            '<div class="hide buttons--container">' +
            '<div class="full-start__button view--torrent hide">' +
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" width="50px" height="50px"><path d="M25,2C12.317,2,2,12.317,2,25s10.317,23,23,23s23-10.317,23-23S37.683,2,25,2z M40.5,30.963c-3.1,0-4.9-2.4-4.9-2.4 S34.1,35,27,35c-1.4,0-3.6-0.837-3.6-0.837l4.17,9.643C26.727,43.92,25.874,44,25,44c-2.157,0-4.222-0.377-6.155-1.039L9.237,16.851 c0,0-0.7-1.2,0.4-1.5c1.1-0.3,5.4-1.2,5.4-1.2s1.475-0.494,1.8,0.5c0.5,1.3,4.063,11.112,4.063,11.112S22.6,29,27.4,29 c4.7,0,5.9-3.437,5.7-3.937c-1.2-3-4.993-11.862-4.993-11.862s-0.6-1.1,0.8-1.4c1.4-0.3,3.8-0.7,3.8-0.7s1.105-0.163,1.6,0.8 c0.738,1.437,5.193,11.262,5.193,11.262s1.1,2.9,3.3,2.9c0.464,0,0.834-0.046,1.152-0.104c-0.082,1.635-0.348,3.221-0.817,4.722 C42.541,30.867,41.756,30.963,40.5,30.963z" fill="currentColor"/></svg>' +
            '<span>#{full_torrents}</span></div>' +
            '<div class="full-start__button selector view--trailer">' +
            '<svg height="70" viewBox="0 0 80 70" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M71.2555 2.08955C74.6975 3.2397 77.4083 6.62804 78.3283 10.9306C80 18.7291 80 35 80 35C80 35 80 51.2709 78.3283 59.0694C77.4083 63.372 74.6975 66.7603 71.2555 67.9104C65.0167 70 40 70 40 70C40 70 14.9833 70 8.74453 67.9104C5.3025 66.7603 2.59172 63.372 1.67172 59.0694C0 51.2709 0 35 0 35C0 35 0 18.7291 1.67172 10.9306C2.59172 6.62804 5.3025 3.2395 8.74453 2.08955C14.9833 0 40 0 40 0C40 0 65.0167 0 71.2555 2.08955ZM55.5909 35.0004L29.9773 49.5714V20.4286L55.5909 35.0004Z" fill="currentColor"></path></svg>' +
            '<span>#{full_trailers}</span></div>' +
            '</div>' +
            '</div>';

        Lampa.Template.add('full_start_new', fullStartTpl);

        var css = '' +
            /* --- Head Filter & Glass Circular Header (Figma 181:3466) --- */
            '.tv-head-hidden{display:none !important}' +
            '.head{-webkit-transition:background-color .28s ease,background .28s ease,box-shadow .28s ease;transition:background-color .28s ease,background .28s ease,box-shadow .28s ease}' +
            'body.tv-head-scrolled .head,body.tv-home-active.tv-head-scrolled .head,body.tv-full-active.tv-head-scrolled .head{background:rgba(17,18,20,.96) !important;box-shadow:0 6px 18px rgba(0,0,0,.45)}' +
            '.head .head__actions{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;gap:.55em}' +
            '.head .head__action{width:2.55em !important;height:2.55em !important;margin:0 !important;padding:0 !important;border-radius:50% !important;background:rgba(17,18,20,.68) !important;border:1px solid rgba(255,255,255,.18);color:#fff;display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center;-webkit-transition:background-color .16s ease,color .16s ease,border-color .16s ease,-webkit-transform .16s ease;transition:background-color .16s ease,color .16s ease,border-color .16s ease,transform .16s ease;box-sizing:border-box}' +
            '.head .head__action>svg{width:1.15em !important;height:1.15em !important}' +
            '.head .head__action.focus,.head .head__action.hover{background:#fff !important;border-color:#fff !important;color:#0b0c0e !important;-webkit-transform:scale(1.06);transform:scale(1.06)}' +
            '.head .head__markers.tv-head-markers-btn{position:relative;width:2.55em !important;height:2.55em !important;margin:0 0 0 .55em !important;padding:0 !important;border-radius:50% !important;background:rgba(17,18,20,.68) !important;border:1px solid rgba(255,255,255,.18);display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;-webkit-box-orient:vertical;-webkit-box-direction:normal;-webkit-flex-direction:column;flex-direction:column;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center;gap:.24em;cursor:pointer;-webkit-transition:background-color .16s ease,border-color .16s ease,-webkit-transform .16s ease;transition:background-color .16s ease,border-color .16s ease,transform .16s ease;box-sizing:border-box}' +
            '.head .head__markers.tv-head-markers-btn .head__markers-item{width:.26em !important;height:.26em !important;margin:0 !important;border-radius:50% !important}' +
            '.head .head__markers.tv-head-markers-btn .head__markers-item:not(.status--pass):not(.status--live):not(.status--bad):not(.status--error){background-color:rgba(255,255,255,.85)}' +
            '.head .head__markers.tv-head-markers-btn.focus,.head .head__markers.tv-head-markers-btn.hover{background:#fff !important;border-color:#fff !important;-webkit-transform:scale(1.06);transform:scale(1.06)}' +
            '.head .head__markers.tv-head-markers-btn.focus .head__markers-item:not(.status--pass):not(.status--live):not(.status--bad):not(.status--error),.head .head__markers.tv-head-markers-btn.hover .head__markers-item:not(.status--pass):not(.status--live):not(.status--bad):not(.status--error){background-color:#0b0c0e}' +
            '.tv-head-drawer-avatar{width:1.65em;height:1.65em;border-radius:50%;object-fit:cover;display:block}' +

            /* --- Full Card Global Surface & Transparent Header (Figma 181:3460) --- */
            'body.tv-full-active{background:#111214}' +
            'body.tv-full-active .background{opacity:0 !important;pointer-events:none !important}' +
            'body.tv-full-active .wrap__content{background:#111214}' +
            'body.tv-full-active .head{background:-webkit-linear-gradient(top,rgba(17,18,20,.78) 0%,rgba(17,18,20,0) 100%) !important;background:linear-gradient(180deg,rgba(17,18,20,.78) 0%,rgba(17,18,20,0) 100%) !important;z-index:20}' +
            'body.tv-full-active .activity--active{background:#111214}' +
            'body.tv-full-active .activity--active .items-line__head{padding-left:3.2em;padding-right:3.2em}' +
            'body.tv-full-active .activity--active .items-line__body>.scroll>.scroll__content{padding-left:3.2em;padding-right:3.2em}' +
            'body.tv-full-active .activity--active .full-descr.tv-descr{padding:0 3.2em}' +

            /* --- Background, Scrim & Trailer --- */
            'body.tv-full-active .activity--active .activity__body{position:relative;z-index:2}' +
            'body.tv-full-active .activity--active .activity__body>.full-start,body.tv-full-active .activity--active .activity__body>div{position:relative;z-index:1}' +
            'body.tv-full-active .activity--active .activity__body .scroll,body.tv-full-active .activity--active .activity__body .scroll__content{position:relative;z-index:2}' +
            '.full-start__background.tv-card__background{position:absolute !important;left:0 !important;top:-5.5em !important;width:100% !important;height:95vh !important;object-fit:cover;object-position:center 22%;z-index:0 !important;-webkit-mask-image:none !important;mask-image:none !important;-webkit-transition:opacity .65s ease,filter .35s ease !important;transition:opacity .65s ease,filter .35s ease !important;pointer-events:none}' +
            '.full-start__background.tv-card__background.loaded:not(.dim):not(.tv-bg--hidden):not(.tv-bg--fading){opacity:1 !important}' +
            '.full-start__background.tv-card__background.dim{opacity:.14 !important}' +
            '.full-start__background.tv-card__background.tv-bg--fading{opacity:0 !important}' +
            '.full-start__background.tv-card__background.tv-bg--hidden{opacity:0 !important}' +
            '.tv-card__scrim{position:absolute;left:0;top:-5.5em;width:100%;height:97vh;z-index:1;pointer-events:none}' +
            '.tv-card__scrim-x{position:absolute;top:0;left:0;right:0;bottom:0;background:-webkit-linear-gradient(left,rgba(17,18,20,.92) 0%,rgba(17,18,20,.65) 36%,rgba(17,18,20,.10) 74%,rgba(17,18,20,0) 100%);background:linear-gradient(90deg,rgba(17,18,20,.92) 0%,rgba(17,18,20,.65) 36%,rgba(17,18,20,.10) 74%,rgba(17,18,20,0) 100%)}' +
            '.tv-card__scrim-y{position:absolute;top:0;left:0;right:0;bottom:0;background:-webkit-linear-gradient(top,rgba(17,18,20,.52) 0%,rgba(17,18,20,.05) 30%,rgba(17,18,20,.86) 80%,#111214 100%);background:linear-gradient(180deg,rgba(17,18,20,.52) 0%,rgba(17,18,20,.05) 30%,rgba(17,18,20,.86) 80%,#111214 100%)}' +
            '.tv-card__scrim-corner{display:none;position:absolute;top:0;left:0;right:0;bottom:0;pointer-events:none}' +
            '.tv-bg-trailer{position:absolute;left:0;top:-5.5em;width:100%;height:95vh;z-index:0;overflow:hidden;pointer-events:none;opacity:.01;-webkit-transition:opacity .7s ease;transition:opacity .7s ease}' +
            '.tv-bg-trailer.tv-bg-trailer--visible{opacity:1}' +
            '.tv-bg-trailer.tv-bg-trailer--paused{opacity:0 !important}' +
            '.tv-bg-trailer__wrap{position:absolute;top:0;left:0;width:100%;height:100%;overflow:hidden;pointer-events:none}' +
            '.tv-bg-trailer__wrap iframe{position:absolute;left:50%;top:50%;border:0;display:block;pointer-events:none;-webkit-transform-origin:center center;transform-origin:center center}' +
            /* Посилене вертикальне згасання для трейлера зверху й знизу — приховує бортики та чорні смуги (21:9 / 2.39:1) */
            '.tv-bg-trailer:after{content:\'\';position:absolute;top:0;left:0;right:0;bottom:0;z-index:2;pointer-events:none;background:-webkit-linear-gradient(top,#111214 0%,#111214 6%,rgba(17,18,20,.90) 13%,rgba(17,18,20,.54) 20%,rgba(17,18,20,.18) 28%,rgba(17,18,20,0) 35%,rgba(17,18,20,0) 53%,rgba(17,18,20,.22) 63%,rgba(17,18,20,.58) 73%,rgba(17,18,20,.88) 82%,rgba(17,18,20,.98) 89%,#111214 94%,#111214 100%);background:linear-gradient(180deg,#111214 0%,#111214 6%,rgba(17,18,20,.90) 13%,rgba(17,18,20,.54) 20%,rgba(17,18,20,.18) 28%,rgba(17,18,20,0) 35%,rgba(17,18,20,0) 53%,rgba(17,18,20,.22) 63%,rgba(17,18,20,.58) 73%,rgba(17,18,20,.88) 82%,rgba(17,18,20,.98) 89%,#111214 94%,#111214 100%)}' +

            /* Компактний режим фону та трейлера у правому верхньому куті з безшовним згасанням країв */
            '.tv-card-bg--compact .full-start__background.tv-card__background{left:var(--tv-compact-bg-left,22%) !important;width:calc(100% - var(--tv-compact-bg-left,22%)) !important;height:var(--tv-compact-bg-height,68vh) !important;object-position:center 22%}' +
            '.tv-card-bg--compact .tv-bg-trailer{left:var(--tv-compact-bg-left,22%);width:calc(100% - var(--tv-compact-bg-left,22%));height:var(--tv-compact-bg-height,68vh)}' +
            '.tv-card-bg--compact .tv-card__scrim{left:calc(var(--tv-compact-bg-left,22%) - 2px);top:-5.5em;width:calc(100% - var(--tv-compact-bg-left,22%) + 4px);height:calc(var(--tv-compact-bg-height,68vh) + 4px)}' +
            '.tv-card-bg--compact .tv-card__scrim-x{background:-webkit-linear-gradient(left,#111214 0%,rgba(17,18,20,.98) 4%,rgba(17,18,20,.80) 13%,rgba(17,18,20,.42) 26%,rgba(17,18,20,.14) 42%,rgba(17,18,20,0) 60%);background:linear-gradient(90deg,#111214 0%,rgba(17,18,20,.98) 4%,rgba(17,18,20,.80) 13%,rgba(17,18,20,.42) 26%,rgba(17,18,20,.14) 42%,rgba(17,18,20,0) 60%)}' +
            '.tv-card-bg--compact .tv-card__scrim-y{background:-webkit-linear-gradient(top,rgba(17,18,20,.40) 0%,rgba(17,18,20,0) 16%,rgba(17,18,20,0) 56%,rgba(17,18,20,.30) 72%,rgba(17,18,20,.76) 85%,rgba(17,18,20,.96) 94%,#111214 100%);background:linear-gradient(180deg,rgba(17,18,20,.40) 0%,rgba(17,18,20,0) 16%,rgba(17,18,20,0) 56%,rgba(17,18,20,.30) 72%,rgba(17,18,20,.76) 85%,rgba(17,18,20,.96) 94%,#111214 100%)}' +
            '.tv-card-bg--compact .tv-card__scrim-corner{display:block;background:-webkit-radial-gradient(0% 100%,ellipse,rgba(17,18,20,1) 0%,rgba(17,18,20,.72) 34%,rgba(17,18,20,.22) 58%,rgba(17,18,20,0) 80%);background:radial-gradient(ellipse 58% 58% at 0% 100%,#111214 0%,rgba(17,18,20,.72) 34%,rgba(17,18,20,.22) 58%,rgba(17,18,20,0) 80%)}' +

            /* --- Hero Layout (Netflix Card — Figma 181:3460) --- */
            '.full-start-new.tv-card{position:relative;z-index:2;padding:0;margin-bottom:.6em}' +
            '.full-start-new.tv-card .full-start-new__body{min-height:66vh;padding:1.4em 3.2em 2.2em 3.2em;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:end;-webkit-align-items:flex-end;align-items:flex-end;box-sizing:border-box}' +
            '.full-start-new.tv-card .tv-hero__columns{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:end;-webkit-align-items:flex-end;align-items:flex-end;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;width:100%}' +
            '.tv-hero__left{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;min-width:0;padding-right:2.4em;max-width:52em}' +
            '.tv-hero__right{-webkit-flex-shrink:0;flex-shrink:0;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-box-direction:normal;-webkit-flex-direction:column;flex-direction:column;-webkit-box-align:end;-webkit-align-items:flex-end;align-items:flex-end;padding-bottom:.2em}' +

            /* Eyebrow: Red Status Pill + Countries • Genres */
            '.tv-card-eyebrow{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-flex-wrap:wrap;flex-wrap:wrap;gap:.55em .75em;margin-bottom:.75em}' +
            '.tv-card-eyebrow.hide{display:none}' +
            '.full-start-new.tv-card .full-start__status{margin:0;padding:.24em .62em;border-radius:.32em;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);color:#fff;font-size:.76em;font-weight:700;letter-spacing:.06em;text-transform:uppercase;line-height:1.15;white-space:nowrap}' +
            '.full-start-new.tv-card .full-start__status.tv-status--ongoing{background:#e50914;border-color:#e50914;color:#fff}' +
            '.full-start-new.tv-card .full-start__status.tv-setting-hidden,.full-start-new.tv-card .full-start__pg.tv-setting-hidden{display:none !important}' +
            '.tv-card-eyebrow__text{font-size:.94em;font-weight:500;color:rgba(255,255,255,.84);letter-spacing:.01em}' +

            /* Title & TMDB Logo */
            '.full-start-new.tv-card .full-start-new__title{font-size:3.6em;font-weight:800;line-height:1.08;letter-spacing:-.015em;margin-bottom:.32em;color:#fff;text-shadow:0 .06em .28em rgba(0,0,0,.45);max-width:100%;-webkit-transition:opacity .22s ease,-webkit-transform .22s ease;transition:opacity .22s ease,transform .22s ease}' +
            '.full-start-new.tv-card .full-start-new__title.tv-title--exiting{opacity:0;-webkit-transform:translate3d(0,-.12em,0);transform:translate3d(0,-.12em,0)}' +
            '.full-start-new.tv-card .full-start-new__title.tv-title--measure{-webkit-transition:none !important;transition:none !important}' +
            '.full-start-new.tv-card .full-start-new__title.tv-title--logo{display:block;overflow:visible;max-height:none;-webkit-line-clamp:unset;line-clamp:unset;margin-left:0;margin-bottom:.9em;font-size:1em}' +
            '.full-start-new.tv-card .full-start-new__title.tv-title--animating{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:end;-webkit-align-items:flex-end;align-items:flex-end;-webkit-transition:height .42s cubic-bezier(.22,1,.36,1),margin-bottom .42s cubic-bezier(.22,1,.36,1);transition:height .42s cubic-bezier(.22,1,.36,1),margin-bottom .42s cubic-bezier(.22,1,.36,1)}' +
            '.tv-title-logo{display:block;-webkit-flex:0 0 auto;flex:0 0 auto;max-height:7.6em;max-width:25em;width:auto;height:auto;object-fit:contain;object-position:left bottom;-webkit-filter:drop-shadow(0 .1em .35em rgba(0,0,0,.55));filter:drop-shadow(0 .1em .35em rgba(0,0,0,.55));opacity:0;-webkit-transform:translate3d(0,.35em,0) scale(.96);transform:translate3d(0,.35em,0) scale(.96);-webkit-transform-origin:left bottom;transform-origin:left bottom;-webkit-transition:opacity .45s cubic-bezier(.22,1,.36,1),-webkit-transform .45s cubic-bezier(.22,1,.36,1);transition:opacity .45s cubic-bezier(.22,1,.36,1),transform .45s cubic-bezier(.22,1,.36,1)}' +
            '.tv-title-logo.tv-title-logo--loaded{opacity:1;-webkit-transform:translate3d(0,0,0) scale(1);transform:translate3d(0,0,0) scale(1)}' +

            /* Monochrome Glass Meta Row */
            '.tv-card-meta{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-flex-wrap:wrap;flex-wrap:wrap;gap:.45em .65em;margin-bottom:.75em;font-size:.94em;color:rgba(255,255,255,.86)}' +
            '.tv-card-chip{display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;padding:.24em .6em;border-radius:.38em;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.30);font-size:.86em;font-weight:600;color:#fff;letter-spacing:.02em;line-height:1.15;white-space:nowrap;margin:0}' +
            '.tv-card-chip--rate{border-color:rgba(255,255,255,.46)}' +
            '.tv-main-rate__sep{margin:0 .38em;opacity:.6}' +
            '.tv-main-rate__score{font-weight:700}' +
            '.tv-card-meta__year{font-weight:700;color:#fff}' +
            '.tv-card-meta__stats{display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;color:rgba(255,255,255,.84)}' +
            '.tv-card-meta__dot{margin:0 .48em;color:rgba(255,255,255,.45)}' +
            '.tv-card-meta__dot:first-child{margin-left:0}' +
            '.full-start-new.tv-card .full-start__pg.tv-card-chip{margin:0;padding:.24em .6em;border-radius:.38em;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.30);font-size:.86em;font-weight:600;color:#fff;line-height:1.15}' +

            /* Next Episode Indicator & Short Synopsis */
            '.tv-card-next-ep{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;gap:.45em;margin-bottom:.75em;font-size:.86em;color:rgba(255,255,255,.72);font-weight:500}' +
            '.tv-card-next-ep.hide{display:none}' +
            '.tv-card-next-ep__dot{width:.38em;height:.38em;border-radius:50%;background:rgba(255,255,255,.62);-webkit-flex-shrink:0;flex-shrink:0}' +
            '.tv-card-synopsis{max-width:38em;font-size:1em;line-height:1.48;color:rgba(255,255,255,.78);margin-bottom:1.35em;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:3;line-clamp:3;-webkit-box-orient:vertical}' +
            '.tv-card-synopsis.hide{display:none}' +

            /* --- Hero Buttons (14px radius, crisp glass + white focus) --- */
            '.full-start-new.tv-card .full-start-new__buttons{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;gap:.75em}' +
            '.full-start-new.tv-card .full-start-new__buttons>.button--play,.full-start-new.tv-card .full-start-new__buttons>.button--priority{display:none !important}' +
            '.full-start-new.tv-card .full-start-new__buttons .full-start__button{margin:0;height:3.45em;border-radius:.85em;background-color:rgba(24,26,30,.74);border:1px solid rgba(255,255,255,.18);color:#fff;display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center;-webkit-transition:background-color .18s,color .18s,border-color .18s,box-shadow .18s,-webkit-transform .18s;transition:background-color .18s,color .18s,border-color .18s,box-shadow .18s,transform .18s}' +
            '.full-start-new.tv-card .full-start-new__buttons .full-start__button:not(.button--tv-play){width:3.55em;padding:0}' +
            '.full-start-new.tv-card .full-start-new__buttons .full-start__button:not(.button--tv-play) span{display:none !important}' +
            '.full-start-new.tv-card .full-start-new__buttons .full-start__button>svg{width:1.38em;height:1.38em}' +
            '.full-start-new.tv-card .full-start-new__buttons .button--options>svg{width:1.38em;height:.48em}' +
            '.full-start-new.tv-card .full-start-new__buttons .button--book>svg{width:1em;height:1.35em}' +
            '.full-start-new.tv-card .full-start-new__buttons .button--tv-play{padding:0 1.5em 0 1.25em;background-color:rgba(255,255,255,.16);border-color:rgba(255,255,255,.26)}' +
            '.full-start-new.tv-card .full-start-new__buttons .button--tv-play span{display:inline-block !important;margin-left:.65em;margin-top:0;font-size:.98em;font-weight:700;white-space:nowrap}' +
            '.full-start-new.tv-card .full-start-new__buttons .full-start__button.focus{background-color:#fff !important;border-color:#fff !important;color:#0b0c0e !important;box-shadow:0 8px 24px rgba(0,0,0,.48)}' +

            /* --- Hero Right Column: Media Status & Glass Audience Rating Card --- */
            '.tv-card-media-status{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;gap:.65em;margin-bottom:.75em}' +
            '.tv-card-media-status.hide{display:none}' +
            '.tv-card-trailer-pill{display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;gap:.42em;padding:.34em .72em;border-radius:.45em;background:rgba(17,18,20,.78);border:1px solid rgba(255,255,255,.18);color:rgba(255,255,255,.88);font-size:.74em;font-weight:600}' +
            '.tv-card-trailer-pill.hide{display:none}' +
            '.tv-card-trailer-pill svg{width:.82em;height:.82em;display:block}' +
            '.tv-card-slide-dots{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;gap:.35em;padding:.25em .45em}' +
            '.tv-card-slide-dots.hide{display:none}' +
            '.tv-card-slide-dot{width:.34em;height:.34em;border-radius:99px;background:rgba(255,255,255,.32);-webkit-transition:width .25s ease,background-color .25s ease;transition:width .25s ease,background-color .25s ease}' +
            '.tv-card-slide-dot.is-active{width:1.15em;background:#fff}' +

            /* Glass Audience Rating Card */
            '.tv-new-rating.tv-card-audience{width:17.5em;padding:.85em 1.05em;border-radius:.85em;background:rgba(17,18,20,.82);border:1px solid rgba(255,255,255,.16);display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-box-direction:normal;-webkit-flex-direction:column;flex-direction:column;gap:.55em;box-sizing:border-box}' +
            '.tv-new-rating.tv-card-audience.hide{display:none}' +
            '.tv-new-rating--empty{opacity:.55}' +
            '.tv-card-audience__top{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;gap:.5em}' +
            '.tv-card-audience__title{font-size:.76em;font-weight:500;color:rgba(255,255,255,.62)}' +
            '.tv-new-rating__total{font-size:.74em;font-weight:500;color:rgba(255,255,255,.48);white-space:nowrap}' +
            '.tv-new-rating__bar{width:100%;height:.34em;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden}' +
            '.tv-new-rating__bar-pos{height:100%;border-radius:99px;background:#fff;-webkit-transition:width .3s ease;transition:width .3s ease}' +
            '.tv-card-audience__bottom{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between}' +
            '.tv-new-rating__side{display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;gap:.38em;color:rgba(255,255,255,.5);-webkit-transition:color .2s ease;transition:color .2s ease}' +
            '.tv-new-rating__icon{width:.98em;height:.98em;display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center;color:inherit}' +
            '.tv-new-rating__icon svg{width:100%;height:100%;display:block}' +
            '.tv-new-rating__pct{font-size:.82em;font-weight:600;line-height:1;white-space:nowrap;color:inherit}' +
            '.tv-new-rating__side--lead{color:#fff}' +
            '.tv-new-rating__side--lead .tv-new-rating__pct{font-weight:700}' +

            /* --- Series Choice Shelf (Figma 181:3460 + Main Screen 16:9 Wide Style) --- */
            '.tv-series-choice{padding:0 3.2em 2.4em 3.2em;position:relative;z-index:2}' +
            '.tv-series-choice__header{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;gap:.8em;margin-bottom:1.25em;-webkit-flex-wrap:wrap;flex-wrap:wrap}' +
            '.tv-series-choice__left{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;gap:.65em;-webkit-flex-wrap:wrap;flex-wrap:wrap}' +
            '.tv-series-choice__right{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;gap:.55em;margin-left:auto;-webkit-flex-wrap:wrap;flex-wrap:wrap}' +
            '.tv-series-choice__title{font-size:1.38em;font-weight:700;color:#fff;letter-spacing:-.01em;margin-right:.45em}' +
            '.tv-series-choice__seasons{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;gap:.5em;-webkit-flex-wrap:wrap;flex-wrap:wrap}' +
            '.tv-series-choice__seasons.hide{display:none}' +
            '.tv-season-tab{display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;height:2.25em;padding:0 .95em;border-radius:.55em;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:rgba(255,255,255,.82);font-size:.86em;font-weight:600;white-space:nowrap;-webkit-transition:background-color .16s,color .16s,border-color .16s,box-shadow .16s;transition:background-color .16s,color .16s,border-color .16s,box-shadow .16s}' +
            '.tv-season-tab--active{background:rgba(255,255,255,.22);border-color:rgba(255,255,255,.45);color:#fff;font-weight:700}' +
            '.tv-season-tab.focus{background:#fff !important;border-color:#fff !important;color:#0b0c0e !important;box-shadow:0 4px 16px rgba(0,0,0,.4)}' +
            '.tv-pill{display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;gap:.45em;height:2.25em;padding:0 .92em;border-radius:.55em;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:rgba(255,255,255,.9);font-size:.84em;font-weight:600;white-space:nowrap;-webkit-transition:background-color .16s,color .16s,border-color .16s;transition:background-color .16s,color .16s,border-color .16s}' +
            '.tv-pill.hide{display:none}' +
            '.tv-pill__dot{font-size:.7em;opacity:.6}' +
            '.tv-pill__quality{font-weight:700;color:#fff}' +
            '.tv-pill__chev{width:.85em;height:.85em;display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex}' +
            '.tv-pill__chev svg{width:100%;height:100%}' +
            '.tv-pill__fx-ico{width:.92em;height:.92em;display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex}' +
            '.tv-pill__fx-ico svg{width:100%;height:100%}' +
            '.tv-pill.focus{background:#fff !important;border-color:#fff !important;color:#0b0c0e !important}' +
            '.tv-pill.focus .tv-pill__quality{color:#0b0c0e}' +
            '.tv-series-choice__cards{margin:0 -3.2em}' +
            '.tv-series-choice__cards .scroll__content{padding:.45em 3.2em .6em 3.2em}' +
            '.tv-ep-cards{display:-webkit-box;display:-webkit-flex;display:flex;gap:1.15em}' +
            '.tv-ep-card{width:16.8em;-webkit-flex-shrink:0;flex-shrink:0;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-box-direction:normal;-webkit-flex-direction:column;flex-direction:column;-webkit-transition:-webkit-transform .2s ease;transition:transform .2s ease}' +
            'body.tv-size-small .tv-ep-card{width:13.8em}' +
            'body.tv-size-large .tv-ep-card{width:19.2em}' +
            'body.tv-size-xlarge .tv-ep-card{width:21.6em}' +
            '.tv-ep-card__thumb{position:relative;width:100%;padding-bottom:56.25%;border-radius:.68em;overflow:hidden;background:#191b22;box-shadow:0 6px 20px rgba(0,0,0,.38);-webkit-transition:box-shadow .18s ease;transition:box-shadow .18s ease}' +
            '.tv-ep-card--upcoming .tv-ep-card__thumb{border:1.5px dashed rgba(255,255,255,.22);background:rgba(255,255,255,.03);box-sizing:border-box}' +
            '.tv-ep-card--upcoming .tv-ep-card__img{opacity:0}' +
            '.tv-ep-card--upcoming .tv-ep-card__img.loaded{opacity:.24}' +
            '.tv-ep-card__img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;opacity:0;-webkit-transition:opacity .3s ease;transition:opacity .3s ease}' +
            '.tv-ep-card__img.loaded{opacity:1}' +
            '.tv-ep-card__shade{position:absolute;left:0;right:0;bottom:0;height:52%;background:-webkit-linear-gradient(top,rgba(0,0,0,0) 0%,rgba(0,0,0,.76) 100%);background:linear-gradient(180deg,rgba(0,0,0,0) 0%,rgba(0,0,0,.76) 100%);pointer-events:none;z-index:1}' +
            '.tv-ep-card__duration{position:absolute;top:.55em;left:.55em;background:rgba(0,0,0,.64);color:rgba(255,255,255,.94);font-size:.7em;font-weight:700;padding:.24em .5em;border-radius:.38em;line-height:1.1;z-index:2}' +
            '.tv-ep-card__code{position:absolute;top:.55em;right:.55em;background:rgba(0,0,0,.68);color:#fff;font-size:.7em;font-weight:700;padding:.24em .52em;border-radius:.38em;line-height:1.1;letter-spacing:.02em;z-index:2}' +
            '.tv-ep-card__upcoming-center{position:absolute;top:50%;left:.8em;right:.8em;-webkit-transform:translateY(-50%);transform:translateY(-50%);text-align:center;font-size:.82em;font-weight:600;color:rgba(255,255,255,.78);z-index:2;text-shadow:0 1px 6px rgba(0,0,0,.7)}' +
            '.tv-ep-card__progress{position:absolute;left:.65em;right:.65em;bottom:.55em;height:.24em;border-radius:99px;background:rgba(255,255,255,.26);overflow:hidden;z-index:2}' +
            '.tv-ep-card__progress-fill{height:100%;background:#fff;border-radius:99px}' +
            '.tv-ep-card__title{margin-top:.55em;font-size:.94em;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.25}' +
            '.tv-ep-card__meta{margin-top:.18em;font-size:.78em;color:rgba(255,255,255,.52);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.2}' +
            '.tv-ep-card__meta.hide{display:none}' +
            '.tv-ep-card--upcoming .tv-ep-card__title{color:rgba(255,255,255,.68)}' +
            '.tv-ep-card.focus{-webkit-transform:scale(1.04);transform:scale(1.04);z-index:5}' +
            '.tv-ep-card.focus .tv-ep-card__thumb{box-shadow:0 0 0 .16em #fff,0 14px 32px rgba(0,0,0,.68);border-color:#fff}' +

            /* --- Description & Glass Facts Card (Figma 181:3460) --- */
            '.full-descr.tv-descr{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:start;-webkit-align-items:flex-start;align-items:flex-start;gap:2.8em}' +
            '.full-descr.tv-descr .full-descr__left{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;min-width:0}' +
            '.full-descr.tv-descr .full-descr__text{width:100%;font-size:1.06em;line-height:1.58;font-weight:400;color:rgba(255,255,255,.82);max-height:none;-webkit-mask-image:none;mask-image:none;margin-bottom:1.2em}' +
            '.tv-descr__right{width:28em;-webkit-flex-shrink:0;flex-shrink:0;padding:1.35em 1.55em;border-radius:.9em;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.10);box-sizing:border-box}' +
            '.full-descr.tv-descr .full-descr__details{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-flex-wrap:wrap;flex-wrap:wrap;margin:-.65em -.9em}' +
            '.full-descr.tv-descr .full-descr__details>.full-descr__info{width:50%;padding:.65em .9em;margin:0;box-sizing:border-box}' +
            '.full-descr.tv-descr .full-descr__info-name{font-size:.82em;color:rgba(255,255,255,.46);margin-bottom:.28em;font-weight:500}' +
            '.full-descr.tv-descr .full-descr__info-body{font-size:.98em;font-weight:600;color:#fff;line-height:1.3}' +
            '.tv-descr__tags-area{margin-top:.35em}' +
            '.tv-descr__tags-row{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-flex-wrap:wrap;flex-wrap:wrap;gap:.55em}' +
            '.tv-descr__genres-list,.tv-descr__other-tags{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-flex-wrap:wrap;flex-wrap:wrap;-webkit-box-align:center;-webkit-align-items:center;align-items:center;gap:.55em}' +
            '.tv-descr__tags-row .tag-count{margin:0;min-height:2.25em;padding:0;border-radius:.52em;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.13);display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-transition:background-color .16s,color .16s,border-color .16s;transition:background-color .16s,color .16s,border-color .16s}' +
            '.tv-descr__tags-row .tag-count__name{padding:.42em .88em;font-size:.86em;font-weight:600;color:rgba(255,255,255,.88)}' +
            '.tv-descr__tags-row .tag-count__count{background:transparent !important;padding:.42em .75em .42em 0 !important;margin:0 !important;border-radius:0 !important;font-size:.82em;font-weight:600;color:rgba(255,255,255,.52) !important}' +
            '.tv-descr__tags-row .tag-count.focus{background:#fff !important;border-color:#fff !important}' +
            '.tv-descr__tags-row .tag-count.focus .tag-count__name,.tv-descr__tags-row .tag-count.focus .tag-count__count{color:#0b0c0e !important}' +

            /* --- Actors Vertical Portrait Cards (Figma 181:3460) --- */
            'body.tv-full-active .full-person{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-box-direction:normal;-webkit-flex-direction:column;flex-direction:column;width:10.4em;height:auto !important;overflow:visible !important;padding:0 !important;margin-right:1.15em !important;background:transparent !important;border-radius:0;-webkit-flex-shrink:0;flex-shrink:0;-webkit-transition:-webkit-transform .2s ease;transition:transform .2s ease}' +
            'body.tv-full-active .full-person::after{display:none !important}' +
            'body.tv-full-active .full-person__photo{position:relative;width:100%;height:12.6em;margin:0 0 .55em 0 !important;border-radius:.68em;overflow:hidden;background:#191b22;box-shadow:0 6px 20px rgba(0,0,0,.38);-webkit-transition:box-shadow .18s ease;transition:box-shadow .18s ease}' +
            'body.tv-full-active .full-person__photo img{width:100%;height:100%;object-fit:cover;border-radius:.68em}' +
            'body.tv-full-active .full-person__body{position:static !important;display:block !important;opacity:1 !important;background:none !important;padding:0 !important;margin:0 !important;width:100%}' +
            'body.tv-full-active .full-person__name{display:block !important;opacity:1 !important;font-size:.92em;font-weight:700;color:#fff !important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.25}' +
            'body.tv-full-active .full-person__role{display:block !important;opacity:1 !important;margin-top:.16em;font-size:.78em;color:rgba(255,255,255,.52) !important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.2}' +
            'body.tv-full-active .full-person.focus{-webkit-transform:scale(1.045);transform:scale(1.045);z-index:5}' +
            'body.tv-full-active .full-person.focus .full-person__photo{box-shadow:0 0 0 .16em #fff,0 14px 32px rgba(0,0,0,.68)}' +

            /* --- Filmix Profile Card & List Styles --- */
            '.tv-fx-profile{margin:1em 0;padding:1em;background:rgba(255,255,255,.08);border-radius:.6em;line-height:1.35}' +
            '.tv-fx-profile--empty{opacity:.75;padding:1.2em 1em}' +
            '.tv-fx-profile__wrap{display:-webkit-box;display:-webkit-flex;display:flex;gap:1em;-webkit-box-align:center;-webkit-align-items:center;align-items:center}' +
            '.tv-fx-profile__avatar{width:4.5em;height:4.5em;border-radius:50%;overflow:hidden;background:rgba(0,0,0,.35);-webkit-flex-shrink:0;flex-shrink:0;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center}' +
            '.tv-fx-profile__avatar img{width:100%;height:100%;object-fit:cover}' +
            '.tv-fx-profile__placeholder{font-size:1.8em;font-weight:600;text-transform:uppercase}' +
            '.tv-fx-profile__title{font-size:1.25em;font-weight:600}' +
            '.tv-fx-profile__login{opacity:.75;font-size:.95em;margin-top:.15em}' +
            '.tv-fx-profile__meta{opacity:.85;font-size:.92em;margin-top:.45em}' +
            '.tv-fx-profile__badge{display:inline-block;margin-bottom:.35em;padding:.15em .55em;border-radius:.3em;background:rgba(255,255,255,.14);font-size:.88em;font-weight:600}' +
            '.online-prestige{position:relative;border-radius:.3em;background-color:rgba(0,0,0,.3);display:-webkit-box;display:-webkit-flex;display:flex}' +
            '.online-prestige__body{padding:1.2em;line-height:1.3;-webkit-box-flex:1;-webkit-flex-grow:1;flex-grow:1;position:relative}' +
            '.online-prestige__img{position:relative;width:13em;-webkit-flex-shrink:0;flex-shrink:0;min-height:8.2em}' +
            '.online-prestige__img>img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;border-radius:.3em;opacity:0;-webkit-transition:opacity .3s;transition:opacity .3s}' +
            '.online-prestige__img--loaded>img{opacity:1}' +
            '.online-prestige__folder{padding:1em;-webkit-flex-shrink:0;flex-shrink:0}' +
            '.online-prestige__folder>svg{width:4.4em !important;height:4.4em !important}' +
            '.online-prestige__viewed{position:absolute;top:1em;left:1em;background:rgba(0,0,0,.45);border-radius:100%;padding:.25em;font-size:.76em}' +
            '.online-prestige__viewed>svg{width:1.5em !important;height:1.5em !important}' +
            '.online-prestige__episode-number{position:absolute;top:0;left:0;right:0;bottom:0;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center;font-size:2em}' +
            '.online-prestige__loader{position:absolute;top:50%;left:50%;width:2em;height:2em;margin-left:-1em;margin-top:-1em;background:url(./img/loader.svg) no-repeat center center;background-size:contain}' +
            '.online-prestige__head,.online-prestige__footer{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;-webkit-box-align:center;-webkit-align-items:center;align-items:center}' +
            '.online-prestige__timeline{margin:.8em 0}' +
            '.online-prestige__timeline>.time-line{display:block !important}' +
            '.online-prestige__title{font-size:1.7em;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:1;line-clamp:1;-webkit-box-orient:vertical}' +
            '.online-prestige__time{padding-left:2em}' +
            '.online-prestige__info{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center}' +
            '.online-prestige__quality{padding-left:1em;white-space:nowrap}' +
            '.online-prestige .online-prestige-split{font-size:.8em;margin:0 1em;-webkit-flex-shrink:0;flex-shrink:0}' +
            '.online-prestige.focus::after{content:"";position:absolute;top:-.6em;left:-.6em;right:-.6em;bottom:-.6em;border-radius:.7em;border:solid .3em #fff;z-index:-1;pointer-events:none}' +
            '.online-prestige+.online-prestige{margin-top:1.5em}' +
            '.online-prestige-rate{display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center}' +
            '.online-prestige-rate>svg{width:1.3em !important;height:1.3em !important}' +
            '.online-prestige-rate>span{font-weight:600;font-size:1.1em;padding-left:.7em}' +
            '.online-empty{line-height:1.4}.online-empty__title{font-size:2em;margin-bottom:.9em}' +
            '.online-empty-template{background-color:rgba(255,255,255,.3);padding:1em;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;border-radius:.3em}' +
            '.online-empty-template>*{background:rgba(0,0,0,.3);border-radius:.3em}.online-empty-template__ico{width:4em;height:4em;margin-right:2.4em}.online-empty-template__body{height:1.7em;width:70%}.online-empty-template+.online-empty-template{margin-top:1em}' +

            /* --- Netflix Main Screen (Figma 169:3460 / 169:3501 / 169:3542 / 169:3663) --- */
            'body.tv-home-active:not(.tv-home-scrolled-native) .background{opacity:0 !important;pointer-events:none !important}' +
            'body.tv-home-active.tv-home-scrolled-native .background{opacity:1 !important;-webkit-transition:opacity .45s ease;transition:opacity .45s ease}' +
            'body.tv-home-active .wrap__content{padding-top:0 !important}' +
            'body.tv-home-active .head{background:-webkit-linear-gradient(top,rgba(13,14,17,.78) 0%,rgba(13,14,17,0) 100%) !important;background:linear-gradient(180deg,rgba(13,14,17,.78) 0%,rgba(13,14,17,0) 100%) !important;z-index:20}' +
            '.tv-home{position:relative;width:100%;height:100vh;background:#0d0e11;color:#fff;overflow:hidden;z-index:1;-webkit-transition:background-color .4s ease;transition:background-color .4s ease}' +
            '.tv-home.tv-home--bg-native{background:transparent}' +
            '.tv-home__bg{position:absolute;top:0;left:0;right:0;height:78vh;overflow:hidden;z-index:0;pointer-events:none;-webkit-transition:opacity .45s ease,height .45s ease;transition:opacity .45s ease,height .45s ease}' +
            '.tv-home--scrolled .tv-home__bg{opacity:0}' +
            '.tv-home--scrolled.tv-home--bg-poster .tv-home__bg{height:100vh;opacity:.48}' +
            '.tv-home--scrolled.tv-home--bg-poster .tv-home__bg-grad-x{background:-webkit-linear-gradient(left,rgba(13,14,17,.82) 0%,rgba(13,14,17,.58) 50%,rgba(13,14,17,.45) 100%);background:linear-gradient(90deg,rgba(13,14,17,.82) 0%,rgba(13,14,17,.58) 50%,rgba(13,14,17,.45) 100%)}' +
            '.tv-home--scrolled.tv-home--bg-poster .tv-home__bg-grad-y{background:-webkit-linear-gradient(top,rgba(13,14,17,.55) 0%,rgba(13,14,17,.35) 50%,rgba(13,14,17,.82) 100%);background:linear-gradient(180deg,rgba(13,14,17,.55) 0%,rgba(13,14,17,.35) 50%,rgba(13,14,17,.82) 100%)}' +
            '.tv-home__bg-img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;object-position:center 22%;opacity:0;-webkit-transition:opacity .65s ease;transition:opacity .65s ease}' +
            '.tv-home__bg-img.is-ready{opacity:1}' +
            '.tv-home__bg-img.is-fading{opacity:0 !important}' +
            '.tv-home__bg-grad-x{position:absolute;top:0;left:0;right:0;bottom:0;background:-webkit-linear-gradient(left,rgba(13,14,17,.96) 0%,rgba(13,14,17,.72) 38%,rgba(13,14,17,.14) 78%,rgba(13,14,17,.04) 100%);background:linear-gradient(90deg,rgba(13,14,17,.96) 0%,rgba(13,14,17,.72) 38%,rgba(13,14,17,.14) 78%,rgba(13,14,17,.04) 100%)}' +
            '.tv-home__bg-grad-y{position:absolute;top:0;left:0;right:0;bottom:0;background:-webkit-linear-gradient(top,rgba(13,14,17,.58) 0%,rgba(13,14,17,.08) 32%,rgba(13,14,17,.86) 80%,#0d0e11 100%);background:linear-gradient(180deg,rgba(13,14,17,.58) 0%,rgba(13,14,17,.08) 32%,rgba(13,14,17,.86) 80%,#0d0e11 100%)}' +
            '.tv-home__bg-corner{display:none;position:absolute;top:0;left:0;right:0;bottom:0;pointer-events:none}' +
            /* Компактний фон у Hero-блоках головної / категорій / Shikimori */
            '.tv-home--compact-bg:not(.tv-home--scrolled) .tv-home__bg{left:var(--tv-compact-bg-left,22%);right:auto;width:calc(100% - var(--tv-compact-bg-left,22%));height:var(--tv-compact-bg-height,64vh)}' +
            '.tv-home--compact-bg:not(.tv-home--scrolled) .tv-home__bg-grad-x{background:-webkit-linear-gradient(left,#0d0e11 0%,rgba(13,14,17,.98) 4%,rgba(13,14,17,.80) 13%,rgba(13,14,17,.42) 26%,rgba(13,14,17,.14) 42%,rgba(13,14,17,0) 60%);background:linear-gradient(90deg,#0d0e11 0%,rgba(13,14,17,.98) 4%,rgba(13,14,17,.80) 13%,rgba(13,14,17,.42) 26%,rgba(13,14,17,.14) 42%,rgba(13,14,17,0) 60%)}' +
            '.tv-home--compact-bg:not(.tv-home--scrolled) .tv-home__bg-grad-y{background:-webkit-linear-gradient(top,rgba(13,14,17,.40) 0%,rgba(13,14,17,0) 16%,rgba(13,14,17,0) 56%,rgba(13,14,17,.30) 72%,rgba(13,14,17,.76) 85%,rgba(13,14,17,.96) 94%,#0d0e11 100%);background:linear-gradient(180deg,rgba(13,14,17,.40) 0%,rgba(13,14,17,0) 16%,rgba(13,14,17,0) 56%,rgba(13,14,17,.30) 72%,rgba(13,14,17,.76) 85%,rgba(13,14,17,.96) 94%,#0d0e11 100%)}' +
            '.tv-home--compact-bg:not(.tv-home--scrolled) .tv-home__bg-corner{display:block;background:-webkit-radial-gradient(0% 100%,ellipse,rgba(13,14,17,1) 0%,rgba(13,14,17,.72) 34%,rgba(13,14,17,.22) 58%,rgba(13,14,17,0) 80%);background:radial-gradient(ellipse 58% 58% at 0% 100%,#0d0e11 0%,rgba(13,14,17,.72) 34%,rgba(13,14,17,.22) 58%,rgba(13,14,17,0) 80%)}' +
            '.tv-home__viewport{position:relative;z-index:2;width:100%;height:100%;overflow:hidden}' +
            '.tv-home__scroll{position:relative;padding:4.6em 0 8em 0;-webkit-transition:-webkit-transform .34s cubic-bezier(.22,1,.36,1);transition:transform .34s cubic-bezier(.22,1,.36,1)}' +
            '.tv-home--extended{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-box-direction:normal;-webkit-flex-direction:column;flex-direction:column}' +
            '.tv-home--extended .tv-home-hero{padding:4.8em 3.6em 1.2em 3.6em;min-height:20.2em;-webkit-flex-shrink:0;flex-shrink:0;z-index:3;-webkit-transition:opacity .28s ease,min-height .28s ease,padding .28s ease;transition:opacity .28s ease,min-height .28s ease,padding .28s ease}' +
            '.tv-home--extended.tv-home--hero-hidden .tv-home-hero{height:0;min-height:0;padding-top:0;padding-bottom:0;opacity:0;overflow:hidden;pointer-events:none}' +
            '.tv-home--extended .tv-home__viewport{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;height:auto;overflow:hidden;z-index:2}' +
            '.tv-home--extended .tv-home__scroll{padding:.6em 0 12em 0}' +

            /* Hero Featured Panel (169:3501 — без кнопок, с логотипом TMDB и каруселью задников) */
            '.tv-home-hero{position:relative;padding:1.2em 3.6em 1.7em 3.6em;min-height:17.2em;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-box-direction:normal;-webkit-flex-direction:column;flex-direction:column;-webkit-box-pack:end;-webkit-justify-content:flex-end;justify-content:flex-end;-webkit-transition:opacity .32s ease;transition:opacity .32s ease}' +
            '.tv-home--scrolled .tv-home-hero{opacity:0;pointer-events:none}' +
            '.tv-home-hero__eyebrow{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;margin-bottom:.75em;font-size:.92em;color:rgba(255,255,255,.86);font-weight:500;letter-spacing:.01em}' +
            '.tv-home-hero__eyebrow.hide{display:none}' +
            '.tv-home-hero__top-pill{display:inline-block;background:#e50914;color:#fff;font-size:.76em;font-weight:700;padding:.24em .58em;border-radius:.3em;letter-spacing:.06em;margin-right:.7em;text-transform:uppercase}' +
            '.tv-home-hero__top-pill.hide{display:none}' +
            '.tv-home-hero__brand{position:relative;min-height:4.4em;margin-bottom:.85em;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:end;-webkit-align-items:flex-end;align-items:flex-end}' +
            '.tv-home-hero__title{font-size:3.1em;font-weight:800;line-height:1.08;letter-spacing:-.015em;color:#fff;max-width:14em;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;line-clamp:2;-webkit-box-orient:vertical;-webkit-transition:opacity .3s ease;transition:opacity .3s ease}' +
            '.tv-home-hero__title.is-hidden{opacity:0;position:absolute;pointer-events:none}' +
            '.tv-home-hero__logo{max-height:5.8em;max-width:26em;width:auto;height:auto;object-fit:contain;object-position:left bottom;opacity:0;-webkit-transform:translateY(.22em);transform:translateY(.22em);-webkit-transition:opacity .42s ease,-webkit-transform .42s ease;transition:opacity .42s ease,transform .42s ease}' +
            '.tv-home-hero__logo.is-visible{opacity:1;-webkit-transform:translateY(0);transform:translateY(0)}' +
            '.tv-home-hero__logo.hide{display:none}' +
            '.tv-home-hero__meta{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-flex-wrap:wrap;flex-wrap:wrap;margin-bottom:.75em;font-size:.94em;color:rgba(255,255,255,.88)}' +
            '.tv-home-hero__meta>*{margin-right:.65em;margin-bottom:.2em}' +
            '.tv-home-hero__chip{display:inline-block;padding:.24em .6em;border-radius:.38em;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.32);font-size:.86em;font-weight:600;color:#fff;letter-spacing:.02em}' +
            '.tv-home-hero__chip--rate{border-color:rgba(255,255,255,.46)}' +
            '.tv-home-hero__year{font-weight:700;color:#fff}' +
            '.tv-home-hero__dot{color:rgba(255,255,255,.45)}' +
            '.tv-home-hero__runtime{color:rgba(255,255,255,.82)}' +
            '.tv-home-hero__desc{max-width:36em;font-size:1em;line-height:1.45;color:rgba(255,255,255,.8);overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:3;line-clamp:3;-webkit-box-orient:vertical}' +

            /* Home Rows */
            '.tv-home__rows{position:relative;padding:0 3.6em}' +
            '.tv-home__empty{padding:4em 0;font-size:1.4em;color:rgba(255,255,255,.6)}' +
            '.tv-home-row{position:relative;margin-bottom:2.1em}' +
            '.tv-home-row--first{margin-bottom:2.3em}' +
            '.tv-shiki-grid{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-flex-wrap:wrap;flex-wrap:wrap;margin:0 -.575em;overflow:visible}' +
            '.tv-shiki-grid__cell{padding:0 .575em 1.5em .575em;box-sizing:border-box;-webkit-flex-shrink:0;flex-shrink:0;overflow:visible}' +
            '.tv-shiki-grid__cell .tv-home-card{width:100% !important;margin-right:0 !important}' +
            '.tv-home-row__head{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:baseline;-webkit-align-items:baseline;align-items:baseline;margin-bottom:1.2em}' +
            '.tv-home-row__head.hide{display:none}' +
            '.tv-home-row__title{font-size:1.38em;font-weight:700;color:#fff;letter-spacing:-.01em;margin-right:.8em}' +
            '.tv-home-row__sub{font-size:.92em;color:rgba(255,255,255,.48);font-weight:500}' +
            '.tv-home-row__viewport{position:relative;overflow:visible}' +
            '.tv-home-row__track{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:start;-webkit-align-items:flex-start;align-items:flex-start;-webkit-transition:-webkit-transform .28s cubic-bezier(.22,1,.36,1);transition:transform .28s cubic-bezier(.22,1,.36,1)}' +

            /* 2:3 Poster Cards (Figma 169:3460 + IMDb badge 169:3663) */
            '.tv-home-card{position:relative;width:10.4em;-webkit-flex-shrink:0;flex-shrink:0;margin-right:1.15em;cursor:pointer;-webkit-transition:-webkit-transform .2s ease;transition:transform .2s ease}' +
            '.tv-home--size-small .tv-home-card,.tv-home--size-small .tv-home-more{width:8.4em}' +
            '.tv-home--size-default .tv-home-card,.tv-home--size-default .tv-home-more{width:10.4em}' +
            '.tv-home--size-large .tv-home-card,.tv-home--size-large .tv-home-more{width:12.4em}' +
            '.tv-home--size-xlarge .tv-home-card,.tv-home--size-xlarge .tv-home-more{width:14.4em}' +
            '.tv-home-card__box{position:relative;width:100%;padding-bottom:150%;border-radius:.62em;overflow:hidden;background:#191b22;-webkit-transition:box-shadow .18s ease;transition:box-shadow .18s ease}' +
            '.tv-home-card.focus{-webkit-transform:scale(1.045);transform:scale(1.045);z-index:5}' +
            '.tv-home-card.focus .tv-home-card__box{box-shadow:0 0 0 .16em #fff,0 14px 32px rgba(0,0,0,.68)}' +
            '.tv-home-card__img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;opacity:0;-webkit-transition:opacity .28s ease;transition:opacity .28s ease}' +
            '.tv-home-card__img.is-loaded{opacity:1}' +
            '.tv-home-card__top-right{position:absolute;top:.5em;right:.5em;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-box-direction:normal;-webkit-flex-direction:column;flex-direction:column;-webkit-box-align:end;-webkit-align-items:flex-end;align-items:flex-end;z-index:2}' +
            '.tv-home-card__badge{background:rgba(0,0,0,.66);color:rgba(255,255,255,.94);font-size:.68em;font-weight:700;padding:.22em .46em;border-radius:.38em;margin-bottom:.3em;letter-spacing:.02em;line-height:1.1}' +
            '.tv-home-card__badge--schedule{background:rgba(234,179,8,.92);color:#111}' +
            '.tv-home-card__rating{position:absolute;top:.5em;left:.5em;background:rgba(0,0,0,.62);color:#fff;font-size:.76em;font-weight:700;padding:.24em .48em;border-radius:.42em;line-height:1.1;z-index:2;letter-spacing:.01em}' +
            '.tv-home-card__progress{position:absolute;left:.5em;right:.5em;bottom:.48em;height:.2em;background:rgba(255,255,255,.24);border-radius:99px;overflow:hidden;z-index:2}' +
            '.tv-home-card__progress-bar{height:100%;background:#fff;border-radius:99px}' +
            '.tv-home-card__title{margin-top:.55em;font-size:.94em;font-weight:600;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.25}' +
            '.tv-home-card__meta{margin-top:.18em;font-size:.78em;color:rgba(255,255,255,.5);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.2}' +

            /* Единый новый стиль карточек и секций на ВСЕХ остальных страницах (category_full, favorite, bookmarks, relise, shikimori, full, search) */
            'body.tv-u-cards-on .items-line__title{font-size:1.38em;font-weight:700;color:#fff;letter-spacing:-.01em}' +
            'body.tv-u-cards-on .items-line__head{margin-bottom:1.2em}' +
            'body.tv-u-cards-on .card.tv-u-card .card__view{border-radius:.62em;overflow:hidden;background:#191b22;-webkit-transition:box-shadow .18s ease,-webkit-transform .2s ease;transition:box-shadow .18s ease,transform .2s ease}' +
            'body.tv-u-cards-on .card.tv-u-card .card__view::after{display:none !important}' +
            'body.tv-u-cards-on .card.tv-u-card.focus .card__view,body.tv-u-cards-on .card.tv-u-card.hover .card__view{box-shadow:0 0 0 .16em #fff,0 14px 32px rgba(0,0,0,.68);-webkit-transform:scale(1.04);transform:scale(1.04)}' +
            'body.tv-u-cards-on .card.tv-u-card .card__img{border-radius:.62em}' +
            'body.tv-u-cards-on .card.tv-u-card .card__vote,body.tv-u-cards-on .card.tv-u-card .card__quality,body.tv-u-cards-on .card.tv-u-card .card__type{display:none !important}' +
            'body.tv-u-cards-on .card.tv-u-card .card__title{margin-top:.55em;font-size:.94em;font-weight:600;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;-webkit-line-clamp:1;line-clamp:1}' +
            'body.tv-u-cards-on .card.tv-u-card .card__age{margin-top:.18em;font-size:.78em;color:rgba(255,255,255,.5);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
            'body.tv-u-cards-on.tv-size-small .items-line .card.tv-u-card{width:8.4em !important}' +
            'body.tv-u-cards-on.tv-size-default .items-line .card.tv-u-card{width:10.4em !important}' +
            'body.tv-u-cards-on.tv-size-large .items-line .card.tv-u-card{width:12.4em !important}' +
            'body.tv-u-cards-on.tv-size-xlarge .items-line .card.tv-u-card{width:14.4em !important}' +

            /* Wide 16:9 Cards — Продолжить просмотр (169:3542) и Новые серии */
            '.tv-home-wide{position:relative;width:15.4em;-webkit-flex-shrink:0;flex-shrink:0;margin-right:1.2em;cursor:pointer;-webkit-transition:-webkit-transform .2s ease;transition:transform .2s ease}' +
            '.tv-home--size-small .tv-home-wide{width:12.4em}' +
            '.tv-home--size-default .tv-home-wide{width:15.4em}' +
            '.tv-home--size-large .tv-home-wide{width:18.4em}' +
            '.tv-home--size-xlarge .tv-home-wide{width:21.4em}' +
            '.tv-home-wide__box{position:relative;width:100%;padding-bottom:56.25%;border-radius:.68em;overflow:hidden;background:#191b22;-webkit-transition:box-shadow .18s ease;transition:box-shadow .18s ease}' +
            '.tv-home-wide.focus{-webkit-transform:scale(1.045);transform:scale(1.045);z-index:5}' +
            '.tv-home-wide.focus .tv-home-wide__box{box-shadow:0 0 0 .16em #fff,0 14px 32px rgba(0,0,0,.68)}' +
            '.tv-home-wide__img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;opacity:0;-webkit-transition:opacity .28s ease;transition:opacity .28s ease}' +
            '.tv-home-wide__img.is-loaded{opacity:1}' +
            '.tv-home-wide__vignette{position:absolute;left:0;right:0;bottom:0;height:52%;background:-webkit-linear-gradient(top,rgba(0,0,0,0) 0%,rgba(0,0,0,.74) 100%);background:linear-gradient(180deg,rgba(0,0,0,0) 0%,rgba(0,0,0,.74) 100%);pointer-events:none;z-index:1}' +
            '.tv-home-wide__badge{position:absolute;top:.55em;right:.55em;background:rgba(0,0,0,.68);color:#fff;font-size:.74em;font-weight:700;padding:.26em .55em;border-radius:.4em;line-height:1.1;z-index:2;letter-spacing:.02em}' +
            '.tv-home-wide__date{position:absolute;right:.65em;bottom:.55em;color:rgba(255,255,255,.9);font-size:.82em;font-weight:600;z-index:2;text-shadow:0 1px 4px rgba(0,0,0,.7)}' +
            '.tv-home-wide__progress{position:absolute;left:.65em;right:.65em;bottom:.6em;height:.24em;background:rgba(255,255,255,.26);border-radius:99px;overflow:hidden;z-index:2}' +
            '.tv-home-wide__progress-bar{height:100%;background:#fff;border-radius:99px}' +
            '.tv-home-wide__title{margin-top:.55em;font-size:.98em;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.25}' +
            '.tv-home-wide__sub{margin-top:.2em;font-size:.8em;color:rgba(255,255,255,.58);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.2}' +

            /* «Еще» tile inside Netflix Main Screen rows */
            '.tv-home-more{position:relative;width:10.4em;-webkit-flex-shrink:0;flex-shrink:0;margin-right:1.15em;cursor:pointer;-webkit-transition:-webkit-transform .2s ease;transition:transform .2s ease}' +
            '.tv-home-more__box{position:relative;width:100%;padding-bottom:150%;border-radius:.62em;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);-webkit-transition:background .18s ease,box-shadow .18s ease;transition:background .18s ease,box-shadow .18s ease}' +
            '.tv-home-more.focus{-webkit-transform:scale(1.045);transform:scale(1.045);z-index:5}' +
            '.tv-home-more.focus .tv-home-more__box{background:rgba(255,255,255,.16);box-shadow:0 0 0 .16em #fff}' +
            '.tv-home-more__title{position:absolute;top:50%;left:0;right:0;-webkit-transform:translateY(-50%);transform:translateY(-50%);text-align:center;font-size:1.15em;font-weight:700;color:#fff}' +

            /* --- Responsive fallback for small screens --- */
            '@media screen and (max-width:767px){' +
            '.tv-home-hero{padding:.8em 1.2em 1.2em 1.2em;min-height:14em}' +
            '.tv-home__rows{padding:0 1.2em}' +
            '.tv-home-hero__title{font-size:2em}' +
            '.tv-home-card,.tv-home-more{width:8.6em}' +
            '.tv-home-wide{width:13.2em}' +
            'body.tv-full-active .activity--active .items-line__head{padding-left:1.2em;padding-right:1.2em}' +
            'body.tv-full-active .activity--active .items-line__body>.scroll>.scroll__content{padding-left:1.2em;padding-right:1.2em}' +
            'body.tv-full-active .activity--active .full-descr.tv-descr{padding:0 1.2em}' +
            '.tv-series-choice{padding:0 1.2em 2em 1.2em}' +
            '.tv-series-choice__cards{margin:0 -1.2em}' +
            '.tv-series-choice__cards .scroll__content{padding:.4em 1.2em}' +
            '.tv-ep-card{width:14.2em}' +
            '.full-start-new.tv-card .full-start-new__body{height:auto;min-height:0;padding:4.6em 1.2em 1.8em 1.2em}' +
            '.tv-card-bg--compact .full-start__background.tv-card__background,.tv-card-bg--compact .tv-bg-trailer,.tv-card-bg--compact .tv-card__scrim{top:-5.5em !important;left:0 !important;width:100% !important;height:55vh !important}' +
            '.tv-home--compact-bg:not(.tv-home--scrolled) .tv-home__bg{left:0 !important;width:100% !important;height:55vh !important}' +
            '.full-start-new.tv-card .full-start-new__title{font-size:2.3em}' +
            '.full-start-new.tv-card .tv-hero__columns{-webkit-box-orient:vertical;-webkit-box-direction:normal;-webkit-flex-direction:column;flex-direction:column;-webkit-box-align:start;-webkit-align-items:flex-start;align-items:flex-start;gap:1.5em}' +
            '.tv-hero__left{padding-right:0;width:100%;max-width:100%}' +
            '.tv-hero__right{-webkit-box-align:start;-webkit-align-items:flex-start;align-items:flex-start;width:100%}' +
            '.tv-new-rating.tv-card-audience{width:100%}' +
            '.full-descr.tv-descr{-webkit-box-orient:vertical;-webkit-box-direction:normal;-webkit-flex-direction:column;flex-direction:column;gap:1.4em}' +
            '.tv-descr__right{width:100%}' +
            '}';

        $('#tv-plugin-styles').remove();
        $('body').append('<style id="tv-plugin-styles">' + css + '</style>');
    }

    /* ------------------------------------------------------------------ *
     * Инициализация плагина
     * ------------------------------------------------------------------ */

    function startPlugin() {
        if (window['__' + PLUGIN_ID + '_ready']) return;
        window['__' + PLUGIN_ID + '_ready'] = true;

        Lampa.Lang.add(TRANSLATIONS);

        Lampa.Manifest.plugins = {
            type: 'video',
            version: VERSION,
            name: 'TV',
            description: t('tv_manifest_descr'),
            component: FILMIX_COMPONENT,
            onContextMenu: function () {
                return {
                    name: t('tv_online_watch'),
                    description: ''
                };
            },
            onContextLauch: function (card) {
                Filmix.openFilmixPage(card);
            }
        };

        // Регистрация встроенного компонента Filmix и шаблонов
        Filmix.resetFilmixTemplates();
        Lampa.Component.add(FILMIX_COMPONENT, Filmix.FilmixComponent);

        if (Lampa.Manifest && Lampa.Manifest.app_digital >= 177 && Lampa.Storage.sync) {
            try { Lampa.Storage.sync('tv_filmix_choice', 'object_object'); } catch (e) {}
        }
        Filmix.initCubSync();
        SettingsSync.init();

        registerTemplatesAndStyles();
        HeadFilter.init();
        GlobalMoreMenu.init();
        ShikimoriCatalog.init();
        HomeScreen.init();

        // Синхронизация прозрачной/затемнённой шапки (.tv-full-active / .tv-head-scrolled) на всех страницах
        var genericScrollObs = null;
        var genericScrollEl = null;
        var genericScrollBindTimer = null;

        function cleanupGenericHeadScroll() {
            if (genericScrollBindTimer) {
                clearTimeout(genericScrollBindTimer);
                genericScrollBindTimer = null;
            }
            if (genericScrollObs) {
                try { genericScrollObs.disconnect(); } catch (e) {}
                genericScrollObs = null;
            }
            if (genericScrollEl) {
                try { genericScrollEl.removeEventListener('scroll', onGenericNativeScroll); } catch (e2) {}
                genericScrollEl = null;
            }
        }

        function parseScrollBodyOffsetY(el) {
            if (!el || !el.style) return 0;
            var tf = el.style.transform || el.style.webkitTransform || '';
            if (!tf) return 0;
            var m3 = tf.match(/translate3d\(\s*[^,]+,\s*([^,]+)px/i);
            if (m3) return Math.abs(parseFloat(m3[1]) || 0);
            var my = tf.match(/translateY\(\s*([^)]+)px/i);
            if (my) return Math.abs(parseFloat(my[1]) || 0);
            return 0;
        }

        function onGenericNativeScroll() {
            if (!genericScrollEl) return;
            var bodyEl = genericScrollEl.querySelector ? genericScrollEl.querySelector('.scroll__body') : null;
            var y = Math.max(genericScrollEl.scrollTop || 0, parseScrollBodyOffsetY(bodyEl));
            $('body').toggleClass('tv-head-scrolled', y > 5);
        }

        function attachGenericHeadScroll(actRender) {
            cleanupGenericHeadScroll();
            if (!actRender || !actRender.length) return;
            var $vScroll = actRender.find('.scroll').not('.scroll--horizontal').first();
            if (!$vScroll.length) return;
            var contentEl = $vScroll.find('.scroll__content')[0];
            var bodyEl = $vScroll.find('.scroll__body')[0];

            function syncNow() {
                var topY = contentEl ? (contentEl.scrollTop || 0) : 0;
                var tfY = parseScrollBodyOffsetY(bodyEl);
                $('body').toggleClass('tv-head-scrolled', Math.max(topY, tfY) > 5);
            }

            if (contentEl && contentEl.addEventListener) {
                genericScrollEl = contentEl;
                contentEl.addEventListener('scroll', onGenericNativeScroll, { passive: true });
            }
            if (bodyEl && typeof MutationObserver !== 'undefined') {
                genericScrollObs = new MutationObserver(syncNow);
                genericScrollObs.observe(bodyEl, { attributes: true, attributeFilter: ['style'] });
            }
            syncNow();
        }

        Lampa.Listener.follow('activity', function (ev) {
            try {
                if (!ev) return;
                if (ev.type === 'start') {
                    var comp = ev.component || (ev.object && ev.object.component) || '';
                    var isTvHomeComp = (comp === 'main' || comp === 'category' || comp === ShikimoriCatalog.COMPONENT) && HomeSections.isHomeEnabled();
                    $('body').toggleClass('tv-full-active', comp === 'full');
                    cleanupGenericHeadScroll();
                    if (!isTvHomeComp) {
                        $('body').removeClass('tv-head-scrolled');
                    }
                    if (!isTvHomeComp && comp !== 'full' && ev.object && ev.object.activity && typeof ev.object.activity.render === 'function') {
                        var $actR = ev.object.activity.render();
                        attachGenericHeadScroll($actR);
                        genericScrollBindTimer = setTimeout(function () {
                            genericScrollBindTimer = null;
                            attachGenericHeadScroll($actR);
                        }, 350);
                    }
                } else if (ev.type === 'destroy') {
                    var actNow = Lampa.Activity && typeof Lampa.Activity.active === 'function' ? Lampa.Activity.active() : null;
                    if (!actNow || actNow.component !== 'full') {
                        $('body').removeClass('tv-full-active');
                    }
                    if (!actNow) {
                        cleanupGenericHeadScroll();
                        $('body').removeClass('tv-head-scrolled');
                    }
                }
            } catch (err) {}
        });

        // Подписки на события карточки фильма/сериала
        Lampa.Listener.follow('full', function (e) {
            try {
                CardSections.onFullEvent(e);

                if (e.type === 'complite') {
                    ShikimoriCatalog.onFullEvent(e);
                    if (e.data && e.data.movie) HomeScreen.rememberSeriesEpisodes(e.data.movie);
                    setupFullCard(e);
                } else if (e.type === 'build' && e.name === 'description') {
                    var movie = e.data && e.data.movie ? e.data.movie : (e.props && e.props.get ? e.props.get('movie') : null);
                    var $body = e.item && e.item.render ? e.item.render() : e.body;
                    enhanceDescriptionBlock($body, movie, e.item);
                } else if (e.type === 'options') {
                    onFullOptions(e);
                }
            } catch (err) {
                if (window.console && console.error) console.error('[TV Plugin]', err);
            }
        });

        // Обновление профиля Filmix при старте (если токен задан)
        var initialToken = Filmix.getToken();
        if (initialToken) {
            Filmix.fetchUserProfile(initialToken, null, function () {});
        }

        // Регистрация настроек
        try {
            registerSettings();
        } catch (err) {
            if (window.console && console.error) console.error('[TV Plugin Settings]', err);
        }
    }

    if (window.appready) startPlugin();
    else {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') startPlugin();
        });
    }
})();
