# Форк: Magic (собственный веб-клиент Telegram)

Это форк upstream-проекта `Ajaxy/telegram-tt` (Telegram Web A), развёрнутый в `~/magic/mytg` (`/home/doniyor/magic/mytg`). Цель — собственный доработанный веб-клиент. Общение с пользователем — на русском.

Правила работы с кодом от авторов проекта (архитектура, Teact/Fasterdom, Telegram API, проверки) — в @AGENTS.md и @CODESTYLE.md; они действуют полностью. Ниже — только то, что относится к этому форку.

> Upstream-версия `CLAUDE.md` — симлинк на `AGENTS.md`. Здесь он заменён обычным файлом, а `AGENTS.md` не трогаем, чтобы обновления из upstream сливались чисто. Правки для форка вносить сюда, не в `AGENTS.md`.

## Окружение

- **Node:** проект требует `^24.15 || ^26` (`.node-version` = 26). Системная Node по умолчанию — v20, на ней `npm i` / `npm run dev` падают. Установлена v24.23.0 через nvm; запускай команды с явным PATH:
  `PATH="$HOME/.nvm/versions/node/v24.23.0/bin:$PATH" npm run dev`
  (`nvm use 24` в этой среде PATH надёжно не переключает.)
- npm 11 вместо требуемого `^12` — работает, предупреждение engines можно игнорировать.
- **`.env`** содержит `TELEGRAM_API_ID` / `TELEGRAM_API_HASH` пользователя. Файл в `.gitignore`: никогда не коммить его, не выводи значения в ответы и логи, не копируй ключи в другие файлы. Без ключей `vite.config.ts` падает с `Missing required Telegram API credentials`.
- **Dev-сервер:** `npm run dev` → http://localhost:1234. Перед запуском проверь, не занят ли порт (`ss -ltn | grep 1234`) — второй экземпляр не нужен. `.dev.log` — лог прошлого запуска, не коммитить.
- **Прод-сборка:** `npm run build:production` → `dist/`. Это статика: при деплое нужен HTTPS (Service Worker, WebCrypto) и fallback на `index.html`.
- **Деплой:** `.github/workflows/deploy-pages.yml` собирает и публикует на GitHub Pages (сайт ставится как PWA на телефон и десктоп). Нужны секреты репозитория `TELEGRAM_API_ID`/`TELEGRAM_API_HASH` и Pages → Source: GitHub Actions. `dist/` в upstream закоммичен: для локальной проверки собирай в другую папку (`npx vite build --outDir …`).

## Git и upstream

- Клон поверхностный (`--depth 1`), `origin` указывает на upstream `Ajaxy/telegram-tt`. Перед слиянием с upstream: `git fetch --unshallow`. Когда появится собственный репозиторий — переименовать `origin` в `upstream` и добавить свой `origin`.
- Держи изменения форка компактными и изолированными (новые файлы и модули предпочтительнее точечных правок по всему коду), чтобы обновления из upstream сливались без боли. Не переформатируй и не рефактори upstream-код без нужды.
- Не коммить и не пушь без явной просьбы пользователя. Скрипт `web:release:production` делает `git push` — не запускать.

## Требования Telegram и лицензия

- По Telegram API Terms of Service клиент не должен выдавать себя за официальный: своё название и иконки, без логотипа Telegram и без слова «Telegram» в названии приложения. Приложение называется **Apper**: `APP_NAME` в `src/config.ts`, заголовок по умолчанию в `vite.config.ts`, имя и описание в `plugins/webManifest.ts` и `index.html`, иконки в `public/`, логотип экрана входа — содержимое `src/assets/telegram-logo.svg` (имя файла оставлено upstream-овским). Логотип — заглушка, иконки пересобираются из SVG через `sharp`. Ещё остаётся телеграмовский самолётик в центре QR-кода входа (`AuthQrCode.tsx`, `LOCAL_TGS_URLS.QrPlane`).
- Не ослабляй шифрование, проверку сессий и приватность; не добавляй агрессивную автоматизацию запросов — это риск бана `api_id` и аккаунтов.
- Лицензия GPL-3.0-or-later: при распространении исходники форка должны быть открыты.
