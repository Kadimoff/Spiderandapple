import { useCallback, useEffect, useRef, useState } from "react";

const GRID_SIZE = 50;
const CELL_SIZE = 16;
const BOARD_PIXELS = GRID_SIZE * CELL_SIZE;
const BOX_COUNT = 50;
const SCORE_STEP = 10;
const VICTORY_SCORE = 100;
const START_LIVES = 3;
const LANG_ORDER = ["az", "ru", "en"];
const PROGRESS_KEY = "spider-apple-progress-v1";
const IDLE_DANGER_MS = 10000;
const ZLOVICH_ESCAPE_MS = 3000;
const WALL_DANGER_LIMIT = 3;
const WALL_DANGER_WINDOW_MS = 4500;
const DEFAULT_PROGRESS = {
  coins: 0,
  wins: 0,
  ownedSkins: ["spider"],
  selectedSkin: "spider"
};
const SHOP_ITEMS = [
  {
    id: "spider",
    cost: 0,
    color: "#4c3164",
    names: {
      az: "Hörümçək Əfsanə",
      ru: "Паук Легенда",
      en: "Spider Legend"
    },
    shorts: {
      az: "Maskot. Əfsanə.",
      ru: "Маскот. Легенда.",
      en: "Mascot. Legend."
    },
    stories: {
      az: "Effekti yoxdur, amma oyunun maskotudur və əfsanədir!",
      ru: "У него нет эффектов, но он маскот игры и он Легенда!",
      en: "He has no effects, but he is the game mascot and a legend!"
    },
    effects: {
      az: "Effekt yoxdur",
      ru: "Нет эффектов",
      en: "No effects"
    }
  },
  {
    id: "ant",
    cost: 80,
    color: "#8b4a2f",
    names: {
      az: "Qarışqa Korneviç",
      ru: "Муравей Корнеивичь",
      en: "Ant Rootovich"
    },
    shorts: {
      az: "Daha çox mükafat",
      ru: "Больше призов",
      en: "More prizes"
    },
    stories: {
      az: "Balaca qarışqadır. O qədər xırdadır ki, qutulardan 80% şansla yalnız xal çıxarır!",
      ru: "Это муравей. Он такой маленький, что из ящиков у него с шансом 80% выпадают только очки!",
      en: "A tiny ant. He is so small that boxes give points with an 80% chance!"
    },
    effects: {
      az: "Mükafat şansını artırır",
      ru: "Даёт больше шансов на призы",
      en: "Higher prize chance"
    }
  },
  {
    id: "classicSnake",
    cost: 130,
    color: "#39723c",
    names: {
      az: "Klassik İlanoviç",
      ru: "Змей Классиковичь",
      en: "Classic Snakeovich"
    },
    shorts: {
      az: "Zloviç qorxutmur",
      ru: "Зловичь не ест",
      en: "Zlovich is safe"
    },
    stories: {
      az: "O, hörümçəklə dost olmağı sevir. Onun dostları tutan pis əkizi var, amma əkizi Klassikoviçi yemir.",
      ru: "Он любит дружить с пауком. У него есть злой близнец-брат, который ловит его друзей, но Классиковича он не съест.",
      en: "He likes being friends with the spider. His evil twin catches friends, but he will not eat Classic Snakeovich."
    },
    effects: {
      az: "Zloviç onu yemir",
      ru: "Злой змей его не ест",
      en: "The evil snake does not eat him"
    }
  }
];
const ZLOVICH = {
  id: "zlovich",
  color: "#d12d36"
};

const DIRECTIONS = {
  ArrowUp: { x: 0, y: -1 },
  KeyW: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  KeyD: { x: 1, y: 0 }
};

const HAZARDS = [
  { id: "scorpion", name: "aqreb", color: "#8f2f4a" },
  { id: "centipede", name: "centipede", color: "#c5521c" },
  { id: "beetle", name: "zaharli bocek", color: "#5a3288" },
  { id: "snake", name: "ilan", color: "#39723c" }
];

const TEXT = {
  az: {
    title: "Hörümçək və Alma",
    play: "Oyna!",
    language: "Dilini Dəyiş",
    langName: "AZ",
    langFlag: "🇦🇿",
    score: "Skor",
    coins: "Monet",
    wins: "Qələbə",
    lives: "Can",
    boxes: "Qutu",
    moves: "Addım",
    restart: "Yeni oyun",
    menu: "Menyu",
    settings: "Ayarlar",
    shop: "Mağaza",
    buy: "Al",
    select: "Seç",
    selected: "Seçildi",
    owned: "Alınıb",
    notEnough: "Monet azdır",
    pause: "Pauza",
    resume: "Davam et",
    musicOn: "Musiqi: ON",
    musicOff: "Musiqi: OFF",
    sfxOn: "Səslər: ON",
    sfxOff: "Səslər: OFF",
    catalogEffects: "Kataloq: Təsvir",
    catalogStory: "Kataloq: Qısa",
    effectsTitle: "Təsvir",
    storyTitle: "Qısa",
    again: "Yenidən başla",
    controls: "Hərəkət düymələri",
    up: "Yuxarı",
    left: "Sol",
    down: "Aşağı",
    right: "Sağ"
  },
  ru: {
    title: "Паук и Яблоко",
    play: "Играть!",
    language: "Сменить язык",
    langName: "RUS",
    langFlag: "🇷🇺",
    score: "Счёт",
    coins: "Монеты",
    wins: "Победы",
    lives: "Жизни",
    boxes: "Ящик",
    moves: "Ход",
    restart: "Новая игра",
    menu: "Меню",
    settings: "Настройки",
    shop: "Каталог",
    buy: "Купить",
    select: "Выбрать",
    selected: "Выбран",
    owned: "Куплено",
    notEnough: "Не хватает монет",
    pause: "Пауза",
    resume: "Продолжить",
    musicOn: "Музыка: ВКЛ",
    musicOff: "Музыка: ВЫКЛ",
    sfxOn: "Эффекты: ВКЛ",
    sfxOff: "Эффекты: ВЫКЛ",
    catalogEffects: "Каталог: описание",
    catalogStory: "Каталог: кратко",
    effectsTitle: "Описание",
    storyTitle: "Кратко",
    again: "Начать заново",
    controls: "Кнопки движения",
    up: "Вверх",
    left: "Влево",
    down: "Вниз",
    right: "Вправо"
  },
  en: {
    title: "Spider and Apple",
    play: "Play!",
    language: "Change Language",
    langName: "ENG",
    langFlag: "🇬🇧 🇺🇸",
    score: "Score",
    coins: "Coins",
    wins: "Wins",
    lives: "Lives",
    boxes: "Boxes",
    moves: "Moves",
    restart: "New game",
    menu: "Menu",
    settings: "Settings",
    shop: "Catalog",
    buy: "Buy",
    select: "Select",
    selected: "Selected",
    owned: "Owned",
    notEnough: "Not enough coins",
    pause: "Pause",
    resume: "Resume",
    musicOn: "Music: ON",
    musicOff: "Music: OFF",
    sfxOn: "SFX: ON",
    sfxOff: "SFX: OFF",
    catalogEffects: "Catalog: description",
    catalogStory: "Catalog: short",
    effectsTitle: "Description",
    storyTitle: "Short",
    again: "Restart",
    controls: "Move controls",
    up: "Up",
    left: "Left",
    down: "Down",
    right: "Right"
  }
};

const GAME_TEXT = {
  az: {
    start: "Almaları topla, qutuları aç, 100 skora çat.",
    border: "Kvadratın sərhədindəsən. İçəridə qal və növbəti addımı planla.",
    moved: "Hərəkət etdin.",
    boxApple: "Qutudan alma çıxdı. +10 skor!",
    hazardNames: {
      scorpion: "əqrəb",
      centipede: "qırxayaq",
      beetle: "zəhərli böcək",
      snake: "ilan"
    },
    hazard: (name) => `Qutudan ${name} çıxdı. 1 can getdi.`,
    apple: "Alma yedin. +10 skor!",
    victory: "Victory! 100 skora çatdın.",
    gameover: "Game over. Zərərli canlılar səni saxladılar.",
    paused: "Oyun pauzadadır.",
    zlovichWarning: "Zmey Zloviç gəldi. 3 saniyəyə qaç!",
    idleDeath: "10 saniyə dayandın. Zmey Zloviç səni yedi.",
    zlovichDeath: "Zmey Zloviçdən qaça bilmədin."
  },
  ru: {
    start: "Собирай яблоки, открывай ящики и набери 100 очков.",
    border: "Ты у границы квадрата. Оставайся внутри и планируй ход.",
    moved: "Ход сделан.",
    boxApple: "Из ящика выпало яблоко. +10 очков!",
    hazardNames: {
      scorpion: "скорпион",
      centipede: "сороконожка",
      beetle: "ядовитый жук",
      snake: "змея"
    },
    hazard: (name) => `Из ящика выпал ${name}. Минус 1 жизнь.`,
    apple: "Ты съел яблоко. +10 очков!",
    victory: "Victory! Ты набрал 100 очков.",
    gameover: "Game over. Вредные существа остановили тебя.",
    paused: "Игра на паузе.",
    zlovichWarning: "Змей Зловичь появился. Убеги за 3 секунды!",
    idleDeath: "Ты стоял 10 секунд. Змей Зловичь съел тебя.",
    zlovichDeath: "Ты не успел сбежать от Змея Зловича."
  },
  en: {
    start: "Collect apples, open boxes, and reach 100 score.",
    border: "You are at the square border. Stay inside and plan the next move.",
    moved: "You moved.",
    boxApple: "An apple came out of the box. +10 score!",
    hazardNames: {
      scorpion: "scorpion",
      centipede: "centipede",
      beetle: "poison beetle",
      snake: "snake"
    },
    hazard: (name) => `A ${name} came out of the box. 1 life lost.`,
    apple: "You ate an apple. +10 score!",
    victory: "Victory! You reached 100 score.",
    gameover: "Game over. Dangerous creatures stopped you.",
    paused: "The game is paused.",
    zlovichWarning: "Snake Zlovich appeared. Escape in 3 seconds!",
    idleDeath: "You stood still for 10 seconds. Snake Zlovich ate you.",
    zlovichDeath: "You did not escape Snake Zlovich."
  }
};

function keyOf(point) {
  return `${point.x},${point.y}`;
}

function gameMessage(message, language) {
  const dictionary = GAME_TEXT[language];
  const value = dictionary[message.type];

  if (typeof value === "function") {
    return value(dictionary.hazardNames[message.id] ?? message.name);
  }

  return value;
}

function loadProgress() {
  try {
    const stored = window.localStorage.getItem(PROGRESS_KEY);

    if (!stored) {
      return DEFAULT_PROGRESS;
    }

    const progress = JSON.parse(stored);

    const savedSkins = Array.isArray(progress.ownedSkins) && progress.ownedSkins.length > 0
      ? progress.ownedSkins
      : DEFAULT_PROGRESS.ownedSkins;
    const ownedSkins = savedSkins.includes("spider") ? savedSkins : ["spider", ...savedSkins];
    const selectedSkin = typeof progress.selectedSkin === "string" && ownedSkins.includes(progress.selectedSkin)
      ? progress.selectedSkin
      : DEFAULT_PROGRESS.selectedSkin;

    return {
      coins: Number.isFinite(progress.coins) ? progress.coins : 0,
      wins: Number.isFinite(progress.wins) ? progress.wins : 0,
      ownedSkins,
      selectedSkin
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function saveProgress(progress) {
  window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

function getShopItem(id) {
  return SHOP_ITEMS.find((item) => item.id === id) ?? SHOP_ITEMS[0];
}

function isAppleHit(point, apple) {
  return Math.abs(point.x - apple.x) <= 1 && Math.abs(point.y - apple.y) <= 1;
}

function appleFootprintKeys(apple) {
  const keys = [];

  for (let y = apple.y - 1; y <= apple.y + 1; y += 1) {
    for (let x = apple.x - 1; x <= apple.x + 1; x += 1) {
      if (x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE) {
        keys.push(keyOf({ x, y }));
      }
    }
  }

  return keys;
}

function randomInt(max) {
  return Math.floor(Math.random() * max);
}

function randomFreePoint(blocked) {
  let point = { x: randomInt(GRID_SIZE), y: randomInt(GRID_SIZE) };

  while (blocked.has(keyOf(point))) {
    point = { x: randomInt(GRID_SIZE), y: randomInt(GRID_SIZE) };
  }

  return point;
}

function randomApplePoint(blocked) {
  let point = randomFreePoint(blocked);

  while (appleFootprintKeys(point).some((key) => blocked.has(key))) {
    point = randomFreePoint(blocked);
  }

  return point;
}

function createBoxes(blocked, selectedSkin = "spider") {
  const boxes = [];
  const occupied = new Set(blocked);
  const appleChance = selectedSkin === "ant" ? 0.8 : 0.42;

  while (boxes.length < BOX_COUNT) {
    const point = randomFreePoint(occupied);
    occupied.add(keyOf(point));
    boxes.push({
      id: keyOf(point),
      ...point,
      content: Math.random() < appleChance ? { type: "apple" } : { type: "hazard", ...HAZARDS[randomInt(HAZARDS.length)] }
    });
  }

  return boxes;
}

function createGame(selectedSkin = "spider") {
  const player = { x: 24, y: 24 };
  const blocked = new Set([keyOf(player)]);
  const boxes = createBoxes(blocked, selectedSkin);
  const boxKeys = new Set(boxes.map((box) => keyOf(box)));
  const apple = randomApplePoint(new Set([...blocked, ...boxKeys]));

  return {
    player,
    apple,
    boxes,
    score: 0,
    lives: START_LIVES,
    status: "playing",
    message: { type: "start" },
    lastReveal: null,
    sound: null,
    soundId: 0,
    rewardCoins: 0,
    rewardWin: false,
    rewardId: 0,
    lastMoveAt: Date.now(),
    wallHits: [],
    redThreat: null,
    threatTick: 0,
    moves: 0
  };
}

function drawPixelApple(ctx, x, y, size) {
  ctx.fillStyle = "#bd2533";
  ctx.fillRect(x + 3, y + 4, size - 5, size - 4);
  ctx.fillStyle = "#ff5b57";
  ctx.fillRect(x + 2, y + 5, size - 7, size - 7);
  ctx.fillStyle = "#244c2d";
  ctx.fillRect(x + 6, y + 1, 2, 4);
  ctx.fillStyle = "#5bb85f";
  ctx.fillRect(x + 8, y + 2, 3, 2);
}

function drawBigPixelApple(ctx, gridX, gridY) {
  const size = CELL_SIZE;
  const x = Math.min(Math.max(gridX * CELL_SIZE, 0), BOARD_PIXELS - size);
  const y = Math.min(Math.max(gridY * CELL_SIZE, 0), BOARD_PIXELS - size);

  ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
  ctx.fillRect(x + 3, y + size - 3, size - 6, 2);
  ctx.fillStyle = "#8b1f2f";
  ctx.fillRect(x + 3, y + 5, size - 5, size - 5);
  ctx.fillStyle = "#bd2533";
  ctx.fillRect(x + 2, y + 6, size - 3, size - 6);
  ctx.fillStyle = "#ff5b57";
  ctx.fillRect(x + 3, y + 5, size - 7, size - 8);
  ctx.fillStyle = "#ff9f80";
  ctx.fillRect(x + 5, y + 7, 3, 3);
  ctx.fillStyle = "#244c2d";
  ctx.fillRect(x + 7, y + 1, 2, 5);
  ctx.fillStyle = "#5bb85f";
  ctx.fillRect(x + 9, y + 2, 4, 2);
}

function drawPixelBox(ctx, x, y, size) {
  ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
  ctx.fillRect(x + 2, y + size - 3, size - 3, 3);
  ctx.fillStyle = "#2a1810";
  ctx.fillRect(x + 1, y + 2, size - 1, size - 3);
  ctx.fillStyle = "#6e4322";
  ctx.fillRect(x + 2, y + 1, size - 4, size - 4);
  ctx.fillStyle = "#b87937";
  ctx.fillRect(x + 3, y + 2, size - 6, 4);
  ctx.fillRect(x + 3, y + 7, size - 6, 2);
  ctx.fillStyle = "#8e592e";
  ctx.fillRect(x + 4, y + 9, size - 8, size - 13);
  ctx.fillStyle = "#28170e";
  ctx.fillRect(x + 2, y + size - 5, size - 4, 3);
  ctx.fillRect(x + 2, y + 2, 2, size - 5);
  ctx.fillRect(x + size - 4, y + 2, 2, size - 5);
  ctx.fillStyle = "#f4c86b";
  ctx.fillRect(x + 5, y + 4, 3, 3);
  ctx.fillRect(x + size - 8, y + 4, 3, 3);
  ctx.fillRect(x + 7, y + 10, 3, 3);
  ctx.fillStyle = "#ffe39a";
  ctx.fillRect(x + size - 7, y + 9, 2, 2);
}

function drawPixelHazard(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x + 3, y + 4, size - 6, size - 6);
  ctx.fillStyle = "#211924";
  ctx.fillRect(x + 2, y + 5, 2, 2);
  ctx.fillRect(x + size - 4, y + 5, 2, 2);
  ctx.fillRect(x + 3, y + size - 3, size - 6, 2);
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(x + 5, y + 6, 2, 2);
  ctx.fillRect(x + size - 7, y + 6, 2, 2);
}

function drawBigPixelHazard(ctx, gridX, gridY, hazard) {
  const size = Math.round(CELL_SIZE * 1.55);
  const x = Math.min(Math.max(gridX * CELL_SIZE - 2, 0), BOARD_PIXELS - size);
  const y = Math.min(Math.max(gridY * CELL_SIZE - 2, 0), BOARD_PIXELS - size);

  ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
  ctx.fillRect(x + 3, y + size - 3, size - 6, 3);
  ctx.fillStyle = hazard.color;
  ctx.fillRect(x + 5, y + 6, size - 10, size - 10);
  ctx.fillStyle = "#211924";
  ctx.fillRect(x + 2, y + 9, 8, 3);
  ctx.fillRect(x + size - 10, y + 9, 8, 3);
  ctx.fillRect(x + 5, y + size - 8, size - 10, 3);
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(x + 7, y + 9, 3, 3);
  ctx.fillRect(x + size - 10, y + 9, 3, 3);

  if (hazard.id === "snake") {
    ctx.fillStyle = "#102a16";
    ctx.fillRect(x + 4, y + 14, size - 9, 5);
    ctx.fillRect(x + size - 10, y + 9, 6, 5);
    ctx.fillStyle = "#f0655b";
    ctx.fillRect(x + size - 4, y + 11, 4, 2);
    return;
  }

  if (hazard.id === "scorpion") {
    ctx.fillStyle = "#211924";
    ctx.fillRect(x + 4, y + 4, 5, 5);
    ctx.fillRect(x + size - 9, y + 4, 5, 5);
    ctx.fillRect(x + size - 8, y + size - 13, 5, 7);
    return;
  }

  if (hazard.id === "centipede") {
    ctx.fillStyle = "#2b1612";
    for (let i = 4; i < size - 5; i += 5) {
      ctx.fillRect(x + i, y + 4, 3, size - 8);
    }
    return;
  }

  ctx.fillStyle = "#211924";
  ctx.fillRect(x + 5, y + 4, 5, 4);
  ctx.fillRect(x + size - 10, y + 4, 5, 4);
}

function drawPixelSpider(ctx, x, y, size) {
  ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
  ctx.fillRect(x + 7, y + size - 5, size - 14, 4);
  ctx.fillStyle = "#15131d";
  ctx.fillRect(x + 10, y + 10, size - 20, size - 17);
  ctx.fillStyle = "#2a1f38";
  ctx.fillRect(x + 13, y + 6, size - 26, 12);
  ctx.fillStyle = "#4c3164";
  ctx.fillRect(x + 17, y + 9, size - 34, 7);
  ctx.fillStyle = "#111018";

  for (let i = 14; i <= 30; i += 5) {
    ctx.fillRect(x + 2, y + i, 16, 3);
    ctx.fillRect(x + size - 18, y + i, 16, 3);
    ctx.fillRect(x + 6, y + i + 3, 7, 3);
    ctx.fillRect(x + size - 13, y + i + 3, 7, 3);
  }

  ctx.fillStyle = "#ffe071";
  ctx.fillRect(x + 20, y + 15, 5, 5);
  ctx.fillRect(x + size - 25, y + 15, 5, 5);
  ctx.fillStyle = "#f06f5a";
  ctx.fillRect(x + 22, y + 17, 2, 2);
  ctx.fillRect(x + size - 23, y + 17, 2, 2);
}

function drawPixelAnt(ctx, x, y, size) {
  ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
  ctx.fillRect(x + 6, y + size - 5, size - 12, 4);
  ctx.fillStyle = "#5b2d20";
  ctx.fillRect(x + 7, y + 15, 10, 12);
  ctx.fillRect(x + 18, y + 11, 12, 16);
  ctx.fillRect(x + 31, y + 14, 10, 12);
  ctx.fillStyle = "#a65d3b";
  ctx.fillRect(x + 19, y + 12, 10, 6);
  ctx.fillStyle = "#1b1413";
  ctx.fillRect(x + 5, y + 20, 10, 3);
  ctx.fillRect(x + 32, y + 20, 10, 3);
  ctx.fillRect(x + 13, y + 28, 8, 3);
  ctx.fillRect(x + 27, y + 28, 8, 3);
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(x + 10, y + 18, 3, 3);
  ctx.fillRect(x + 34, y + 18, 3, 3);
}

function drawClassicSnake(ctx, x, y, size, color = "#39723c") {
  ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
  ctx.fillRect(x + 5, y + size - 5, size - 10, 4);
  ctx.fillStyle = color;
  ctx.fillRect(x + 5, y + 20, size - 13, 9);
  ctx.fillRect(x + size - 16, y + 12, 11, 12);
  ctx.fillStyle = "#153318";
  ctx.fillRect(x + 8, y + 23, size - 20, 3);
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(x + size - 13, y + 15, 3, 3);
  ctx.fillStyle = "#f0655b";
  ctx.fillRect(x + size - 4, y + 17, 5, 2);
}

function drawPlayer(ctx, x, y, size, skin) {
  if (skin === "ant") {
    drawPixelAnt(ctx, x, y, size);
    return;
  }

  if (skin === "classicSnake") {
    drawClassicSnake(ctx, x, y, size);
    return;
  }

  drawPixelSpider(ctx, x, y, size);
}

function ensureAudio(audioRef) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;

  if (!AudioContext) {
    return null;
  }

  if (audioRef.current) {
    audioRef.current.ctx.resume();
    return audioRef.current;
  }

  const ctx = new AudioContext();
  const master = ctx.createGain();
  const musicGain = ctx.createGain();
  const sfxGain = ctx.createGain();

  master.gain.value = 1;
  musicGain.gain.value = 0.055;
  sfxGain.gain.value = 0.18;
  musicGain.connect(master);
  sfxGain.connect(master);
  master.connect(ctx.destination);

  audioRef.current = {
    ctx,
    musicGain,
    sfxGain,
    musicTimer: null,
    musicStep: 0
  };

  return audioRef.current;
}

function startPixelMusic(audioRef, musicOn) {
  const audio = ensureAudio(audioRef);

  if (!audio) {
    return;
  }

  audio.musicGain.gain.value = musicOn ? 0.055 : 0;

  if (audio.musicTimer) {
    return;
  }

  const melody = [392, 523.25, 587.33, 659.25, 587.33, 523.25, 440, 329.63];

  const playNote = () => {
    const now = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const gain = audio.ctx.createGain();

    osc.type = "square";
    osc.frequency.value = melody[audio.musicStep % melody.length];
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.7, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    osc.connect(gain);
    gain.connect(audio.musicGain);
    osc.start(now);
    osc.stop(now + 0.18);
    audio.musicStep += 1;
  };

  playNote();
  audio.musicTimer = window.setInterval(playNote, 210);
}

function setMusicState(audioRef, musicOn) {
  const audio = ensureAudio(audioRef);

  if (!audio) {
    return;
  }

  audio.musicGain.gain.value = musicOn ? 0.055 : 0;
}

function playSfx(audioRef, type, sfxOn = true) {
  if (!sfxOn) {
    return;
  }

  const audio = ensureAudio(audioRef);

  if (!audio) {
    return;
  }

  const patterns = {
    button: [220, 330],
    apple: [660, 880, 1174],
    boxApple: [180, 240, 660],
    hazard: [150, 95, 70]
  };
  const pattern = patterns[type] ?? patterns.button;
  const now = audio.ctx.currentTime;

  pattern.forEach((frequency, index) => {
    const start = now + index * 0.045;
    const osc = audio.ctx.createOscillator();
    const gain = audio.ctx.createGain();

    osc.type = type === "hazard" ? "sawtooth" : "square";
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(type === "hazard" ? 0.55 : 0.35, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.13);
    osc.connect(gain);
    gain.connect(audio.sfxGain);
    osc.start(start);
    osc.stop(start + 0.16);
  });
}

function App() {
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const [screen, setScreen] = useState("menu");
  const [language, setLanguage] = useState("az");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [catalogView, setCatalogView] = useState("effects");
  const [focusedShopItem, setFocusedShopItem] = useState("spider");
  const [musicOn, setMusicOn] = useState(true);
  const [sfxOn, setSfxOn] = useState(true);
  const [progress, setProgress] = useState(() => loadProgress());
  const [game, setGame] = useState(() => createGame(loadProgress().selectedSkin));
  const text = TEXT[language];
  const shopDetail = getShopItem(focusedShopItem);

  const resetGame = useCallback(() => {
    setGame(createGame(progress.selectedSkin));
  }, [progress.selectedSkin]);

  const startGame = useCallback(() => {
    playSfx(audioRef, "button", sfxOn);
    resetGame();
    startPixelMusic(audioRef, musicOn);
    setSettingsOpen(false);
    setShopOpen(false);
    setScreen("game");
  }, [musicOn, resetGame, sfxOn]);

  const openMenu = useCallback(() => {
    playSfx(audioRef, "button", sfxOn);
    setSettingsOpen(false);
    setShopOpen(false);
    setScreen("menu");
  }, [sfxOn]);

  const changeLanguage = useCallback(() => {
    playSfx(audioRef, "button", sfxOn);
    setLanguage((current) => {
      const nextIndex = (LANG_ORDER.indexOf(current) + 1) % LANG_ORDER.length;
      return LANG_ORDER[nextIndex];
    });
  }, [sfxOn]);

  const toggleSettings = useCallback(() => {
    playSfx(audioRef, "button", sfxOn);
    setShopOpen(false);
    setSettingsOpen((current) => !current);
  }, [sfxOn]);

  const toggleShop = useCallback(() => {
    playSfx(audioRef, "button", sfxOn);
    setSettingsOpen(false);
    setShopOpen((current) => !current);
  }, [sfxOn]);

  const toggleMusic = useCallback(() => {
    playSfx(audioRef, "button", sfxOn);
    setMusicOn((current) => {
      const next = !current;
      setMusicState(audioRef, next);

      if (next) {
        startPixelMusic(audioRef, true);
      }

      return next;
    });
  }, [sfxOn]);

  const toggleSfx = useCallback(() => {
    playSfx(audioRef, "button", sfxOn);
    setSfxOn((current) => !current);
  }, [sfxOn]);

  const toggleCatalogView = useCallback(() => {
    playSfx(audioRef, "button", sfxOn);
    setCatalogView((current) => current === "effects" ? "story" : "effects");
  }, [sfxOn]);

  const buyOrSelectItem = useCallback((item) => {
    playSfx(audioRef, "button", sfxOn);
    setProgress((current) => {
      const owned = current.ownedSkins.includes(item.id);

      if (owned) {
        const next = { ...current, selectedSkin: item.id };
        saveProgress(next);
        return next;
      }

      if (current.coins < item.cost) {
        return current;
      }

      const next = {
        ...current,
        coins: current.coins - item.cost,
        ownedSkins: [...current.ownedSkins, item.id],
        selectedSkin: item.id
      };

      saveProgress(next);
      return next;
    });
  }, [sfxOn]);

  const movePlayer = useCallback((direction) => {
    setGame((current) => {
      if (current.status !== "playing") {
        return current;
      }

      const next = {
        x: current.player.x + direction.x,
        y: current.player.y + direction.y
      };
      const now = Date.now();

      if (next.x < 0 || next.x >= GRID_SIZE || next.y < 0 || next.y >= GRID_SIZE) {
        const wallHits = [...current.wallHits.filter((hit) => now - hit < WALL_DANGER_WINDOW_MS), now];
        const redThreat = progress.selectedSkin !== "classicSnake" && wallHits.length >= WALL_DANGER_LIMIT && !current.redThreat
          ? { x: current.player.x, y: current.player.y, spawnedAt: now, reason: "wall" }
          : current.redThreat;

        return {
          ...current,
          wallHits,
          redThreat,
          threatTick: redThreat ? now : current.threatTick,
          message: redThreat ? { type: "zlovichWarning" } : { type: "border" }
        };
      }

      const nextKey = keyOf(next);
      const openedBox = current.boxes.find((box) => keyOf(box) === nextKey);
      let score = current.score;
      let lives = current.lives;
      let message = { type: "moved" };
      let status = current.status;
      let apple = current.apple;
      let boxes = current.boxes;
      let lastReveal = null;
      let sound = null;
      let rewardCoins = 0;
      let rewardWin = false;

      if (openedBox) {
        boxes = current.boxes.filter((box) => box.id !== openedBox.id);
        lastReveal = {
          x: openedBox.x,
          y: openedBox.y,
          content: openedBox.content,
          time: Date.now()
        };

        if (openedBox.content.type === "apple") {
          score += SCORE_STEP;
          rewardCoins += SCORE_STEP;
          message = { type: "boxApple" };
          sound = "boxApple";
        } else {
          lives -= 1;
          message = { type: "hazard", id: openedBox.content.id, name: openedBox.content.name };
          sound = "hazard";
        }
      }

      if (isAppleHit(next, current.apple)) {
        score += SCORE_STEP;
        rewardCoins += SCORE_STEP;
        const blocked = new Set([nextKey, ...boxes.map((box) => keyOf(box))]);
        apple = randomApplePoint(blocked);
        message = { type: "apple" };
        sound = "apple";
      }

      if (score >= VICTORY_SCORE) {
        status = "victory";
        message = { type: "victory" };
        rewardWin = true;
      } else if (lives <= 0) {
        status = "gameover";
        message = { type: "gameover" };
      }

      return {
        ...current,
        player: next,
        apple,
        boxes,
        score,
        lives,
        status,
        message,
        lastReveal,
        lastMoveAt: now,
        wallHits: [],
        redThreat: null,
        sound,
        soundId: sound ? current.soundId + 1 : current.soundId,
        rewardCoins,
        rewardWin,
        rewardId: rewardCoins > 0 || rewardWin ? current.rewardId + 1 : current.rewardId,
        moves: current.moves + 1
      };
    });
  }, [progress.selectedSkin]);

  const movePlayerFromButton = useCallback((direction) => {
    playSfx(audioRef, "button", sfxOn);
    movePlayer(direction);
  }, [movePlayer, sfxOn]);

  const resetGameFromButton = useCallback(() => {
    playSfx(audioRef, "button", sfxOn);
    resetGame();
  }, [resetGame, sfxOn]);

  const togglePause = useCallback(() => {
    playSfx(audioRef, "button", sfxOn);
    setGame((current) => {
      if (current.status === "playing") {
        return { ...current, status: "paused", message: { type: "paused" } };
      }

      if (current.status === "paused") {
        return { ...current, status: "playing", message: { type: "moved" }, lastMoveAt: Date.now() };
      }

      return current;
    });
  }, [sfxOn]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (screen !== "game") {
        return;
      }

      const direction = DIRECTIONS[event.code];

      if (direction) {
        event.preventDefault();
        movePlayer(direction);
      }

      if (event.code === "Space") {
        event.preventDefault();
        resetGame();
      }

      if (event.code === "KeyP") {
        event.preventDefault();
        togglePause();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [movePlayer, resetGame, screen, togglePause]);

  useEffect(() => {
    if (screen !== "game") {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setGame((current) => {
        if (current.status !== "playing") {
          return current;
        }

        const now = Date.now();

        if (progress.selectedSkin === "classicSnake") {
          return current.redThreat ? { ...current, redThreat: null, threatTick: now } : current;
        }

        if (current.redThreat) {
          if (now - current.redThreat.spawnedAt >= ZLOVICH_ESCAPE_MS) {
            return {
              ...current,
              status: "gameover",
              message: { type: "zlovichDeath" },
              sound: "hazard",
              soundId: current.soundId + 1,
              threatTick: now
            };
          }

          return { ...current, threatTick: now };
        }

        if (now - current.lastMoveAt >= IDLE_DANGER_MS) {
          return {
            ...current,
            status: "gameover",
            redThreat: { x: current.player.x, y: current.player.y, spawnedAt: now, reason: "idle" },
            threatTick: now,
            message: { type: "idleDeath" },
            sound: "hazard",
            soundId: current.soundId + 1
          };
        }

        return current;
      });
    }, 250);

    return () => window.clearInterval(timer);
  }, [screen, progress.selectedSkin]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas || screen !== "game") {
      return;
    }

    const ctx = canvas.getContext("2d");

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, BOARD_PIXELS, BOARD_PIXELS);
    ctx.fillStyle = "#171b22";
    ctx.fillRect(0, 0, BOARD_PIXELS, BOARD_PIXELS);

    for (let y = 0; y < GRID_SIZE; y += 1) {
      for (let x = 0; x < GRID_SIZE; x += 1) {
        const px = x * CELL_SIZE;
        const py = y * CELL_SIZE;

        ctx.fillStyle = (x + y) % 2 === 0 ? "#23372c" : "#1b2d26";
        ctx.fillRect(px, py, CELL_SIZE, CELL_SIZE);

        if ((x * 7 + y * 11) % 17 === 0) {
          ctx.fillStyle = "#3c6a42";
          ctx.fillRect(px + 3, py + 3, 3, 2);
        }

        if ((x * 5 + y * 13) % 29 === 0) {
          ctx.fillStyle = "#10211d";
          ctx.fillRect(px + 8, py + 8, 2, 2);
        }
      }
    }

    ctx.fillStyle = "rgba(8, 12, 12, 0.24)";
    ctx.fillRect(0, 0, BOARD_PIXELS, CELL_SIZE);
    ctx.fillRect(0, BOARD_PIXELS - CELL_SIZE, BOARD_PIXELS, CELL_SIZE);
    ctx.fillRect(0, 0, CELL_SIZE, BOARD_PIXELS);
    ctx.fillRect(BOARD_PIXELS - CELL_SIZE, 0, CELL_SIZE, BOARD_PIXELS);

    ctx.strokeStyle = "#3f5e40";
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i += 5) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE + 0.5, 0);
      ctx.lineTo(i * CELL_SIZE + 0.5, BOARD_PIXELS);
      ctx.moveTo(0, i * CELL_SIZE + 0.5);
      ctx.lineTo(BOARD_PIXELS, i * CELL_SIZE + 0.5);
      ctx.stroke();
    }

    game.boxes.forEach((box) => {
      drawPixelBox(ctx, box.x * CELL_SIZE, box.y * CELL_SIZE, CELL_SIZE);
    });

    drawBigPixelApple(ctx, game.apple.x, game.apple.y);

    if (game.lastReveal && Date.now() - game.lastReveal.time < 900) {
      const x = game.lastReveal.x * CELL_SIZE;
      const y = game.lastReveal.y * CELL_SIZE;

      if (game.lastReveal.content.type === "apple") {
        drawBigPixelApple(ctx, game.lastReveal.x, game.lastReveal.y);
      } else {
        drawBigPixelHazard(ctx, game.lastReveal.x, game.lastReveal.y, game.lastReveal.content);
      }
    }

    if (game.redThreat) {
      const redSize = CELL_SIZE * 3;
      const redX = Math.min(
        Math.max(game.redThreat.x * CELL_SIZE - CELL_SIZE, 0),
        BOARD_PIXELS - redSize
      );
      const redY = Math.min(
        Math.max(game.redThreat.y * CELL_SIZE - CELL_SIZE, 0),
        BOARD_PIXELS - redSize
      );

      drawClassicSnake(ctx, redX, redY, redSize, ZLOVICH.color);
    }

    const spiderSize = CELL_SIZE * 3;
    const spiderX = Math.min(
      Math.max(game.player.x * CELL_SIZE - CELL_SIZE, 0),
      BOARD_PIXELS - spiderSize
    );
    const spiderY = Math.min(
      Math.max(game.player.y * CELL_SIZE - CELL_SIZE, 0),
      BOARD_PIXELS - spiderSize
    );

    drawPlayer(ctx, spiderX, spiderY, spiderSize, progress.selectedSkin);

    ctx.strokeStyle = "#d8b45f";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, BOARD_PIXELS - 4, BOARD_PIXELS - 4);
  }, [game, screen, progress.selectedSkin]);

  useEffect(() => {
    if (!game.lastReveal) {
      return undefined;
    }

    const revealTime = game.lastReveal.time;
    const timer = window.setTimeout(() => {
      setGame((current) => {
        if (!current.lastReveal || current.lastReveal.time !== revealTime) {
          return current;
        }

        return { ...current, lastReveal: null };
      });
    }, 900);

    return () => window.clearTimeout(timer);
  }, [game.lastReveal]);

  useEffect(() => {
    if (!game.sound) {
      return;
    }

    playSfx(audioRef, game.sound, sfxOn);
  }, [game.sound, game.soundId, sfxOn]);

  useEffect(() => {
    if (game.rewardCoins <= 0 && !game.rewardWin) {
      return;
    }

    setProgress((current) => {
      const next = {
        ...current,
        coins: current.coins + game.rewardCoins,
        wins: current.wins + (game.rewardWin ? 1 : 0)
      };

      saveProgress(next);
      return next;
    });
  }, [game.rewardCoins, game.rewardWin, game.rewardId]);

  useEffect(() => {
    return () => {
      if (!audioRef.current) {
        return;
      }

      window.clearInterval(audioRef.current.musicTimer);
      audioRef.current.ctx.close();
    };
  }, []);

  if (screen === "menu") {
    return (
      <main className="menu-shell">
        <section className="menu-panel" aria-label="Oyun menyusu">
          <div className="menu-art" aria-hidden="true">
            <div className="menu-spider">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="menu-apple" />
          </div>
          <div className="progress-strip" aria-label="Progress">
            <div>
              <span>{text.coins}</span>
              <strong>{progress.coins}</strong>
            </div>
            <div>
              <span>{text.wins}</span>
              <strong>{progress.wins}</strong>
            </div>
          </div>
          <h1>{text.title}</h1>
          <div className="menu-actions">
            <button type="button" className="play-button" onClick={startGame}>
              {text.play}
            </button>
            <button type="button" className="language-button" onClick={changeLanguage}>
              <span>{text.language}</span>
              <strong>
                {text.langFlag} {text.langName}
              </strong>
            </button>
            <button type="button" className="language-button menu-settings-button" onClick={toggleSettings}>
              <strong>{text.settings}</strong>
            </button>
            <button type="button" className="language-button shop-button" onClick={toggleShop}>
              <strong>{text.shop}</strong>
            </button>
            {settingsOpen && (
              <div className="settings-panel menu-settings-panel">
                <button type="button" className="restart music-toggle" onClick={toggleMusic}>
                  {musicOn ? text.musicOn : text.musicOff}
                </button>
                <button type="button" className="restart sfx-toggle" onClick={toggleSfx}>
                  {sfxOn ? text.sfxOn : text.sfxOff}
                </button>
                <button type="button" className="restart catalog-toggle" onClick={toggleCatalogView}>
                  {catalogView === "effects" ? text.catalogEffects : text.catalogStory}
                </button>
              </div>
            )}
            {shopOpen && (
              <div className="shop-panel">
                {SHOP_ITEMS.map((item) => {
                  const owned = progress.ownedSkins.includes(item.id);
                  const selected = progress.selectedSkin === item.id;
                  const canBuy = progress.coins >= item.cost;

                  return (
                    <div
                      className="shop-item"
                      key={item.id}
                      onMouseEnter={() => setFocusedShopItem(item.id)}
                      onFocus={() => setFocusedShopItem(item.id)}
                    >
                      <div className={`shop-sprite ${item.id}`} aria-hidden="true" />
                      <div>
                        <strong>{item.names[language]}</strong>
                        <span>{owned ? text.owned : `${item.cost} ${text.coins}`}</span>
                        <em>
                          {catalogView === "effects" ? text.effectsTitle : text.storyTitle}:{" "}
                          {catalogView === "effects" ? item.effects[language] : item.shorts[language]}
                        </em>
                      </div>
                      <button
                        type="button"
                        className="restart shop-action"
                        disabled={!owned && !canBuy}
                        onClick={() => buyOrSelectItem(item)}
                      >
                        {selected ? text.selected : owned ? text.select : canBuy ? text.buy : text.notEnough}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          {shopOpen && (
            <aside className="shop-detail-panel" aria-live="polite">
              <span>{catalogView === "effects" ? text.effectsTitle : text.storyTitle}</span>
              <h2>{shopDetail.names[language]}</h2>
              <p>{catalogView === "effects" ? shopDetail.effects[language] : shopDetail.shorts[language]}</p>
              <small>{shopDetail.stories[language]}</small>
            </aside>
          )}
        </section>
      </main>
    );
  }

  return (
    <main className="game-shell">
      <section className="play-area" aria-label="Horumcek pixel oyunu">
        <div className="hud" aria-live="polite">
          <div>
            <span className="hud-label">{text.score}</span>
            <strong>{game.score}/{VICTORY_SCORE}</strong>
          </div>
          <div>
            <span className="hud-label">{text.coins}</span>
            <strong>{progress.coins}</strong>
          </div>
          <div>
            <span className="hud-label">{text.wins}</span>
            <strong>{progress.wins}</strong>
          </div>
          <div>
            <span className="hud-label">{text.lives}</span>
            <strong>{game.lives}</strong>
          </div>
          <div>
            <span className="hud-label">{text.boxes}</span>
            <strong>{game.boxes.length}/{BOX_COUNT}</strong>
          </div>
          <div>
            <span className="hud-label">{text.moves}</span>
            <strong>{game.moves}</strong>
          </div>
        </div>

        <div className="board-wrap">
          <canvas
            ref={canvasRef}
            className="pixel-board"
            width={BOARD_PIXELS}
            height={BOARD_PIXELS}
            aria-label="50 xana eninde ve 50 xana hundurluyunde oyun kvadrati"
          />

          {game.status !== "playing" && (
            <div className="result-panel" role="dialog" aria-modal="true">
              <p>{game.status === "victory" ? "VICTORY" : game.status === "paused" ? text.pause : "GAME OVER"}</p>
              {game.status === "paused" ? (
                <button type="button" onClick={togglePause}>
                  {text.resume}
                </button>
              ) : (
                <button type="button" onClick={resetGameFromButton}>
                  {text.again}
                </button>
              )}
              <button type="button" onClick={openMenu}>
                {text.menu}
              </button>
            </div>
          )}
        </div>

        <div className="controls">
          <p>{gameMessage(game.message, language)}</p>
          <button type="button" className="restart pause-toggle" onClick={togglePause}>
            {game.status === "paused" ? text.resume : text.pause}
          </button>
          <button type="button" className="restart settings-toggle" onClick={toggleSettings}>
            {text.settings}
          </button>
          {settingsOpen && (
            <div className="settings-panel">
              <button type="button" className="restart music-toggle" onClick={toggleMusic}>
                {musicOn ? text.musicOn : text.musicOff}
              </button>
              <button type="button" className="restart sfx-toggle" onClick={toggleSfx}>
                {sfxOn ? text.sfxOn : text.sfxOff}
              </button>
              <button type="button" className="restart catalog-toggle" onClick={toggleCatalogView}>
                {catalogView === "effects" ? text.catalogEffects : text.catalogStory}
              </button>
            </div>
          )}
          <div className="control-grid" aria-label={text.controls}>
            <button type="button" className="up" onClick={() => movePlayerFromButton(DIRECTIONS.ArrowUp)} aria-label={text.up}>
              ↑
            </button>
            <button type="button" className="left" onClick={() => movePlayerFromButton(DIRECTIONS.ArrowLeft)} aria-label={text.left}>
              ←
            </button>
            <button type="button" className="down" onClick={() => movePlayerFromButton(DIRECTIONS.ArrowDown)} aria-label={text.down}>
              ↓
            </button>
            <button type="button" className="right" onClick={() => movePlayerFromButton(DIRECTIONS.ArrowRight)} aria-label={text.right}>
              →
            </button>
          </div>
          <button type="button" className="restart" onClick={resetGameFromButton}>
            {text.restart}
          </button>
          <button type="button" className="restart language-in-game" onClick={changeLanguage}>
            {text.langFlag} {text.langName}
          </button>
          <button type="button" className="restart menu-return" onClick={openMenu}>
            {text.menu}
          </button>
        </div>
      </section>
    </main>
  );
}

export default App;
