// src/assets/data/images.ts
//
// Иллюстрации к строкам. Каждая привязана к строке, о предмете которой говорит
// сам текст или комментарий Хеле. Снимки взяты с Wikimedia Commons,
// автор и лицензия выводятся в подписи, ссылка на файл — в поле page.

export interface LineImage {
    src: string;
    width: number;
    height: number;
    page: string; // страница файла на Commons
    credit: string; // автор фотографии
    license: string;
    short: { en: string; ru: string }; // подпись на карточке
    title: { en: string; ru: string };
    note: { en: string; ru: string }; // почему картинка стоит у этой строки
}

// Превью 500 px с Commons, пережатые в WebP и лежащие в public/img:
// первый экран не зависит от чужого сервера и грузится быстрее
const local = (line: string) => `${import.meta.env.BASE_URL}img/line-${line}.webp`;

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

export const lineImages: Record<string, LineImage> = {
    '1': {
        src: local('1'),
        width: 640,
        height: 894,
        page: commons('CBS7847_Ninmeshara_Penn_Museum.jpg'),
        credit: 'Masha Stoyanova',
        license: 'CC0',
        short: { en: 'Tablet CBS 7847', ru: 'Табличка CBS 7847' },
        title: {
            en: 'Tablet with this poem · Nippur, 1900–1600 BCE · Penn Museum CBS 7847',
            ru: 'Табличка с этой поэмой · Ниппур, 1900–1600 до н. э. · Пенн-музей CBS 7847',
        },
        note: {
            en: 'An Old Babylonian school copy: the poem survives because scribes copied it for centuries.',
            ru: 'Старовавилонская школьная копия: поэма дошла до нас, потому что писцы переписывали её веками.',
        },
    },
    '9': {
        src: local('9'),
        width: 640,
        height: 455,
        page: commons('Babilonesi,_drago_mushhushshu,_simbolo_del_dio_marduk,_604-562_ac_ca.jpg'),
        credit: 'Sailko',
        license: 'CC BY 3.0',
        short: { en: 'Mušhuššu', ru: 'Мушхушшу' },
        title: {
            en: 'Mušhuššu · Babylon, 604–562 BCE · Detroit Institute of Arts',
            ru: 'Мушхушшу · Вавилон, 604–562 до н. э. · Институт искусств Детройта',
        },
        note: {
            en: 'Helle points to the mušhuššu to picture the ušumgal, the horned serpent of this line.',
            ru: 'Хеле приводит мушхушшу, чтобы представить ушумгаля — рогатого змея из этой строки.',
        },
    },
    '14': {
        src: local('14'),
        width: 640,
        height: 342,
        page: commons('Seal_of_Inanna,_2350-2150_BCE.jpg'),
        credit: 'Sailko',
        license: 'CC BY 3.0',
        short: { en: 'Inana on a lion, seal', ru: 'Инанна на льве, печать' },
        title: {
            en: 'Seal impression with Inana on a lion · Akkadian, 2350–2150 BCE',
            ru: 'Оттиск печати: Инанна на льве · аккадская эпоха, 2350–2150 до н. э.',
        },
        note: {
            en: '“Lady riding on lions” — an image from Enheduana’s own era.',
            ru: '«Госпожа, едущая на львах» — изображение эпохи самой Энхедуаны.',
        },
    },
    '33': {
        src: local('33'),
        width: 640,
        height: 961,
        page: commons('Silver_Lyre_from_the_Great_Death_pit_in_Ur_Sumerian_about_2600_BCE.jpg'),
        credit: 'Mary Harrsch',
        license: 'CC BY 2.0',
        short: { en: 'Lyre from Ur', ru: 'Лира из Ура' },
        title: {
            en: 'Silver lyre from the Great Death Pit · Ur, c. 2600 BCE',
            ru: 'Серебряная лира из «Великой ямы смерти» · Ур, ок. 2600 до н. э.',
        },
        note: {
            en: 'A stringed instrument from Ur, like the “harp of grief” used for laments.',
            ru: 'Струнный инструмент из Ура, вроде «арфы скорби», под которую пели плачи.',
        },
    },
    '58': {
        src: local('58'),
        width: 640,
        height: 427,
        page: commons('Aurochs_Ishtar_Gate_IAM_n1.jpg'),
        credit: 'Marie-Lan Nguyen',
        license: 'Public domain',
        short: { en: 'Aurochs, Ishtar Gate', ru: 'Тур, ворота Иштар' },
        title: {
            en: 'Aurochs from the Ishtar Gate · Babylon, 6th c. BCE · Istanbul Archaeology Museums',
            ru: 'Тур с ворот Иштар · Вавилон, VI в. до н. э. · Археологический музей Стамбула',
        },
        note: {
            en: 'The wild bull: Inana is called a “rearing aurochs.”',
            ru: 'Дикий бык: Инанну называют «вздыбленным туром».',
        },
    },
    '67': {
        src: local('67'),
        width: 640,
        height: 427,
        page: commons('Disk_of_Enheduanna.JPG'),
        credit: 'Mefman00',
        license: 'CC0',
        short: { en: 'Disk of Enheduana', ru: 'Диск Энхедуаны' },
        title: {
            en: 'Disk of Enheduana · Ur, c. 2300 BCE · Penn Museum',
            ru: 'Диск Энхедуаны · Ур, ок. 2300 до н. э. · Пенн-музей',
        },
        note: {
            en: '“I am Enheduana”: the only surviving depiction of her, leading a ritual.',
            ru: '«Я — Энхедуана»: единственное сохранившееся её изображение, во главе ритуала.',
        },
    },
    '86': {
        src: local('86'),
        width: 640,
        height: 793,
        page: commons('Warka_Vase,_top_register.jpg'),
        credit: 'Osama Shukir Muhammed Amin',
        license: 'CC BY-SA 4.0',
        short: { en: 'Warka Vase', ru: 'Ваза из Варки' },
        title: {
            en: 'Warka Vase, top register · Uruk, c. 3000 BCE · Iraq Museum',
            ru: 'Ваза из Варки, верхний ярус · Урук, ок. 3000 до н. э. · Музей Ирака',
        },
        note: {
            en: 'Offerings brought to Inana in Uruk, home of the Eana temple seized in this line.',
            ru: 'Дары Инанне в Уруке, где стоял храм Эана, захваченный в этой строке.',
        },
    },
    '120': {
        src: local('120'),
        width: 640,
        height: 651,
        page: commons('Ur_Namma_stele_Nanna_Penn_Museum.jpg'),
        credit: 'Onceinawhile',
        license: 'CC BY-SA 4.0',
        short: { en: 'Nanna, stele of Ur-Namma', ru: 'Нанна, стела Ур-Намму' },
        title: {
            en: 'Nanna enthroned, stele of Ur-Namma · Ur, 21st c. BCE · Penn Museum',
            ru: 'Нанна на троне, стела Ур-Намму · Ур, XXI в. до н. э. · Пенн-музей',
        },
        note: {
            en: 'The moon god of Ur, whose high priestess Enheduana was.',
            ru: 'Бог луны в Уре, верховной жрицей которого была Энхедуана.',
        },
    },
    '127': {
        src: local('127'),
        width: 640,
        height: 427,
        page: commons('Lion_Ishtar_gate_IAM_inv88.144.jpg'),
        credit: 'Marie-Lan Nguyen',
        license: 'Public domain',
        short: { en: 'Lion, Processional Way', ru: 'Лев, Дорога процессий' },
        title: {
            en: 'Lion from the Processional Way · Babylon, 6th c. BCE · Istanbul Archaeology Museums',
            ru: 'Лев с Дороги процессий · Вавилон, VI в. до н. э. · Археологический музей Стамбула',
        },
        note: {
            en: 'The lion, Inana’s animal: “you devour corpses like a lion.”',
            ru: 'Лев — животное Инанны: «пожираешь трупы, как лев».',
        },
    },
};
