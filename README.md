# CSV-01 · 35 принципів програмної фабрики

З однієї функції імпорту адреси будуємо контролер приймання. У кожному коміті з’являється одна нова перевірка з робочим і дефектним набором даних. Теги задають порядок заняття. Агентні вправи виконувалися паралельно в п’яти сеансах T3 Code з GPT-6.3 Astra, по одному завданню за раз у кожному сеансі. Час записів відповідає реальним прогонам.

[Лабораторія на сайті курсу](https://koldovsky.github.io/2026-crash-course-software-factories/factory.html) · [Офлайн-програвач](player.html)

Для перегляду без мережі відкрийте player.html у браузері з локального клону. Встановлення пакетів для відео не потрібне. Якщо браузер обмежив доступ до буфера обміну, кнопка виділить текст для ручного копіювання.

## Швидкий старт

Відкрийте порожню теку у Claude Code та вставте [стартовий промпт](start/prompts/start.md). Для запуску без агента виконайте в порожній теці дві команди.

~~~sh
git clone https://github.com/koldovsky/2026-fwdays-factory-lab.git factory-lab
node factory-lab/lesson.mjs start
~~~

Потрібні Git, Node.js 24+, npm і мережа. Python 3 потрібен для 9.4. Скрипт встановить залежності й Chromium та покаже помилку split. Усі команди виконуйте з тієї самої батьківської теки. Кожний промпт додає перевірений код із клону до csv-01.

[Усі промпти за номерами слайдів](lesson-prompts.json)

~~~sh
node factory-lab/lesson.mjs structure
node factory-lab/lesson.mjs controller
node factory-lab/lesson.mjs worker
node factory-lab/lesson.mjs 1
node factory-lab/lesson.mjs 2
node factory-lab/lesson.mjs sha
node factory-lab/lesson.mjs 3
node factory-lab/lesson.mjs budget
node factory-lab/lesson.mjs 4
node factory-lab/lesson.mjs mutation
node factory-lab/lesson.mjs 5
node factory-lab/lesson.mjs 6
node factory-lab/lesson.mjs 7
node factory-lab/lesson.mjs 8
node factory-lab/lesson.mjs 9
node factory-lab/lesson.mjs width
node factory-lab/lesson.mjs retry
~~~

Крок worker застосовує записану правку та створює локальний коміт. Замість групи можна додавати її принципи по одному, наприклад 1.1, 1.2, 1.3. Для повтору з нуля відкрийте іншу порожню теку. Для окремої репетиції з готовим контролером у новому середовищі залишено node factory-lab/setup.mjs. Далі описано альтернативний ручний маршрут.

Для наскрізної перевірки з клону запустіть `node rehearse.mjs`. Скрипт завантажить нову копію в тимчасову теку, виконає команди з 18 промптів і залишить результати для перегляду.

## Етап 0 · від помилки до перевіреної версії

Почніть із [лабораторії CSV-01](https://koldovsky.github.io/2026-crash-course-software-factories/factory.html#start). У клоні виконайте `node prepare.mjs` або завантажте [csv-lab.mjs](https://koldovsky.github.io/2026-crash-course-software-factories/csv-lab.mjs) із сайту й запустіть `node csv-lab.mjs` у порожній теці. Обидва способи створюють однакову робочу теку csv-01. Записи й журнал спроб доступні на сайті та в Git.

~~~sh
cd csv-01/start
node target/public.test.mjs
node factory.mjs check
~~~

Публічні тести пропускають split. Контролер поверне REJECTED із кодом 1. Для власного виправлення передайте виконавцю тільки копію target і промпт із start/prompts/worker.md. Перегляньте diff, перенесіть виправлений parse.mjs у target і виконайте з csv-01 команду `node continue.mjs`.

Для повторення з готовим виправленням залиште split без змін і виконайте з csv-01/start такі команди.

~~~sh
cd ..
node continue.mjs --reference
~~~

Після повторної перевірки за тим самим контрактом та п’ятьма прикладами контролер перенесе байти парсера в корінь csv-01. Підготуйте локальну історію для 2.1 та залежності для браузерних вправ.

~~~sh
git init
git add .gitattributes task.md parse.mjs
git -c user.name=CSV-01 -c user.email=lab@example.org commit -m CSV-01
npm ci
npx playwright install chromium
node csv.mjs through 1.2
node csv.mjs fault 1.2
~~~

Остання команда навмисно зупиняється з кодом 1. Оригінальні записи використовують точні байти готової версії. Для нового SHA у 5.3 та 6.2 потрібно повторно отримати погодження і докази. Заміна SHA без перевірки зруйнує сенс цих вправ.

Додаткові вправи з теки examples доповнюють принципи 3.3 (budget, retry), 4.6 (width), 5.3 (sha) та 9.3 (mutation). Там же є промпти. Git-теги, офлайн-програвач і перевірка хешів записів доступні у повному клоні нижче.


## Як запустити з повного клону

Потрібні Git, Node.js 24, npm і Python 3 із командою `python` для 9.4. Перший запуск npm завантажує Chromium для 4.5 та 4.6. У Linux за потреби встановіть системні бібліотеки для Chromium. Після встановлення перевірки працюють локально, без ключів і викликів моделі.

```sh
git clone https://github.com/koldovsky/2026-fwdays-factory-lab.git
cd 2026-fwdays-factory-lab
npm ci
npx playwright install chromium
node public.test.mjs
node csv.mjs
node factory.mjs test
```

Базовий етап має тег `baseline`. Команда `node csv.mjs` звіряє всі поля п’яти CSV-записів і виконує встановлені правила за порядком до першої відмови. Друкує повний SHA кандидата. Навіть ACCEPTED залишає випуск у WAIT_FOR_HUMAN. Статус BASELINE означає, що правила ще не додані.

## Показати один крок

```sh
git diff step-01 step-02 -- steps
node csv.mjs through 1.2
node csv.mjs fault 1.2
node factory.mjs test 1.2
```

Третя команда навмисно завершується кодом 1. Четверта чекає обох вердиктів і повертає 0, якщо правильний сценарій прийнято, а контрольну помилку виявлено. Щоб перевірити власний приклад, запишіть `{"1.2":{"tests":[]}}` у файл `input.json` і виконайте `node csv.mjs input input.json`. Кожне правило отримує спільну задачу й власний набір даних. Без перевизначення використовуємо навчальні дані good. Це демонстрація механізмів, а не перевірка повноти виробничих доказів.

## Повторити з агентом

Відкрийте промпт у таблиці або на сторінці курсу. У чистому клоні створіть гілку від попереднього тегу, наприклад `git switch -c practice-02 step-01`. Дайте агенту текст для 1.2. Перегляньте його патч, запустіть обидва сценарії, а потім порівняйте реалізацію з `git show step-02:steps/1.2.mjs`. Не передавайте агенту секретів. Відкриті навчальні дані не є прихованим іспитом. Зміна байтів задачі чи кандидата потребує нового погодження і свіжих доказів.

## Що зафіксовано

У runs для кожного правила є запис панелі під час фактичної роботи агента, JSONL з мітками UTC, версії коду за хешем і контрольні суми. Промпт визначає завдання. Агент отримав також інструкцію запускати запис і перевірку, не редагувати сусідні модулі й не робити комітів. Панель показує стан файла та вивід перевірки, без чату й аудіо. WRITE означає знімок під час перевірки. PASS означає, що тест отримав обидва очікувані вердикти. Подія FAIL фіксує спробу до виправлення.

Для окремого запису на Windows потрібні Python, Pillow і ffmpeg у PATH. У чистій гілці з попереднього тегу додайте відповідний файл prompts із main. Запустіть `python record.py`, а в іншому терміналі `node capture.mjs begin 1.2`. Після реалізації виконайте `node capture.mjs check 1.2`. Зачекайте, доки реєстратор надрукує шлях готового MP4. Для одного кроку після цього завершіть процес Ctrl+C. Для інших ОС задайте LAB_FONT_SEGOEUI, LAB_FONT_SEGOEUIB, LAB_FONT_CONSOLA і LAB_FONT_CONSOLAB зі шляхами до шрифтів.

Локальні процеси, файлові операції, Chromium і Python запускаються реально. Відповіді ролей, рахунки, журнал CI, зовнішні дозволи, сповіщення й релізи представлені навчальними даними. Для кожного прикладу перевірте коментарі та джерела вхідних даних у коді. Виконуйте лише перевірений код в ізольованому середовищі.

## Маршрут для демонстрації

1. [1.2](https://koldovsky.github.io/2026-crash-course-software-factories/factory.html#p1-2) · Вилучіть перевірку з вимоги. Чи можна починати роботу?
2. [3.1](https://koldovsky.github.io/2026-crash-course-software-factories/factory.html#p3-1) · Порівняйте невдалий циклічний імпорт і виправлену спробу.
3. [4.5](https://koldovsky.github.io/2026-crash-course-software-factories/factory.html#p4-5) · Повний масив у Node, але в браузері зникло поле.
4. [9.4](https://koldovsky.github.io/2026-crash-course-software-factories/factory.html#p9-4) · Перенесіть контракт на Python і знайдіть розбіжність.

## Покрокова історія

| Тег | Правило | Матеріали | Спроби |
| --- | --- | --- | --- |

| step-01 | [1.1 · Погоджуйте версію вимоги](steps/1.1.mjs) | [Промпт](prompts/1.1.md) · [MP4](runs/1.1/run.mp4) · [Журнал](runs/1.1/events.jsonl) | 2 |
| step-02 | [1.2 · Дайте кожній вимозі тест](steps/1.2.mjs) | [Промпт](prompts/1.2.md) · [MP4](runs/1.2/run.mp4) · [Журнал](runs/1.2/events.jsonl) | 1 |
| step-03 | [1.3 · Плануйте за ризиком](steps/1.3.mjs) | [Промпт](prompts/1.3.md) · [MP4](runs/1.3/run.mp4) · [Журнал](runs/1.3/events.jsonl) | 1 |
| step-04 | [2.1 · Зберігайте рішення в Git](steps/2.1.mjs) | [Промпт](prompts/2.1.md) · [MP4](runs/2.1/run.mp4) · [Журнал](runs/2.1/events.jsonl) | 1 |
| step-05 | [2.2 · Обмежуйте контекст](steps/2.2.mjs) | [Промпт](prompts/2.2.md) · [MP4](runs/2.2/run.mp4) · [Журнал](runs/2.2/events.jsonl) | 1 |
| step-06 | [2.3 · Виносьте стан із чату](steps/2.3.mjs) | [Промпт](prompts/2.3.md) · [MP4](runs/2.3/run.mp4) · [Журнал](runs/2.3/events.jsonl) | 1 |
| step-07 | [2.4 · Розділяйте контексти](steps/2.4.mjs) | [Промпт](prompts/2.4.md) · [MP4](runs/2.4/run.mp4) · [Журнал](runs/2.4/events.jsonl) | 1 |
| step-08 | [3.1 · Доручіть переходи контролеру](steps/3.1.mjs) | [Промпт](prompts/3.1.md) · [MP4](runs/3.1/run.mp4) · [Журнал](runs/3.1/events.jsonl) | 2 |
| step-09 | [3.2 · Спершу дешеві перевірки](steps/3.2.mjs) | [Промпт](prompts/3.2.md) · [MP4](runs/3.2/run.mp4) · [Журнал](runs/3.2/events.jsonl) | 1 |
| step-10 | [3.3 · Обмежте цикл виправлень](steps/3.3.mjs) | [Промпт](prompts/3.3.md) · [MP4](runs/3.3/run.mp4) · [Журнал](runs/3.3/events.jsonl) | 1 |
| step-11 | [4.1 · Звіряйте точні значення](steps/4.1.mjs) | [Промпт](prompts/4.1.md) · [MP4](runs/4.1/run.mp4) · [Журнал](runs/4.1/events.jsonl) | 1 |
| step-12 | [4.2 · Захистіть еталон і holdout](steps/4.2.mjs) | [Промпт](prompts/4.2.md) · [MP4](runs/4.2/run.mp4) · [Журнал](runs/4.2/events.jsonl) | 1 |
| step-13 | [4.3 · Вимагайте звіт](steps/4.3.mjs) | [Промпт](prompts/4.3.md) · [MP4](runs/4.3/run.mp4) · [Журнал](runs/4.3/events.jsonl) | 1 |
| step-14 | [4.4 · Вимагайте відтворення](steps/4.4.mjs) | [Промпт](prompts/4.4.md) · [MP4](runs/4.4/run.mp4) · [Журнал](runs/4.4/events.jsonl) | 1 |
| step-15 | [4.5 · Поєднуйте рівні тестів](steps/4.5.mjs) | [Промпт](prompts/4.5.md) · [MP4](runs/4.5/run.mp4) · [Журнал](runs/4.5/events.jsonl) | 1 |
| step-16 | [4.6 · Дайте безпечний перегляд](steps/4.6.mjs) | [Промпт](prompts/4.6.md) · [MP4](runs/4.6/run.mp4) · [Журнал](runs/4.6/events.jsonl) | 1 |
| step-17 | [4.7 · Перевіряйте структуру](steps/4.7.mjs) | [Промпт](prompts/4.7.md) · [MP4](runs/4.7/run.mp4) · [Журнал](runs/4.7/events.jsonl) | 1 |
| step-18 | [5.1 · Розділяйте повноваження](steps/5.1.mjs) | [Промпт](prompts/5.1.md) · [MP4](runs/5.1/run.mp4) · [Журнал](runs/5.1/events.jsonl) | 1 |
| step-19 | [5.2 · Ізолюйте робоче місце](steps/5.2.mjs) | [Промпт](prompts/5.2.md) · [MP4](runs/5.2/run.mp4) · [Журнал](runs/5.2/events.jsonl) | 1 |
| step-20 | [5.3 · Прив’яжіть дозвіл до SHA](steps/5.3.mjs) | [Промпт](prompts/5.3.md) · [MP4](runs/5.3/run.mp4) · [Журнал](runs/5.3/events.jsonl) | 1 |
| step-21 | [5.4 · Захистіть правила CI](steps/5.4.mjs) | [Промпт](prompts/5.4.md) · [MP4](runs/5.4/run.mp4) · [Журнал](runs/5.4/events.jsonl) | 2 |
| step-22 | [6.1 · Записуйте події без секретів](steps/6.1.mjs) | [Промпт](prompts/6.1.md) · [MP4](runs/6.1/run.mp4) · [Журнал](runs/6.1/events.jsonl) | 1 |
| step-23 | [6.2 · Зв’яжіть докази за ID](steps/6.2.mjs) | [Промпт](prompts/6.2.md) · [MP4](runs/6.2/run.mp4) · [Журнал](runs/6.2/events.jsonl) | 1 |
| step-24 | [6.3 · Рахуйте ціну приймання](steps/6.3.mjs) | [Промпт](prompts/6.3.md) · [MP4](runs/6.3/run.mp4) · [Журнал](runs/6.3/events.jsonl) | 1 |
| step-25 | [6.4 · Звіряйте панель із логом](steps/6.4.mjs) | [Промпт](prompts/6.4.md) · [MP4](runs/6.4/run.mp4) · [Журнал](runs/6.4/events.jsonl) | 1 |
| step-26 | [7.1 · Класифікуйте весь патч](steps/7.1.mjs) | [Промпт](prompts/7.1.md) · [MP4](runs/7.1/run.mp4) · [Журнал](runs/7.1/events.jsonl) | 1 |
| step-27 | [7.2 · Репетируйте відкат](steps/7.2.mjs) | [Промпт](prompts/7.2.md) · [MP4](runs/7.2/run.mp4) · [Журнал](runs/7.2/events.jsonl) | 1 |
| step-28 | [7.3 · Виміряйте нестабільність CI](steps/7.3.mjs) | [Промпт](prompts/7.3.md) · [MP4](runs/7.3/run.mp4) · [Журнал](runs/7.3/events.jsonl) | 2 |
| step-29 | [8.1 · Обмежте чергу рев’ю](steps/8.1.mjs) | [Промпт](prompts/8.1.md) · [MP4](runs/8.1/run.mp4) · [Журнал](runs/8.1/events.jsonl) | 1 |
| step-30 | [8.2 · Перевірте передачу знань](steps/8.2.mjs) | [Промпт](prompts/8.2.md) · [MP4](runs/8.2/run.mp4) · [Журнал](runs/8.2/events.jsonl) | 1 |
| step-31 | [8.3 · Призначте власника правила](steps/8.3.mjs) | [Промпт](prompts/8.3.md) · [MP4](runs/8.3/run.mp4) · [Журнал](runs/8.3/events.jsonl) | 1 |
| step-32 | [9.1 · Фіксуйте умови порівняння](steps/9.1.mjs) | [Промпт](prompts/9.1.md) · [MP4](runs/9.1/run.mp4) · [Журнал](runs/9.1/events.jsonl) | 1 |
| step-33 | [9.2 · Закріплюйте виправлення](steps/9.2.mjs) | [Промпт](prompts/9.2.md) · [MP4](runs/9.2/run.mp4) · [Журнал](runs/9.2/events.jsonl) | 1 |
| step-34 | [9.3 · Вимірюйте внесок перевірки](steps/9.3.mjs) | [Промпт](prompts/9.3.md) · [MP4](runs/9.3/run.mp4) · [Журнал](runs/9.3/events.jsonl) | 1 |
| step-35 | [9.4 · Відокремте контракт від стека](steps/9.4.mjs) | [Промпт](prompts/9.4.md) · [MP4](runs/9.4/run.mp4) · [Журнал](runs/9.4/events.jsonl) | 1 |
