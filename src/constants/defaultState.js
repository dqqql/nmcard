export function normalizeTraitType(type) {
  if (!type || type === '常驻') return '被动';
  return type;
}

export function normalizeTraitCostType(costType) {
  if (!costType) return '历练点';
  if (costType === '气血' || costType === '气血格') return '血量格';
  if (costType === '寿元') return '其他';
  if (costType === '灵石') return '其他';
  return costType;
}

export function deepClone(obj) {
  if (obj == null) return obj;
  return JSON.parse(JSON.stringify(obj));
}

export const DEFAULT_STATE = {
  /* Common fields */
  cardType: 'environment', // environment | faction | location | stronghold | enemy | npc
  cardPageMode: 'single',  // 'single' | 'double'
  name: '',
  rank: '',
  description: '',
  tendencies: '',

  /* Environment specific */
  envType: '险境',         // 探索 | 社交 | 险境 | 事件
  envDifficulty: 10,
  envRisks: '',

  /* Faction specific */
  facDifficulty: 12,
  facRisks: '',
  facAllies: '',
  facLocation: '',
  facKeyNPCs: '',
  facRelation: -1,         // -1: none, 0:死敌, 1:交战, 2:敌对, 3:不和, 4:无关, 5:相识, 6:友善, 7:合作, 8:同盟
  facRelations: null,       // Unified relations; null reads legacy fields.
  facOtherRelations: [],   // [{targetName: '', relation: 4, relationType: 'faction'|'person'}]

  /* Location specific */
  locTerrain: '',
  locTheme: '',
  locFactions: '',
  locEnvs: '',
  locMainEvents: '',
  locDangers: '',
  locDiscoveries: '',
  locSubLocations: [],     // [{name: '', desc: ''}]

  /* Stronghold specific */
  strDifficulty: 8,
  strAllies: [],           // [{name: '', desc: ''}]

  /* Enemy specific */
  enemyRealm: '筑基',       // 练气 | 筑基 | 金丹 | 元婴 | 化神
  enemyNemesis: '普通',     // 普通 | 次要宿敌 | 主要宿敌 | 终极宿敌
  enemyMotive: '',
  enemyDifficulty: 9,
  enemyAttributes: [4, 2, 1, 0], // 仙躯、身法、神魂、灵蕴
  enemyAttributePreset: '仙躯型',
  enemyAttributesCustomized: false,
  enemyRounds: 1,
  enemyCounterTimes: 1,
  enemyMeditationTimes: 1,
  enemyRoundCount: 3,
  enemyShentong: 2,
  enemyMifa: 1,
  enemyShentongState: [],
  enemyMifaState: [],
  enemyShentongProgress: 0,
  enemyMifaProgress: 0,

  enemyRoundsMode: 'grid',  // 'grid' | 'number'
  enemyCounterMode: 'grid',
  enemyMeditationMode: 'grid',
  enemyRoundsState: [],
  enemyCounterState: [],
  enemyMeditationState: [],

  enemyTemplate: '精英',    // 杂兵 | 精英 | 头目 | 首领 | 大敌 | 集群 | 自定义
  enemyTemplateX: 1,       // 1 ~ 6 for 大敌
  enemyHP: 4,
  enemyHPUnit: 20,
  enemyQi: 8,
  enemyGuard: 1,
  enemyGuardDesc: '被破罡后扣除1格，护体格归零后陷入脆弱并进入虚损状态，虚损状态被破罡受到双倍伤害，直到下个轮次结束后恢复满护体格。',
  enemyExtraAbilities: [
    { name: '普攻', desc: '轻巧动作，对近距离范围内1名目标造成【轻度伤害】', type: 'basic' },
    { name: '神通一', desc: '轻巧动作，扣除1神通点，对近距离范围内1名目标造成【中度伤害】', type: 'normal' },
    { name: '神通二', desc: '轻巧动作，扣除1神通点，对中距离1名目标造成【重度伤害】', type: 'normal' },
    { name: '秘法', desc: '全力动作，扣除1秘法点，对中距离范围内2名目标造成【重度伤害】', type: 'secret' },
    { name: '大敌秘法', desc: '全力动作，扣除1秘法点，对远距离范围内1名目标造成【巨量伤害】', type: 'secret' }
  ],
  enemyHPState: [],        // 'full' | 'damaged' | 'broken'
  enemyQiState: [],
  enemyGuardState: [],
  enemyObsessionName: null, // null migrates the names on legacy cells
  enemyObsessions: [],     // [{ status: 'empty'|'checked'|'crossed' }]

  /* NPC specific */
  npcAffiliation: '',
  npcRealm: '筑基',
  npcMotive: '',
  npcTraits: '',
  npcRelations: null,       // [{targetName, targetType, score: -6..6, tag}]
  npcFacRelations: [],     // [{targetName: '', relation: -1}]
  npcPCRelations: [],      // [{targetName: '', factionRelation: -1, personRelation: -1}]
  npcNPCRelations: [],     // [{targetName: '', factionRelation: -1, personRelation: -1}]

  /* Traits */
  traits: [],

  /* Image — Ink Wash System */
  image: {
    src: '',
    inkStyle: 'none',      // 'none' | 'wash' | 'contrast' | 'silhouette'
    opacity: 0.2,
    posX: 50,
    posY: 50,
    scale: 100
  },

  /* Appearance */
  palette: 'ink',          // 'ink' | 'bamboo' | 'cinnabar' | 'custom'
  customColors: {
    primary: '#1C1E21',
    accent: '#8C3A3A',
    bgCard: '#F9F8F5',
    text: '#211D1D'
  }
};

export const RELATION_LABELS = ['死敌', '交战', '敌对', '不和', '无关', '相识', '友善', '合作', '同盟'];
export const NPC_FAVOR_LABELS = ['死敌', '仇视', '交恶', '不和', '无关', '初识', '友善', '知己', '至交'];

export function getDemoData(type) {
  const demo = deepClone(DEFAULT_STATE);
  demo.cardType = type;
  demo.cardPageMode = (type === 'location' || type === 'enemy') ? 'double' : 'single';

  const typeNames = {
    environment: '环境',
    faction: '势力',
    location: '地点',
    stronghold: '据点',
    enemy: '敌人',
    npc: 'NPC'
  };

  demo.name = typeNames[type] || '卡片';
  demo.description = `此处为${typeNames[type]}卡的==核心描述==文本，支持**粗体**与*斜体*，以及【动作动作方括号】高亮。`;
  demo.tendencies = '趋向一、趋向二、趋向三';
  demo.traits = [
    {
      name: '示例被动特性',
      type: '被动',
      cost: 0,
      costType: '历练点',
      desc: '此处描述该被动特性的具体效果与触发机制。',
      status: 'active',
      flavor: '*风味文字*——可在此处补充==叙事细节==。',
      source: '基础规则'
    },
    {
      name: '示例主动特性',
      type: '主动',
      cost: 2,
      costType: '历练点',
      desc: '消耗2历练点，对目标施加【压制效果】，持续至下轮开始。',
      status: 'inactive',
      flavor: '“心有执念，剑出无回。”',
      source: '自创秘籍'
    }
  ];

  if (type === 'environment') {
    demo.name = '落霞古林';
    demo.envType = '险境';
    demo.envDifficulty = 8;
    demo.envRisks = '血魔狼、赤红鹰、鲜血巨蟒';
    demo.description = '常年被赤红瘴气笼罩的原始古林，据说林深处有古修士遗府，引来诸多散修与妖兽争斗。';
  } else if (type === 'faction') {
    demo.name = '青云宗外门';
    demo.facDifficulty = 10;
    demo.facRisks = '魔宗密探渗透、灵脉枯竭';
    demo.facAllies = '天剑门、百草阁';
    demo.facRelation = 6;
    demo.facLocation = '青云主峰山脚迎仙崖';
    demo.facKeyNPCs = '执事长老陆青、传功教习白素素';
  } else if (type === 'location') {
    demo.name = '万剑绝壁';
    demo.locTerrain = '群山环绕的幽深剑壑，如被神剑一劈两半';
    demo.locTheme = '仙凡有别，人心不足蛇吞象';
    demo.locFactions = '青云宗、血魔教散修';
    demo.locEnvs = '剑意风暴、迷雾深谷';
    demo.locMainEvents = '十年一度的剑池开灵、封魔印松动';
    demo.locDangers = '残破剑煞、入魔剑魂';
    demo.locDiscoveries = '上古残篇断剑、天外陨铁石';
    demo.locSubLocations = [
      { name: '剑碑古道', desc: '刻满古剑招式的狭长石道，常有剑修在此参悟。' },
      { name: '陨仙剑池', desc: '深不见底的寒潭，潭底插满历代坐化长老佩剑。' }
    ];
  } else if (type === 'stronghold') {
    demo.name = '断魂关隘';
    demo.strDifficulty = 8;
    demo.strAllies = [
      { name: '守山长老', desc: '*镇守山门*已有百年，==修为深不可测==。' },
      { name: '阵法傀儡', desc: '以灵石驱动的守城玄铁战俑。' }
    ];
  } else if (type === 'enemy') {
    demo.name = '黑风煞主';
    demo.rank = '魔道巨擘';
    demo.enemyRealm = '筑基';
    demo.enemyMotive = '夺取秘宝、血祭破境';
    demo.enemyTemplate = '精英';
    demo.enemyHP = 4;
    demo.enemyHPUnit = 20;
    demo.enemyQi = 8;
    demo.enemyGuard = 1;
    demo.enemyShentong = 2;
    demo.enemyMifa = 1;
    demo.enemyRounds = 2;
    demo.enemyCounterTimes = 2;
    demo.enemyHPState = ['full', 'full', 'full', 'full', 'full', 'full', 'full', 'full'];
    demo.enemyQiState = ['full', 'full', 'full', 'full', 'full', 'full', 'full', 'full', 'full', 'full', 'full', 'full', 'full', 'full', 'full', 'full'];
    demo.enemyGuardState = ['full'];
  } else if (type === 'npc') {
    demo.name = '李长青';
    demo.rank = '外门执事';
    demo.npcAffiliation = '青云宗';
    demo.npcMotive = '守护师门、探寻剑道极致';
    demo.npcTraits = '正直、固执、护短、重情义';
    demo.npcRealm = '筑基';
    demo.npcFacRelations = [{ targetName: '血魔教', relation: 0 }];
    demo.npcPCRelations = [{ targetName: '全队道友', factionRelation: 6, personRelation: 7 }];
    demo.npcNPCRelations = [{ targetName: '丹霞仙子', factionRelation: 7, personRelation: 8 }];
  }

  return demo;
}
