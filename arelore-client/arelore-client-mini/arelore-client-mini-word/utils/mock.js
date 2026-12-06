const BOOKS = [
  {
    id: 'cet4',
    name: '四级核心词汇',
    subtitle: 'CET-4 · 约 1200 词',
    learnTodo: 20,
    learnDone: 8,
    reviewTodo: 15,
    reviewDone: 12
  },
  {
    id: 'cet6',
    name: '六级核心词汇',
    subtitle: 'CET-6 · 约 1500 词',
    learnTodo: 18,
    learnDone: 3,
    reviewTodo: 10,
    reviewDone: 4
  },
  {
    id: 'kaoyan',
    name: '考研英语词汇',
    subtitle: '考研 · 约 5500 词',
    learnTodo: 25,
    learnDone: 0,
    reviewTodo: 8,
    reviewDone: 0
  },
  {
    id: 'ielts',
    name: '雅思核心词汇',
    subtitle: 'IELTS · 约 3500 词',
    learnTodo: 16,
    learnDone: 5,
    reviewTodo: 12,
    reviewDone: 7
  }
];

const DEFAULT_BOOK_ID = 'cet4';

/** 游客试背：本地样例词，不依赖登录与后端队列 */
const GUEST_TRIAL_CARDS = [
  {
    mode: 'learn',
    wordCode: 'guest_apple',
    word: 'apple',
    phonetic: 'ˈæpl',
    meaning: 'n. 苹果',
    mnemonic: 'a + pple，像咬一口苹果',
    exampleEn: 'An apple a day keeps the doctor away.',
    exampleCn: '一天一苹果，医生远离我。',
    examples: [
      { en: 'An apple a day keeps the doctor away.', cn: '一天一苹果，医生远离我。' }
    ],
    phrases: [{ en: 'apple pie', cn: '苹果派' }],
    synonyms: [],
    relatedWords: [],
    pictures: [],
    pictureFileIds: [],
    picture: '',
    etym: ''
  },
  {
    mode: 'learn',
    wordCode: 'guest_book',
    word: 'book',
    phonetic: 'bʊk',
    meaning: 'n. 书；v. 预订',
    mnemonic: 'bookshelf 里的 book',
    exampleEn: 'I borrowed a book from the library.',
    exampleCn: '我从图书馆借了一本书。',
    examples: [
      { en: 'I borrowed a book from the library.', cn: '我从图书馆借了一本书。' }
    ],
    phrases: [{ en: 'book a ticket', cn: '订票' }],
    synonyms: [],
    relatedWords: [],
    pictures: [],
    pictureFileIds: [],
    picture: '',
    etym: ''
  },
  {
    mode: 'learn',
    wordCode: 'guest_study',
    word: 'study',
    phonetic: 'ˈstʌdi',
    meaning: 'v. 学习；n. 学习；书房',
    mnemonic: 'stu + dy，学生天天 study',
    exampleEn: 'She studies English every morning.',
    exampleCn: '她每天早上学习英语。',
    examples: [
      { en: 'She studies English every morning.', cn: '她每天早上学习英语。' }
    ],
    phrases: [{ en: 'study hard', cn: '努力学习' }],
    synonyms: [],
    relatedWords: [],
    pictures: [],
    pictureFileIds: [],
    picture: '',
    etym: ''
  },
  {
    mode: 'review',
    wordCode: 'guest_word',
    word: 'word',
    phonetic: 'wɜːd',
    meaning: 'n. 单词；话语',
    mnemonic: 'word 就是词',
    exampleEn: 'What does this word mean?',
    exampleCn: '这个词是什么意思？',
    examples: [
      { en: 'What does this word mean?', cn: '这个词是什么意思？' }
    ],
    phrases: [{ en: 'in other words', cn: '换句话说' }],
    synonyms: [],
    relatedWords: [],
    pictures: [],
    pictureFileIds: [],
    picture: '',
    etym: ''
  },
  {
    mode: 'review',
    wordCode: 'guest_hello',
    word: 'hello',
    phonetic: 'həˈləʊ',
    meaning: 'int. 你好',
    mnemonic: '见面第一句 hello',
    exampleEn: 'Hello, nice to meet you.',
    exampleCn: '你好，很高兴见到你。',
    examples: [
      { en: 'Hello, nice to meet you.', cn: '你好，很高兴见到你。' }
    ],
    phrases: [],
    synonyms: [],
    relatedWords: [],
    pictures: [],
    pictureFileIds: [],
    picture: '',
    etym: ''
  }
];

function getBookById(id) {
  return BOOKS.find((item) => item.id === id) || BOOKS[0];
}

function getGuestTrialSession() {
  const cards = GUEST_TRIAL_CARDS.map((item) => ({ ...item }));
  const learnTotal = cards.filter((c) => c.mode === 'learn').length;
  const reviewTotal = cards.filter((c) => c.mode === 'review').length;
  return {
    bookCode: 'guest_trial',
    bookName: '试背样例',
    cards,
    learnTotal,
    reviewTotal,
    learnDone: 0,
    reviewDone: 0,
    voiceType: 2
  };
}

module.exports = {
  BOOKS,
  DEFAULT_BOOK_ID,
  GUEST_TRIAL_CARDS,
  getBookById,
  getGuestTrialSession
};
