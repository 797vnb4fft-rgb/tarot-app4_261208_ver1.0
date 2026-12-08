const openingOverlay = document.querySelector(".opening-overlay");
const openingSkipButton = document.querySelector(".opening-skip");
const appMain = document.querySelector(".welcome");
const bgmToggle = document.querySelector(".bgm-toggle");
const cardImageVersion = "20261206";
const audioPlaybackEnabled = false;
let bgmVolume = 0.3;
const bgmAudio = new Audio("audio/meowracle_bgm.mp3");
bgmAudio.loop = true;
bgmAudio.volume = bgmVolume;
bgmAudio.preload = audioPlaybackEnabled ? "auto" : "none";
let bgmEnabled = audioPlaybackEnabled;
let bgmStarted = false;
let bgmStartPending = false;
let soundEffectsEnabled = audioPlaybackEnabled;
let soundEffectVolume = 0.5;
const soundEffectAudioPool = Array.from({ length: 4 }, (_, index) => {
  const audio = new Audio("audio/tap.mp3");
  audio.preload = audioPlaybackEnabled && index === 0 ? "auto" : "none";
  audio.volume = soundEffectVolume;
  return { audio, stopTimer: 0, playbackId: 0 };
});
let nextSoundEffectAudio = 0;

function getCardImageSource(cardNumber) {
  return `images/card_${String(cardNumber).padStart(2, "0")}.png?v=${cardImageVersion}`;
}

function scheduleSoundEffectStop(voice, playbackId) {
  // The supplied tap track contains later hits, so each button plays only its first short hit.
  voice.stopTimer = window.setTimeout(() => {
    if (voice.playbackId === playbackId) {
      voice.audio.pause();
    }
  }, 200);
}

function playButtonSound() {
  if (!soundEffectsEnabled) {
    return;
  }

  const voice = soundEffectAudioPool[nextSoundEffectAudio];
  nextSoundEffectAudio = (nextSoundEffectAudio + 1) % soundEffectAudioPool.length;
  window.clearTimeout(voice.stopTimer);
  voice.playbackId += 1;
  const playbackId = voice.playbackId;

  try {
    voice.audio.pause();
    voice.audio.currentTime = 0;
    voice.audio.volume = soundEffectVolume;
    const playback = voice.audio.play();
    if (playback && typeof playback.then === "function") {
      playback.then(() => {
        if (voice.playbackId === playbackId) {
          scheduleSoundEffectStop(voice, playbackId);
        }
      }).catch((error) => {
        if (error.name !== "AbortError") {
          console.error("Unable to play the Meowracle button sound.", error);
        }
      });
    } else {
      scheduleSoundEffectStop(voice, playbackId);
    }
  } catch (error) {
    console.error("Unable to play the Meowracle button sound.", error);
  }
}

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }
  const button = event.target.closest("button");
  if (!button || button === bgmToggle) {
    return;
  }
  playButtonSound();
}, true);

function updateBgmToggle() {
  const label = `♫ BGM ${bgmEnabled ? "ON" : "OFF"}`;
  bgmToggle.textContent = label;
  bgmToggle.setAttribute("aria-label", label);
  bgmToggle.setAttribute("aria-pressed", String(bgmEnabled));
}

bgmToggle.disabled = !audioPlaybackEnabled;
updateBgmToggle();

function removeBgmGestureListeners() {
  document.removeEventListener("pointerdown", startBgmFromUserGesture, true);
  document.removeEventListener("keydown", startBgmFromUserGesture, true);
}

function playBgm() {
  if (!bgmEnabled || bgmStartPending || !bgmAudio.paused) {
    return;
  }

  bgmStartPending = true;
  bgmAudio.play().then(() => {
    bgmStarted = true;
    bgmStartPending = false;
    removeBgmGestureListeners();
    if (!bgmEnabled) {
      bgmAudio.pause();
    }
  }).catch((error) => {
    bgmStartPending = false;
    if (error.name !== "AbortError") {
      console.error("Unable to start the Meowracle background music.", error);
    }
  });
}

function startBgmFromUserGesture() {
  if (!bgmEnabled || bgmStarted) {
    return;
  }
  playBgm();
}

if (audioPlaybackEnabled) {
  document.addEventListener("pointerdown", startBgmFromUserGesture, true);
  document.addEventListener("keydown", startBgmFromUserGesture, true);
}
bgmToggle.addEventListener("click", () => {
  if (!audioPlaybackEnabled) {
    return;
  }

  bgmEnabled = !bgmEnabled;
  updateBgmToggle();

  if (bgmEnabled) {
    playBgm();
  } else {
    bgmAudio.pause();
  }
});

let openingFinished = false;
let openingTimer;
let openingCleanupTimer;

function finishOpening() {
  if (openingFinished) {
    return;
  }
  openingFinished = true;
  window.clearTimeout(openingTimer);
  openingOverlay.classList.add("opening-overlay--closing");
  openingCleanupTimer = window.setTimeout(() => {
    openingOverlay.removeEventListener("click", finishOpening);
    openingSkipButton.removeEventListener("click", finishOpening);
    document.removeEventListener("keydown", handleOpeningKeydown);
    openingOverlay.remove();
    appMain.inert = false;
    window.clearTimeout(openingCleanupTimer);
  }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 180 : 550);
}

function handleOpeningKeydown(event) {
  if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    finishOpening();
  }
}

openingOverlay.addEventListener("click", finishOpening);
openingSkipButton.addEventListener("click", finishOpening);
document.addEventListener("keydown", handleOpeningKeydown);
openingOverlay.focus({ preventScroll: true });
const openingReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;
openingTimer = window.setTimeout(
  finishOpening,
  openingReducedMotion ? 500 : 6100
);

const spreadChoices = [...document.querySelectorAll(".spread-choice")];
const spreadSelectionMessage = document.querySelector(".spread-selection-message");
const screens = {
  mode: document.querySelector(".mode-screen"),
  celticIntro: document.querySelector(".celtic-intro-screen"),
  spread: document.querySelector(".spread-screen"),
  oneSetup: document.querySelector(".one-setup-screen"),
  deck: document.querySelector(".deck-screen"),
  celticLayout: document.querySelector(".celtic-layout-screen"),
  result: document.querySelector(".result-screen"),
  oneResult: document.querySelector(".one-result-screen"),
  library: document.querySelector(".library-screen"),
  libraryDetail: document.querySelector(".library-detail-screen"),
};
const appTitle = document.querySelector(".app-title");
const oneOracleQuestionInput = document.querySelector("#one-oracle-question");
const oneOracleQuestionResult = document.querySelector(".one-result-question");
const oneOracleResultCard = document.querySelector(".one-result-card");
const oneOracleStartButton = document.querySelector(".one-start-button");
const oneOracleDrawButton = document.querySelector(".one-draw-button");
const oneOracleResetButton = document.querySelector(".one-reset-button");
const oneOracleOption = document.querySelector(".one-oracle-option");
const threeCardOption = document.querySelector(".three-card-option");
const celticCrossOption = document.querySelector(".celtic-cross-option");
const cardListOption = document.querySelector(".card-list-option");
const celticIntroPositions = document.querySelector(".celtic-intro-positions");
const celticPositionLegend = document.querySelector(".celtic-position-legend");
const celticCrossBoard = document.querySelector(".celtic-cross-board");
const celticDeckStack = document.querySelector(".celtic-deck-stack");
const celticStartButton = document.querySelector(".celtic-start-button");
const celticIntroMenuButton = document.querySelector(".celtic-intro-menu-button");
const celticDealButton = document.querySelector(".celtic-deal-button");
const celticOpenButton = document.querySelector(".celtic-open-button");
const celticLayoutMenuButton = document.querySelector(".celtic-layout-menu-button");
const celticShareActions = document.querySelector(".celtic-share-actions");
const celticLayoutInstructions = document.querySelector(
  ".celtic-layout-instructions"
);
const celticCardDialog = document.querySelector(".celtic-card-dialog");
const celticDetailPreviousButton = document.querySelector(
  ".celtic-detail-previous"
);
const celticDetailListButton = document.querySelector(".celtic-detail-list");
const celticDetailNextButton = document.querySelector(".celtic-detail-next");
const celticDetailImage = document.querySelector(".celtic-detail-image");
const celticDetailPosition = document.querySelector(".celtic-detail-position");
const celticDetailName = document.querySelector(".celtic-detail-name");
const celticDetailOrientation = document.querySelector(".celtic-detail-orientation");
const celticDetailMeaning = document.querySelector(".celtic-detail-meaning");
const celticDetailPositionMeaning = document.querySelector(
  ".celtic-detail-position-meaning"
);
const celticDetailInterpretation = document.querySelector(
  ".celtic-detail-interpretation"
);
const libraryGrid = document.querySelector(".library-grid");
const libraryDetailContent = document.querySelector(".library-detail-content");
const libraryDetailHeading = document.querySelector(".library-detail-heading");
const libraryMenuButton = document.querySelector(".library-menu-button");
const libraryListButton = document.querySelector(".library-list-button");
const libraryPreviousButton = document.querySelector(".library-previous-button");
const libraryNextButton = document.querySelector(".library-next-button");
const menuMessage = document.querySelector(".menu-message");
const modeBackButton = document.querySelector(".mode-back-button");
const oneModeBackButton = document.querySelector(".one-mode-back-button");
const deckGrid = document.querySelector(".deck-grid");
const deckActionButton = document.querySelector(".deck-action-button");
const showResultButton = document.querySelector(".show-result-button");
const selectionCount = document.querySelector(".selection-count");
const resultCards = document.querySelector(".result-screen .cards");
const resultTitle = document.querySelector(".result-title");
const screenInstructions = document.querySelector(".deck-screen .screen-instructions");
const resetButton = document.querySelector(".reset-button");
const backButton = document.querySelector(".back-button");
const shareStatus = document.querySelector(".share-status");
let pendingCards = [];
let shuffledCardNumbers = [];
let selectedCardNumbers = [];
let selectedSpreadKey = "";
let currentMode = "three";
let oneOracleQuestion = "";
let oneOracleCardResult = null;
let preparedShareImage = null;
let shareStatusTimer;
let hasShuffled = false;
let isSelectingCards = false;
let isShuffling = false;
let celticDrawnCards = [];
let activeCelticCardIndex = -1;
let celticPositionSlots = new Map();
let celticCardsRevealed = false;
let isCelticDealing = false;
let isCelticRevealing = false;
const cardNumbers = Array.from({ length: 22 }, (_, index) =>
  String(index).padStart(2, "0")
);
const celticPositions = [
  { number: 1, label: "現在の状況", description: "今のあなたを取り巻く状況や、中心となるテーマ。" },
  { number: 2, label: "障害・課題", description: "現在の流れを妨げているものや、向き合う課題。" },
  { number: 3, label: "顕在意識", description: "自分で意識している願いや考え、目標。" },
  { number: 4, label: "潜在意識", description: "心の奥にある本音や、まだ気づいていない動機。" },
  { number: 5, label: "過去", description: "現在に影響を与えている過去の出来事や流れ。" },
  { number: 6, label: "近い未来", description: "これから訪れる近い未来の動き。" },
  { number: 7, label: "今後の変化", description: "これからの自分自身の変化や、向き合い方。" },
  { number: 8, label: "周囲の環境", description: "周囲の人や環境から受ける影響。" },
  { number: 9, label: "願望・恐れ", description: "心の中にある願いや、不安・恐れ。" },
  { number: 10, label: "最終結果", description: "今の流れを進んだ先に見えてくる結果や方向性。" },
];
const readingSpreads = {
  pastPresentFuture: [
    {
      label: "過去",
      context: (meaning) => `過去の出来事や経験には「${meaning}」が表れていたようです。`,
    },
    {
      label: "現在",
      context: (meaning) => `今の状況では「${meaning}」が大切なテーマです。`,
    },
    {
      label: "未来",
      context: (meaning) => `これからは「${meaning}」を意識するとよいでしょう。`,
    },
  ],
  situationProblemAdvice: [
    {
      label: "状況",
      context: (meaning) => `現在の状況には「${meaning}」が表れています。`,
    },
    {
      label: "問題",
      context: (meaning) => `向き合う課題として「${meaning}」が示されています。`,
    },
    {
      label: "アドバイス",
      context: (meaning) => `行動のヒントは「${meaning}」です。`,
    },
  ],
  youOtherRelationship: [
    {
      label: "あなた",
      context: (meaning) => `あなたの気持ちや姿勢には「${meaning}」が表れています。`,
    },
    {
      label: "相手",
      context: (meaning) => `相手の様子には「${meaning}」が表れているようです。`,
    },
    {
      label: "関係性",
      context: (meaning) => `二人の関係では「${meaning}」がテーマになっています。`,
    },
  ],
  morningNoonNight: [
    {
      label: "朝",
      context: (meaning) => `朝は「${meaning}」を意識して始めてみましょう。`,
    },
    {
      label: "昼",
      context: (meaning) => `昼は「${meaning}」が行動のヒントになりそうです。`,
    },
    {
      label: "夜",
      context: (meaning) => `夜は「${meaning}」を振り返り、ゆっくり過ごしましょう。`,
    },
  ],
  choiceAChoiceBAdvice: [
    {
      label: "選択肢A",
      context: (meaning) => `Aを選ぶ場合は「${meaning}」がポイントになりそうです。`,
    },
    {
      label: "選択肢B",
      context: (meaning) => `Bを選ぶ場合は「${meaning}」がポイントになりそうです。`,
    },
    {
      label: "アドバイス",
      context: (meaning) => `選択を考えるときは「${meaning}」を参考にしてみましょう。`,
    },
  ],
  pastPresentOneMonth: [
    {
      label: "過去",
      context: (meaning) => `これまでの経験には「${meaning}」が表れていたようです。`,
    },
    {
      label: "現在",
      context: (meaning) => `今は「${meaning}」が大切なテーマです。`,
    },
    {
      label: "1ヶ月後",
      context: (meaning) => `1ヶ月後に向けて「${meaning}」を意識するとよいでしょう。`,
    },
  ],
};
const cardReadings = [
  ["愚者", "新しい一歩、自由な発想、未知への期待。", "準備不足、無計画、軽率な行動への注意。"],
  ["魔術師", "才能の発揮、始まり、考えを形にする力。", "自信のなさ、準備不足、力を活かせない状態。"],
  ["女教皇", "直感、知性、静かに見極めること。", "考えすぎ、秘密、感情を抑え込みすぎること。"],
  ["女帝", "豊かさ、実り、愛情や創造性が育つこと。", "過保護、依存、満たされなさ。"],
  ["皇帝", "責任感、安定、計画を実行する力。", "頑固さ、支配的な態度、基盤の不安定さ。"],
  ["教皇", "助言、信頼できる学び、伝統や協力。", "形式へのこだわり、視野の狭さ、助言への反発。"],
  ["恋人", "心が通じる選択、調和、価値観の一致。", "迷い、すれ違い、選択への不誠実さ。"],
  ["戦車", "強い意志、前進、困難を乗り越える力。", "焦り、空回り、進む方向を見失うこと。"],
  ["力", "思いやり、自制心、穏やかな粘り強さ。", "自信の揺らぎ、感情的になること、無理のしすぎ。"],
  ["隠者", "内省、探求、ひとりで答えを見つける時間。", "孤立、閉じこもり、考えが堂々巡りすること。"],
  ["運命の輪", "転機、好機、物事が動き出すこと。", "タイミングのずれ、停滞、変化への抵抗。"],
  ["正義", "公平な判断、誠実さ、行動に見合う結果。", "偏った判断、不公平、責任から目をそらすこと。"],
  ["吊るされた男", "視点を変えること、忍耐、意味のある待ち時間。", "報われない我慢、行き詰まり、視野の狭さ。"],
  ["死神", "ひと区切り、手放すこと、新しい段階への移行。", "変化への執着、終わりを受け入れられないこと。"],
  ["節制", "調和、適度なバランス、異なるものを活かすこと。", "不均衡、極端さ、ペースの乱れ。"],
  ["悪魔", "欲望や執着に気づくこと、誘惑との向き合い。", "束縛から離れる兆し、悪習慣を断つこと。"],
  ["塔", "思い込みが崩れ、本質に気づく急な変化。", "変化の先延ばし、不安定さを見ないふりすること。"],
  ["星", "希望、癒やし、未来への素直な期待。", "自信の低下、希望を見失うこと、理想との距離。"],
  ["月", "揺れる気持ち、想像力、見えないものへの注意。", "不安が晴れる兆し、事実が見えてくること。"],
  ["太陽", "喜び、成功、素直さ、明るい見通し。", "自信過剰、期待外れ、喜びを感じにくい状態。"],
  ["審判", "再出発、気づき、過去を活かす機会。", "決断の先延ばし、過去へのこだわり、迷い。"],
  ["世界", "完成、達成、努力が実を結ぶこと。", "あと一歩の未完了、区切りをつけられないこと。"],
];
const tarotLibrary = [
  {
    english: "THE FOOL",
    japanese: "愚者",
    story: "「この先には、どんな景色が待っているんだろう？」\n\n赤いスカーフをなびかせ、小さな荷物を背負った猫は崖の先へ踏み出した。何も知らないからこそ、どんな未来も選べるのだ。",
  },
  {
    english: "THE MAGICIAN",
    japanese: "魔術師",
    story: "不思議な帽子をかぶった魔法使いは、猫の前に道具を並べた。「魔法は君の中にもあるよ」。猫は、自分の手で未来を変えられることを知った。",
  },
  {
    english: "THE HIGH PRIESTESS",
    japanese: "女教皇",
    story: "青い衣装の賢い猫は、月明かりの中で静かに微笑んだ。「すべての答えを急ぐ必要はありません」。猫は心の奥にある小さな声に耳を澄ませた。",
  },
  {
    english: "THE EMPRESS",
    japanese: "女帝",
    story: "花々に囲まれた女王猫は、優しく旅人を迎え入れた。豊かな庭園で過ごすうちに、猫は愛すること、愛されることの温かさを知った。",
  },
  {
    english: "THE EMPEROR",
    japanese: "皇帝",
    story: "立派な王座に座る皇帝猫は、堂々と前を見つめていた。「大切なものを守るには、強い意志が必要だ」。猫は責任を持つことの意味を学んだ。",
  },
  {
    english: "THE HIEROPHANT",
    japanese: "教皇",
    story: "赤い衣装の賢者は、古くから伝わる知恵を猫に語った。受け継がれてきた教えに触れ、猫は自分の知らない世界がまだ広がっていることを知った。",
  },
  {
    english: "THE LOVERS",
    japanese: "恋人",
    story: "ハートに包まれた二匹の猫は、幸せそうに寄り添っていた。大切な誰かと心を通わせることで、猫はひとりでは見えない景色があると気づいた。",
  },
  {
    english: "THE CHARIOT",
    japanese: "戦車",
    story: "星空の下、猫は勇ましく前を見据えた。「もう迷わない」。二つの力をひとつにして進むことを覚え、猫は自分の道を切り開き始めた。",
  },
  {
    english: "STRENGTH",
    japanese: "力",
    story: "小さな猫は、大きなライオンのそばに静かに寄り添った。恐れず、争わず、優しさで向き合うこと。それが本当の強さなのだと知った。",
  },
  {
    english: "THE HERMIT",
    japanese: "隠者",
    story: "ランタンを手にした猫は、静かな夜の森を歩いていた。遠くを照らす光を頼りに、猫は自分の心と向き合う時間の大切さを知った。",
  },
  {
    english: "WHEEL OF FORTUNE",
    japanese: "運命の輪",
    story: "空に浮かぶ大きな輪が、ゆっくりと回り始めた。幸運も困難も巡り続けるもの。猫は変化を恐れず、運命の流れに身を委ねた。",
  },
  {
    english: "JUSTICE",
    japanese: "正義",
    story: "王座に座る猫は、まっすぐな眼差しで猫を見つめた。何が正しいのかを自分の心に問いかけ、猫は選択に責任を持つことを覚えた。",
  },
  {
    english: "THE HANGED MAN",
    japanese: "吊るされた男",
    story: "逆さまになった猫は、いつもと違う景色を眺めていた。進めない時間にも意味がある。猫は立ち止まることで、新しい見方を手に入れた。",
  },
  {
    english: "DEATH",
    japanese: "死神",
    story: "骸骨の馬に寄り添う死神の姿を見て、猫は旅の終わりを思った。けれど、終わりはすべての終わりではない。手放すことで、新しい一歩が始まるのだ。",
  },
  {
    english: "TEMPERANCE",
    japanese: "節制",
    story: "天使のような猫は、二つの器の間で静かに水を注いでいた。違うものを調和させる姿に、猫は焦らず自分らしい歩幅で進む大切さを学んだ。",
  },
  {
    english: "THE DEVIL",
    japanese: "悪魔",
    story: "炎のような光の中で、黒い猫が不思議な笑みを浮かべた。魅力的な誘惑に心を奪われそうになったが、自由への鍵は自分の中にあると気づいた。",
  },
  {
    english: "THE TOWER",
    japanese: "塔",
    story: "夜空を切り裂く雷が、高い塔を打ち砕いた。積み上げてきたものが崩れ、猫は立ち尽くす。それでも瓦礫の向こうには、新しい空が広がっていた。",
  },
  {
    english: "THE STAR",
    japanese: "星",
    story: "満天の星空の下、猫は静かに夜空を見上げた。遠くで輝く小さな光に希望を見つけ、猫はもう一度、未来を信じてみようと思った。",
  },
  {
    english: "THE MOON",
    japanese: "月",
    story: "大きな月が森を照らし、見慣れた景色を不思議に変えていた。不安や迷いの中を歩きながら、猫は自分の心に潜む影と向き合った。",
  },
  {
    english: "THE SUN",
    japanese: "太陽",
    story: "眩しい太陽と咲き誇る花々に囲まれ、猫は仲間たちと笑い合った。旅の途中にある何気ない幸せこそ、かけがえのない宝物だった。",
  },
  {
    english: "JUDGEMENT",
    japanese: "審判",
    story: "天から響く呼び声に、猫はこれまでの旅を振り返った。出会いも別れもすべてを胸に刻み、猫は新しい自分として立ち上がった。",
  },
  {
    english: "THE WORLD",
    japanese: "世界",
    story: "仲間たちに見守られ、猫はついに広い世界を見渡した。長い旅で手に入れたものは、宝物だけではない。世界を知った猫の冒険は、まだ終わらない。",
  },
];
let selectedLibraryCardIndex = 0;

const screenTitles = {
  mode: "MEOWRACLE",
  celticIntro: "CELTIC CROSS",
  celticLayout: "CELTIC CROSS",
  oneSetup: "ONE ORACLE",
  spread: "THREE CARD SPREAD",
  deck: () =>
    currentMode === "one"
      ? "ONE ORACLE"
      : currentMode === "celtic"
        ? "CELTIC CROSS"
        : "THREE CARD SPREAD",
  celticLayout: "CELTIC CROSS",
  result: "THREE CARD SPREAD",
  oneResult: "ONE ORACLE",
  library: "MAJOR ARCANA COLLECTION",
  libraryDetail: "MAJOR ARCANA COLLECTION",
};

function showScreen(screenName, { resetScroll = true } = {}) {
  Object.entries(screens).forEach(([name, screen]) => {
    screen.hidden = name !== screenName;
    if (name === screenName && resetScroll) {
      screen.scrollTop = 0;
    }
  });
  const title = screenTitles[screenName];
  appTitle.textContent = typeof title === "function" ? title() : title;
  appTitle.classList.toggle("app-title--menu", screenName === "mode");
  appTitle.classList.toggle("app-title--screen", screenName !== "mode");
  if (screenName === "deck") {
    backButton.textContent =
      currentMode === "celtic"
        ? "ケルト十字の説明に戻る"
        : "占い方を選ぶ画面に戻る";
  }
  if (screenName === "mode") {
    menuMessage.hidden = true;
    menuMessage.textContent = "";
  }
}

function buildCardLibrary() {
  const cards = tarotLibrary.map((card, index) => {
    const item = document.createElement("div");
    item.className = "library-card-item";
    item.setAttribute("role", "listitem");

    const button = document.createElement("button");
    button.className = "library-card";
    button.type = "button";
    button.dataset.cardIndex = String(index);
    button.setAttribute(
      "aria-label",
      `${index}番、${card.japanese}`
    );

    const number = document.createElement("span");
    number.className = "library-card-number";
    number.textContent = String(index);

    const image = document.createElement("img");
    image.src = getCardImageSource(index);
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";

    const japaneseName = document.createElement("span");
    japaneseName.className = "library-card-japanese";
    japaneseName.textContent = card.japanese;

    button.append(number, image, japaneseName);
    item.append(button);
    button.addEventListener("click", () => {
      selectedLibraryCardIndex = index;
      renderLibraryDetail();
      showScreen("libraryDetail");
      libraryDetailHeading.focus({ preventScroll: true });
    });
    return item;
  });
  libraryGrid.replaceChildren(...cards);
}

function renderLibraryDetail() {
  const card = tarotLibrary[selectedLibraryCardIndex];
  const image = document.createElement("img");
  image.className = "library-detail-image";
  image.src = getCardImageSource(selectedLibraryCardIndex);
  image.alt = `${card.english}、${card.japanese}`;
  image.decoding = "async";

  const number = document.createElement("p");
  number.className = "library-detail-number";
  number.textContent = `CARD ${selectedLibraryCardIndex}`;

  const englishName = document.createElement("h3");
  englishName.className = "library-detail-english";
  englishName.textContent = card.english;

  const japaneseName = document.createElement("p");
  japaneseName.className = "library-detail-japanese";
  japaneseName.textContent = card.japanese;

  const flavor = document.createElement("p");
  flavor.className = "library-flavor-text";
  flavor.textContent = card.story;

  const figure = document.createElement("figure");
  figure.className = "library-detail-figure";
  figure.append(image);

  const text = document.createElement("div");
  text.className = "library-detail-text";
  text.append(number, englishName, japaneseName);
  libraryDetailContent.replaceChildren(figure, text, flavor);
  libraryPreviousButton.disabled = selectedLibraryCardIndex === 0;
  libraryNextButton.disabled = selectedLibraryCardIndex === tarotLibrary.length - 1;
}

function moveLibraryCard(offset) {
  const nextIndex = selectedLibraryCardIndex + offset;
  if (nextIndex < 0 || nextIndex >= tarotLibrary.length) {
    return;
  }
  selectedLibraryCardIndex = nextIndex;
  renderLibraryDetail();
  screens.libraryDetail.scrollTop = 0;
}

function buildCelticGuide() {
  const introItems = [];
  const legendItems = [];
  const slots = new Map();
  celticCrossBoard.replaceChildren(celticDeckStack);

  celticPositions.forEach((position) => {
    const introItem = document.createElement("li");
    introItem.textContent = `${position.number}. ${position.label}`;
    introItems.push(introItem);

    const legendItem = document.createElement("li");
    legendItem.textContent = `${position.number}. ${position.label}`;
    legendItems.push(legendItem);

    const slot = document.createElement("div");
    slot.className = `celtic-cross-slot celtic-cross-slot--${position.number}`;
    slot.setAttribute("aria-label", `位置${position.number}：${position.label}`);
    const marker = document.createElement("span");
    marker.className = "celtic-position-marker";
    marker.textContent = String(position.number);
    slot.append(marker);
    celticCrossBoard.append(slot);
    slots.set(position.number, slot);
  });

  celticIntroPositions.replaceChildren(...introItems);
  celticPositionLegend.replaceChildren(...legendItems);
  celticPositionSlots = slots;
}

function resetCelticReading() {
  celticDrawnCards = [];
  activeCelticCardIndex = -1;
  celticCardsRevealed = false;
  celticShareActions.hidden = true;
  invalidatePreparedShareImage();
  isCelticDealing = false;
  isCelticRevealing = false;
  screens.celticLayout.classList.remove(
    "celtic-layout-screen--transitioning",
    "celtic-layout-screen--revealing"
  );
  celticDeckStack.style.removeProperty("transform");
  celticDeckStack.style.removeProperty("transform-origin");
  celticDeckStack.style.removeProperty("transition");
  celticDeckStack.replaceChildren();
  celticPositionSlots.forEach((slot) => {
    slot.querySelector(".deck-card")?.remove();
    slot.classList.remove("celtic-cross-slot--dealt");
  });
  celticDealButton.hidden = false;
  celticDealButton.disabled = false;
  celticOpenButton.hidden = true;
  celticOpenButton.disabled = false;
  celticLayoutMenuButton.disabled = false;
}

function waitForCelticAnimation(duration) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, duration);
  });
}

function showCelticCardDetails(card) {
  const cardIndex = celticDrawnCards.indexOf(card);
  if (cardIndex < 0) {
    throw new Error("表示するケルト十字カードが見つかりません。");
  }
  activeCelticCardIndex = cardIndex;
  const position = card.position;
  const libraryCard = tarotLibrary[Number(card.cardNumber)];
  celticDetailImage.src = getCardImageSource(card.cardNumber);
  celticDetailImage.alt = `${card.name}${card.isReversed ? "（逆位置）" : "（正位置）"}`;
  celticDetailImage.classList.toggle(
    "celtic-detail-image--reversed",
    card.isReversed
  );
  celticDetailPosition.textContent = `位置${position.number}：${position.label}`;
  celticDetailName.textContent = `${libraryCard.english} / ${libraryCard.japanese}`;
  celticDetailOrientation.textContent = card.isReversed ? "逆位置" : "正位置";
  celticDetailMeaning.textContent = card.meaning;
  celticDetailPositionMeaning.textContent = position.description;
  celticDetailInterpretation.textContent =
    `「${card.meaning}」というテーマが「${position.label}」に現れています。` +
    "今の状況と照らし合わせ、どのような気づきにつながるか考えてみましょう。";
  celticDetailPreviousButton.disabled = cardIndex === 0;
  celticDetailNextButton.disabled = cardIndex === celticDrawnCards.length - 1;
  if (!celticCardDialog.open) {
    celticCardDialog.showModal();
  }
}

async function dealCelticCards() {
  if (!hasShuffled || isCelticDealing || celticCardsRevealed) {
    return;
  }

  const deckCards = new Map(
    [...celticDeckStack.querySelectorAll(".deck-card")].map((card) => [
      card.dataset.cardNumber,
      card,
    ])
  );
  const drawnNumbers = shuffle(shuffledCardNumbers).slice(0, celticPositions.length);
  if (drawnNumbers.length !== celticPositions.length || deckCards.size !== cardNumbers.length) {
    throw new Error("ケルト十字のカード束が不完全なため、カードを配置できません。");
  }

  isCelticDealing = true;
  celticDealButton.disabled = true;
  celticLayoutMenuButton.disabled = true;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  celticDrawnCards = drawnNumbers.map((cardNumber, index) => {
    const position = celticPositions[index];
    const card = deckCards.get(cardNumber);
    if (!card) {
      throw new Error(`カード ${cardNumber} がカード束に見つかりません。`);
    }

    const source = card.getBoundingClientRect();
    const slot = celticPositionSlots.get(position.number);
    const frontImage = card.querySelector(".deck-card-face--front");
    const [name, uprightMeaning, reversedMeaning] =
      cardReadings[Number(cardNumber)];
    const isReversed = randomUnit() >= 0.5;

    card.classList.remove(
      "deck-card--selectable",
      "deck-card--selected",
      "deck-card--shuffling",
      "deck-card--gathering"
    );
    card.classList.add("deck-card--back", "celtic-cross-card");
    card.disabled = true;
    card.setAttribute(
      "aria-label",
      `位置${position.number}「${position.label}」のカード（裏向き）`
    );
    card.style.removeProperty("width");
    card.style.removeProperty("height");
    card.style.removeProperty("left");
    card.style.removeProperty("top");
    card.style.removeProperty("z-index");
    card.style.removeProperty("--card-angle");
    card.style.removeProperty("transform");
    frontImage.classList.toggle("deck-card-face--reversed", isReversed);
    slot.append(card);
    slot.classList.add("celtic-cross-slot--dealt");

    const target = slot.getBoundingClientRect();
    const screenX = source.left + source.width / 2 - (target.left + target.width / 2);
    const screenY = source.top + source.height / 2 - (target.top + target.height / 2);
    const angle = position.number === 2 ? -Math.PI / 2 : 0;
    const offsetX = screenX * Math.cos(angle) - screenY * Math.sin(angle);
    const offsetY = screenX * Math.sin(angle) + screenY * Math.cos(angle);
    card.style.setProperty("--deal-x", `${offsetX}px`);
    card.style.setProperty("--deal-y", `${offsetY}px`);
    card.style.setProperty(
      "--deal-delay",
      reducedMotion ? "0ms" : `${index * 230}ms`
    );
    card.classList.add("celtic-card-dealing");
    card.addEventListener("click", () => {
      if (celticCardsRevealed) {
        showCelticCardDetails(celticDrawnCards[index]);
      }
    });

    return {
      cardNumber,
      name,
      position,
      isReversed,
      meaning: isReversed ? reversedMeaning : uprightMeaning,
      card,
    };
  });

  await waitForCelticAnimation(
    reducedMotion ? 0 : (celticPositions.length - 1) * 230 + 760
  );
  celticDrawnCards.forEach(({ card }) => {
    card.classList.remove("celtic-card-dealing");
    card.style.removeProperty("--deal-x");
    card.style.removeProperty("--deal-y");
    card.style.removeProperty("--deal-delay");
  });
  isCelticDealing = false;
  celticDealButton.hidden = true;
  celticOpenButton.hidden = false;
  celticOpenButton.focus({ preventScroll: true });
  celticLayoutMenuButton.disabled = false;
}

async function revealCelticCards() {
  if (
    isCelticRevealing ||
    celticDrawnCards.length !== celticPositions.length ||
    celticCardsRevealed
  ) {
    return;
  }

  isCelticRevealing = true;
  celticOpenButton.disabled = true;
  celticLayoutMenuButton.disabled = true;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  for (const card of celticDrawnCards) {
    card.card.classList.remove("deck-card--back");
    card.card.setAttribute(
      "aria-label",
      `位置${card.position.number}「${card.position.label}」：${card.name}、${card.isReversed ? "逆位置" : "正位置"}`
    );
    await waitForCelticAnimation(reducedMotion ? 0 : 520);
  }

  celticCardsRevealed = true;
  isCelticRevealing = false;
  celticDrawnCards.forEach(({ card }) => {
    card.disabled = false;
  });
  celticOpenButton.hidden = true;
  celticOpenButton.disabled = false;
  celticLayoutMenuButton.disabled = false;
  celticLayoutInstructions.textContent =
    "カードをタップすると、カードの意味と位置の解説を確認できます。";
  celticShareActions.hidden = false;
  prepareShareImage("celtic");
}

function randomUnit() {
  const values = new Uint32Array(1);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(values);
    return values[0] / 0x100000000;
  }
  return Math.random();
}

function randomIndex(length) {
  if (!globalThis.crypto?.getRandomValues) {
    return Math.floor(Math.random() * length);
  }

  const range = 0x100000000;
  const limit = range - (range % length);
  const values = new Uint32Array(1);
  do {
    globalThis.crypto.getRandomValues(values);
  } while (values[0] >= limit);
  return values[0] % length;
}

function shuffle(items) {
  const shuffledItems = [...items];
  for (let index = shuffledItems.length - 1; index > 0; index -= 1) {
    const swapIndex = randomIndex(index + 1);
    [shuffledItems[index], shuffledItems[swapIndex]] = [
      shuffledItems[swapIndex],
      shuffledItems[index],
    ];
  }
  return shuffledItems;
}

async function gatherDeckCardsToCenter(deckCards) {
  const gridRect = deckGrid.getBoundingClientRect();
  const orbitSize = Math.min(deckGrid.clientWidth, deckGrid.clientHeight);
  const cardWidth = Math.max(42, Math.min(180, orbitSize * 0.2));
  const cardHeight = cardWidth * 1.5;
  const sourcePositions = deckCards.map((card) => card.getBoundingClientRect());
  const targetPositions = deckCards.map((_, index) => ({
    x: (deckGrid.clientWidth - cardWidth) / 2 + index * 0.25,
    y: (deckGrid.clientHeight - cardHeight) / 2 + index * 0.25,
  }));

  deckGrid.classList.add("deck-grid--gathering");
  deckCards.forEach((card, index) => {
    const source = sourcePositions[index];
    const target = targetPositions[index];
    const left = source.left - gridRect.left;
    const top = source.top - gridRect.top;
    card.style.width = `${cardWidth}px`;
    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
    card.style.zIndex = String(index + 1);
    card.style.setProperty("--collect-x", `${target.x - left}px`);
    card.style.setProperty("--collect-y", `${target.y - top}px`);
    card.classList.add("deck-card--collecting");
  });
  deckCards[0].offsetWidth;
  await new Promise((resolve) => {
    window.setTimeout(resolve, 850);
  });

  deckCards.forEach((card, index) => {
    const target = targetPositions[index];
    card.style.transition = "none";
    card.style.left = `${target.x}px`;
    card.style.top = `${target.y}px`;
    card.classList.remove("deck-card--collecting");
    card.style.removeProperty("--collect-x");
    card.style.removeProperty("--collect-y");
    card.offsetWidth;
    card.style.removeProperty("transition");
  });
}

async function transitionCelticDeckToLayout(deckCards, reducedMotion) {
  const gridRect = deckGrid.getBoundingClientRect();
  const sourcePositions = deckCards.map((card) => card.getBoundingClientRect());

  deckCards.forEach((card) => {
    card.classList.remove("deck-card--shuffling");
  });
  deckGrid.classList.add("deck-grid--scattered");
  deckGrid.replaceChildren(...deckCards);
  deckCards.forEach((card, index) => {
    const source = sourcePositions[index];
    card.style.left = `${source.left - gridRect.left}px`;
    card.style.top = `${source.top - gridRect.top}px`;
  });

  await gatherDeckCardsToCenter(deckCards);
  const sourceCard = deckCards[deckCards.length - 1];
  const sourceBounds = sourceCard.getBoundingClientRect();
  const sourceCardWidth = sourceCard.offsetWidth;
  const sourceCenterX = sourceBounds.left + sourceBounds.width / 2;
  const sourceCenterY = sourceBounds.top + sourceBounds.height / 2;

  deckCards.forEach((card, index) => {
    card.classList.remove(
      "deck-card--selectable",
      "deck-card--selected",
      "deck-card--gathering",
      "deck-card--collecting",
      "deck-card--spreading"
    );
    card.classList.add("deck-card--back");
    card.disabled = true;
    for (const property of [
      "width",
      "height",
      "left",
      "top",
      "z-index",
      "--card-angle",
      "--card-z",
      "--collect-x",
      "--collect-y",
    ]) {
      card.style.removeProperty(property);
    }
    for (let waypoint = 1; waypoint <= 5; waypoint += 1) {
      card.style.removeProperty(`--mix-x-${waypoint}`);
      card.style.removeProperty(`--mix-y-${waypoint}`);
      card.style.removeProperty(`--mix-angle-${waypoint}`);
      card.style.removeProperty(`--mix-z-${waypoint}`);
    }
    card.style.left = `${index * 0.3}px`;
    card.style.top = `${index * 0.3}px`;
    card.style.zIndex = String(index + 1);
  });

  celticDeckStack.replaceChildren(...deckCards);
  deckGrid.replaceChildren();
  deckGrid.classList.remove("deck-grid--scattered", "deck-grid--gathering");
  screens.celticLayout.classList.add("celtic-layout-screen--transitioning");
  showScreen("celticLayout");

  const targetBounds = celticDeckStack.getBoundingClientRect();
  const targetCenterX = targetBounds.left + targetBounds.width / 2;
  const targetCenterY = targetBounds.top + targetBounds.height / 2;
  const scale = sourceCardWidth / targetBounds.width;
  celticDeckStack.style.transformOrigin = "center";
  celticDeckStack.style.transition = "none";
  celticDeckStack.style.transform =
    `translate(${sourceCenterX - targetCenterX}px, ${sourceCenterY - targetCenterY}px) scale(${scale})`;
  celticDeckStack.offsetWidth;

  if (!reducedMotion) {
    await new Promise((resolve) => {
      window.requestAnimationFrame(resolve);
    });
    celticDeckStack.style.transition =
      "transform 850ms cubic-bezier(0.2, 0.7, 0.25, 1)";
  }
  celticDeckStack.style.transform = "translate(0, 0) scale(1)";
  if (!reducedMotion) {
    await new Promise((resolve) => {
      window.setTimeout(resolve, 900);
    });
  }

  celticDeckStack.style.removeProperty("transform");
  celticDeckStack.style.removeProperty("transform-origin");
  celticDeckStack.style.removeProperty("transition");
  screens.celticLayout.classList.remove("celtic-layout-screen--transitioning");
  screens.celticLayout.classList.add("celtic-layout-screen--revealing");
  if (!reducedMotion) {
    await new Promise((resolve) => {
      window.setTimeout(resolve, 600);
    });
  }
  screens.celticLayout.classList.remove("celtic-layout-screen--revealing");
}

async function cutDeckStack(deckCards) {
  const splitIndex = Math.ceil(deckCards.length / 2);
  deckCards.forEach((card, index) => {
    card.classList.add(
      index < splitIndex ? "deck-card--cut-top" : "deck-card--cut-bottom"
    );
  });
  await new Promise((resolve) => {
    window.setTimeout(resolve, 900);
  });
  deckCards.forEach((card) => {
    card.classList.remove("deck-card--cut-top", "deck-card--cut-bottom");
  });
}

async function scatterDeckCards(deckCards, reducedMotion) {
  const columns = 6;
  const rows = 4;
  const orbitSize = Math.min(deckGrid.clientWidth, deckGrid.clientHeight);
  const cardWidth = Math.max(
    42,
    Math.min(180, orbitSize * 0.2)
  );
  const cardHeight = cardWidth * 1.5;
  const stepX = cardWidth * 0.55;
  const stepY = cardHeight * 0.62;
  const groupWidth = cardWidth + stepX * (columns - 1);
  const groupHeight = cardHeight + stepY * (rows - 1);
  const startX = (orbitSize - groupWidth) / 2;
  const startY = (orbitSize - groupHeight) / 2;
  const orbit = document.createElement("div");
  orbit.className = "deck-orbit";
  orbit.style.width = `${orbitSize}px`;
  orbit.style.height = `${orbitSize}px`;
  orbit.style.left = `${(deckGrid.clientWidth - orbitSize) / 2}px`;
  orbit.style.top = `${(deckGrid.clientHeight - orbitSize) / 2}px`;
  orbit.style.setProperty(
    "--orbit-rotation",
    reducedMotion ? "0deg" : "360deg"
  );
  const orbitContent = document.createElement("div");
  orbitContent.className = "deck-orbit-content";
  orbitContent.style.width = "100%";
  orbitContent.style.height = "100%";
  orbit.append(orbitContent);

  const shuffledSlots = shuffle(
    Array.from({ length: columns * rows }, (_, index) => index)
  ).slice(0, deckCards.length);
  const slots = shuffledSlots.map((slot) => {
    const column = slot % columns;
    const row = Math.floor(slot / columns);
    const x = Math.max(
      startX,
      Math.min(
        startX + groupWidth - cardWidth,
        startX + column * stepX + (randomUnit() - 0.5) * stepX * 0.3
      )
    );
    const y = Math.max(
      startY,
      Math.min(
        startY + groupHeight - cardHeight,
        startY + row * stepY + (randomUnit() - 0.5) * stepY * 0.3
      )
    );
    return { x, y };
  });
  const stackingOrder = shuffle(
    Array.from({ length: deckCards.length }, (_, index) => index + 1)
  );
  const finalAngles = deckCards.map(() => (randomUnit() - 0.5) * 34);

  const pileLeft = (orbitSize - cardWidth) / 2;
  const pileTop = (orbitSize - cardHeight) / 2;
  deckGrid.classList.remove("deck-grid--gathering");
  deckGrid.classList.add("deck-grid--scattered");
  deckGrid.replaceChildren(orbit);
  orbitContent.append(...deckCards);

  deckCards.forEach((card, index) => {
    card.style.width = `${cardWidth}px`;
    card.style.left = `${pileLeft + index * 0.25}px`;
    card.style.top = `${pileTop + index * 0.25}px`;
    card.style.zIndex = String(stackingOrder[index]);
    card.style.setProperty("--card-z", String(stackingOrder[index]));
    card.classList.add("deck-card--spreading");
  });
  deckCards[0].offsetWidth;

  deckCards.forEach((card, index) => {
    const finalPosition = slots[index];
    card.style.left = `${finalPosition.x}px`;
    card.style.top = `${finalPosition.y}px`;
    card.style.setProperty("--card-angle", `${finalAngles[index]}deg`);
  });
  await new Promise((resolve) => {
    window.setTimeout(resolve, 850);
  });

  deckCards.forEach((card, index) => {
    const finalPosition = slots[index];
    card.classList.remove("deck-card--spreading");
    const waypointIndexes = shuffle(
      Array.from({ length: slots.length }, (_, slotIndex) => slotIndex)
        .filter((slotIndex) => slotIndex !== index)
    ).slice(0, 5);
    waypointIndexes.forEach((slotIndex, waypointIndex) => {
      const waypoint = slots[slotIndex];
      const offsetX = waypoint.x - finalPosition.x;
      const offsetY = waypoint.y - finalPosition.y;
      const angle = (randomUnit() - 0.5) * 100;
      card.style.setProperty(`--mix-x-${waypointIndex + 1}`, `${offsetX}px`);
      card.style.setProperty(`--mix-y-${waypointIndex + 1}`, `${offsetY}px`);
      card.style.setProperty(`--mix-angle-${waypointIndex + 1}`, `${angle}deg`);
      card.style.setProperty(
        `--mix-z-${waypointIndex + 1}`,
        String(30 + Math.floor(randomUnit() * deckCards.length))
      );
    });
  });
  deckCards[0].offsetWidth;
  deckCards.forEach((card) => {
    card.classList.add("deck-card--shuffling");
  });
  orbit.classList.add("deck-orbit--shuffling");
  orbitContent.classList.add("deck-orbit-content--shuffling");
}

async function animateSelectedCardsToCenter() {
  const orbit = deckGrid.querySelector(".deck-orbit-content");
  const selectedCards = selectedCardNumbers.map((cardNumber) =>
    deckGrid.querySelector(`.deck-card[data-card-number="${cardNumber}"]`)
  );
  if (!orbit || selectedCards.some((card) => !card)) {
    return;
  }

  selectedCards.forEach((card, index) => {
    const centeredLeft =
      (orbit.clientWidth - card.offsetWidth) / 2 +
      (index - (selectedCards.length - 1) / 2) * card.offsetWidth * 0.34;
    const centeredTop = (orbit.clientHeight - card.offsetHeight) / 2;
    card.style.setProperty(
      "--gather-x",
      `${centeredLeft - card.offsetLeft}px`
    );
    card.style.setProperty(
      "--gather-y",
      `${centeredTop - card.offsetTop}px`
    );
    card.classList.add("deck-card--gathering");
  });
  await new Promise((resolve) => {
    window.setTimeout(
      resolve,
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 650
    );
  });
}

function addOneOracleSection(container, headingText, bodyText, className = "") {
  const section = document.createElement("section");
  if (className) {
    section.className = className;
  }
  const heading = document.createElement("h3");
  heading.className = "one-result-section-title";
  heading.textContent = headingText;
  const body = document.createElement("p");
  body.className = "one-result-section-text";
  body.textContent = bodyText;
  section.append(heading, body);
  container.append(section);
}

function addTapToReveal(button, flipper, positionLabel, onRevealed) {
  let isRevealed = false;
  button.type = "button";
  button.classList.add("card-reading-image--interactive");
  button.setAttribute("aria-label", `${positionLabel}のカードをタップしてめくる`);
  button.addEventListener("click", () => {
    if (isRevealed) {
      return;
    }

    if (onRevealed) {
      let revealCompleted = false;
      let revealFallbackTimer;
      const completeReveal = () => {
        if (revealCompleted) {
          return;
        }
        revealCompleted = true;
        flipper.removeEventListener("transitionend", handleTransitionEnd);
        window.clearTimeout(revealFallbackTimer);
        onRevealed();
      };
      const handleTransitionEnd = (event) => {
        if (event.target === flipper && event.propertyName === "transform") {
          completeReveal();
        }
      };
      flipper.addEventListener("transitionend", handleTransitionEnd);
      revealFallbackTimer = window.setTimeout(
        completeReveal,
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 50 : 500
      );
    }

    isRevealed = true;
    flipper.classList.remove("card-flipper--back");
    flipper.classList.add("card-flipper--revealed");
    button.setAttribute("aria-label", `${positionLabel}のカードを表示中`);
  });
}

function showOneOracleResult(cardNumber) {
  const cardIndex = Number(cardNumber);
  const [name, uprightMeaning, reversedMeaning] = cardReadings[cardIndex];
  const isReversed = randomUnit() >= 0.5;
  oneOracleCardResult = { cardNumber, isReversed };
  const selectedMeaning = isReversed ? reversedMeaning : uprightMeaning;
  const hasQuestion = oneOracleQuestion.length > 0;
  const headingText = hasQuestion ? "今回の質問へのヒント" : "今日のテーマ・今の自分へのメッセージ";
  const interpretation = hasQuestion
    ? isReversed
      ? `「${oneOracleQuestion}」について、このカードは「${selectedMeaning}」というテーマが強くなりすぎていないか、または表に出にくくなっていないかを問いかけています。悪い結果と決めつけず、少し立ち止まって内面や別の見方にも目を向けてみましょう。`
      : `「${oneOracleQuestion}」について、「${selectedMeaning}」を今の状況に照らしてみましょう。すでに活かせている点や、これから取り入れられる小さな行動が見つかるかもしれません。`
    : isReversed
      ? `今のあなたにとって「${selectedMeaning}」がテーマになっています。意味が弱まっていたり、強く出すぎていたりする可能性もあります。自分の内面を確かめ、別の視点から見直すきっかけにしてください。`
      : `今日のテーマは「${selectedMeaning}」です。今の自分に重なるところがないか、日々の出来事や気持ちを振り返ってみましょう。`;
  const actionHint = isReversed
    ? "すぐに結論を出さず、負担や思い込みがないか確かめてみましょう。必要なら、やり方を少し変えることもひとつの選択です。"
    : "カードの意味から、今日できる小さな行動をひとつ選んでみましょう。無理なく試せることから始めて大丈夫です。";

  oneOracleQuestionResult.textContent = hasQuestion
    ? `今回の質問：「${oneOracleQuestion}」`
    : "質問を決めずに引いたカードです。今日のテーマや、今の自分へのメッセージとして受け取ってみてください。";

  const positionHeading = document.createElement("h2");
  positionHeading.className = "card-reading-position";
  positionHeading.textContent = headingText;

  const imageContainer = document.createElement("button");
  imageContainer.className = "card-reading-image";
  const flipper = document.createElement("div");
  flipper.className = "card-flipper card-flipper--back";
  const backImage = document.createElement("img");
  backImage.className = "card-face card-face--back";
  backImage.src = getCardImageSource(22);
  backImage.alt = "タロットカードの裏面";
  backImage.decoding = "async";
  const frontImage = document.createElement("img");
  frontImage.className = isReversed
    ? "card-face card-face--front card-face--reversed"
    : "card-face card-face--front";
  frontImage.src = getCardImageSource(cardNumber);
  frontImage.alt = `${name}${isReversed ? "（逆位置）" : "（正位置）"}`;
  frontImage.decoding = "async";
  flipper.append(frontImage, backImage);
  imageContainer.append(flipper);

  const details = document.createElement("div");
  details.className = "card-details one-oracle-details";
  details.hidden = true;
  const nameHeading = document.createElement("h3");
  nameHeading.className = "card-reading-name";
  nameHeading.textContent = name;
  const orientation = document.createElement("p");
  orientation.className = "card-reading-orientation";
  orientation.textContent = isReversed ? "逆位置" : "正位置";
  details.append(nameHeading, orientation);
  addOneOracleSection(details, "カードの基本的な意味", selectedMeaning);
  addOneOracleSection(details, headingText, interpretation);
  addOneOracleSection(details, "今意識するとよいこと・行動のヒント", actionHint);
  addOneOracleSection(
    details,
    "今日のメッセージ",
    isReversed
      ? "答えを急がず、自分に合う形へ整えることから始めてみましょう。"
      : "カードは未来を決めるものではなく、あなたの選択を支えるヒントです。",
    "one-result-closing"
  );

  addTapToReveal(imageContainer, flipper, "ワンオラクル", () => {
    details.hidden = false;
  });
  oneOracleResultCard.replaceChildren(positionHeading, imageContainer, details);
  showScreen("oneResult");
  screens.oneResult.querySelector(".one-result-title").focus({ preventScroll: true });
  prepareShareImage("one");
}

function createDeckCard(cardNumber) {
  const button = document.createElement("button");
  button.className = "deck-card";
  button.type = "button";
  button.dataset.cardNumber = cardNumber;
  button.setAttribute("aria-label", `カード ${Number(cardNumber) + 1}`);

  const selectionBadge = document.createElement("span");
  selectionBadge.className = "deck-card-selection";
  selectionBadge.hidden = true;
  button.append(selectionBadge);

  const inner = document.createElement("span");
  inner.className = "deck-card-inner";
  const frontImage = document.createElement("img");
  frontImage.className = "deck-card-face deck-card-face--front";
  frontImage.src = getCardImageSource(cardNumber);
  frontImage.alt = "";
  frontImage.decoding = "async";
  const backImage = document.createElement("img");
  backImage.className = "deck-card-face deck-card-face--back";
  backImage.src = getCardImageSource(22);
  backImage.alt = "";
  backImage.decoding = "async";
  inner.append(frontImage, backImage);
  button.append(inner);

  button.addEventListener("click", () => {
    if (!isSelectingCards || button.disabled) {
      return;
    }

    if (selectedCardNumbers.includes(cardNumber)) {
      return;
    }

    if (currentMode === "one") {
      deckGrid.querySelectorAll(".deck-card--selected").forEach((card) => {
        card.classList.remove("deck-card--selected");
      });
      selectedCardNumbers = [cardNumber];
      button.classList.add("deck-card--selected");
      updateCardSelection();
      oneOracleDrawButton.hidden = false;
      oneOracleDrawButton.focus({ preventScroll: true });
      return;
    }

    if (selectedCardNumbers.length >= 3) {
      return;
    }
    selectedCardNumbers.push(cardNumber);
    button.classList.add("deck-card--selected");
    updateCardSelection();
    if (selectedCardNumbers.length === 3) {
      deckGrid.querySelectorAll(".deck-card").forEach((card) => {
        card.disabled = !selectedCardNumbers.includes(card.dataset.cardNumber);
      });
      showResultButton.hidden = false;
      showResultButton.focus({ preventScroll: true });
    }
  });

  button.addEventListener("dblclick", () => {
    const selectedIndex = selectedCardNumbers.indexOf(cardNumber);
    if (!isSelectingCards || selectedIndex === -1) {
      return;
    }

    selectedCardNumbers.splice(selectedIndex, 1);
    button.classList.remove("deck-card--selected");
    deckGrid.querySelectorAll(".deck-card").forEach((card) => {
      card.disabled = false;
    });
    updateCardSelection();
    if (currentMode === "one") {
      oneOracleDrawButton.hidden = true;
    } else {
      showResultButton.hidden = true;
    }
  });

  return button;
}

function updateCardSelection() {
  selectedCardNumbers.forEach((cardNumber, index) => {
    const card = deckGrid.querySelector(
      `.deck-card[data-card-number="${cardNumber}"]`
    );
    if (!card) {
      return;
    }

    const badge = card.querySelector(".deck-card-selection");
    badge.textContent = `${index + 1}枚目`;
    badge.hidden = false;
    card.setAttribute(
      "aria-label",
      `カード ${Number(cardNumber) + 1}、${index + 1}枚目に選択中。ダブルクリックで選択解除`
    );
  });

  deckGrid.querySelectorAll(".deck-card").forEach((card) => {
    if (selectedCardNumbers.includes(card.dataset.cardNumber)) {
      return;
    }
    const badge = card.querySelector(".deck-card-selection");
    badge.hidden = true;
    card.setAttribute(
      "aria-label",
      `カード ${Number(card.dataset.cardNumber) + 1}`
    );
  });

  const selectionLimit = currentMode === "one" ? 1 : 3;
  selectionCount.textContent = `選んだカード：${selectedCardNumbers.length} / ${selectionLimit}`;
}

function buildResultCard(cardNumber, index) {
  const cardIndex = Number(cardNumber);
  const readingPositions = readingSpreads[selectedSpreadKey];
  const position = readingPositions[index];
  const isReversed = randomUnit() >= 0.5;
  const [name, uprightMeaning, reversedMeaning] = cardReadings[cardIndex];
  const article = document.createElement("article");
  article.className = "card-reading";

  const positionHeading = document.createElement("h2");
  positionHeading.className = "card-reading-position";
  positionHeading.textContent = position.label;
  article.append(positionHeading);

  const imageContainer = document.createElement("button");
  imageContainer.className = "card-reading-image";
  const flipper = document.createElement("div");
  flipper.className = "card-flipper card-flipper--back";
  const backImage = document.createElement("img");
  backImage.className = "card-face card-face--back";
  backImage.src = getCardImageSource(22);
  backImage.alt = "タロットカードの裏面";
  backImage.decoding = "async";
  const frontImage = document.createElement("img");
  frontImage.className = isReversed
    ? "card-face card-face--front card-face--reversed"
    : "card-face card-face--front";
  frontImage.src = getCardImageSource(cardNumber);
  frontImage.alt = `${name}${isReversed ? "（逆位置）" : "（正位置）"}`;
  frontImage.decoding = "async";
  flipper.append(frontImage, backImage);
  imageContainer.append(flipper);
  article.append(imageContainer);

  const cardDetails = document.createElement("div");
  cardDetails.className = "card-details";
  cardDetails.hidden = true;
  const nameHeading = document.createElement("h3");
  nameHeading.className = "card-reading-name";
  nameHeading.textContent = name;
  cardDetails.append(nameHeading);

  const orientation = document.createElement("p");
  orientation.className = "card-reading-orientation";
  orientation.textContent = isReversed ? "逆位置" : "正位置";
  cardDetails.append(orientation);

  const meaning = document.createElement("p");
  meaning.className = "card-reading-meaning";
  const selectedMeaning = isReversed ? reversedMeaning : uprightMeaning;
  meaning.textContent = position.context(selectedMeaning);
  cardDetails.append(meaning);
  article.append(cardDetails);

  addTapToReveal(imageContainer, flipper, position.label, () => {
    cardDetails.hidden = false;
  });
  const cardData = { article, cardButton: imageContainer, cardNumber, isReversed };
  return cardData;
}

function showSelectedCards() {
  isSelectingCards = false;
  pendingCards = selectedCardNumbers.map((cardNumber, index) =>
    buildResultCard(cardNumber, index)
  );
  const selectedSpread = spreadChoices.find(
    (choice) => choice.dataset.spread === selectedSpreadKey
  );
  resultTitle.textContent = selectedSpread.dataset.title;
  resultCards.replaceChildren(...pendingCards.map(({ article }) => article));
  resetButton.hidden = false;
  showScreen("result");
  pendingCards[0].cardButton.focus({ preventScroll: true });
  prepareShareImage("three");
}

function clearSpreadSelection() {
  selectedSpreadKey = "";
  spreadChoices.forEach((choice) => {
    choice.setAttribute("aria-pressed", "false");
  });
  spreadSelectionMessage.hidden = false;
  spreadSelectionMessage.textContent = "占い方を選ぶとカード画面へ進みます";
}

function beginThreeCardReading() {
  if (!selectedSpreadKey) {
    return;
  }

  currentMode = "three";
  shuffledCardNumbers = [...cardNumbers];
  selectedCardNumbers = [];
  hasShuffled = false;
  isSelectingCards = false;
  isShuffling = false;
  selectionCount.hidden = true;
  showResultButton.hidden = true;
  oneOracleDrawButton.hidden = true;
  deckActionButton.hidden = false;
  deckActionButton.disabled = false;
  deckActionButton.textContent = "シャッフルする";
  screens.deck.querySelector("h2").textContent = "カードをシャッフルする";
  screenInstructions.textContent = "カードをよく見て、シャッフルを始めましょう。";
  deckGrid.replaceChildren(
    ...shuffledCardNumbers.map((cardNumber) => createDeckCard(cardNumber))
  );
  deckGrid.classList.remove("deck-grid--scattered");
  showScreen("deck");
  deckActionButton.focus({ preventScroll: true });
}

function getCelticShareLayout() {
  const boardRect = celticCrossBoard.getBoundingClientRect();
  if (!boardRect.width || !boardRect.height) {
    throw new Error("ケルト十字の配置を取得できませんでした。");
  }

  return celticPositions.map(({ number }) => {
    const slot = celticPositionSlots.get(number);
    if (!slot) {
      throw new Error(`ケルト十字の位置${number}が見つかりません。`);
    }

    const rect = slot.getBoundingClientRect();
    const transform = window.getComputedStyle(slot).transform;
    const matrix = transform.match(/^matrix\(([^)]+)\)$/);
    let rotation = 0;
    if (matrix) {
      const [a, b] = matrix[1].split(",").map(Number);
      rotation = Math.round(Math.atan2(b, a) * 180 / Math.PI);
    }

    return {
      position: number,
      centerX: (rect.left + rect.width / 2 - boardRect.left) / boardRect.width,
      centerY: (rect.top + rect.height / 2 - boardRect.top) / boardRect.height,
      width: slot.offsetWidth / boardRect.width,
      height: slot.offsetHeight / boardRect.height,
      rotation,
    };
  });
}

function getShareImageRequest(type) {
  if (type === "one" && oneOracleCardResult) {
    return { type, cards: [{ ...oneOracleCardResult }] };
  }
  if (type === "three" && pendingCards.length === 3) {
    const positions = readingSpreads[selectedSpreadKey];
    return {
      type,
      cards: pendingCards.map(({ cardNumber, isReversed }, index) => ({
        cardNumber,
        isReversed,
        position: index + 1,
        positionLabel: positions[index].label,
      })),
    };
  }
  if (type === "celtic" && celticCardsRevealed && celticDrawnCards.length === 10) {
    return {
      type,
      cards: celticDrawnCards.map(({ cardNumber, isReversed, position }) => ({
        cardNumber,
        isReversed,
        position: position.number,
      })),
      layout: getCelticShareLayout(),
    };
  }
  throw new Error("共有する占い結果が見つかりません。");
}

function setShareButtonsDisabled(type, disabled) {
  document
    .querySelectorAll(`[data-share-kind="${type}"]`)
    .forEach((button) => {
      button.disabled = disabled;
    });
}

function prepareShareImage(type) {
  setShareButtonsDisabled(type, true);

  let promise;
  try {
    promise = window.MeowracleShare.createPng(getShareImageRequest(type));
  } catch (error) {
    console.error("Unable to prepare the Meowracle share image.", error);
    setShareButtonsDisabled(type, false);
    return null;
  }

  const prepared = { type, promise };
  preparedShareImage = prepared;
  promise.then(
    () => {
      if (preparedShareImage === prepared) {
        setShareButtonsDisabled(type, false);
      }
    },
    (error) => {
      console.error("Unable to prepare the Meowracle share image.", error);
      if (preparedShareImage === prepared) {
        preparedShareImage = null;
        setShareButtonsDisabled(type, false);
        showShareStatus("共有画像を準備できませんでした。ボタンから再試行できます。");
      }
    }
  );
  return promise;
}

function invalidatePreparedShareImage() {
  preparedShareImage = null;
}

async function getPreparedShareImage(type) {
  const promise =
    preparedShareImage?.type === type
      ? preparedShareImage.promise
      : prepareShareImage(type);
  if (!promise) {
    throw new Error("共有画像を準備できませんでした。");
  }
  return promise;
}

function showShareStatus(message) {
  window.clearTimeout(shareStatusTimer);
  shareStatus.textContent = message;
  shareStatus.hidden = false;
  shareStatusTimer = window.setTimeout(() => {
    shareStatus.hidden = true;
  }, 5000);
}

async function runShareAction(button, busyLabel, errorMessage, action) {
  const originalLabel = button.textContent;
  button.disabled = true;
  button.textContent = busyLabel;
  try {
    await action();
  } catch (error) {
    console.error("Unable to complete the Meowracle sharing action.", error);
    showShareStatus(errorMessage);
  } finally {
    button.textContent = originalLabel;
    button.disabled = false;
  }
}

function saveShareImage(button) {
  const type = button.dataset.shareKind;
  runShareAction(
    button,
    "SAVING...",
    "PNG画像を作成できませんでした。もう一度お試しください。",
    async () => {
      const blob = await getPreparedShareImage(type);
      const metadata = window.MeowracleShare.getMetadata(type);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      if ("download" in link) {
        link.download = metadata.fileName;
      } else {
        link.target = "_blank";
        link.rel = "noopener";
      }
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      showShareStatus(
        "download" in link
          ? "PNG画像の保存を開始しました。端末の保存先をご確認ください。"
          : "画像を開きました。画像を長押しして保存してください。"
      );
    }
  );
}

function shareShareImage(button) {
  const type = button.dataset.shareKind;
  runShareAction(
    button,
    "SHARING...",
    "共有を開始できませんでした。SAVE IMAGEから画像を保存してください。",
    async () => {
      if (typeof navigator.share !== "function") {
        showShareStatus("この環境では共有メニューを利用できません。SAVE IMAGEから画像を保存してください。");
        return;
      }

      const blob = await getPreparedShareImage(type);
      const metadata = window.MeowracleShare.getMetadata(type);
      let file;
      let canShareFile = false;
      if (typeof File === "function" && typeof navigator.canShare === "function") {
        try {
          file = new File([blob], metadata.fileName, { type: "image/png" });
          canShareFile = navigator.canShare({ files: [file] });
        } catch (error) {
          console.error("Unable to check image sharing support.", error);
        }
      }

      if (canShareFile) {
        try {
          await navigator.share({
            files: [file],
            title: "Meowracle",
            text: metadata.shareText,
          });
          showShareStatus("共有メニューを開きました。");
          return;
        } catch (error) {
          if (error.name === "AbortError") {
            return;
          }
          console.error("Image sharing failed; trying a link instead.", error);
        }
      }

      try {
        await navigator.share({
          title: "Meowracle",
          text: metadata.shareText,
          url: window.location.href,
        });
        showShareStatus("リンクを共有しました。画像はSAVE IMAGEから保存できます。");
      } catch (error) {
        if (error.name === "AbortError") {
          return;
        }
        throw error;
      }
    }
  );
}

function readAgain(type) {
  invalidatePreparedShareImage();
  if (type === "one") {
    oneOracleCardResult = null;
    oneOracleResultCard.replaceChildren();
    showScreen("oneSetup");
    oneOracleQuestionInput.focus({ preventScroll: true });
    return;
  }
  if (type === "three") {
    pendingCards = [];
    selectedCardNumbers = [];
    resultCards.replaceChildren();
    hasShuffled = false;
    isSelectingCards = false;
    isShuffling = false;
    clearSpreadSelection();
    showScreen("spread");
    spreadChoices[0].focus({ preventScroll: true });
    return;
  }
  if (type === "celtic") {
    resetCelticReading();
    currentMode = "three";
    hasShuffled = false;
    showScreen("celticIntro");
    celticStartButton.focus({ preventScroll: true });
  }
}

buildCardLibrary();
buildCelticGuide();

oneOracleOption.addEventListener("click", () => {
  showScreen("oneSetup");
  oneOracleQuestionInput.focus({ preventScroll: true });
});

threeCardOption.addEventListener("click", () => {
  clearSpreadSelection();
  showScreen("spread");
  spreadChoices[0].focus({ preventScroll: true });
});

celticCrossOption.addEventListener("click", () => {
  resetCelticReading();
  showScreen("celticIntro");
  celticStartButton.focus({ preventScroll: true });
});

celticIntroMenuButton.addEventListener("click", () => {
  resetCelticReading();
  currentMode = "three";
  showScreen("mode");
  celticCrossOption.focus({ preventScroll: true });
});

celticStartButton.addEventListener("click", () => {
  resetCelticReading();
  currentMode = "celtic";
  shuffledCardNumbers = [...cardNumbers];
  selectedCardNumbers = [];
  hasShuffled = false;
  isSelectingCards = false;
  isShuffling = false;
  selectionCount.hidden = true;
  showResultButton.hidden = true;
  oneOracleDrawButton.hidden = true;
  deckActionButton.hidden = false;
  deckActionButton.disabled = false;
  deckActionButton.textContent = "シャッフルする";
  backButton.disabled = false;
  screens.deck.querySelector("h2").textContent =
    "ケルト十字のカードをシャッフルする";
  screenInstructions.textContent =
    "心を落ち着けて、22枚のカードをシャッフルしましょう。";
  deckGrid.replaceChildren(
    ...shuffledCardNumbers.map((cardNumber) => createDeckCard(cardNumber))
  );
  deckGrid.classList.remove("deck-grid--scattered");
  showScreen("deck");
  deckActionButton.focus({ preventScroll: true });
});

celticDealButton.addEventListener("click", dealCelticCards);
celticOpenButton.addEventListener("click", revealCelticCards);
celticLayoutMenuButton.addEventListener("click", () => {
  resetCelticReading();
  currentMode = "three";
  hasShuffled = false;
  showScreen("mode");
  celticCrossOption.focus({ preventScroll: true });
});
celticDetailPreviousButton.addEventListener("click", () => {
  if (activeCelticCardIndex > 0) {
    showCelticCardDetails(celticDrawnCards[activeCelticCardIndex - 1]);
  }
});
celticDetailNextButton.addEventListener("click", () => {
  if (activeCelticCardIndex < celticDrawnCards.length - 1) {
    showCelticCardDetails(celticDrawnCards[activeCelticCardIndex + 1]);
  }
});
celticDetailListButton.addEventListener("click", () => {
  const returnCard = celticDrawnCards[activeCelticCardIndex]?.card;
  celticCardDialog.close();
  activeCelticCardIndex = -1;
  returnCard?.focus({ preventScroll: true });
});
celticCardDialog.addEventListener("close", () => {
  activeCelticCardIndex = -1;
});

cardListOption.addEventListener("click", () => {
  showScreen("library");
  libraryGrid.querySelector(".library-card")?.focus({ preventScroll: true });
});

libraryMenuButton.addEventListener("click", () => {
  showScreen("mode");
  cardListOption.focus({ preventScroll: true });
});

libraryListButton.addEventListener("click", () => {
  showScreen("library", { resetScroll: false });
  libraryGrid
    .querySelector(`[data-card-index="${selectedLibraryCardIndex}"]`)
    ?.focus({ preventScroll: true });
});

libraryPreviousButton.addEventListener("click", () => {
  moveLibraryCard(-1);
});

libraryNextButton.addEventListener("click", () => {
  moveLibraryCard(1);
});

modeBackButton.addEventListener("click", () => {
  clearSpreadSelection();
  showScreen("mode");
  threeCardOption.focus({ preventScroll: true });
});

oneModeBackButton.addEventListener("click", () => {
  oneOracleQuestionInput.value = "";
  showScreen("mode");
  oneOracleOption.focus({ preventScroll: true });
});

oneOracleStartButton.addEventListener("click", () => {
  currentMode = "one";
  oneOracleQuestion = oneOracleQuestionInput.value.trim();
  shuffledCardNumbers = [...cardNumbers];
  selectedCardNumbers = [];
  hasShuffled = false;
  isSelectingCards = false;
  isShuffling = false;
  selectionCount.hidden = true;
  showResultButton.hidden = true;
  oneOracleDrawButton.hidden = true;
  deckActionButton.hidden = false;
  deckActionButton.disabled = false;
  deckActionButton.textContent = "シャッフルする";
  screens.deck.querySelector("h2").textContent = "質問を思い浮かべて";
  screenInstructions.textContent = "心を落ち着けて、質問を思い浮かべながらカードをシャッフルしましょう。";
  deckGrid.replaceChildren(
    ...shuffledCardNumbers.map((cardNumber) => createDeckCard(cardNumber))
  );
  deckGrid.classList.remove("deck-grid--scattered");
  showScreen("deck");
  deckActionButton.focus({ preventScroll: true });
});

spreadChoices.forEach((choice) => {
  choice.addEventListener("click", () => {
    selectedSpreadKey = choice.dataset.spread;
    spreadChoices.forEach((spreadChoice) => {
      spreadChoice.setAttribute(
        "aria-pressed",
        String(spreadChoice === choice)
      );
    });
    spreadSelectionMessage.hidden = true;
    beginThreeCardReading();
  });
});

deckActionButton.addEventListener("click", async () => {
  if (isShuffling) {
    return;
  }

  if (!hasShuffled) {
    const deckCards = [...deckGrid.querySelectorAll(".deck-card")];

    if (
      deckCards.some((card) => {
        const back = card.querySelector(".deck-card-face--back");
        return !back.complete || back.naturalWidth === 0;
      })
    ) {
      screenInstructions.textContent = "カード画像を読み込めませんでした。ページを再読み込みしてください。";
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    isShuffling = true;
    deckActionButton.disabled = true;
    backButton.disabled = true;
    shuffledCardNumbers = shuffle(shuffledCardNumbers);
    const cardsByNumber = new Map(
      deckCards.map((card) => [card.dataset.cardNumber, card])
    );
    deckCards.forEach((card) => {
      card.classList.remove("deck-card--selectable", "deck-card--selected");
      card.disabled = true;
    });
    deckCards[0].offsetWidth;
    for (let index = 0; index < deckCards.length; index += 1) {
      deckCards[index].classList.add("deck-card--back");
      if (index < deckCards.length - 1) {
        await new Promise((resolve) => {
          window.setTimeout(resolve, 1000 / 6);
        });
      }
    }
    await new Promise((resolve) => {
      window.setTimeout(resolve, 420);
    });
    await new Promise((resolve) => {
      window.setTimeout(resolve, 1000);
    });
    await gatherDeckCardsToCenter(deckCards);
    await cutDeckStack(deckCards);
    await scatterDeckCards(
      shuffledCardNumbers.map((cardNumber) => cardsByNumber.get(cardNumber)),
      reducedMotion
    );
    await new Promise((resolve) => {
      window.setTimeout(resolve, reducedMotion ? 5000 : 10000);
    });
    deckGrid.querySelector(".deck-orbit")?.classList.remove(
      "deck-orbit--shuffling"
    );
    deckGrid.querySelector(".deck-orbit-content")?.classList.remove(
      "deck-orbit-content--shuffling"
    );
    if (currentMode === "celtic") {
      celticLayoutInstructions.textContent =
        "配置図と位置の意味を確認し、「カードを並べる」を押してください。";
      await transitionCelticDeckToLayout(deckCards, reducedMotion);
      hasShuffled = true;
      isShuffling = false;
      backButton.disabled = false;
      celticDealButton.focus({ preventScroll: true });
      return;
    }
    deckCards.forEach((card) => {
      card.classList.remove("deck-card--shuffling");
      card.classList.add("deck-card--back");
      card.disabled = false;
      card.classList.add("deck-card--selectable");
    });
    hasShuffled = true;
    isShuffling = false;
    backButton.disabled = false;
    if (currentMode === "one") {
      isSelectingCards = true;
      selectionCount.textContent = "選んだカード：0 / 1";
      selectionCount.hidden = false;
      oneOracleDrawButton.hidden = true;
      deckActionButton.hidden = true;
      screens.deck.querySelector("h2").textContent = "1枚のカードを選びましょう";
      screenInstructions.textContent = "質問を思い浮かべたまま、裏向きのカードから1枚選んでください。別のカードを選ぶと選択を変更できます。";
      deckGrid.querySelector(".deck-card").focus({ preventScroll: true });
      return;
    }

    isSelectingCards = true;
    selectionCount.textContent = "選んだカード：0 / 3（選択済みをダブルクリックで解除）";
    selectionCount.hidden = false;
    showResultButton.hidden = true;
    deckActionButton.hidden = true;
    screenInstructions.textContent = "裏向きになったカードから、直感で3枚選んでください。選んだカードはダブルクリックで解除できます。";
    return;
  }
});

oneOracleDrawButton.addEventListener("click", async () => {
  if (!hasShuffled || currentMode !== "one" || selectedCardNumbers.length !== 1) {
    return;
  }
  oneOracleDrawButton.disabled = true;
  await animateSelectedCardsToCenter();
  isSelectingCards = false;
  showOneOracleResult(selectedCardNumbers[0]);
  oneOracleDrawButton.disabled = false;
});

backButton.addEventListener("click", () => {
  if (currentMode === "celtic") {
    resetCelticReading();
    currentMode = "three";
    hasShuffled = false;
    showScreen("celticIntro");
    celticStartButton.focus({ preventScroll: true });
    return;
  }

  showScreen("mode");
  (currentMode === "one" ? oneOracleOption : threeCardOption).focus({
    preventScroll: true,
  });
});

showResultButton.addEventListener("click", async () => {
  if (!hasShuffled || currentMode !== "three" || selectedCardNumbers.length !== 3) {
    return;
  }
  showResultButton.disabled = true;
  await animateSelectedCardsToCenter();
  showSelectedCards();
  showResultButton.disabled = false;
});

resetButton.addEventListener("click", () => {
  invalidatePreparedShareImage();
  pendingCards = [];
  selectedCardNumbers = [];
  selectedSpreadKey = "";
  currentMode = "three";
  hasShuffled = false;
  isSelectingCards = false;
  showResultButton.hidden = true;
  clearSpreadSelection();
  showScreen("mode");
  threeCardOption.focus({ preventScroll: true });
});

oneOracleResetButton.addEventListener("click", () => {
  invalidatePreparedShareImage();
  oneOracleCardResult = null;
  oneOracleQuestion = "";
  oneOracleQuestionInput.value = "";
  oneOracleResultCard.replaceChildren();
  showScreen("mode");
  oneOracleOption.focus({ preventScroll: true });
});

document.querySelectorAll(".save-image-button").forEach((button) => {
  button.addEventListener("click", () => saveShareImage(button));
});

document.querySelectorAll(".share-image-button").forEach((button) => {
  button.addEventListener("click", () => shareShareImage(button));
});

document.querySelectorAll(".read-again-button").forEach((button) => {
  button.addEventListener("click", () => readAgain(button.dataset.readingKind));
});
