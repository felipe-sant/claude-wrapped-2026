// Texts the collector writes into data/wrapped.json, in the language of the Wrapped
// (config.lang: wrapped.config.json → lang, WRAPPED_LANG, or the system language).
// The app shows them as they are, so they must be made here, not in the app:
// session notes, the reasons under the prompt age, dates, fallback names, and the
// English names of cities, countries and signs (the tables in build/persona.mjs are
// Russian; NAMES_EN translates them). Topic names and their English keywords live
// next to the rules in build/genres.mjs. Interface texts are in app/js/i18n/.
import { config } from './config.mjs';

export const lang = config.lang;
const en = lang === 'en';
const pt = lang === 'pt';

const pluralRu = (n, one, few, many) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
};
const pluralEn = (n, one, other) => (n === 1 ? one : other);
const pluralPt = (n, one, other) => (n === 1 ? one : other);

const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MONTHS_PREP = ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре'];
const MONTHS_PT = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "24 января" / "January 24" */
export const dateLabel = (ms) => {
  const d = new Date(ms);
  return en ? `${MONTHS_EN[d.getMonth()]} ${d.getDate()}` : pt ? `${d.getDate()} de ${MONTHS_PT[d.getMonth()]}` : `${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`;
};
/** The month as it stands after "в" / "in": "июле" / "July". */
const monthIn = (ms) => (en ? MONTHS_EN : pt ? MONTHS_PT : MONTHS_PREP)[new Date(ms).getMonth()];

const RU = {
  untitled: 'Без названия',
  noFolder: 'Без папки',
  homeFolder: 'Домашняя папка',
  friend: 'Друг',
  yourCity: 'Твой город',
  // a greeting at the start of a first prompt is not part of the session title
  greeting: /^(ку|привет|хай|слушай|смотри)[,!\s]+/i,
  // casual words that make the prompt age younger
  slang: /^(реально|щас|чё|че|вообще|типо|окей|кайф|жесть|норм)$/,
  songNote: (s, he) => {
    const m = monthIn(s.start);
    return s.source === 'code'
      ? `Начата в ${m}. Ты ${he ? 'написал' : 'написала'} в ней ${s.plays} ${pluralRu(s.plays, 'промпт', 'промпта', 'промптов')}.`
      : `Начат в ${m}. Ты ${he ? 'написал' : 'написала'} в нём ${s.plays} ${pluralRu(s.plays, 'сообщение', 'сообщения', 'сообщений')}.`;
  },
  // meta.notes: which part of the tokens is exact (shown by npm run check, not on screen)
  estimateNote: (windows) => `Токены и стоимость посчитаны точно за ${[
    windows.statsCache && `${dateLabel(Date.parse(windows.statsCache.from))} – ${dateLabel(Date.parse(windows.statsCache.to))}`,
    windows.transcripts && `время с ${dateLabel(Date.parse(windows.transcripts.from))}`,
  ].filter(Boolean).join(' и ') || 'часть года'}. Остальное оценено по числу промптов.`,
  reasonSlang: 'ты пишешь «реально» и «щас» чаще, чем «спасибо»',
  reasonNoThanks: 'ты редко пишешь «спасибо»',
  reasonNight: (pct) => `${pct}% времени ты работаешь ночью`,
  reasonLength: (n) => `в среднем твой промпт длиной ${n} ${pluralRu(n, 'символ', 'символа', 'символов')}`,
  partOfDay: (h) => (h < 5 ? 'Ночью' : h < 11 ? 'Утром' : h < 17 ? 'Днём' : h < 23 ? 'Вечером' : 'Ночью'),
};

const EN = {
  untitled: 'Untitled',
  noFolder: 'No folder',
  homeFolder: 'Home folder',
  friend: 'Friend',
  yourCity: 'Your city',
  greeting: /^(hi|hey|hello|ok|okay|so|ку|привет|хай|слушай|смотри)[,!\s]+/i,
  slang: /^(gonna|wanna|gotta|kinda|lol|lmao|tbh|idk|omg|bruh|nah|yeah|yep|dude)$/,
  songNote: (s) => `Started in ${monthIn(s.start)}. You sent ${s.plays} ${s.source === 'code' ? pluralEn(s.plays, 'prompt', 'prompts') : pluralEn(s.plays, 'message', 'messages')} in it.`,
  estimateNote: (windows) => `Tokens and cost are exact for ${[
    windows.statsCache && `${dateLabel(Date.parse(windows.statsCache.from))} – ${dateLabel(Date.parse(windows.statsCache.to))}`,
    windows.transcripts && `the time since ${dateLabel(Date.parse(windows.transcripts.from))}`,
  ].filter(Boolean).join(' and ') || 'part of the year'}. The rest is estimated from the number of prompts.`,
  reasonSlang: 'you write “gonna” and “lol” more often than “thanks”',
  reasonNoThanks: 'you rarely say “thanks”',
  reasonNight: (pct) => `${pct}% of your time with Claude is at night`,
  reasonLength: (n) => `your average prompt is ${n} ${pluralEn(n, 'character', 'characters')} long`,
  partOfDay: (h) => (h < 5 ? 'At night' : h < 11 ? 'In the morning' : h < 17 ? 'In the afternoon' : h < 23 ? 'In the evening' : 'At night'),
};

const PT = {
  untitled: 'Sem título',
  noFolder: 'Sem pasta',
  homeFolder: 'Pasta pessoal',
  friend: 'Amigo(a)',
  yourCity: 'Sua cidade',
  greeting: /^(oi|ol[aá]|opa|e a[ií]|bom dia|boa tarde|boa noite|hi|hey|hello|ok|okay|so)[,!\s]+/i,
  slang: /^(tipo|né|ne|mano|cara|massa|bora|vc|tb|pq|blz|kkk+|rs+|daora|eita|putz|nossa|demais)$/,
  songNote: (s) => `Iniciada em ${monthIn(s.start)}. Você enviou ${s.plays} ${s.source === 'code' ? pluralPt(s.plays, 'prompt', 'prompts') : pluralPt(s.plays, 'mensagem', 'mensagens')} nela.`,
  estimateNote: (windows) => `Tokens e custo são exatos para ${[
    windows.statsCache && `${dateLabel(Date.parse(windows.statsCache.from))} – ${dateLabel(Date.parse(windows.statsCache.to))}`,
    windows.transcripts && `o período desde ${dateLabel(Date.parse(windows.transcripts.from))}`,
  ].filter(Boolean).join(' e ') || 'parte do ano'}. O restante foi estimado pelo número de prompts.`,
  reasonSlang: 'você escreve “tipo” e “vc” com mais frequência do que “obrigado”',
  reasonNoThanks: 'você raramente agradece',
  reasonNight: (pct) => `${pct}% do seu tempo com o Claude é à noite`,
  reasonLength: (n) => `o seu prompt médio tem ${n} ${pluralPt(n, 'caractere', 'caracteres')}`,
  partOfDay: (h) => (h < 5 ? 'De madrugada' : h < 11 ? 'De manhã' : h < 17 ? 'À tarde' : 'À noite'),
};

/** The collector's own texts in the chosen language. */
export const T = en ? EN : pt ? PT : RU;

// English names for the Russian tables in build/persona.mjs (cities, countries, signs,
// parts of the day). A name that is missing here stays as it is.
const NAMES_EN = {
  // cities
  'Гонолулу': 'Honolulu', 'Сан-Франциско': 'San Francisco', 'Денвер': 'Denver', 'Мехико': 'Mexico City', 'Нью-Йорк': 'New York',
  'Сантьяго': 'Santiago', 'Буэнос-Айрес': 'Buenos Aires', 'Нуук': 'Nuuk', 'Прая': 'Praia', 'Лиссабон': 'Lisbon', 'Берлин': 'Berlin',
  'Афины': 'Athens', 'Москва': 'Moscow', 'Дубай': 'Dubai', 'Ташкент': 'Tashkent', 'Алматы': 'Almaty', 'Бангкок': 'Bangkok',
  'Сингапур': 'Singapore', 'Токио': 'Tokyo', 'Сидней': 'Sydney', 'Нумеа': 'Nouméa', 'Окленд': 'Auckland', 'Калининград': 'Kaliningrad',
  'Самара': 'Samara', 'Екатеринбург': 'Yekaterinburg', 'Омск': 'Omsk', 'Новосибирск': 'Novosibirsk', 'Красноярск': 'Krasnoyarsk',
  'Иркутск': 'Irkutsk', 'Владивосток': 'Vladivostok', 'Минск': 'Minsk', 'Киев': 'Kyiv', 'Бишкек': 'Bishkek', 'Тбилиси': 'Tbilisi',
  'Ереван': 'Yerevan', 'Баку': 'Baku', 'Стамбул': 'Istanbul', 'Иерусалим': 'Jerusalem', 'Тель-Авив': 'Tel Aviv', 'Варшава': 'Warsaw',
  'Прага': 'Prague', 'Белград': 'Belgrade', 'Рига': 'Riga', 'Вильнюс': 'Vilnius', 'Таллин': 'Tallinn', 'Хельсинки': 'Helsinki',
  'Амстердам': 'Amsterdam', 'Париж': 'Paris', 'Лондон': 'London', 'Мадрид': 'Madrid', 'Рим': 'Rome', 'Вена': 'Vienna', 'Цюрих': 'Zurich',
  'Стокгольм': 'Stockholm', 'Бухарест': 'Bucharest', 'София': 'Sofia', 'Кишинёв': 'Chisinau', 'Никосия': 'Nicosia',
  'Фамагуста': 'Famagusta', 'Подгорица': 'Podgorica', 'Хошимин': 'Ho Chi Minh City', 'Бали': 'Bali', 'Джакарта': 'Jakarta',
  'Куала-Лумпур': 'Kuala Lumpur', 'Шанхай': 'Shanghai', 'Гонконг': 'Hong Kong', 'Сеул': 'Seoul', 'Мумбаи': 'Mumbai',
  'Коломбо': 'Colombo', 'Катманду': 'Kathmandu', 'Чикаго': 'Chicago', 'Лос-Анджелес': 'Los Angeles', 'Торонто': 'Toronto',
  'Ванкувер': 'Vancouver', 'Сан-Паулу': 'São Paulo', 'Богота': 'Bogotá', 'Каир': 'Cairo', 'Йоханнесбург': 'Johannesburg',
  'Дублин': 'Dublin', 'Мельбурн': 'Melbourne', 'Брисбен': 'Brisbane', 'Перт': 'Perth', 'Финикс': 'Phoenix', 'Осло': 'Oslo',
  'Копенгаген': 'Copenhagen', 'Брюссель': 'Brussels',
  // countries
  'США': 'USA', 'Мексика': 'Mexico', 'Чили': 'Chile', 'Аргентина': 'Argentina', 'Гренландия': 'Greenland', 'Кабо-Верде': 'Cape Verde',
  'Португалия': 'Portugal', 'Германия': 'Germany', 'Греция': 'Greece', 'Россия': 'Russia', 'ОАЭ': 'UAE', 'Узбекистан': 'Uzbekistan',
  'Казахстан': 'Kazakhstan', 'Таиланд': 'Thailand', 'Япония': 'Japan', 'Австралия': 'Australia', 'Новая Каледония': 'New Caledonia',
  'Новая Зеландия': 'New Zealand', 'Беларусь': 'Belarus', 'Украина': 'Ukraine', 'Киргизия': 'Kyrgyzstan', 'Грузия': 'Georgia',
  'Армения': 'Armenia', 'Азербайджан': 'Azerbaijan', 'Турция': 'Turkey', 'Израиль': 'Israel', 'Польша': 'Poland', 'Чехия': 'Czechia',
  'Сербия': 'Serbia', 'Латвия': 'Latvia', 'Литва': 'Lithuania', 'Эстония': 'Estonia', 'Финляндия': 'Finland', 'Нидерланды': 'Netherlands',
  'Франция': 'France', 'Великобритания': 'UK', 'Испания': 'Spain', 'Италия': 'Italy', 'Австрия': 'Austria', 'Швейцария': 'Switzerland',
  'Швеция': 'Sweden', 'Румыния': 'Romania', 'Болгария': 'Bulgaria', 'Молдова': 'Moldova', 'Кипр': 'Cyprus', 'Черногория': 'Montenegro',
  'Вьетнам': 'Vietnam', 'Индонезия': 'Indonesia', 'Малайзия': 'Malaysia', 'Китай': 'China', 'Южная Корея': 'South Korea',
  'Индия': 'India', 'Шри-Ланка': 'Sri Lanka', 'Непал': 'Nepal', 'Канада': 'Canada', 'Бразилия': 'Brazil', 'Колумбия': 'Colombia',
  'Египет': 'Egypt', 'ЮАР': 'South Africa', 'Ирландия': 'Ireland', 'Норвегия': 'Norway', 'Дания': 'Denmark', 'Бельгия': 'Belgium',
  // signs
  'Козерог': 'Capricorn', 'Водолей': 'Aquarius', 'Рыбы': 'Pisces', 'Овен': 'Aries', 'Телец': 'Taurus', 'Близнецы': 'Gemini',
  'Рак': 'Cancer', 'Лев': 'Leo', 'Дева': 'Virgo', 'Весы': 'Libra', 'Скорпион': 'Scorpio', 'Стрелец': 'Sagittarius',
  // parts of the day (place.name)
  'Ночь': 'Night', 'Утро': 'Morning', 'День': 'Afternoon', 'Вечер': 'Evening',
};

const NAMES_PT = {
  'Гонолулу': 'Honolulu', 'Сан-Франциско': 'São Francisco', 'Денвер': 'Denver', 'Мехико': 'Cidade do México',
  'Нью-Йорк': 'Nova York', 'Сантьяго': 'Santiago', 'Буэнос-Айрес': 'Buenos Aires', 'Нуук': 'Nuuk',
  'Прая': 'Praia', 'Лиссабон': 'Lisboa', 'Берлин': 'Berlim', 'Афины': 'Atenas',
  'Москва': 'Moscou', 'Дубай': 'Dubai', 'Ташкент': 'Tashkent', 'Алматы': 'Almaty',
  'Бангкок': 'Bangkok', 'Сингапур': 'Singapura', 'Токио': 'Tóquio', 'Сидней': 'Sydney',
  'Нумеа': 'Nouméa', 'Окленд': 'Auckland', 'Калининград': 'Kaliningrado', 'Самара': 'Samara',
  'Екатеринбург': 'Ecaterimburgo', 'Омск': 'Omsk', 'Новосибирск': 'Novosibirsk', 'Красноярск': 'Krasnoiarsk',
  'Иркутск': 'Irkutsk', 'Владивосток': 'Vladivostok', 'Минск': 'Minsk', 'Киев': 'Kiev',
  'Бишкек': 'Bishkek', 'Тбилиси': 'Tbilisi', 'Ереван': 'Erevan', 'Баку': 'Baku',
  'Стамбул': 'Istambul', 'Иерусалим': 'Jerusalém', 'Тель-Авив': 'Tel Aviv', 'Варшава': 'Varsóvia',
  'Прага': 'Praga', 'Белград': 'Belgrado', 'Рига': 'Riga', 'Вильнюс': 'Vilnius',
  'Таллин': 'Tallinn', 'Хельсинки': 'Helsinque', 'Амстердам': 'Amsterdã', 'Париж': 'Paris',
  'Лондон': 'Londres', 'Мадрид': 'Madri', 'Рим': 'Roma', 'Вена': 'Viena',
  'Цюрих': 'Zurique', 'Стокгольм': 'Estocolmo', 'Бухарест': 'Bucareste', 'София': 'Sófia',
  'Кишинёв': 'Chisinau', 'Никосия': 'Nicósia', 'Фамагуста': 'Famagusta', 'Подгорица': 'Podgorica',
  'Хошимин': 'Ho Chi Minh', 'Бали': 'Bali', 'Джакарта': 'Jacarta', 'Куала-Лумпур': 'Kuala Lumpur',
  'Шанхай': 'Xangai', 'Гонконг': 'Hong Kong', 'Сеул': 'Seul', 'Мумбаи': 'Mumbai',
  'Коломбо': 'Colombo', 'Катманду': 'Katmandu', 'Чикаго': 'Chicago', 'Лос-Анджелес': 'Los Angeles',
  'Торонто': 'Toronto', 'Ванкувер': 'Vancouver', 'Сан-Паулу': 'São Paulo', 'Богота': 'Bogotá',
  'Каир': 'Cairo', 'Йоханнесбург': 'Joanesburgo', 'Дублин': 'Dublin', 'Мельбурн': 'Melbourne',
  'Брисбен': 'Brisbane', 'Перт': 'Perth', 'Финикс': 'Phoenix', 'Осло': 'Oslo',
  'Копенгаген': 'Copenhague', 'Брюссель': 'Bruxelas', 'США': 'Estados Unidos', 'Мексика': 'México',
  'Чили': 'Chile', 'Аргентина': 'Argentina', 'Гренландия': 'Groenlândia', 'Кабо-Верде': 'Cabo Verde',
  'Португалия': 'Portugal', 'Германия': 'Alemanha', 'Греция': 'Grécia', 'Россия': 'Rússia',
  'ОАЭ': 'Emirados Árabes', 'Узбекистан': 'Uzbequistão', 'Казахстан': 'Cazaquistão', 'Таиланд': 'Tailândia',
  'Япония': 'Japão', 'Австралия': 'Austrália', 'Новая Каледония': 'Nova Caledônia', 'Новая Зеландия': 'Nova Zelândia',
  'Беларусь': 'Belarus', 'Украина': 'Ucrânia', 'Киргизия': 'Quirguistão', 'Грузия': 'Geórgia',
  'Армения': 'Armênia', 'Азербайджан': 'Azerbaijão', 'Турция': 'Turquia', 'Израиль': 'Israel',
  'Польша': 'Polônia', 'Чехия': 'Tchéquia', 'Сербия': 'Sérvia', 'Латвия': 'Letônia',
  'Литва': 'Lituânia', 'Эстония': 'Estônia', 'Финляндия': 'Finlândia', 'Нидерланды': 'Países Baixos',
  'Франция': 'França', 'Великобритания': 'Reino Unido', 'Испания': 'Espanha', 'Италия': 'Itália',
  'Австрия': 'Áustria', 'Швейцария': 'Suíça', 'Швеция': 'Suécia', 'Румыния': 'Romênia',
  'Болгария': 'Bulgária', 'Молдова': 'Moldávia', 'Кипр': 'Chipre', 'Черногория': 'Montenegro',
  'Вьетнам': 'Vietnã', 'Индонезия': 'Indonésia', 'Малайзия': 'Malásia', 'Китай': 'China',
  'Южная Корея': 'Coreia do Sul', 'Индия': 'Índia', 'Шри-Ланка': 'Sri Lanka', 'Непал': 'Nepal',
  'Канада': 'Canadá', 'Бразилия': 'Brasil', 'Колумбия': 'Colômbia', 'Египет': 'Egito',
  'ЮАР': 'África do Sul', 'Ирландия': 'Irlanda', 'Норвегия': 'Noruega', 'Дания': 'Dinamarca',
  'Бельгия': 'Bélgica', 'Козерог': 'Capricórnio', 'Водолей': 'Aquário', 'Рыбы': 'Peixes',
  'Овен': 'Áries', 'Телец': 'Touro', 'Близнецы': 'Gêmeos', 'Рак': 'Câncer',
  'Лев': 'Leão', 'Дева': 'Virgem', 'Весы': 'Libra', 'Скорпион': 'Escorpião',
  'Стрелец': 'Sagitário', 'Ночь': 'Noite', 'Утро': 'Manhã', 'День': 'Tarde',
  'Вечер': 'Fim do dia',
};

/** A name from the Russian tables in the chosen language. */
export const name = (ru) => (en ? NAMES_EN[ru] ?? ru : pt ? NAMES_PT[ru] ?? NAMES_EN[ru] ?? ru : ru);
export const namesEn = NAMES_EN;

/** A console message of the npm scripts in the chosen language: say('Нет данных', 'No data'). */
export const say = (ru, english, portuguese) => (en ? english : pt ? portuguese : ru);
