
import { Unit, UnitClass, SynergyDef, UnitStats, Difficulty, LiteratureData } from './types';

export const BOARD_SIZE = { rows: 6, cols: 6 };
export const MAX_BENCH_SLOTS = 6;
export const BASE_XP_COST = 4;

export const DIFFICULTY_SETTINGS = {
  [Difficulty.EASY]: {
    maxHp: 200,
    startGold: 50,
    enemyStatsMultiplier: 0.7,
    rerollCost: 1,
    name: '简单模式',
    description: '剧情体验，轻松通关 (30分钟)'
  },
  [Difficulty.HARD]: {
    maxHp: 50,
    startGold: 0,
    enemyStatsMultiplier: 2.5,
    rerollCost: 4,
    name: '困难模式',
    description: '硬核挑战，死亡常伴 (3小时+)'
  }
};

export const MAP_LOCATIONS = [
  '成都',      // Round 1
  '都江堰',    // Round 2
  '长沙',      // Round 3
  '武汉',      // Round 4
  '广州',      // Round 5
  '北京',      // Round 6
  '天津',      // Round 7
  '满洲里',    // Round 8
  '额尔古纳',  // Round 9
  '海拉尔',    // Round 10 (Boss TC)
  '苏州',      // Round 11
  '杭州',      // Round 12
  '上海·外滩',  // Round 13
  '上海·陆家嘴',// Round 14
  '上海·最终章' // Round 15 (Boss Zhu Ge)
];

// Anime-style / Vibrant Scenic Wallpapers matching the cities
export const MAP_BACKGROUNDS = [
  'https://images.unsplash.com/photo-1564659907532-6b1f93275856?q=80&w=1600&auto=format&fit=crop', // Chengdu: Bamboo Forest / Green vibe
  'https://images.unsplash.com/photo-1535024928923-340b2cb784cb?q=80&w=1600&auto=format&fit=crop', // Dujiangyan: Water structure
  'https://images.unsplash.com/photo-1623334307808-d8d21248c66d?q=80&w=1600&auto=format&fit=crop', // Changsha: Night city lights
  'https://images.unsplash.com/photo-1604588732370-4163b24405e2?q=80&w=1600&auto=format&fit=crop', // Wuhan: Cherry blossoms / Pink vibe
  'https://images.unsplash.com/photo-1573843994974-4546436b5c10?q=80&w=1600&auto=format&fit=crop', // Guangzhou: Neon Canton Tower
  'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?q=80&w=1600&auto=format&fit=crop', // Beijing: Red Palace walls
  'https://images.unsplash.com/photo-1574086080681-65688b80258d?q=80&w=1600&auto=format&fit=crop', // Tianjin: Eye (Wheel) / River
  'https://images.unsplash.com/photo-1548266652-99cf27701ced?q=80&w=1600&auto=format&fit=crop', // Manzhouli: Snow / Russian architecture style
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1600&auto=format&fit=crop', // Eergu'na: Vast grasslands / Nature
  'https://images.unsplash.com/photo-1480497490787-505ec076689f?q=80&w=1600&auto=format&fit=crop', // Hailar: Deep winter / Ice
  'https://images.unsplash.com/photo-1633276419601-9556c179c008?q=80&w=1600&auto=format&fit=crop', // Suzhou: Garden / Water town
  'https://images.unsplash.com/photo-1565264316550-a1811f0c4c75?q=80&w=1600&auto=format&fit=crop', // Hangzhou: West Lake Lotus
  'https://images.unsplash.com/photo-1543258103-a62bdc069871?q=80&w=1600&auto=format&fit=crop', // Shanghai Bund: Night skyline
  'https://images.unsplash.com/photo-1474181487882-5abf3f0ba6c2?q=80&w=1600&auto=format&fit=crop', // Shanghai Lujiazui: Cyberpunk futuristic
  'https://images.unsplash.com/photo-1516052027098-d4a9b802637f?q=80&w=1600&auto=format&fit=crop'  // Final: Dreamy Sunset / Happy Ending
];

export const MAP_STORIES = [
  "第一站：成都\n一切的起点。在火锅升腾的热气和喧闹的街头，小胡遇见了那个让他心动的女孩可文。他们的冒险，就从这里开始。",
  "第二站：都江堰\n青城山下，拜水都江堰。这是他们的第一次短途旅行，手牵手走过安澜索桥，晃动的桥面下是奔流的江水，心跳也乱了节奏。",
  "第三站：长沙\n排队两小时的茶颜悦色，辣到流泪的口味虾。橘子洲头的晚风吹过，小胡帮可文擦去嘴角的酱汁，空气里都是甜味。",
  "第四站：武汉\n黄鹤楼下，长江大桥。热干面的芝麻酱香气，和你的笑容一样浓郁。在这个英雄的城市，他们约定要一起面对未来的挑战。",
  "第五站：广州\n小蛮腰的绚丽灯光倒映在珠江。早茶店里，蒸笼冒着热气，他们聊着未来的梦想，决定为了共同的目标而努力。",
  "第六站：北京\n初雪后的紫禁城，红墙白雪分外妖娆。在景山顶上俯瞰故宫，小胡偷偷许愿：希望身边的这个人，能陪我走到白头。",
  "第七站：天津\n天津之眼缓慢旋转。当摩天轮升到最高点时，整个城市尽收眼底，听说在这个时候亲吻恋人，就会永远在一起。",
  "第八站：满洲里\n国境之北的童话世界。套娃广场色彩斑斓的建筑，仿佛置身异国他乡。可文笑着说，以后我们要一起去更远的地方。",
  "第九站：额尔古纳\n亚洲第一湿地。广阔的草原，蜿蜒的河流，天地之间仿佛只剩下他们两个人。风吹草低，是自由的味道。",
  "第十站：海拉尔\n呼伦贝尔的冰雪挑战！这里不仅有严寒，还有强大的敌人TC挡路。紧紧相拥取暖，只要有你在，冬天也不冷。",
  "第十一站：苏州\n平江路的石板街，摇橹船的歌声。江南水乡的温婉正如可文的温柔。在这里，他们享受着难得的宁静时光。",
  "第十二站：杭州\n西湖断桥，雷峰夕照。虽然没有白娘子和许仙的传说那么跌宕，但小胡和可文的平凡爱情，更加真实动人。",
  "第十三站：上海·外滩\n万国建筑群的钟声响起，对岸是繁华的陆家嘴。看着江水奔流，他们坚定了要在这个大城市扎根的决心。",
  "第十四站：上海·陆家嘴\n奋斗的主战场。高楼林立的写字楼里，是无数个加班的夜晚。但因为有彼此的陪伴（和送来的爱心夜宵），辛苦也变成了甜蜜。",
  "最终站：幸福的彼岸\n所有的旅途和挑战，都是为了此刻。战胜最后的强敌诸葛亮，冲破所有的阻碍，迎接属于小胡和可文的幸福结局吧！"
];

// Chinese Literature Knowledge for each level
export const MAP_LITERATURE: LiteratureData[] = [
  {
    title: "春夜喜雨",
    author: "杜甫（唐）",
    content: "晓看红湿处，花重锦官城。",
    desc: "【赏析】成都又称锦官城。杜甫在成都草堂时所作，描写了春雨滋润万物的美景，正如小胡和可文爱情的萌芽。"
  },
  {
    title: "水经注",
    author: "郦道元（北魏）",
    content: "江水又东，别为沱，开明之所凿也。",
    desc: "【知识点】都江堰是战国时期秦国蜀郡太守李冰父子修建的大型水利工程，是全世界迄今为止年代最久、唯一留存的无坝引水工程。"
  },
  {
    title: "沁园春·长沙",
    author: "毛泽东",
    content: "独立寒秋，湘江北去，橘子洲头。",
    desc: "【赏析】描写了长沙深秋时节的壮丽景色。橘子洲位于湘江之中，是小胡和可文漫步的地方。"
  },
  {
    title: "黄鹤楼送孟浩然之广陵",
    author: "李白（唐）",
    content: "故人西辞黄鹤楼，烟花三月下扬州。",
    desc: "【赏析】武汉黄鹤楼是天下江山第一楼。李白在此送别好友，充满了惜别之情，正如旅途中的每一次相聚与出发。"
  },
  {
    title: "惠州一绝",
    author: "苏轼（宋）",
    content: "日啖荔枝三百颗，不辞长作岭南人。",
    desc: "【赏析】苏轼被贬广东时所作。岭南（含广州）物产丰富，美食众多，表现了诗人随遇而安的乐观豁达。"
  },
  {
    title: "沁园春·雪",
    author: "毛泽东",
    content: "北国风光，千里冰封，万里雪飘。",
    desc: "【赏析】北京冬日的雪景壮丽雄浑。故宫（紫禁城）在雪中更显庄严，是历史上无数故事的发生地。"
  },
  {
    title: "次北固山下",
    author: "王湾（唐）",
    content: "海日生残夜，江春入旧年。",
    desc: "【知识点】天津地处九河下梢，海河穿城而过。这首诗描写了江河辽阔的景色，寓意新事物必将取代旧事物。"
  },
  {
    title: "白雪歌送武判官归京",
    author: "岑参（唐）",
    content: "忽如一夜春风来，千树万树梨花开。",
    desc: "【赏析】满洲里地处北疆，雪景绝美。诗人以梨花比喻冬雪，既写出了雪的洁白，又充满浪漫主义色彩。"
  },
  {
    title: "敕勒歌",
    author: "北朝民歌",
    content: "天苍苍，野茫茫，风吹草低见牛羊。",
    desc: "【赏析】额尔古纳拥有亚洲最美的湿地和草原。这首民歌描绘了北方草原辽阔壮丽、生机勃勃的画卷。"
  },
  {
    title: "出塞",
    author: "王昌龄（唐）",
    content: "但使龙城飞将在，不教胡马度阴山。",
    desc: "【Boss战】面对强敌TC，需要像飞将军李广一样英勇。这首诗表达了保家卫国的决心和必胜的信念。"
  },
  {
    title: "枫桥夜泊",
    author: "张继（唐）",
    content: "姑苏城外寒山寺，夜半钟声到客船。",
    desc: "【赏析】苏州古称姑苏。这首诗将江南水乡的羁旅之思融入秋夜景色中，寒山寺的钟声穿越千年，依然动人。"
  },
  {
    title: "饮湖上初晴后雨",
    author: "苏轼（宋）",
    content: "欲把西湖比西子，淡妆浓抹总相宜。",
    desc: "【赏析】杭州西湖美景如画。苏轼将西湖比作美女西施，无论晴天还是雨天，都有独特的韵味。"
  },
  {
    title: "倾城之恋",
    author: "张爱玲",
    content: "这也是很好的。...... 在这不可理喻的世界里，谁知道什么是因，什么是果？",
    desc: "【赏析】上海是海派文化的中心。张爱玲笔下的上海爱情故事，充满了现代都市的沧桑与细腻。"
  },
  {
    title: "致橡树",
    author: "舒婷",
    content: "我必须是你近旁的一株木棉，作为树的形象和你站在一起。",
    desc: "【赏析】在陆家嘴的钢筋水泥森林中，爱情应当是独立的、平等的。我们分担寒潮、风雷、霹雳；我们共享雾霭、流岚、虹霓。"
  },
  {
    title: "白头吟",
    author: "卓文君（汉）",
    content: "愿得一心人，白首不相离。",
    desc: "【最终章】通关寄语。这句诗表达了对爱情最美好的向往：找到一个志同道合的人，相爱相守直到满头白发。"
  }
];

export const MAP_THEMES = [
  { color: '#2d6a4f', border: '#52b788', tileLight: '#40916c', tileDark: '#1b4332', glow: '#52b788', floor: '#081c15' }, // Chengdu (Green/Bamboo)
  { color: '#0077b6', border: '#0096c7', tileLight: '#00b4d8', tileDark: '#023e8a', glow: '#48cae4', floor: '#03045e' }, // Dujiangyan (Blue/Water)
  { color: '#e63946', border: '#f1faee', tileLight: '#e63946', tileDark: '#a8dadc', glow: '#f1faee', floor: '#1d3557' }, // Changsha (Spicy Red)
  { color: '#e9c46a', border: '#f4a261', tileLight: '#e76f51', tileDark: '#264653', glow: '#f4a261', floor: '#264653' }, // Wuhan (Yellow Crane)
  { color: '#ffb703', border: '#fb8500', tileLight: '#ffb703', tileDark: '#023047', glow: '#ffb703', floor: '#023047' }, // Guangzhou (Dim Sum)
  { color: '#9d0208', border: '#d00000', tileLight: '#dc2f02', tileDark: '#370617', glow: '#d00000', floor: '#370617' }, // Beijing (Red Wall)
  { color: '#457b9d', border: '#a8dadc', tileLight: '#457b9d', tileDark: '#1d3557', glow: '#a8dadc', floor: '#1d3557' }, // Tianjin (Blue Sky)
  { color: '#f8f9fa', border: '#e9ecef', tileLight: '#dee2e6', tileDark: '#343a40', glow: '#e9ecef', floor: '#212529' }, // Manzhouli (Snow White)
  { color: '#2a9d8f', border: '#e9c46a', tileLight: '#2a9d8f', tileDark: '#264653', glow: '#2a9d8f', floor: '#264653' }, // Eergu'na (Grassland)
  { color: '#caf0f8', border: '#90e0ef', tileLight: '#00b4d8', tileDark: '#03045e', glow: '#90e0ef', floor: '#0077b6' }, // Hailar (Ice Blue)
  { color: '#6c757d', border: '#adb5bd', tileLight: '#ced4da', tileDark: '#343a40', glow: '#adb5bd', floor: '#212529' }, // Suzhou (White Wall/Grey Tile)
  { color: '#83c5be', border: '#edf6f9', tileLight: '#83c5be', tileDark: '#006d77', glow: '#83c5be', floor: '#006d77' }, // Hangzhou (Lake Green)
  { color: '#3a0ca3', border: '#4361ee', tileLight: '#4cc9f0', tileDark: '#3a0ca3', glow: '#4361ee', floor: '#3f37c9' }, // Shanghai Bund (Neon)
  { color: '#7209b7', border: '#560bad', tileLight: '#b5179e', tileDark: '#3a0ca3', glow: '#b5179e', floor: '#240046' }, // Shanghai Lujiazui (Cyber)
  { color: '#ff006e', border: '#ffbe0b', tileLight: '#fb5607', tileDark: '#8338ec', glow: '#ff006e', floor: '#3a86ff' }, // Final (Love)
];

// Distinct Piano Tracks for each level (High Quality Piano Selections)
export const MAP_BGM_LIST = [
  'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=ambient-piano-12526.mp3', // Round 1: Chengdu - Relaxed
  'https://cdn.pixabay.com/download/audio/2022/03/24/audio_5c58036472.mp3?filename=peaceful-piano-111526.mp3', // Round 2: Dujiangyan - Flowing
  'https://cdn.pixabay.com/download/audio/2021/09/06/audio_a5082860e3.mp3?filename=upbeat-pop-8679.mp3', // Round 3: Changsha - Playful (Keep upbeat for spicy food vibe)
  'https://cdn.pixabay.com/download/audio/2022/03/09/audio_c8c8a73467.mp3?filename=emotional-piano-111479.mp3', // Round 4: Wuhan - Emotional
  'https://cdn.pixabay.com/download/audio/2022/05/05/audio_13b4733020.mp3?filename=soft-piano-112605.mp3', // Round 5: Guangzhou - Soft
  'https://cdn.pixabay.com/download/audio/2020/10/23/audio_50980a2b0d.mp3?filename=cinematic-fairy-tale-story-main-8627.mp3', // Round 6: Beijing - Cinematic/Grand
  'https://cdn.pixabay.com/download/audio/2021/11/23/audio_035a326936.mp3?filename=classic-piano-112622.mp3', // Round 7: Tianjin - Classic
  'https://cdn.pixabay.com/download/audio/2022/04/27/audio_3072717b9e.mp3?filename=sad-piano-1117.mp3', // Round 8: Manzhouli - Cold/Sad
  'https://cdn.pixabay.com/download/audio/2022/05/22/audio_d172d9438d.mp3?filename=motivational-piano-113862.mp3', // Round 9: Eergu'na - Motivational/Wide
  'https://cdn.pixabay.com/download/audio/2022/01/26/audio_d642690b9b.mp3?filename=battle-music-10555.mp3', // Round 10: Hailar (Boss) - Intense
  'https://cdn.pixabay.com/download/audio/2022/02/07/audio_6e72803b05.mp3?filename=piano-romantic-10276.mp3', // Round 11: Suzhou - Romantic
  'https://cdn.pixabay.com/download/audio/2022/03/10/audio_c8c8a73467.mp3?filename=epic-piano-111878.mp3', // Round 12: Hangzhou - Epic/Moving
  'https://cdn.pixabay.com/download/audio/2022/05/17/audio_9c2d269c5a.mp3?filename=hopeful-piano-113461.mp3', // Round 13: Shanghai Bund - Hopeful
  'https://cdn.pixabay.com/download/audio/2022/04/29/audio_e86e721551.mp3?filename=inspiring-piano-112647.mp3', // Round 14: Lujiazui - Inspiring
  'https://cdn.pixabay.com/download/audio/2020/11/10/audio_547c9f8e68.mp3?filename=piano-moment-9817.mp3' // Round 15: Final - Beautiful Ending
];

export const AUDIO_SOURCES = {
  BGM: {
    MENU: 'https://cdn.pixabay.com/download/audio/2022/02/10/audio_fc581693e3.mp3?filename=relaxing-piano-music-10137.mp3',
    VICTORY: 'https://cdn.pixabay.com/download/audio/2021/11/25/audio_91b731b76e.mp3?filename=piano-moment-113552.mp3',
    GAME_OVER: 'https://cdn.pixabay.com/download/audio/2021/08/09/audio_982d142447.mp3?filename=sad-piano-1117.mp3'
  },
  SFX: {
    ATTACK: 'https://assets.mixkit.co/active_storage/sfx/212/212-preview.mp3',
    HIT: 'https://assets.mixkit.co/active_storage/sfx/216/216-preview.mp3',
    BUY: 'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3',
    REROLL: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
    LEVEL_UP: 'https://assets.mixkit.co/active_storage/sfx/1110/1110-preview.mp3',
    VICTORY_STINGER: 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3',
    GAME_START: 'https://assets.mixkit.co/active_storage/sfx/1437/1437-preview.mp3'
  }
};

export const SYNERGIES: Record<string, SynergyDef> = {
  'Warrior': {
    id: 'Warrior',
    name: '守护',
    description: '坚定的守护者，获得额外的防御力。',
    icon: '🛡️',
    breakpoints: [
      { 
        count: 2, 
        effectDesc: '所有友军守护单位 +30 防御',
        apply: (s) => ({ ...s, defense: s.defense + 30 })
      },
      { 
        count: 4, 
        effectDesc: '所有友军守护单位 +80 防御',
        apply: (s) => ({ ...s, defense: s.defense + 80 })
      }
    ]
  },
  'Mage': {
    id: 'Mage',
    name: '灵感',
    description: '充满灵感的创造者，强化攻击力。',
    icon: '✨',
    breakpoints: [
      { 
        count: 2, 
        effectDesc: '所有友军灵感单位 +40 攻击力',
        apply: (s) => ({ ...s, attack: s.attack + 40 })
      },
      { 
        count: 4, 
        effectDesc: '所有友军灵感单位 +100 攻击力',
        apply: (s) => ({ ...s, attack: s.attack + 100 })
      }
    ]
  },
  'Tank': {
    id: 'Tank',
    name: '阻碍',
    description: '难以逾越的困难。',
    icon: '🧱',
    breakpoints: [
      { 
        count: 1, 
        effectDesc: '所有阻碍单位 +300 生命值',
        apply: (s) => ({ ...s, maxHp: s.maxHp + 300 })
      }
    ]
  },
  'Love': {
    id: 'Love',
    name: '真爱',
    description: '小胡和可文的羁绊。',
    icon: '❤️',
    breakpoints: [
      { 
        count: 2, 
        effectDesc: '小胡和可文全属性 +20%，并且初始法力值全满',
        apply: (s) => ({ 
          ...s, 
          maxHp: s.maxHp * 1.2, 
          attack: s.attack * 1.2, 
          defense: s.defense * 1.2 
        })
      }
    ]
  },
  'Archer': {
    id: 'Archer',
    name: '陪伴',
    description: '长久的陪伴让行动更敏捷。',
    icon: '🏹',
    breakpoints: [
      { 
        count: 2, 
        effectDesc: '所有友军陪伴单位攻速 +30%',
        apply: (s) => ({ ...s, attackSpeed: s.attackSpeed * 1.3 })
      }
    ]
  }
};

// Base CDN URL for 3D Emojis (using JSDelivr for better stability)
const EMOJI_BASE = "https://cdn.jsdelivr.net/gh/Tarikul-Islam-Anik/Animated-Fluent-Emojis@master/Emojis";

export const UNIT_TEMPLATES: Record<string, Omit<Unit, 'id' | 'position' | 'currentHp' | 'currentMana' | 'isEnemy' | 'actionState' | 'actionId' | 'baseStats'>> = {
  'xiaohu': {
    templateId: 'xiaohu',
    name: '小胡',
    unitClass: UnitClass.WARRIOR,
    traits: ['Warrior', 'Love'],
    level: 1,
    cost: 1,
    stats: {
      maxHp: 600,
      attack: 50,
      defense: 30,
      range: 1,
      attackSpeed: 0.7,
      manaMax: 100
    },
    // Handsome Anime Boy: Short spiky black hair, determined eyes, no facial hair
    avatar: 'https://api.dicebear.com/9.x/adventurer/svg?seed=XiaoHuHero&hair=short16&hairColor=0e0e0e&skinColor=ffe0bd&eyes=variant12&eyebrows=variant12&mouth=variant02',
    description: '热血的前端战士，为了守护发际线和可文而战。',
    skillName: '代码冲撞'
  },
  'kewen': {
    templateId: 'kewen',
    name: '可文',
    unitClass: UnitClass.MAGE,
    traits: ['Mage', 'Love'],
    level: 1,
    cost: 1,
    stats: {
      maxHp: 450,
      attack: 40,
      defense: 15,
      range: 3,
      attackSpeed: 0.6,
      manaMax: 80
    },
    // Beautiful Anime Girl: Long straight black hair (Hime cut), blush, gentle eyes
    avatar: 'https://api.dicebear.com/9.x/adventurer/svg?seed=KeWenPrincess&hair=long01&hairColor=0e0e0e&skinColor=ffe0bd&eyes=variant02&blush=true&mouth=variant12',
    description: '温柔的后端法师，逻辑清晰，是小胡的最强后盾。',
    skillName: '治愈之光'
  },
  'coder_a': {
    templateId: 'coder_a',
    name: '小胡的手机',
    unitClass: UnitClass.ARCHER,
    traits: ['Archer'],
    level: 1,
    cost: 1,
    stats: {
      maxHp: 550,
      attack: 45,
      defense: 25,
      range: 3,
      attackSpeed: 0.75,
      manaMax: 90
    },
    avatar: `${EMOJI_BASE}/Objects/Mobile%20Phone.png`,
    description: '记录了无数甜蜜瞬间。',
    skillName: '连拍'
  },
  'designer': {
    templateId: 'designer',
    name: '可文的帽子',
    unitClass: UnitClass.MAGE,
    traits: ['Mage'],
    level: 1,
    cost: 2,
    stats: {
      maxHp: 400,
      attack: 60,
      defense: 10,
      range: 4,
      attackSpeed: 0.8,
      manaMax: 90
    },
    // Using Crown as a stable alternative for Hat
    avatar: `${EMOJI_BASE}/Clothing/Crown.png`,
    description: '冬天最温暖的守护。',
    skillName: '暖心'
  },
  'pm': {
    templateId: 'pm',
    name: '鸡腿',
    unitClass: UnitClass.TANK,
    traits: ['Tank'],
    level: 1,
    cost: 2,
    stats: {
      maxHp: 800,
      attack: 30,
      defense: 40,
      range: 1,
      attackSpeed: 0.5,
      manaMax: 100
    },
    avatar: `${EMOJI_BASE}/Food/Meat%20on%20Bone.png`,
    description: '吃饱了才有力气减肥。',
    skillName: '大快朵颐'
  },
  'senior': {
    templateId: 'senior',
    name: '毕业证书',
    unitClass: UnitClass.WARRIOR,
    traits: ['Warrior'],
    level: 1,
    cost: 3,
    stats: {
      maxHp: 600,
      attack: 70,
      defense: 30,
      range: 1,
      attackSpeed: 0.7,
      manaMax: 120
    },
    avatar: `${EMOJI_BASE}/Objects/Page%20with%20Curl.png`,
    description: '共同努力的见证。',
    skillName: '知识冲击'
  },
  'tc_minion': {
    templateId: 'tc_minion',
    name: 'TC的小兵',
    unitClass: UnitClass.MINION,
    traits: [],
    level: 1,
    cost: 0,
    stats: {
      maxHp: 300,
      attack: 30,
      defense: 5,
      range: 1,
      attackSpeed: 0.6,
      manaMax: 0
    },
    avatar: `${EMOJI_BASE}/Animals/Ant.png`,
    description: '普通的程序错误。',
    skillName: '报错'
  },
  'ex': {
    templateId: 'ex',
    name: 'EX',
    unitClass: UnitClass.WARRIOR,
    traits: [],
    level: 2,
    cost: 0,
    stats: {
      maxHp: 800,
      attack: 60,
      defense: 30,
      range: 1,
      attackSpeed: 0.7,
      manaMax: 0
    },
    // Female Anime Avatar: Long wild hair, red/purple tone, sharp eyes (Antagonist vibe)
    avatar: 'https://api.dicebear.com/9.x/adventurer/svg?seed=ExGf&hair=long20&hairColor=e11d48&skinColor=ffe0bd&eyes=variant15&eyebrows=variant10&mouth=variant05',
    description: '阴魂不散的前任。',
    skillName: '情感勒索'
  },
  'tc': {
    templateId: 'tc',
    name: 'TC',
    unitClass: UnitClass.TANK,
    traits: [],
    level: 3,
    cost: 0,
    stats: {
      maxHp: 2000,
      attack: 100,
      defense: 50,
      range: 1,
      attackSpeed: 0.5,
      manaMax: 100
    },
    avatar: `${EMOJI_BASE}/Smilies/Robot.png`,
    description: '强大的技术总监。',
    skillName: '裁员'
  },
  'zhuge_minion': {
    templateId: 'zhuge_minion',
    name: '诸葛亮的小弟',
    unitClass: UnitClass.MINION,
    traits: [],
    level: 1,
    cost: 0,
    stats: {
      maxHp: 500,
      attack: 50,
      defense: 10,
      range: 1,
      attackSpeed: 0.6,
      manaMax: 0
    },
    avatar: `${EMOJI_BASE}/People/Guard.png`,
    description: '借箭的工具人。',
    skillName: '格挡'
  },
  'zhuge_baby': {
    templateId: 'zhuge_baby',
    name: '诸葛亮的宝宝',
    unitClass: UnitClass.TANK,
    traits: [],
    level: 2,
    cost: 0,
    stats: {
      maxHp: 1000,
      attack: 0,
      defense: 100,
      range: 1,
      attackSpeed: 0.1,
      manaMax: 0
    },
    avatar: `${EMOJI_BASE}/Symbols/Yin%20Yang.png`,
    description: '坚固的防御工事。',
    skillName: '困敌'
  },
  'zhuge': {
    templateId: 'zhuge',
    name: '诸葛亮',
    unitClass: UnitClass.MAGE,
    traits: [],
    level: 3,
    cost: 0,
    stats: {
      maxHp: 3000,
      attack: 150,
      defense: 40,
      range: 4,
      attackSpeed: 0.8,
      manaMax: 100
    },
    avatar: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Zhuge&hair=short16&hairColor=eeeeee&glasses=variant02',
    description: '算无遗策的最终Boss。',
    skillName: '东风破'
  }
};
