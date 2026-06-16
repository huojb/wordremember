// ============================================================
// 内置词库 — 开箱即用, 不需要联网 / 不需要数据库
// 孩子: 人教版 PEP 小学常见词 (颜色/家庭/学校/动物/食物/情绪/身体/日常)
// 成人: CET-4 高频词
// 体积控制: 孩子约 48 词, 成人约 48 词, 够第一周用
// 后续可在设置页「自定义词单」里继续加
// ============================================================

import type { Word } from '@/types';

// —— 孩子 PEP 词 ——
export const PEP_WORDS: Omit<Word, 'id' | 'is_active'>[] = [
  // 颜色 color
  w('red', '/red/', '红色的', '红色的(颜色); 也可形容情绪"涨红的"', [{en:'The apple is red.',zh:'苹果是红色的。'}], [], [], ['red apple','red light'], 'grade_1', 'color', 1, '🍎'),
  w('blue', '/bluː/', '蓝色的', '蓝色的; 也指"忧郁的"', [{en:'The sky is blue.',zh:'天空是蓝色的。'}], ['azure'],['red'],['blue sky','feel blue'], 'grade_2', 'color', 1, '💙'),
  w('yellow', '/ˈjel.əʊ/', '黄色的', '黄色的', [{en:'The sun is yellow.',zh:'太阳是黄色的。'}], [],[],['yellow flower'], 'grade_2', 'color', 1, '💛'),
  w('green', '/ɡriːn/', '绿色的', '绿色的; 也指"环保的"', [{en:'The grass is green.',zh:'草是绿色的。'}], [],[],['green tree','go green'], 'grade_2', 'color', 1, '💚'),
  w('white', '/waɪt/', '白色的', '白色的', [{en:'Clouds are white.',zh:'云是白色的。'}], [],[],['white snow'], 'grade_2', 'color', 1, '🤍'),
  w('black', '/blæk/', '黑色的', '黑色的', [{en:'My cat is black.',zh:'我的猫是黑色的。'}], [],[],['black cat'], 'grade_2', 'color', 1, '🖤'),
  // 家庭 family
  w('mother', '/ˈmʌð.ər/', '妈妈', '母亲; 妈妈', [{en:'My mother is kind.',zh:'我妈妈很温柔。'}], ['mom','mum'],['father'],['mother\'s day'], 'grade_2', 'family', 1, '👩'),
  w('father', '/ˈfɑː.ðər/', '爸爸', '父亲; 爸爸', [{en:'My father is tall.',zh:'我爸爸很高。'}], ['dad','papa'],['mother'],['father\'s day'], 'grade_2', 'family', 1, '👨'),
  w('sister', '/ˈsɪs.tər/', '姐妹', '姐姐或妹妹', [{en:'I have a sister.',zh:'我有一个姐妹。'}], [],['brother'],['little sister'], 'grade_3', 'family', 1, '👧'),
  w('brother', '/ˈbrʌð.ər/', '兄弟', '哥哥或弟弟', [{en:'He is my brother.',zh:'他是我的兄弟。'}], [],['sister'],['big brother'], 'grade_3', 'family', 1, '👦'),
  w('baby', '/ˈbeɪ.bi/', '宝宝', '婴儿; 宝宝', [{en:'The baby is crying.',zh:'宝宝在哭。'}], ['infant'],[],['baby bottle'], 'grade_2', 'family', 1, '👶'),
  w('family', '/ˈfæm.əl.i/', '家庭', '家庭; 家人', [{en:'I love my family.',zh:'我爱我的家人。'}], [],[],['family member'], 'grade_4', 'family', 2, '👨‍👩‍👧'),
  // 动物 animal
  w('cat', '/kæt/', '猫', '猫; 猫科动物', [{en:'The cat is cute.',zh:'这只猫很可爱。'}], ['kitten'],['dog'],['pet cat'], 'grade_1', 'animal', 1, '🐱'),
  w('dog', '/dɒɡ/', '狗', '狗', [{en:'The dog is running.',zh:'狗在跑。'}], ['puppy'],['cat'],['pet dog'], 'grade_1', 'animal', 1, '🐶'),
  w('bird', '/bɜːd/', '鸟', '鸟', [{en:'A bird can fly.',zh:'鸟会飞。'}], [],[],['little bird'], 'grade_2', 'animal', 1, '🐦'),
  w('fish', '/fɪʃ/', '鱼', '鱼; 也可作动词"钓鱼"', [{en:'I see a fish.',zh:'我看到一条鱼。'}], [],[],['catch fish'], 'grade_2', 'animal', 1, '🐟'),
  w('rabbit', '/ˈræb.ɪt/', '兔子', '兔子', [{en:'The rabbit is white.',zh:'兔子是白色的。'}], ['bunny'],[],['rabbit hole'], 'grade_3', 'animal', 2, '🐰'),
  w('duck', '/dʌk/', '鸭子', '鸭; 鸭肉', [{en:'The duck swims.',zh:'鸭子游泳。'}], [],[],['rubber duck'], 'grade_2', 'animal', 1, '🦆'),
  w('pig', '/pɪɡ/', '猪', '猪', [{en:'The pig is pink.',zh:'猪是粉色的。'}], [],[],['piggy bank'], 'grade_3', 'animal', 1, '🐷'),
  w('horse', '/hɔːs/', '马', '马', [{en:'The horse runs fast.',zh:'马跑得快。'}], [],[],['ride a horse'], 'grade_4', 'animal', 2, '🐴'),
  // 食物 food
  w('apple', '/ˈæp.əl/', '苹果', '苹果; 一种水果', [{en:'I eat an apple.',zh:'我吃一个苹果。'}], [],[],['apple pie'], 'grade_3', 'food', 1, '🍎'),
  w('banana', '/bəˈnɑː.nə/', '香蕉', '香蕉', [{en:'The banana is yellow.',zh:'香蕉是黄色的。'}], [],[],[], 'grade_3', 'food', 1, '🍌'),
  w('bread', '/bred/', '面包', '面包', [{en:'I like bread.',zh:'我喜欢面包。'}], [],[],['eat bread'], 'grade_4', 'food', 2, '🍞'),
  w('milk', '/mɪlk/', '牛奶', '牛奶; 奶', [{en:'I drink milk.',zh:'我喝牛奶。'}], [],[],['glass of milk'], 'grade_3', 'food', 1, '🥛'),
  w('egg', '/eɡ/', '鸡蛋', '蛋; 鸡蛋', [{en:'I eat an egg.',zh:'我吃一个鸡蛋。'}], [],[],['boiled egg'], 'grade_3', 'food', 1, '🥚'),
  w('rice', '/raɪs/', '米饭', '米饭; 大米', [{en:'I eat rice.',zh:'我吃米饭。'}], [],[],['bowl of rice'], 'grade_4', 'food', 1, '🍚'),
  w('cake', '/keɪk/', '蛋糕', '蛋糕', [{en:'The cake is sweet.',zh:'蛋糕是甜的。'}], [],[],['birthday cake'], 'grade_4', 'food', 1, '🎂'),
  // 情绪 emotion
  w('happy', '/ˈhæp.i/', '开心的', '高兴的; 幸福的', [{en:'I am happy.',zh:'我很开心。'}], ['glad','joyful'],['sad'],['happy birthday'], 'grade_4', 'emotion', 2, '😊'),
  w('sad', '/sæd/', '伤心的', '悲伤的', [{en:'She is sad.',zh:'她很伤心。'}], ['upset'],['happy'],['feel sad'], 'grade_4', 'emotion', 2, '😢'),
  w('angry', '/ˈæŋ.ɡri/', '生气的', '生气的; 愤怒的', [{en:'Don\'t be angry.',zh:'别生气。'}], ['mad'],['calm'],['get angry'], 'grade_5', 'emotion', 2, '😠'),
  w('tired', '/ˈtaɪəd/', '累的', '疲倦的', [{en:'I am tired.',zh:'我很累。'}], ['sleepy'],['energetic'],['feel tired'], 'grade_5', 'emotion', 2, '😴'),
  // 学校 school
  w('book', '/bʊk/', '书', '书; 本子; 也可动词"预订"', [{en:'This is a book.',zh:'这是一本书。'}], [],[],['read a book'], 'grade_1', 'school', 1, '📖'),
  w('pen', '/pen/', '钢笔', '笔; 钢笔', [{en:'I write with a pen.',zh:'我用钢笔写字。'}], [],[],['pen and paper'], 'grade_2', 'school', 1, '🖊️'),
  w('school', '/skuːl/', '学校', '学校', [{en:'I go to school.',zh:'我去上学。'}], [],[],['go to school'], 'grade_3', 'school', 1, '🏫'),
  w('teacher', '/ˈtiː.tʃər/', '老师', '老师; 教师', [{en:'My teacher is nice.',zh:'我的老师很好。'}], [],[],['good teacher'], 'grade_3', 'school', 1, '👩‍🏫'),
  w('student', '/ˈstjuː.dənt/', '学生', '学生', [{en:'I am a student.',zh:'我是学生。'}], ['pupil'],[],['good student'], 'grade_4', 'school', 2, '🧑‍🎓'),
  // 身体 body
  w('hand', '/hænd/', '手', '手', [{en:'Wash your hands.',zh:'洗手。'}], [],[],['hand in hand'], 'grade_2', 'body', 1, '✋'),
  w('eye', '/aɪ/', '眼睛', '眼睛', [{en:'I have two eyes.',zh:'我有两只眼睛。'}], [],[],['blue eyes'], 'grade_3', 'body', 1, '👁️'),
  w('ear', '/ɪər/', '耳朵', '耳朵', [{en:'I hear with my ears.',zh:'我用耳朵听。'}], [],[],[], 'grade_3', 'body', 1, '👂'),
  w('nose', '/nəʊz/', '鼻子', '鼻子', [{en:'I smell with my nose.',zh:'我用鼻子闻。'}], [],[],['runny nose'], 'grade_3', 'body', 1, '👃'),
  // 日常 daily
  w('run', '/rʌn/', '跑', '跑; 奔; 经营', [{en:'I can run fast.',zh:'我能跑得快。'}], ['sprint'],['walk'],['run away'], 'grade_2', 'daily', 1, '🏃'),
  w('jump', '/dʒʌmp/', '跳', '跳; 跃', [{en:'The frog can jump.',zh:'青蛙会跳。'}], ['leap'],[],['jump high'], 'grade_3', 'daily', 1, '🤸'),
  w('eat', '/iːt/', '吃', '吃', [{en:'I eat breakfast.',zh:'我吃早餐。'}], [],[],['eat up'], 'grade_1', 'daily', 1, '🍴'),
  w('sleep', '/sliːp/', '睡觉', '睡觉; 睡眠', [{en:'I sleep at night.',zh:'我晚上睡觉。'}], ['nap'],['wake'],['go to sleep'], 'grade_2', 'daily', 1, '🛌'),
  w('play', '/pleɪ/', '玩', '玩; 演奏; 戏剧', [{en:'Let\'s play!',zh:'我们一起玩吧!'}], [],[],['play games','play football'], 'grade_1', 'daily', 1, '⚽'),
  w('sing', '/sɪŋ/', '唱歌', '唱; 唱歌', [{en:'I can sing.',zh:'我会唱歌。'}], [],[],['sing a song'], 'grade_3', 'daily', 1, '🎵'),
  w('read', '/riːd/', '读', '读; 阅读', [{en:'I read a book.',zh:'我读书。'}], [],[],['read aloud'], 'grade_2', 'daily', 1, '📚'),
  w('water', '/ˈwɔː.tər/', '水', '水; 浇水', [{en:'I drink water.',zh:'我喝水。'}], [],[],['drink water','water the plant'], 'grade_2', 'daily', 1, '💧'),
];

// —— 成人 CET-4 词 ——
export const CET4_WORDS: Omit<Word, 'id' | 'is_active'>[] = [
  w('abandon','/əˈbæn.dən/','放弃','vt. 放弃; 抛弃; 遗弃\n[搭配] abandon oneself to 沉溺于',[{en:'Never abandon your dreams.',zh:'永远不要放弃梦想。'}],['give up','desert'],['keep','retain'],['abandon hope'], 'cet4', null, 3, null),
  w('absolute','/ˈæb.sə.luːt/','绝对的','adj. 绝对的; 完全的; 专制的',[{en:'I have absolute confidence.',zh:'我有绝对的信心。'}],['complete','total'],['relative','partial'],['absolute silence'], 'cet4', null, 3, null),
  w('academic','/ˌæk.əˈdem.ɪk/','学术的','adj. 学术的; 学院的 n. 学者',[{en:'She has academic talent.',zh:'她有学术天赋。'}],['scholarly'],['practical'],['academic year'], 'cet4', 'school', 3, null),
  w('accept','/əkˈsept/','接受','v. 接受; 同意',[{en:'I accept your apology.',zh:'我接受你的道歉。'}],['receive'],['refuse','reject'],['accept the fact'], 'cet4', null, 2, null),
  w('achieve','/əˈtʃiːv/','实现','v. 实现; 达到',[{en:'Hard work achieves success.',zh:'努力实现成功。'}],['accomplish'],['fail'],['achieve a goal'], 'cet4', null, 3, null),
  w('active','/ˈæk.tɪv/','活跃的','adj. 活跃的; 积极的',[{en:'Stay active every day.',zh:'每天保持活跃。'}],['energetic'],['inactive','passive'],['take an active part'], 'cet4', null, 2, null),
  w('actual','/ˈæk.tʃu.əl/','实际的','adj. 实际的; 真实的',[{en:'The actual cost is higher.',zh:'实际成本更高。'}],['real'],['ideal'],['in actual fact'], 'cet4', null, 2, null),
  w('adapt','/əˈdæpt/','适应','v. 适应; 改编',[{en:'We must adapt to change.',zh:'我们必须适应变化。'}],['adjust'],[],['adapt to'], 'cet4', null, 3, null),
  w('address','/əˈdres/','地址','n. 地址 v. 解决; 演讲',[{en:'What is your address?',zh:'你的地址是什么?'}],[],[],['address the problem'], 'cet4', null, 2, null),
  w('adequate','/ˈæd.ə.kwət/','足够的','adj. 足够的; 适当的',[{en:'We have adequate food.',zh:'我们有足够的食物。'}],['enough','sufficient'],['inadequate'],['adequate sleep'], 'cet4', null, 4, null),
  w('adjust','/əˈdʒʌst/','调整','v. 调整; 适应',[{en:'Adjust the volume.',zh:'调整音量。'}],['adapt'],[],['adjust to'], 'cet4', null, 3, null),
  w('admire','/ədˈmaɪər/','钦佩','v. 钦佩; 欣赏',[{en:'I admire your courage.',zh:'我钦佩你的勇气。'}],['respect'],['despise'],['admire for'], 'cet4', null, 3, null),
  w('admit','/ədˈmɪt/','承认','v. 承认; 准许进入',[{en:'He admitted his mistake.',zh:'他承认了错误。'}],['confess'],['deny'],['admit to'], 'cet4', null, 3, null),
  w('adopt','/əˈdɒpt/','采用','v. 采用; 收养',[{en:'They adopted a new plan.',zh:'他们采用了新计划。'}],['accept'],[],['adopt a child'], 'cet4', null, 3, null),
  w('advance','/ədˈvɑːns/','前进','n./v. 前进; 进步',[{en:'Thank you in advance.',zh:'先谢谢你。'}],['progress'],[],['in advance'], 'cet4', null, 3, null),
  w('advantage','/ədˈvɑːn.tɪdʒ/','优势','n. 优势; 好处',[{en:'It has many advantages.',zh:'它有很多优势。'}],['benefit'],['disadvantage'],['take advantage of'], 'cet4', null, 3, null),
  w('adventure','/ədˈven.tʃər/','冒险','n. 冒险; 奇遇',[{en:'Life is an adventure.',zh:'生活是一场冒险。'}],['journey'],[],['sense of adventure'], 'cet4', null, 3, null),
  w('affect','/əˈfekt/','影响','v. 影响; 感动',[{en:'Weather affects mood.',zh:'天气影响心情。'}],['influence'],[],['affect by'], 'cet4', null, 3, null),
  w('afford','/əˈfɔːd/','负担得起','v. 买得起; 承担得起',[{en:'I can\'t afford it.',zh:'我买不起。'}],[],[],['afford to do'], 'cet4', null, 3, null),
  w('agree','/əˈɡriː/','同意','v. 同意; 赞成',[{en:'I agree with you.',zh:'我同意你。'}],['approve'],['disagree'],['agree on','agree with'], 'cet4', null, 2, null),
  w('aim','/eɪm/','目标','n. 目标 v. 瞄准; 旨在',[{en:'What is your aim?',zh:'你的目标是什么?'}],['goal','target'],[],['aim at','aim to'], 'cet4', null, 2, null),
  w('ancient','/ˈeɪn.ʃənt/','古老的','adj. 古老的; 古代的',[{en:'It is an ancient city.',zh:'这是一座古城。'}],['old'],['modern'],[], 'cet4', null, 3, null),
  w('announce','/əˈnaʊns/','宣布','v. 宣布; 通告',[{en:'They announced the news.',zh:'他们宣布了消息。'}],['declare'],[],['announce to'], 'cet4', null, 3, null),
  w('anxious','/ˈæŋk.ʃəs/','焦虑的','adj. 焦虑的; 渴望的',[{en:'She felt anxious.',zh:'她感到焦虑。'}],['worried'],['calm'],['anxious about'], 'cet4', 'emotion', 3, null),
  w('approach','/əˈprəʊtʃ/','接近','n. 方法 v. 接近',[{en:'A new approach is needed.',zh:'需要新方法。'}],['method'],[],['approach to'], 'cet4', null, 4, null),
  w('argue','/ˈɑː.ɡjuː/','争论','v. 争论; 主张',[{en:'Don\'t argue with me.',zh:'别跟我争论。'}],['debate'],['agree'],['argue with','argue for'], 'cet4', null, 3, null),
  w('arrange','/əˈreɪndʒ/','安排','v. 安排; 整理',[{en:'I\'ll arrange the meeting.',zh:'我来安排会议。'}],['organize'],[],['arrange for'], 'cet4', null, 3, null),
  w('arrive','/əˈraɪv/','到达','v. 到达; 到来',[{en:'When did you arrive?',zh:'你什么时候到的?'}],['reach'],['leave'],['arrive at','arrive in'], 'cet4', null, 2, null),
  w('assist','/əˈsɪst/','协助','v. 协助; 帮助',[{en:'Can you assist me?',zh:'你能帮我吗?'}],['help'],[],['assist with','assist in'], 'cet4', null, 3, null),
  w('assume','/əˈsjuːm/','假设','v. 假设; 承担',[{en:'I assume you are right.',zh:'我假设你是对的。'}],['suppose'],[],['assume that'], 'cet4', null, 4, null),
  w('attempt','/əˈtempt/','尝试','n./v. 尝试; 企图',[{en:'He attempted to leave.',zh:'他试图离开。'}],['try'],[],['attempt to'], 'cet4', null, 3, null),
  w('attract','/əˈtrækt/','吸引','v. 吸引; 引起',[{en:'The show attracts many.',zh:'表演吸引很多人。'}],['draw'],['repel'],['attract to'], 'cet4', null, 3, null),
  w('available','/əˈveɪ.lə.bəl/','可用的','adj. 可用的; 有空的',[{en:'Are you available?',zh:'你有空吗?'}],['ready'],['unavailable'],['available for'], 'cet4', null, 3, null),
  w('average','/ˈæv.ər.ɪdʒ/','平均的','adj. 平均的; 普通的 n. 平均',[{en:'The average is high.',zh:'平均很高。'}],['ordinary'],[],['on average'], 'cet4', null, 3, null),
  w('avoid','/əˈvɔɪd/','避免','v. 避免; 躲避',[{en:'Avoid junk food.',zh:'避免垃圾食品。'}],['evade'],[],['avoid doing'], 'cet4', null, 3, null),
  w('balance','/ˈbæl.əns/','平衡','n. 平衡 v. 使平衡',[{en:'Keep a good balance.',zh:'保持好平衡。'}],[],[],['balance between'], 'cet4', null, 3, null),
  w('benefit','/ˈben.ə.fɪt/','好处','n. 好处 v. 受益',[{en:'Exercise benefits health.',zh:'运动有益健康。'}],['advantage'],[],['benefit from'], 'cet4', null, 3, null),
  w('borrow','/ˈbɒr.əʊ/','借','v. 借; 借用',[{en:'May I borrow this?',zh:'我可以借这个吗?'}],[],['lend'],['borrow from'], 'cet4', null, 2, null),
  w('brief','/briːf/','简短的','adj. 简短的 v. 简报',[{en:'Keep it brief.',zh:'保持简短。'}],['short'],['long'],['in brief'], 'cet4', null, 3, null),
  w('capable','/ˈkeɪ.pə.bəl/','有能力的','adj. 有能力的',[{en:'She is very capable.',zh:'她很有能力。'}],['able'],['incapable'],['capable of'], 'cet4', null, 3, null),
  w('challenge','/ˈtʃæl.ɪndʒ/','挑战','n./v. 挑战',[{en:'Life is a challenge.',zh:'生活是挑战。'}],[],[],['take on a challenge'], 'cet4', null, 3, null),
  w('communicate','/kəˈmjuː.nɪ.keɪt/','交流','v. 交流; 沟通',[{en:'We communicate daily.',zh:'我们每天交流。'}],[],[],['communicate with'], 'cet4', null, 4, null),
  w('compare','/kəmˈpeər/','比较','v. 比较; 对照',[{en:'Compare the two.',zh:'比较这两个。'}],[],[],['compare with','compare to'], 'cet4', null, 3, null),
  w('complete','/kəmˈpliːt/','完整的','adj. 完整的 v. 完成',[{en:'The work is complete.',zh:'工作完成了。'}],['finish','whole'],['incomplete'],['complete with'], 'cet4', null, 2, null),
  w('confident','/ˈkɒn.fɪ.dənt/','自信的','adj. 自信的',[{en:'Be confident in yourself.',zh:'对自己有信心。'}],['sure'],['unsure'],['confident about'], 'cet4', 'emotion', 3, null),
  w('consider','/kənˈsɪd.ər/','考虑','v. 考虑; 认为',[{en:'Consider it carefully.',zh:'仔细考虑。'}],['think'],[],['consider doing'], 'cet4', null, 3, null),
  w('contain','/kənˈteɪn/','包含','v. 包含; 容纳',[{en:'The box contains books.',zh:'盒子里有书。'}],['include'],[],[], 'cet4', null, 3, null),
  w('create','/kriˈeɪt/','创造','v. 创造; 创作',[{en:'Create something new.',zh:'创造点新东西。'}],['make','produce'],['destroy'],['create jobs'], 'cet4', null, 3, null),
];

// —— 工厂函数 ——
function w(
  word: string,
  phonetic: string,
  simple: string,
  detailed: string,
  examples: { en: string; zh: string }[],
  synonyms: string[],
  antonyms: string[],
  collocations: string[],
  grade_or_level: string,
  theme: string | null,
  difficulty: number,
  emoji: string | null,
): Omit<Word, 'id' | 'is_active'> {
  return {
    word,
    phonetic,
    simple_meaning_zh: simple,
    detailed_meaning_zh: detailed,
    examples,
    synonyms,
    antonyms,
    collocations,
    etymology: null,
    grade_or_level,
    theme,
    difficulty,
    image_url: emoji,
    image_prompt: null,
  };
}

// —— 给词生成稳定 id (用 word+level 哈希, 保证本地和服务端一致) ——
export function genWordId(word: string, level: string): string {
  let h = 0;
  const s = `${word}__${level}`;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return 'w_' + Math.abs(h).toString(36);
}

/** 拼出完整 Word 列表 (带 id 和 is_active) */
export function getAllWords(): Word[] {
  return [
    ...PEP_WORDS.map((w) => ({
      ...w,
      id: genWordId(w.word, w.grade_or_level),
      is_active: true,
    })),
    ...CET4_WORDS.map((w) => ({
      ...w,
      id: genWordId(w.word, w.grade_or_level),
      is_active: true,
    })),
  ];
}

export function getWordsForRole(role: 'parent' | 'child'): Word[] {
  return getAllWords().filter((w) =>
    role === 'child'
      ? w.grade_or_level.startsWith('grade')
      : w.grade_or_level.startsWith('cet'),
  );
}
