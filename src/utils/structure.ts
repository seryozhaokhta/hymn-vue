// src/utils/structure.ts

// Разбивает перевод на куски, выделяя пометки неуверенности «?» как надстрочные.
// Настоящий вопросительный знак (после буквы в конце предложения) остаётся текстом.
export function splitUncertain(text: string): { text: string; uncertain: boolean }[] {
    const parts: { text: string; uncertain: boolean }[] = [];
    // «?» после знака препинания в конце строки или «?» после слова, за которым идёт продолжение
    const re = /(?<=[,.:;!—])\?$|(?<=\p{L})\?(?=\s+\p{Ll})/gu;
    let last = 0;
    for (const m of text.matchAll(re)) {
        const i = m.index ?? 0;
        if (i > last) parts.push({ text: text.slice(last, i), uncertain: false });
        parts.push({ text: '?', uncertain: true });
        last = i + 1;
    }
    if (last < text.length) parts.push({ text: text.slice(last), uncertain: false });
    return parts;
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
export const roman = (n: number) => ROMAN[n - 1] ?? String(n);

// Ссылки на другие строки в комментарии: «см. строку 83», «lines 18–19», «строках 83 и 117».
// Каждый номер становится отдельной ссылкой. Строки другого текста
// («line 23 of the Hymn», «строке 23 „Гимна“») не трогаем.
const REF = /(?<!\p{L})((?:lines?|строк[а-яё]*))(\s+)(\d+[a-z]?(?:\s*(?:–|-|,|and|и)\s*\d+[a-z]?)*)/giu;
const OTHER_TEXT = /^\s*(?:of the Hymn|«Гимна»)/;

export type RefPart = { text: string; line?: string };

export function linkLineRefs(text: string, exists: (n: string) => boolean): RefPart[] {
    const parts: RefPart[] = [];
    let last = 0;
    const push = (t: string) => {
        if (!t) return;
        const prev = parts[parts.length - 1];
        if (prev && !prev.line) prev.text += t;
        else parts.push({ text: t });
    };
    for (const m of text.matchAll(REF)) {
        const start = m.index ?? 0;
        const end = start + m[0].length;
        if (OTHER_TEXT.test(text.slice(end))) continue;
        push(text.slice(last, start) + m[1] + m[2]);
        // номера внутри перечня: «18–19», «83 и 117»
        let j = 0;
        for (const n of m[3].matchAll(/\d+[a-z]?/g)) {
            const i = n.index ?? 0;
            push(m[3].slice(j, i));
            if (exists(n[0])) parts.push({ text: n[0], line: n[0] });
            else push(n[0]);
            j = i + n[0].length;
        }
        push(m[3].slice(j));
        last = end;
    }
    push(text.slice(last));
    return parts;
}
