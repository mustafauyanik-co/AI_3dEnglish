import type { ExpressionKey } from '../types';

export const CHARACTER_ASSETS = {
  fullSheet: '/assets/aistudio/_ocukluktan_Gen_li_e_Karakter_Geli_imi_6126c7a3.png',
  hero8yo: '/assets/character/hero_8yo.png',
  turnFront: '/assets/character/turn_front.png',
  turnSide: '/assets/character/turn_side.png',
  turnBack: '/assets/character/turn_back.png',
};

export interface ExpressionInfo {
  key: ExpressionKey;
  label: string;
  image: string;
  timingNote: string;
  exaggerationExample: string;
}

export const EXPRESSIONS: ExpressionInfo[] = [
  {
    key: 'mutlu',
    label: 'Mutlu',
    image: '/assets/character/expr_mutlu.png',
    timingNote: 'Açılış ve finalde izleyiciye göz kırparak hikâyeye davet anı.',
    exaggerationExample: '“Hazır mısınız? Bugün neredeyse dünyayı kurtarıyordum…”',
  },
  {
    key: 'saskin',
    label: 'Şaşkın',
    image: '/assets/character/expr_saskin.png',
    timingNote: 'Abartılı tehdidin (arı, sünger, rüzgâr) dev gibi abartıldığı ilk kesme.',
    exaggerationExample: '“Bir baktım… gökyüzünü kapatan dev bir gölge!”',
  },
  {
    key: 'uzgun',
    label: 'Üzgün',
    image: '/assets/character/expr_uzgun.png',
    timingNote: 'Sandviçin ya da son kurabiyenin düşüşünde 1.5 saniyelik sessiz dram.',
    exaggerationExample: '“O an anladım ki tüm krallık tehlikedeydi…”',
  },
  {
    key: 'kizgin',
    label: 'Kızgın',
    image: '/assets/character/expr_kizgin.png',
    timingNote: 'Kararlı kahraman duruşu; elinde tahta kaşık ya da süpürgeyle poz veriş.',
    exaggerationExample: '“Bu kadar yeter! Balkon kalesi benim!”',
  },
  {
    key: 'neseli',
    label: 'Neşeli',
    image: '/assets/character/expr_neseli.png',
    timingNote: 'Gerçek ortaya çıkıp herkes gülünce gelen sıcak ve utangaç kahkaha.',
    exaggerationExample: '“Tamam… belki sadece minicik bir arıydı ama çok hızlıydı!”',
  },
  {
    key: 'dusunen',
    label: 'Düşünen',
    image: '/assets/character/expr_dusunen.png',
    timingNote: 'Mantıksız ama dâhiyane plan kurulurken çene kaşıma anı.',
    exaggerationExample: '“Bir düşünelim… mutfak süzgecini kask yaparsam…”',
  },
];

export const EXPRESSION_MAP: Record<ExpressionKey, ExpressionInfo> = EXPRESSIONS.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<ExpressionKey, ExpressionInfo>
);

export const COLOR_PALETTE = [
  { name: 'Kestane Saç', hex: '#5E3A26', role: 'Saç ve kaşlar' },
  { name: 'Sıcak Ten', hex: '#F4C5A1', role: 'Yüz ve eller' },
  { name: 'Kot Mavisi', hex: '#6C91B8', role: 'Kapüşonlu ve şort' },
  { name: 'Hardal Sarı', hex: '#F2C14E', role: 'Abartı vurgusu' },
  { name: 'Zeytin Yeşili', hex: '#65754A', role: 'Doğa ve detaylar' },
  { name: 'Gece Laciverti', hex: '#223047', role: 'Başlık ve ayakkabı çizgisi' },
];

export const CHARACTER_PROFILE = {
  name: 'Ege',
  age: '8 Yaş',
  targetAudience: '3–12 Yaş',
  style: '2.5D Stilize Hikâye Kitabı Animasyonu',
  premise:
    'Günlük hayatın en sıradan anlarını — balkondaki bir arıyı, banyodaki süngeri ya da kaybolan tek çorabı — sanki sinema salonlarını sarsan destansı bir efsaneymiş gibi abartarak anlatan sevimli 8 yaşındaki kahramanımız.',
  runningGag:
    'Her bölümün sonunda ablası veya annesi tek bir gerçek cümle söyler; Ege 1 saniye susar, gülümser ve “Ama az kalsın öyle oluyordu!” diye noktayı koyar.',
  outfitSummary:
    'Açık mavi fermuarlı kapüşonlu, içinde beyaz tişört, kıvrık paçalı kot şort ve lacivert şeritli beyaz spor ayakkabı.',
};
