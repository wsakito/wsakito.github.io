export type SiteKey = 'wedding' | 'company' | 'cafe' | 'bio' | 'construction';

export type DeviceMode = 'iphone' | 'desktop';

export interface SiteMeta {
  key: SiteKey;
  title: string;
  shortTitle: string;
  subtitle: string;
  tagline: string;
  accent: string;
  accentSoft: string;
  bgPreview: string;
}

export const SITES: SiteMeta[] = [
  {
    key: 'wedding',
    title: 'Анна и Тимур',
    shortTitle: 'Свадьба',
    subtitle: 'Приглашение',
    tagline: 'Конверт с печатью, 3D-кольца, история пары, палитра образов и гостевой билет.',
    accent: '#c47855',
    accentSoft: 'rgba(196, 120, 85, 0.16)',
    bgPreview: '#f6f2ea',
  },
  {
    key: 'construction',
    title: 'Монолит Строй',
    shortTitle: 'Стройка',
    subtitle: 'Строительная компания',
    tagline: '3D-модель здания с переключением в чертёж, объекты, сметный калькулятор и заявка.',
    accent: '#d96b27',
    accentSoft: 'rgba(217, 107, 39, 0.18)',
    bgPreview: '#111317',
  },
  {
    key: 'company',
    title: 'Ладога Логистик',
    shortTitle: 'Логистика',
    subtitle: 'Сайт компании',
    tagline: '3D-маршрут по Северо-Западу, расчёт рейса, услуги во вкладках и заявка.',
    accent: '#3b82f6',
    accentSoft: 'rgba(59, 130, 246, 0.18)',
    bgPreview: '#0a1628',
  },
  {
    key: 'cafe',
    title: 'Кофейня «Зерно»',
    shortTitle: 'Зерно',
    subtitle: 'Лендинг кофейни',
    tagline: 'Напиток дня, живой статус работы, меню во вкладках и предзаказ с собой.',
    accent: '#d9a15b',
    accentSoft: 'rgba(217, 161, 91, 0.18)',
    bgPreview: '#21150f',
  },
  {
    key: 'bio',
    title: 'Мира Лис',
    shortTitle: 'Мира',
    subtitle: 'Магазин принтов и дизайна',
    tagline: 'Авторские постеры, примерка рамки и формата вживую, корзина и заказ дизайна.',
    accent: '#e13b22',
    accentSoft: 'rgba(225, 59, 34, 0.18)',
    bgPreview: '#f5efe8',
  },
];

export const SITE_MAP: Record<SiteKey, SiteMeta> = SITES.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<SiteKey, SiteMeta>
);

export interface ServiceItem {
  num: string;
  title: string;
  desc: string;
  briefKind: string;
}

export const SERVICES: ServiceItem[] = [
  {
    num: '01',
    title: 'Приглашения',
    desc: 'Свадьба, юбилей, день рождения. Таймер, программа дня, музыка и анкета гостей.',
    briefKind: 'свадебное приглашение',
  },
  {
    num: '02',
    title: 'Сайты компаний',
    desc: 'Строительство, логистика, услуги. Калькуляторы, 3D-подача объектов и формы заявок.',
    briefKind: 'сайт компании',
  },
  {
    num: '03',
    title: 'Лендинги',
    desc: 'Одна выразительная страница под продукт, заведение или событие.',
    briefKind: 'лендинг',
  },
  {
    num: '04',
    title: 'Магазины и био',
    desc: 'Авторские витрины, принты, ссылки и музыка на одной быстрой странице.',
    briefKind: 'био-страница или магазин',
  },
  {
    num: '05',
    title: 'Доработка',
    desc: 'Ускорю текущий сайт, приведу в порядок мобильную версию, добавлю 3D и моушн.',
    briefKind: 'доработка сайта',
  },
];

export const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Бриф',
    desc: 'Вы пишете, что нужно. Я задаю вопросы, фиксирую срок и точную стоимость.',
  },
  {
    num: '02',
    title: 'Дизайн',
    desc: 'Подбираю типографику, свет, 3D-сцену и композицию первого экрана под вашу задачу.',
  },
  {
    num: '03',
    title: 'Вёрстка',
    desc: 'Прорабатываю сначала мобильный экран, затем десктоп, моушн и детали.',
  },
  {
    num: '04',
    title: 'Запуск',
    desc: 'Подключаю домен или GitHub Pages, проверяю скорость и остаюсь на связи.',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Сколько стоит сайт?',
    a: 'Зависит от объёма, 3D-сцен и интерактивных модулей. После короткого брифа назову точную сумму и срок.',
  },
  {
    q: 'Как сайты работают на телефоне?',
    a: 'Каждый макет собирается под реальные мобильные экраны: удобные кнопки, безопасные отступы iOS и оптимизированный 3D-рендер.',
  },
  {
    q: 'Можно на другом языке?',
    a: 'Да. Сделаю версию на английском или любом другом языке с переключателем.',
  },
  {
    q: 'Можно с музыкой, как здесь?',
    a: 'Да. Плеер, живая реакция сцены на трек и аккуратный экран входа, чтобы звук запускался сразу.',
  },
  {
    q: 'Где будет жить сайт?',
    a: 'На вашем домене или бесплатно на GitHub Pages. Всё настрою сам.',
  },
];
