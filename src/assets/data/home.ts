// src/assets/data/home.ts
//
// Главный экран: выдержки из гимна, набранные по сетке колонок, как список в рефе.
// col — колонка, с которой начинается строка (сетка из 19,5 колонок на ширину сцены,
// список стоит с седьмой). В квадратных скобках — слово, которое подсвечивается,
// когда наводят на карточку этой строки.

export interface Excerpt {
    line: string;
    col: number;
    en: string;
    ru: string;
}

export const LIST_START = 7; // первая колонка списка
export const GRID = 19.5; // колонок на ширину сцены

export const excerpts: Excerpt[] = [
    { line: '1', col: 3, en: '[Lady of all me], resplendent daylight', ru: '[Госпожа всех ме], сияющий свет дня' },
    { line: '9', col: 7, en: 'Like an [ušumgal], you spit venom', ru: 'Как [ушумгаль], ты изливаешь яд' },
    { line: '13', col: 8, en: 'Blazing fire raining on the land', ru: 'Огонь, что дождём льётся на землю' },
    { line: '14', col: 7, en: 'Lady riding on [lions]', ru: 'Госпожа, едущая на [львах]' },
    { line: '17', col: 5, en: 'Destroyer of mountains', ru: 'Разрушительница гор' },
    { line: '33', col: 4, en: 'With a [harp of grief], they sing the lament', ru: 'Под [арфу скорби] поют плач' },
    { line: '35', col: 2, en: 'The gods flutter like bats to the ruins', ru: 'Боги, как летучие мыши, мечутся к руинам' },
    { line: '38', col: 0, en: 'Your angry heart — who can soothe it?', ru: 'Твоё гневное сердце — кто его усмирит?' },
    { line: '45', col: 2, en: 'Blood flows in its canals', ru: 'Кровь течёт в её каналах' },
    { line: '58', col: 2, en: '[Rearing aurochs], great daughter of Suen', ru: '[Вздыбленный тур], великая дочь Суэна' },
    { line: '67', col: 2, en: 'I am the high priestess, I am [Enheduana]', ru: 'Я верховная жрица, я — [Энхедуана]' },
    { line: '70', col: 3, en: 'I came toward the light — the light burned me', ru: 'Я шла к свету — свет обжёг меня' },
    { line: '72', col: 3, en: 'My honey mouth became froth', ru: 'Мои медовые уста стали пеной' },
    { line: '82', col: 2, en: 'My tears, sweet as beer', ru: 'Мои слёзы, сладкие, как пиво' },
    { line: '86', col: 1, en: 'He has wrested the [Eana] from An', ru: 'Он вырвал [Эану] у Ана' },
    { line: '99', col: 0, en: 'Will I die because of my holy song?', ru: 'Неужели я умру из-за святой песни?' },
    { line: '105', col: 3, en: 'Like a swallow, he drove me out the window', ru: 'Как ласточку, он выгнал меня в окно' },
    { line: '108', col: 3, en: 'A knife and a dagger. “They suit you”', ru: 'Нож и кинжал. «Тебе к лицу»' },
    { line: '120', col: 3, en: 'I am the shining high priestess of [Nanna]', ru: 'Я сияющая верховная жрица [Нанны]' },
    { line: '127', col: 3, en: 'You devour corpses like a [lion]', ru: 'Ты пожираешь трупы, как [лев]' },
    { line: '130', col: 2, en: 'Your eyes are iridescent', ru: 'Твои глаза переливаются' },
    { line: '138', col: 3, en: 'I gave birth to it for you', ru: 'Я родила её для тебя' },
    { line: '147', col: 4, en: 'Like the moonlight shining forth', ru: 'Как восходящий свет луны' },
    { line: '153', col: 5, en: 'Inana be praised!', ru: 'Инанна, хвала тебе!' },
];
