import type { TextSection } from './curriculum'

type Cue = [en: string, zh: string, start: number, end: number]
type Page = { page: number; span: [start: number, end: number]; cues: Cue[] }

// Transcribed from the supplied textbook pages; the cues refer to the matching original recordings.
function reading(id: string, title: string, zh: string, emoji: string, original: string, pages: Page[]) {
  const base = `./audio/dialogues/g1-up/${id}`
  const section: TextSection = {
    id, kind: 'read', title, subtitle: `${zh} · P${pages[0].page}–${pages.at(-1)!.page}`,
    original: { label: '教材完整录音', src: `${base}/complete.mp3` },
    tracks: pages.map(({ page }) => ({ label: `第 ${page} 页`, src: `${base}/p${page}.mp3` })),
    english: pages.flatMap(({ cues }) => cues.map(([en]) => en)),
    chinese: pages.flatMap(({ cues }) => cues.map(([, zh]) => zh)),
    lines: pages.flatMap(({ page, cues }, audio) => cues.map(([en, zh], i) => ({ en, zh, audio, src: `${base}/p${page}-${i + 1}.mp3` }))),
  }
  return { id, title, zh, emoji, pages, original, section }
}

export const GRADE_ONE_READINGS = [
  reading('beijing', 'This is Beijing!', '这是北京！', '🏯', './audio/text/this-is-beijing.mp3', [
    { page: 42, span: [0, 33.3], cues: [
      ['Hello! I’m Beibei.', '你好！我是贝贝。', 2.5, 5.95],
      ['Welcome to Beijing!', '欢迎来到北京！', 6.35, 9.12],
      ['This is my family.', '这是我的家人。', 10.12, 13.15],
      ['My mum, my dad, my sister Jingjing and me.', '我妈妈、我爸爸、我妹妹晶晶，还有我。', 13.62, 21.76],
      ['I love my family!', '我爱我的家人！', 22.52, 25.67],
      ['I’m seven, and my sister Jingjing is four.', '我七岁，我妹妹晶晶四岁。', 26.78, 32.55],
    ] },
    { page: 43, span: [33.3, 48], cues: [
      ['This is my friend, Yanyan.', '这是我的朋友燕燕。', 34.15, 38],
      ['Hello, Yanyan!', '你好，燕燕！', 38.58, 40.82],
      ['Hello, Beibei!', '你好，贝贝！', 41.12, 43.31],
      ['Let’s play!', '我们一起玩吧！', 43.71, 45.74],
      ['OK!', '好呀！', 46.07, 47.24],
    ] },
    { page: 44, span: [48, 78.5], cues: [
      ['Come and see my school!', '来看看我的学校吧！', 48.87, 51.86],
      ['This is my school.', '这是我的学校。', 53, 55.8],
      ['It’s big.', '它很大。', 56.29, 58.29],
      ['This is my classroom.', '这是我的教室。', 59.57, 62.85],
      ['Look, that’s my teacher.', '看，那是我的老师。', 63.51, 67.12],
      ['She is very nice!', '她很亲切！', 67.51, 70.43],
      ['I love my school.', '我爱我的学校。', 71.29, 74],
      ['I love my friends.', '我爱我的朋友们。', 74.84, 78.01],
    ] },
    { page: 45, span: [78.5, 89.78], cues: [
      ['This is Guozijian.', '这是国子监。', 79.01, 81.78],
      ['It’s an old school.', '它是一所古老的学校。', 82.56, 85.35],
      ['Look, it’s big!', '看，它真大！', 86.14, 89.3],
    ] },
    { page: 46, span: [89.78, 108.7], cues: [
      ['I love Beijing.', '我爱北京。', 90.39, 92.9],
      ['It’s a great city!', '这是一座很棒的城市！', 93.51, 96.1],
      ['Look!', '看！', 96.65, 97.9],
      ['This is the Great Wall.', '这是长城。', 98.82, 102.56],
      ['This is the Palace Museum.', '这是故宫博物院。', 103.83, 108.23],
    ] },
    { page: 47, span: [108.7, 129.15], cues: [
      ['Beijing is a colourful city.', '北京是一座色彩缤纷的城市。', 109.51, 113.74],
      ['Look, so many colours!', '看，好多颜色！', 114.4, 119.03],
      ['It’s green.', '它是绿色的。', 119.65, 121.41],
      ['It’s blue.', '它是蓝色的。', 122.16, 123.82],
      ['It’s red and yellow.', '它是红色和黄色的。', 124.65, 128.82],
    ] },
  ]),
  reading('bear-picks-apples', 'The bear picks apples', '小熊摘苹果', '🍎', './audio/original/g1-up/reading/bear-picks-apples.mp3', [
    { page: 62, span: [0, 19.22], cues: [
      ['Oh, that is an apple tree!', '哦，那是一棵苹果树！', 3, 8.15],
      ['Wow! So many red apples!', '哇！好多红苹果！', 8.56, 13.8],
      ['One apple.', '一个苹果。', 14.44, 16.08],
      ['Two apples.', '两个苹果。', 16.75, 18.87],
    ] },
    { page: 63, span: [19.22, 41], cues: [
      ['Three apples.', '三个苹果。', 19.6, 22.15],
      ['This apple is very big!', '这个苹果真大！', 22.93, 27.3],
      ['This is my apple, ha ha!', '这是我的苹果，哈哈！', 28.48, 33.92],
      ['Oh, no! One apple now.', '哦，不！现在只剩一个苹果了。', 34.71, 40.8],
    ] },
  ]),
]
