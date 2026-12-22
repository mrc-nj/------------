/**
 * data.js —— 模拟数据层（武汉学院实景版）
 * 使用数组 + 对象保存饮品信息，不依赖服务器与数据库。
 * 店铺取材于武汉学院（武汉市江夏区黄家湖大道 333 号）校内与东门外东澜岸商圈：
 * 楚园食堂、汉园食堂、陈一丹伉俪图书馆「笔迹轻咖」、校内商业街「笔迹轻咖（校友之家店）」、
 * 西区 8 栋「库迪咖啡」、东门东澜岸步行街「茶百道」。
 */

/* 饮品分类 */
const CATEGORIES = [
  { key: 'all', name: '全部饮品' },
  { key: 'milktea', name: '奶茶 / 奶盖' },
  { key: 'fruittea', name: '果茶 / 鲜果' },
  { key: 'coffee', name: '咖啡' },
  { key: 'puretea', name: '纯茶 / 轻饮' },
  { key: 'yogurt', name: '酸奶 / 冰沙' }
];

/* 饮品数据：12 款，覆盖 6 家校园店铺 */
const DRINKS = [
  {
    id: 1,
    name: '黑糖珍珠鲜奶',
    shop: '楚园食堂 · 二楼茶饮档',
    place: '楚园食堂二楼东侧，从软件工程教学楼步行约 6 分钟',
    category: 'milktea',
    price: 9,
    rating: 4.8,
    ratingCount: 326,
    tags: ['招牌', '珍珠控', '早八必备'],
    desc: '手炒黑糖挂壁，搭配现煮珍珠与冷藏鲜奶，甜度可选七分糖。楚园离教学楼近，早八路上顺手带一杯最方便。',
    ingredients: ['黑糖糖浆', '木薯珍珠', '纯牛奶', '少量淡奶油'],
    recommend: '少冰 · 七分糖',
    colors: ['#8a5a3b', '#d8a678'],
    ice: true,
    reviews: [
      { user: '软件 2406 李同学', rating: 5, content: '珍珠很弹，黑糖味够浓，9 块钱在学生食堂算很良心了。', date: '2026-12-02' },
      { user: '周同学', rating: 4, content: '甜度偏高，下次准备点五分糖，出杯速度很快，赶早八不耽误。', date: '2026-11-28' }
    ]
  },
  {
    id: 2,
    name: '厚芋泥波波',
    shop: '楚园食堂 · 二楼茶饮档',
    place: '楚园食堂二楼东侧，与黑糖珍珠鲜奶同一档口',
    category: 'milktea',
    price: 11,
    rating: 4.7,
    ratingCount: 251,
    tags: ['现蒸芋泥', '饱腹', '热饮'],
    desc: '芋头现蒸手压成泥，铺满杯底三分之一，配小芋圆与鲜奶。武汉的冬天湖边风大，捧一杯从楚园走回兰蕙斋正好暖手。',
    ingredients: ['芋头', '小芋圆', '纯牛奶', '炼乳'],
    recommend: '热饮 · 五分糖',
    colors: ['#9a76b8', '#e2d1f0'],
    ice: false,
    reviews: [
      { user: '何同学', rating: 5, content: '芋泥很细腻，能吃到芋头颗粒，一杯下去直接当午饭。', date: '2026-12-06' }
    ]
  },
  {
    id: 3,
    name: '桂花乌龙轻乳茶',
    shop: '汉园食堂 · 一楼水吧',
    place: '汉园食堂一楼靠自习区一侧，跨过水渠即到',
    category: 'puretea',
    price: 8,
    rating: 4.5,
    ratingCount: 174,
    tags: ['低卡', '花香', '解腻'],
    desc: '乌龙茶冷萃打底，撒少许干桂花，只加少量轻乳。汉园自习区就在旁边，饭后带一杯回去写代码刚好解腻。',
    ingredients: ['乌龙茶', '干桂花', '轻乳', '冰糖'],
    recommend: '去冰 · 三分糖',
    colors: ['#c8a24a', '#f3e2b0'],
    ice: false,
    reviews: [
      { user: '林同学', rating: 5, content: '桂花香很明显，喝完不齁，减脂期也能喝。', date: '2026-11-29' },
      { user: '郑同学', rating: 4, content: '味道偏淡，喜欢浓一点的可能会觉得没味道。', date: '2026-11-20' }
    ]
  },
  {
    id: 4,
    name: '柠檬蜂蜜绿茶',
    shop: '汉园食堂 · 一楼水吧',
    place: '汉园食堂一楼水吧，靠近餐具回收处',
    category: 'puretea',
    price: 7,
    rating: 4.3,
    ratingCount: 143,
    tags: ['现榨', '解渴', '最便宜'],
    desc: '香水柠檬现切手捣，配茉莉绿茶与蜂蜜，酸度可以按需求调整。体育馆上完体育课、绕湖跑完步来一杯最合适。',
    ingredients: ['香水柠檬', '茉莉绿茶', '蜂蜜'],
    recommend: '多冰 · 五分糖',
    colors: ['#b7c93f', '#eef5b8'],
    ice: true,
    reviews: [
      { user: '马同学', rating: 4, content: '七块钱一大杯，打完球来一杯很爽，就是柠檬籽有点多。', date: '2026-11-27' }
    ]
  },
  {
    id: 5,
    name: '生椰拿铁',
    shop: '库迪咖啡 · 西区 8 栋',
    place: '西区宿舍 8 栋楼下门面，回宿舍顺路，支持小程序自提',
    category: 'coffee',
    price: 12,
    rating: 4.6,
    ratingCount: 208,
    tags: ['自习必备', '低糖', '自提'],
    desc: '双份意式浓缩配生椰乳，入口顺滑不苦涩。西区宿舍楼下这家晚上十点还开着，赶实验报告时是最近的补给点。',
    ingredients: ['意式浓缩', '生椰乳', '冰块'],
    recommend: '少冰 · 不加糖',
    colors: ['#6b4630', '#e6d3b3'],
    ice: true,
    reviews: [
      { user: '赵同学', rating: 5, content: '比外面连锁店便宜，味道居然不差，椰香很足，排队也不久。', date: '2026-12-01' },
      { user: '孙同学', rating: 4, content: '咖啡因有点猛，晚上七点喝完直接熬到两点，改代码慎点。', date: '2026-11-25' }
    ]
  },
  {
    id: 6,
    name: '冰美式（大杯）',
    shop: '库迪咖啡 · 西区 8 栋',
    place: '西区宿舍 8 栋楼下门面，早八前 7:30 开始营业',
    category: 'coffee',
    price: 8,
    rating: 4.2,
    ratingCount: 187,
    tags: ['零糖', '提神', '最便宜咖啡'],
    desc: '当日现磨豆萃取，酸苦平衡，自带杯还能减 1 元。期末考试周出现在自习室桌上频率最高的一杯。',
    ingredients: ['现磨咖啡豆', '纯净水'],
    recommend: '热饮 · 不加糖',
    colors: ['#3f2a1d', '#8b6a4f'],
    ice: false,
    reviews: [
      { user: '杨同学', rating: 4, content: '八块钱一大杯美式，写代码的时候必备，稍微有点苦。', date: '2026-12-04' },
      { user: '刘同学', rating: 4, content: '西区宿舍楼下就有，晚上来自习完带一杯回寝室很方便。', date: '2026-11-26' }
    ]
  },
  {
    id: 7,
    name: '燕麦拿铁',
    shop: '图书馆 · 笔迹轻咖',
    place: '陈一丹伉俪图书馆一楼西侧，刷脸进馆即到，靠湖一侧有落地窗座位',
    category: 'coffee',
    price: 13,
    rating: 4.9,
    ratingCount: 412,
    tags: ['图书馆限定', '湖边座位', '高评分'],
    desc: '燕麦奶与浓缩比例调得柔和，几乎喝不出苦味。图书馆一楼这家「笔迹轻咖」是校友创办的校园品牌，端着杯子往西侧落地窗一坐，抬头就是黄家湖。',
    ingredients: ['意式浓缩', '燕麦奶'],
    recommend: '热饮 · 不加糖',
    colors: ['#8a6a4a', '#efe0c8'],
    ice: false,
    reviews: [
      { user: '陈同学', rating: 5, content: '图书馆里就能买到咖啡，冬天不用顶着湖风跑出去，太幸福了。', date: '2026-12-05' },
      { user: '吴同学', rating: 5, content: '燕麦奶很顺，苦味淡，边看书边喝刚好，复习周几乎每天一杯。', date: '2026-11-30' }
    ]
  },
  {
    id: 8,
    name: '西柚气泡冷萃',
    shop: '图书馆 · 笔迹轻咖',
    place: '陈一丹伉俪图书馆一楼西侧吧台，可堂食也可带走',
    category: 'fruittea',
    price: 14,
    rating: 4.6,
    ratingCount: 118,
    tags: ['气泡感', '微苦', '低糖'],
    desc: '冷萃茶配现榨西柚汁，注入气泡水，微苦回甘。夏天从图书馆出来走到企鹅广场那段路，喝这个最解暑。',
    ingredients: ['红西柚', '冷萃茶', '气泡水'],
    recommend: '多冰 · 三分糖',
    colors: ['#e07a5f', '#ffd7c2'],
    ice: true,
    reviews: [
      { user: '邓同学', rating: 5, content: '气泡很足，西柚的苦味刚好压住甜味，很清爽。', date: '2026-11-21' }
    ]
  },
  {
    id: 9,
    name: '杨枝甘露',
    shop: '茶百道 · 东澜岸步行街',
    place: '东门外出，东澜岸步行街内，地铁 8 号线出站回校路上顺路',
    category: 'fruittea',
    price: 15,
    rating: 4.8,
    ratingCount: 289,
    tags: ['芒果控', '西米', '周末出门'],
    desc: '芒果打底，加入西柚粒与西米，椰浆调和出绵密口感。周末去东澜岸吃饭时几乎人手一杯，人多建议小程序先点单。',
    ingredients: ['芒果', '西柚粒', '西米', '椰浆'],
    recommend: '正常冰 · 七分糖',
    colors: ['#e89c1c', '#ffe08a'],
    ice: true,
    reviews: [
      { user: '黄同学', rating: 5, content: '芒果味很正，不是香精味，西米煮得刚好不夹生。', date: '2026-12-03' }
    ]
  },
  {
    id: 10,
    name: '芝士葡萄冻冻',
    shop: '茶百道 · 东澜岸步行街',
    place: '东门外出，东澜岸步行街内，距校门口约 10 分钟步行',
    category: 'fruittea',
    price: 16,
    rating: 4.7,
    ratingCount: 246,
    tags: ['果肉多', '咸香奶盖', '排队久'],
    desc: '葡萄果肉铺满杯底，上层是微咸芝士奶盖，配冻冻增加口感。东澜岸这家周末下午常要等二十分钟，建议避开饭点。',
    ingredients: ['葡萄果肉', '茉莉绿茶', '芝士奶盖', '冻冻'],
    recommend: '少冰 · 五分糖',
    colors: ['#7f5aa8', '#c9b3e6'],
    ice: true,
    reviews: [
      { user: '许同学', rating: 5, content: '果肉是真的多，吸管都能吸到葡萄粒，奶盖咸香不腻。', date: '2026-12-06' },
      { user: '吴同学', rating: 4, content: '味道没问题，就是周末排队有点久，建议先在小程序下单。', date: '2026-11-30' }
    ]
  },
  {
    id: 11,
    name: '草莓酸奶昔',
    shop: '商业街 · 笔迹轻咖（校友之家店）',
    place: '校内商业街中段，校友之家旁，靠近桂檀斋宿舍',
    category: 'yogurt',
    price: 14,
    rating: 4.8,
    ratingCount: 231,
    tags: ['当季草莓', '高颜值', '拍照出片'],
    desc: '当季草莓捣碎，加入活菌酸奶与少量气泡水，粉白分层。商业街这家是校友回校开的分店，座位多，适合小组讨论。',
    ingredients: ['草莓', '活菌酸奶', '气泡水', '冰糖'],
    recommend: '少冰 · 五分糖',
    colors: ['#e2647f', '#ffd0da'],
    ice: true,
    reviews: [
      { user: '钟同学', rating: 5, content: '颜值确实高，草莓是新鲜的，不是果酱兑的，坐店里写作业也不吵。', date: '2026-12-07' }
    ]
  },
  {
    id: 12,
    name: '四季春玛奇朵',
    shop: '商业街 · 笔迹轻咖（校友之家店）',
    place: '校内商业街中段，校友之家旁，晚上十点前营业',
    category: 'milktea',
    price: 12,
    rating: 4.5,
    ratingCount: 165,
    tags: ['茶香', '奶盖', '日常口粮'],
    desc: '四季春茶汤清香回甘，顶部覆盖咸甜奶盖，搅拌均匀后是标准的台式奶茶风味。价格比东澜岸便宜，学生党日常口粮。',
    ingredients: ['四季春茶', '奶盖', '冰糖'],
    recommend: '少冰 · 七分糖',
    colors: ['#7fa86b', '#dcecc9'],
    ice: true,
    reviews: [
      { user: '冯同学', rating: 5, content: '茶味比一般奶茶重，喝完不会觉得糊嘴，回购很多次。', date: '2026-11-24' }
    ]
  }
];