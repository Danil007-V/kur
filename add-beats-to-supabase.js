// Script to add beats to Supabase

const beats = [
  {
title: 'Бебебе',
description: 'Энергичный бит с отсылками к популярной песне',
genre: 'Hip-Hop/Rap',
bpm: 138,
key_signature: 'D Major',
price: 29.99,
preview_url: '/server/audio/previews/бебебе138bpmDmaj448hz@hatred.mp3',
cover_image: './public/beat-preview.jpg',
tags: 'trap,быстрый,энергичный',
created_by: 1
  },
  {
title: 'Для Апоняля',
description: 'Медленный, рефлексивный бит',
genre: 'Hip-Hop/Rap',
bpm: 142,
key_signature: 'D Major',
price: 24.99,
preview_url: '/server/audio/previews/даяпонял142bpmDmaj430hzили453hzнепонятно@hatred.mp3',
cover_image: './public/beat-preview.jpg',
tags: 'slow,chill,reflective',
created_by: 1
  },
  {
title: 'Завтрак Первой',
description: 'Романтичный бит для дуэтов',
genre: 'Hip-Hop/Rap',
bpm: 143,
key_signature: 'G Minor',
price: 27.99,
preview_url: '/server/audio/previews/завтракпервой143bpmGmin450hz@hatred.mp3',
cover_image: './public/beat-preview.jpg',
tags: 'love,romantic,smooth',
created_by: 1
  },
  {
title: 'И Как Это Сделать',
description: 'Мотивационный бит с мощным басом',
genre: 'Hip-Hop/Rap',
bpm: 150,
key_signature: 'Bb Minor',
price: 32.99,
preview_url: '/server/audio/previews/икакэтосделать150bpmBbmin@hatred.mp3',
cover_image: './public/beat-preview.jpg',
tags: 'motivational,bass,hard',
created_by: 1
  },
  {
title: 'Мне Не Грустно',
description: 'Оптимистичный и позитивный бит',
genre: 'Hip-Hop/Rap',
bpm: 133,
key_signature: 'Ab Major',
price: 26.99,
preview_url: '/server/audio/previews/мненегрустно133bpmAbmaj453hz@hatred.mp3',
cover_image: './public/beat-preview.jpg',
tags: 'positive,happy,motivational',
created_by: 1
  },
  {
title: 'Нублять Снег',
description: 'Зимний атмосферный бит',
genre: 'Hip-Hop/Rap',
bpm: 153,
key_signature: 'Bb Minor',
price: 28.99,
preview_url: '/server/audio/previews/нублятьснег153bpmBbmin450hz@hatred.mp3',
cover_image: './public/beat-preview.jpg',
tags: 'winter,atmospheric,cold',
created_by: 1
  },
  {
title: 'Ооо Ни Хуя',
description: 'Агрессивный и мощный бит',
genre: 'Hip-Hop/Rap',
bpm: 136,
key_signature: 'A Minor',
price: 31.99,
preview_url: '/server/audio/previews/оонихуя136bpmAmin430hz@hatred.mp3',
cover_image: './public/beat-preview.jpg',
tags: 'aggressive,hard,hype',
created_by: 1
  },
  {
title: 'Сучка',
description: 'Дарк и мрачный бит',
genre: 'Hip-Hop/Rap',
bpm: 155,
key_signature: 'G Minor',
price: 30.99,
preview_url: '/server/audio/previews/сучка155bpmGmin@hatred.mp3',
cover_image: './public/beat-preview.jpg',
tags: 'dark,moody,hardcore',
created_by: 1
  },
  {
title: 'Эээыыааа',
description: 'Экспериментальный бит с необычными звуками',
genre: 'Hip-Hop/Rap',
bpm: 133,
key_signature: 'B Minor',
price: 25.99,
preview_url: '/server/audio/previews/эээыыааа133bpmBmin448hz@hatred.mp3',
cover_image: './public/beat-preview.jpg',
tags: 'experimental,weird,unique',
created_by: 1
  },
  {
title: 'Edem',
description: 'Танцевальный бит с высоким темпом',
genre: 'Hip-Hop/Rap',
bpm: 157,
key_signature: 'C# Minor',
price: 35.99,
preview_url: '/server/audio/previews/edem157bpmC#min@hatred.mp3',
cover_image: './public/beat-preview.jpg',
tags: 'dance,high-energy,club',
created_by: 1
  },
  {
title: 'Lowk',
description: 'Атмосферный бит от bigmamaxis',
genre: 'Hip-Hop/Rap',
bpm: 135,
key_signature: 'G# Minor',
price: 29.99,
preview_url: '/server/audio/previews/lowk135bpmG#min@bigmamaxis@hatred.mp3',
cover_image: './public/beat-preview.jpg',
tags: 'atmospheric,deep,mellow',
created_by: 1
  },
  {
title: 'Na Fizru',
description: 'Яркий и запоминающийся бит',
genre: 'Hip-Hop/Rap',
bpm: 139,
key_signature: 'B Major',
price: 27.99,
preview_url: '/server/audio/previews/na fizru139bpmBmaj432hz@hatred.mp3',
cover_image: './public/beat-preview.jpg',
tags: 'bright,memorable,catchy',
created_by: 1
  },
  {
title: 'No One Needs',
description: 'Минималистичный и чистый бит',
genre: 'Hip-Hop/Rap',
bpm: 146,
key_signature: 'A Minor',
price: 26.99,
preview_url: '/server/audio/previews/nooneneeds146bpmAmin450hz@hatred.mp3',
cover_image: './public/beat-preview.jpg',
tags: 'minimal,clean,simple',
created_by: 1
  },
  {
title: 'Painhub',
description: 'Крайне быстрый и интенсивный бит',
genre: 'Hip-Hop/Rap',
bpm: 175,
key_signature: 'F Major',
price: 39.99,
preview_url: '/server/audio/previews/painhub175bpmFmaj@hatred@vietnam300.mp3',
cover_image: './public/beat-preview.jpg',
tags: 'ultra-fast,intense,extreme',
created_by: 1
  },
  {
title: 'Si Judoma',
description: 'Мягкий и спокойный бит',
genre: 'Hip-Hop/Rap',
bpm: 135,
key_signature: 'G# Minor',
price: 24.99,
preview_url: '/server/audio/previews/sijudoma135bpmG#min448hz@hatred.mp3',
cover_image: './public/beat-preview.jpg',
tags: 'soft,calm,peaceful',
created_by: 1
  },
  {
title: 'Simka',
description: 'Легкий и непринужденный бит',
genre: 'Hip-Hop/Rap',
bpm: 139,
key_signature: 'G# Minor',
price: 25.99,
preview_url: '/server/audio/previews/simka139bpmG#min453hz@hatred.mp3',
cover_image: './public/beat-preview.jpg',
tags: 'light,casual,easy',
created_by: 1
  },
  {
title: 'Wavesynth',
description: 'Синтезаторный бит с волнами',
genre: 'Hip-Hop/Rap',
bpm: 135,
key_signature: 'B Minor',
price: 28.99,
preview_url: '/server/audio/previews/wavesynth135bpmBmin@hatred@erdo.mp3',
cover_image: './public/beat-preview.jpg',
tags: 'synth,waves,electronic',
created_by: 1
  }
]

console.log('Биты для добавления в Supabase:')
console.log(JSON.stringify(beats, null, 2))

/*
Инструкции для добавления в Supabase:
1. Откройте вашу базу данных Supabase в браузере
2. Перейдите в вкладку "Table Editor"
3. Выберите таблицу "beats"
4. Нажмите "Insert Row" для каждой записи
5. Или используйте SQL Editor и вставьте следующий SQL:

INSERT INTO beats (title, description, genre, bpm, key_signature, price, preview_url, cover_image, tags, created_by) VALUES
('Бебебе', 'Энергичный бит с отсылками к популярной песне', 'Hip-Hop/Rap', 138, 'D Major', 29.99, '/server/audio/previews/бебебе138bpmDmaj448hz@hatred.mp3', './public/beat-preview.jpg', 'trap,быстрый,энергичный', 1),
// ... повторите для всех остальных битов

*/
