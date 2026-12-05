// YouTube Shorts in the Videos feed (#/videos). Each one is played with YouTube's own embedded player,
// so the creator keeps the views and credit; the feed links back to the video on YouTube.
// Checked on 2026-12-06 with YouTube's oEmbed service: every id exists and allows embedding.
// If a video is later removed, the feed skips it. To add one: the id is the part after /shorts/ in its link.
//   id     YouTube video id
//   title  a short English label (ours)
//   by     the channel that made it
//   topic  'grammar' | 'phrases' | 'slang' | 'pronunciation' | 'food' | 'vocabulary'
//   level  rough CEFR level

export const VIDEOS = [
  { id: 'K9X284fGfdM', title: '20 phrases you’ll hear everywhere', by: 'Speak Spanish Faster', topic: 'phrases', level: 'A2' },
  { id: 'cwTVhE0ld5k', title: '“To be”: repeat after me', by: 'Martin Guerrero', topic: 'grammar', level: 'A1' },
  { id: 'tY-mrB9uXYY', title: 'Cool! Awesome! in Spain and Mexico', by: 'Learn Spanish World', topic: 'slang', level: 'A2' },
  { id: 'Km9iHEgrgoQ', title: 'Restaurant vocabulary', by: 'Español con Leo', topic: 'food', level: 'A1' },
  { id: '1lmv2viLEjI', title: 'Estoy or soy?', by: 'Nomad Spanish Medellin', topic: 'grammar', level: 'A1' },
  { id: 'IYFVPeeysUY', title: 'Saying hello, country by country', by: 'Masterspanish Academy', topic: 'slang', level: 'A1' },
  { id: 'cPgVivK5uLc', title: 'The letter R', by: 'Rosetta Stone', topic: 'pronunciation', level: 'A1' },
  { id: '3ZWWjb8itmo', title: 'Ordering food: beginner level', by: 'Señor Belles', topic: 'food', level: 'A1' },
  { id: 'wMyDllO8no4', title: '¿Ser o estar? One word changes everything', by: 'Español con Ali', topic: 'grammar', level: 'A2' },
  { id: 'VzcuOEpX5KM', title: 'Mexico vs Spain: different words', by: 'Learn Spanish with Spanish55', topic: 'vocabulary', level: 'A2' },
  { id: '309eCmwVGCI', title: 'Por vs para explained', by: 'Inhispania', topic: 'grammar', level: 'B1' },
  { id: 'I0xCk8RPiy0', title: 'How to order a drink', by: 'BaseLang', topic: 'food', level: 'A1' },
  { id: 'sHzwSvwc5XM', title: 'Slang that doesn’t translate well', by: 'Jez Prada', topic: 'slang', level: 'B1' },
  { id: 'Y01axGIAEaU', title: 'Master the double R', by: 'Mariela in Spanish', topic: 'pronunciation', level: 'A1' },
  { id: 'zl_H5rmEjNA', title: 'Ser vs estar', by: 'Rosetta Stone', topic: 'grammar', level: 'A1' },
  { id: 'VCcTKGZFY78', title: 'Don’t forget this when ordering', by: 'Spanish and Go', topic: 'food', level: 'A2' },
  { id: 'FlQbQlW3YD8', title: 'How to say “bro” in Spain and Mexico', by: 'NOT Your Spanish Professor', topic: 'slang', level: 'B1' },
  { id: 'EMwgBmEYT_I', title: 'Vegetables in Spain and Argentina', by: 'Profe de FLELE', topic: 'vocabulary', level: 'A2' },
  { id: 'TG7ounq1IEk', title: 'When to use ser and estar', by: 'Linguarte', topic: 'grammar', level: 'A1' },
  { id: '21rasIzOd2c', title: 'Order food: can you say it?', by: 'Spanish While You Live', topic: 'food', level: 'A1' },
  { id: 'vksPwCu30d4', title: '“I have a problem” in real slang', by: 'SPANISH io', topic: 'slang', level: 'B1' },
  { id: 'vt8-XX6e1o8', title: 'How to roll your Rs', by: 'My Daily Spanish', topic: 'pronunciation', level: 'A1' },
  { id: 'ykTKrcyCnSc', title: 'When to use “ser”', by: 'Spanish Lessons', topic: 'grammar', level: 'A1' },
  { id: 'VNc3yWkR0pA', title: 'Phrases to order at a restaurant', by: 'Lingo Mastery Spanish', topic: 'food', level: 'A1' },
  { id: 'UcgAEHr1bYQ', title: 'Slang in Mexican Spanish', by: 'Langfocus', topic: 'slang', level: 'B1' },
  { id: '0jaSVU7Ty-4', title: 'Ordering burgers for the family', by: 'Learn Spanish With David', topic: 'food', level: 'A1' },
  { id: 'rJKot6oQLIY', title: 'Top Spanish slang', by: 'Learn Spanish with Mann Learning Path', topic: 'slang', level: 'B1' },
  { id: 'KdH92sPfXbI', title: 'Roll your R’s like a pro', by: 'Learn Spanish with Spanish55', topic: 'pronunciation', level: 'A1' },
  { id: 'Zqd5pssJs2o', title: 'Restaurant vocabulary', by: 'Spanish Playground', topic: 'food', level: 'A1' },
];

export const VIDEO_TOPICS = {
  grammar: 'Grammar', phrases: 'Phrases', slang: 'Slang', pronunciation: 'Pronunciation', food: 'Food & ordering', vocabulary: 'Vocabulary',
};
