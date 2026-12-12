import { humanWordRecordings } from './audioRecordings.js';
import { communityVocabulary } from './communityVocabulary.js';

const makeKana = (rows, script) => rows.flatMap(([row, chars, romaji]) => [...chars].map((char, index) => ({
  id: `${script}-${char}-${index}`,
  char,
  romaji: romaji[index],
  row,
  script
})));

const kanaRows = [
  ['元音行', 'あいうえお', ['a', 'i', 'u', 'e', 'o']],
  ['K 行', 'かきくけこ', ['ka', 'ki', 'ku', 'ke', 'ko']],
  ['S 行', 'さしすせそ', ['sa', 'shi', 'su', 'se', 'so']],
  ['T 行', 'たちつてと', ['ta', 'chi', 'tsu', 'te', 'to']],
  ['N 行', 'なにぬねの', ['na', 'ni', 'nu', 'ne', 'no']],
  ['H 行', 'はひふへほ', ['ha', 'hi', 'fu', 'he', 'ho']],
  ['M 行', 'まみむめも', ['ma', 'mi', 'mu', 'me', 'mo']],
  ['Y 行', 'や　ゆ　よ', ['ya', '', 'yu', '', 'yo']],
  ['R 行', 'らりるれろ', ['ra', 'ri', 'ru', 're', 'ro']],
  ['W 行', 'わ　　　を', ['wa', '', '', '', 'wo']],
  ['拨音', 'ん', ['n']]
];
const hiraString = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん';
const kataString = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
const katakanaMap = Object.fromEntries([...hiraString].map((char, index) => [char, [...kataString][index]]));
export const kana = {
  hiragana: makeKana(kanaRows, 'hiragana'),
  katakana: makeKana(kanaRows.map(([row, chars, romaji]) => [row, [...chars].map((char) => katakanaMap[char] || '　').join(''), romaji]), 'katakana')
};

export const vocabulary = [
  { id: 'v-n5-1', level: 'N5', kanji: '学校', reading: 'がっこう', meaning: '学校', part: '名词', example: '毎日、学校へ行きます。', translation: '我每天去学校。', audio: 'https://upload.wikimedia.org/wikipedia/commons/8/8c/LL-Q5287_%28jpn%29-Fukujinzuke-%E5%AD%A6%E6%A0%A1.wav' },
  { id: 'v-n5-2', level: 'N5', kanji: '先生', reading: 'せんせい', meaning: '老师；先生', part: '名词', example: '先生に質問しました。', translation: '我向老师提问了。' },
  { id: 'v-n5-3', level: 'N5', kanji: '友達', reading: 'ともだち', meaning: '朋友', part: '名词', example: '友達と映画を見ます。', translation: '和朋友看电影。' },
  { id: 'v-n5-4', level: 'N5', kanji: '食べる', reading: 'たべる', meaning: '吃', part: '动词・二类', example: '朝ご飯を食べます。', translation: '吃早饭。', audio: 'https://upload.wikimedia.org/wikipedia/commons/a/a3/LL-Q5287_%28jpn%29-Fukujinzuke-%E9%A3%9F%E3%81%B9%E3%82%8B.wav' },
  { id: 'v-n5-5', level: 'N5', kanji: '飲む', reading: 'のむ', meaning: '喝', part: '动词・一类', example: '水をたくさん飲みます。', translation: '喝很多水。' },
  { id: 'v-n5-6', level: 'N5', kanji: '新しい', reading: 'あたらしい', meaning: '新的', part: 'い形容词', example: '新しい本を買いました。', translation: '买了新书。' },
  { id: 'v-n5-7', level: 'N5', kanji: '時間', reading: 'じかん', meaning: '时间；小时', part: '名词', example: '勉強する時間があります。', translation: '有学习的时间。' },
  { id: 'v-n5-8', level: 'N5', kanji: '今日', reading: 'きょう', meaning: '今天', part: '名词', example: '今日は少し寒いです。', translation: '今天有点冷。' },
  { id: 'v-n5-9', level: 'N5', kanji: '行く', reading: 'いく', meaning: '去', part: '动词・一类', example: '駅まで歩いて行きます。', translation: '走路去车站。' },
  { id: 'v-n5-10', level: 'N5', kanji: '読む', reading: 'よむ', meaning: '读；阅读', part: '动词・一类', example: '寝る前に本を読みます。', translation: '睡前读书。', audio: 'https://upload.wikimedia.org/wikipedia/commons/8/87/LL-Q5287_%28jpn%29-Fukujinzuke-%E8%AA%AD%E3%82%80.wav' },
  { id: 'v-n5-greeting', level: 'N5', kanji: 'こんにちは', reading: 'こんにちは', meaning: '你好；白天问候语', part: '寒暄语', example: 'こんにちは。お元気ですか。', translation: '你好。你还好吗？', audio: 'https://upload.wikimedia.org/wikipedia/commons/a/a1/LL-Q5287_%28jpn%29-Fukujinzuke-%E3%81%93%E3%82%93%E3%81%AB%E3%81%A1%E3%81%AF.wav' },
  { id: 'v-n5-11', level: 'N5', kanji: '大きい', reading: 'おおきい', meaning: '大的', part: 'い形容词', example: '大きい犬がいます。', translation: '有一只大狗。' },
  { id: 'v-n5-12', level: 'N5', kanji: '好き', reading: 'すき', meaning: '喜欢', part: 'な形容词', example: '日本の音楽が好きです。', translation: '我喜欢日本音乐。' },
  { id: 'v-n5-13', level: 'N5', kanji: '駅', reading: 'えき', meaning: '车站', part: '名词', example: '駅の前で会いましょう。', translation: '在车站前见面吧。' },
  { id: 'v-n5-14', level: 'N5', kanji: '天気', reading: 'てんき', meaning: '天气', part: '名词', example: '明日は天気がいいです。', translation: '明天天气很好。' },
  { id: 'v-n5-15', level: 'N5', kanji: '買う', reading: 'かう', meaning: '买', part: '动词・一类', example: '店でパンを買います。', translation: '在店里买面包。' },
  { id: 'v-n5-16', level: 'N5', kanji: '家族', reading: 'かぞく', meaning: '家人；家庭', part: '名词', example: '家族と旅行しました。', translation: '和家人旅行了。' },
  { id: 'v-n4-1', level: 'N4', kanji: '準備', reading: 'じゅんび', meaning: '准备', part: '名词・する动词', example: '旅行の準備をしています。', translation: '正在准备旅行。' },
  { id: 'v-n4-2', level: 'N4', kanji: '続ける', reading: 'つづける', meaning: '继续', part: '动词・二类', example: '毎日少しずつ勉強を続けます。', translation: '每天一点点地继续学习。' },
  { id: 'v-n4-3', level: 'N4', kanji: '必要', reading: 'ひつよう', meaning: '必要；需要', part: 'な形容词', example: '予約する必要があります。', translation: '需要预约。' },
  { id: 'v-n4-4', level: 'N4', kanji: '経験', reading: 'けいけん', meaning: '经验；经历', part: '名词・する动词', example: '海外で働いた経験があります。', translation: '有在海外工作的经历。' },
  { id: 'v-n4-5', level: 'N4', kanji: '連絡', reading: 'れんらく', meaning: '联系；联络', part: '名词・する动词', example: '着いたら連絡してください。', translation: '到了以后请联系我。' },
  { id: 'v-n4-6', level: 'N4', kanji: '間に合う', reading: 'まにあう', meaning: '赶得上；来得及', part: '动词・一类', example: '急げば電車に間に合います。', translation: '快点的话能赶上电车。' },
  { id: 'v-n4-7', level: 'N4', kanji: '例えば', reading: 'たとえば', meaning: '例如', part: '副词', example: '例えば、週末はどうですか。', translation: '例如，周末怎么样？' },
  { id: 'v-n4-8', level: 'N4', kanji: '気持ち', reading: 'きもち', meaning: '心情；感受', part: '名词', example: '気持ちを言葉で伝えます。', translation: '用语言表达心情。' },
  { id: 'v-n4-9', level: 'N4', kanji: '決める', reading: 'きめる', meaning: '决定', part: '动词・二类', example: '自分で答えを決めました。', translation: '自己决定了答案。' },
  { id: 'v-n4-10', level: 'N4', kanji: '安心', reading: 'あんしん', meaning: '安心；放心', part: '名词・する动词', example: '無事だと聞いて安心しました。', translation: '听说平安无事后放心了。' },
  { id: 'v-n4-11', level: 'N4', kanji: '特別', reading: 'とくべつ', meaning: '特别', part: 'な形容词', example: '今日は特別な日です。', translation: '今天是特别的日子。' },
  { id: 'v-n4-12', level: 'N4', kanji: '間違える', reading: 'まちがえる', meaning: '弄错；搞错', part: '动词・二类', example: '名前を間違えてしまいました。', translation: '不小心把名字弄错了。' },
  { id: 'v-n3-1', level: 'N3', kanji: '影響', reading: 'えいきょう', meaning: '影响', part: '名词・する动词', example: '天気が予定に影響しました。', translation: '天气影响了计划。' },
  { id: 'v-n3-2', level: 'N3', kanji: '環境', reading: 'かんきょう', meaning: '环境', part: '名词', example: '環境を守るために何ができますか。', translation: '为了保护环境，我们能做什么？' },
  { id: 'v-n3-3', level: 'N3', kanji: '判断', reading: 'はんだん', meaning: '判断', part: '名词・する动词', example: '情報を集めてから判断します。', translation: '收集信息后再判断。' },
  { id: 'v-n3-4', level: 'N3', kanji: '方法', reading: 'ほうほう', meaning: '方法', part: '名词', example: '別の方法を考えてみましょう。', translation: '试着想想其他方法吧。' },
  { id: 'v-n3-5', level: 'N3', kanji: '複雑', reading: 'ふくざつ', meaning: '复杂', part: 'な形容词', example: '問題は思ったより複雑でした。', translation: '问题比想象中复杂。' },
  { id: 'v-n3-6', level: 'N3', kanji: '増加', reading: 'ぞうか', meaning: '增加', part: '名词・する动词', example: '利用する人が増加しています。', translation: '使用的人正在增加。' },
  { id: 'v-n3-7', level: 'N3', kanji: '伝統', reading: 'でんとう', meaning: '传统', part: '名词', example: '地域の伝統を大切にしています。', translation: '珍视当地的传统。' },
  { id: 'v-n3-8', level: 'N3', kanji: '理解', reading: 'りかい', meaning: '理解', part: '名词・する动词', example: '背景を理解することが大切です。', translation: '理解背景很重要。' },
  { id: 'v-n3-9', level: 'N3', kanji: '関係', reading: 'かんけい', meaning: '关系；关联', part: '名词・する动词', example: '健康と睡眠には深い関係があります。', translation: '健康和睡眠有密切关系。' },
  { id: 'v-n3-10', level: 'N3', kanji: '確認', reading: 'かくにん', meaning: '确认；核实', part: '名词・する动词', example: '出発時間をもう一度確認します。', translation: '再确认一次出发时间。' },
  { id: 'v-n3-11', level: 'N3', kanji: '状況', reading: 'じょうきょう', meaning: '状况；情况', part: '名词', example: '状況に合わせて予定を変えます。', translation: '根据情况调整安排。' },
  { id: 'v-n3-12', level: 'N3', kanji: '努力', reading: 'どりょく', meaning: '努力', part: '名词・する动词', example: '目標に向かって努力しています。', translation: '正在朝着目标努力。' },
  { id: 'v-n2-1', level: 'N2', kanji: '手続き', reading: 'てつづき', meaning: '手续；程序', part: '名词', example: '申請の手続きを確認してください。', translation: '请确认申请手续。' },
  { id: 'v-n2-2', level: 'N2', kanji: '証拠', reading: 'しょうこ', meaning: '证据', part: '名词', example: '事実を示す証拠が見つかりました。', translation: '找到了证明事实的证据。' },
  { id: 'v-n2-3', level: 'N2', kanji: '割合', reading: 'わりあい', meaning: '比例；比率', part: '名词', example: '若者の割合が増えています。', translation: '年轻人的比例正在增加。' },
  { id: 'v-n2-4', level: 'N2', kanji: '納得', reading: 'なっとく', meaning: '理解并接受；信服', part: '名词・する动词', example: '説明を聞いて納得しました。', translation: '听了说明后我信服了。' },
  { id: 'v-n2-5', level: 'N2', kanji: '役割', reading: 'やくわり', meaning: '职责；作用', part: '名词', example: 'チームでそれぞれの役割を決めました。', translation: '团队中决定了各自的职责。' },
  { id: 'v-n2-6', level: 'N2', kanji: '範囲', reading: 'はんい', meaning: '范围', part: '名词', example: '試験の範囲を先生に確認します。', translation: '向老师确认考试范围。' },
  { id: 'v-n2-7', level: 'N2', kanji: '方針', reading: 'ほうしん', meaning: '方针；政策', part: '名词', example: '新しい方針について話し合いました。', translation: '讨论了新方针。' },
  { id: 'v-n2-8', level: 'N2', kanji: '扱う', reading: 'あつかう', meaning: '处理；对待；经营', part: '动词・五段', example: 'この店は古い本も扱っています。', translation: '这家店也经营旧书。' },
  { id: 'v-n2-9', level: 'N2', kanji: '申し込む', reading: 'もうしこむ', meaning: '申请；报名', part: '动词・五段', example: '講座にオンラインで申し込みました。', translation: '在线报名了课程。' },
  { id: 'v-n2-10', level: 'N2', kanji: '互い', reading: 'たがい', meaning: '彼此；互相', part: '名词', example: '互いの意見を尊重しましょう。', translation: '让我们尊重彼此的意见。' },
  { id: 'v-n1-1', level: 'N1', kanji: '著しい', reading: 'いちじるしい', meaning: '显著的；明显的', part: 'い形容词', example: 'この地域では人口の減少が著しい。', translation: '这个地区人口减少十分显著。' },
  { id: 'v-n1-2', level: 'N1', kanji: '円滑', reading: 'えんかつ', meaning: '顺利；圆满', part: 'な形容词', example: '話し合いを円滑に進める。', translation: '顺利推进讨论。' },
  { id: 'v-n1-3', level: 'N1', kanji: '懸念', reading: 'けねん', meaning: '担忧；顾虑', part: '名词・する动词', example: '安全面への懸念が示された。', translation: '有人表达了对安全方面的担忧。' },
  { id: 'v-n1-4', level: 'N1', kanji: '促す', reading: 'うながす', meaning: '促使；敦促', part: '动词・五段', example: '政府は企業に対応を促した。', translation: '政府敦促企业采取应对措施。' },
  { id: 'v-n1-5', level: 'N1', kanji: '覆す', reading: 'くつがえす', meaning: '推翻；颠覆', part: '动词・五段', example: '新しい発見が定説を覆した。', translation: '新发现推翻了公认理论。' },
  { id: 'v-n1-6', level: 'N1', kanji: '補う', reading: 'おぎなう', meaning: '补充；弥补', part: '动词・五段', example: '不足した栄養を食事で補う。', translation: '通过饮食补充不足的营养。' },
  { id: 'v-n1-7', level: 'N1', kanji: '携わる', reading: 'たずさわる', meaning: '参与；从事', part: '动词・五段', example: '長年、医療の仕事に携わってきた。', translation: '多年来一直从事医疗工作。' },
  { id: 'v-n1-8', level: 'N1', kanji: '兼ねる', reading: 'かねる', meaning: '兼任；兼有', part: '动词・二段', example: '彼は部長と編集長を兼ねている。', translation: '他兼任部长和主编。' },
  { id: 'v-n1-9', level: 'N1', kanji: '赴く', reading: 'おもむく', meaning: '前往；赴任', part: '动词・五段', example: '調査のため現地へ赴いた。', translation: '为调查前往了当地。' },
  { id: 'v-n1-10', level: 'N1', kanji: '概念', reading: 'がいねん', meaning: '概念', part: '名词', example: '文化によって時間の概念は異なる。', translation: '时间的概念因文化而异。' }
];

const commonCollocations = {
  'v-n5-1': ['学校へ行く（去学校）', '学校で勉強する（在学校学习）'],
  'v-n5-4': ['野菜を食べる（吃蔬菜）', '朝ご飯を食べる（吃早饭）'],
  'v-n4-1': ['旅行の準備（旅行准备）', '準備を整える（做好准备）'],
  'v-n4-4': ['経験を積む（积累经验）', '経験があります（有过经验）'],
  'v-n3-1': ['影響を受ける（受到影响）', '影響を与える（产生影响）'],
  'v-n3-10': ['内容を確認する（确认内容）', '最終確認（最终确认）'],
  'v-n2-1': ['申請手続き（申请手续）', '手続きを進める（办理手续）'],
  'v-n2-4': ['納得がいく（能够接受）', '説明に納得する（信服说明）'],
  'v-n2-7': ['方針を決める（确定方针）', '基本方針（基本方针）'],
  'v-n1-2': ['円滑に進む（顺利进行）', '円滑な運営（顺畅运营）'],
  'v-n1-3': ['懸念を示す（表示担忧）', '懸念が高まる（担忧加深）'],
  'v-n1-10': ['基本概念（基本概念）', '概念を定義する（定义概念）']
};
vocabulary.forEach((word) => { word.collocations = commonCollocations[word.id] || []; });

export const grammar = [
  { id: 'g-n5-1', level: 'N5', pattern: '～は～です', meaning: '说明主题或身份：「……是……」', formation: '名词 + は + 名词 + です', example: '私は学生です。', translation: '我是学生。' },
  { id: 'g-n5-2', level: 'N5', pattern: '～があります／います', meaning: '表示存在：无生命物用「あります」，有生命物用「います」', formation: '地点 + に + 名词 + があります／います', example: '机の上に本があります。', translation: '桌子上有书。' },
  { id: 'g-n5-3', level: 'N5', pattern: '～てください', meaning: '请对方做某事', formation: '动词て形 + ください', example: 'ここに名前を書いてください。', translation: '请在这里写名字。' },
  { id: 'g-n5-4', level: 'N5', pattern: '～が好きです', meaning: '表达喜欢', formation: '名词 + が + 好きです', example: '私は猫が好きです。', translation: '我喜欢猫。' },
  { id: 'g-n5-5', level: 'N5', pattern: '～てから', meaning: '表示先完成前项动作，再进行后项动作', formation: '动词て形 + から', example: 'ご飯を食べてから、勉強します。', translation: '吃完饭后学习。' },
  { id: 'g-n5-6', level: 'N5', pattern: '地点で动作', meaning: '用助词「で」标记动作发生的地点', formation: '地点 + で + 动词', example: '公園で友達と遊びます。', translation: '在公园和朋友玩。' },
  { id: 'g-n5-7', level: 'N5', pattern: 'い形容词て形', meaning: '连接两个形容词或说明连续状态', formation: 'い形容词去い + くて', example: 'この店は安くて、おいしいです。', translation: '这家店便宜又好吃。' },
  { id: 'g-n4-1', level: 'N4', pattern: '～ながら', meaning: '一边做 A，一边做 B', formation: '动词ます形去ます + ながら', example: '音楽を聞きながら勉強します。', translation: '一边听音乐一边学习。' },
  { id: 'g-n4-2', level: 'N4', pattern: '～たことがあります', meaning: '有过某种经历', formation: '动词た形 + ことがあります', example: '京都へ行ったことがあります。', translation: '我去过京都。' },
  { id: 'g-n4-3', level: 'N4', pattern: '～てしまう', meaning: '表示动作完成，或遗憾地发生某事', formation: '动词て形 + しまう', example: '財布を忘れてしまいました。', translation: '不小心忘带钱包了。' },
  { id: 'g-n4-4', level: 'N4', pattern: '～そうです（样态）', meaning: '根据外观判断「看起来……」', formation: 'い形容词去い／な形容词词干 + そうです', example: 'このケーキはおいしそうです。', translation: '这个蛋糕看起来很好吃。' },
  { id: 'g-n4-5', level: 'N4', pattern: '～ために', meaning: '表示目的「为了……」', formation: '动词辞书形／名词の + ために', example: '日本語を学ぶために毎日練習します。', translation: '为了学习日语，每天练习。' },
  { id: 'g-n4-6', level: 'N4', pattern: '～ので', meaning: '说明原因或理由，语气较柔和', formation: '普通形 + ので（な形容词／名词 + な + ので）', example: '電車が遅れたので、遅刻しました。', translation: '因为电车晚点，所以迟到了。' },
  { id: 'g-n4-7', level: 'N4', pattern: '～ように／～ておく', meaning: '「ように」表示目标；「ておく」表示预先做好准备', formation: '动词ない形／辞书形 + ように；动词て形 + おく', example: '忘れないように、予定を書いておきます。', translation: '为了不忘记，先把安排记下来。' },
  { id: 'g-n4-8', level: 'N4', pattern: '～ていました', meaning: '表示过去持续进行或反复发生的习惯', formation: '动词て形 + いました', example: '子どものころ、よく川で遊んでいました。', translation: '小时候常在河边玩。' },
  { id: 'g-n3-1', level: 'N3', pattern: '～ことになっている', meaning: '表示规定、安排或既定计划', formation: '动词辞书形／ない形 + ことになっている', example: 'この部屋では靴を脱ぐことになっています。', translation: '规定在这个房间里要脱鞋。' },
  { id: 'g-n3-2', level: 'N3', pattern: '～に違いない', meaning: '根据依据作出较强推测「一定……」', formation: '普通形 + に違いない', example: '電気がついているから、誰かいるに違いない。', translation: '灯亮着，所以一定有人在。' },
  { id: 'g-n3-3', level: 'N3', pattern: '～ばかり', meaning: '表示某事刚刚发生', formation: '动词た形 + ばかり', example: '昼ご飯を食べたばかりです。', translation: '刚刚吃过午饭。' },
  { id: 'g-n3-4', level: 'N3', pattern: '～わけではない', meaning: '部分否定「并不是……」', formation: '普通形 + わけではない', example: '甘い物が嫌いなわけではありません。', translation: '并不是不喜欢甜食。' },
  { id: 'g-n3-5', level: 'N3', pattern: '～おかげで', meaning: '表示积极结果的原因「多亏……」', formation: '普通形／名词の + おかげで', example: '友達のおかげで、最後まで頑張れました。', translation: '多亏朋友，我才能坚持到最后。' },
  { id: 'g-n3-6', level: 'N3', pattern: '～一方で', meaning: '从另一个方面说明对照或并存的情况', formation: '普通形 + 一方で', example: '便利になった一方で、課題も増えました。', translation: '虽然变得方便了，但问题也增加了。' },
  { id: 'g-n3-7', level: 'N3', pattern: '～を通して', meaning: '表示通过某种媒介、经历或整个期间', formation: '名词 + を通して', example: '経験を通して、多くのことを学びました。', translation: '通过经历学到了很多。' },
  { id: 'g-n3-8', level: 'N3', pattern: '～たうえで', meaning: '完成前项后，再进行后项', formation: '动词た形 + うえで', example: '内容を確認したうえで、返事をします。', translation: '确认内容后再答复。' },
  { id: 'g-n3-9', level: 'N3', pattern: '～かもしれない', meaning: '表示不确定的推测「也许……」', formation: '普通形 + かもしれない', example: '午後は雨が降るかもしれません。', translation: '下午也许会下雨。' },
  { id: 'g-n2-1', level: 'N2', pattern: '～に伴って', meaning: '随着前项变化，后项也发生变化', formation: '名词／动词辞书形 + に伴って', example: '人口の増加に伴って、交通量も増えた。', translation: '随着人口增加，交通量也增加了。' },
  { id: 'g-n2-2', level: 'N2', pattern: '～に応じて', meaning: '根据情况或要求作相应变化', formation: '名词 + に応じて', example: '能力に応じて仕事を任せます。', translation: '根据能力安排工作。' },
  { id: 'g-n2-3', level: 'N2', pattern: '～をめぐって', meaning: '围绕某个问题发生讨论或争论', formation: '名词 + をめぐって', example: '新しい計画をめぐって意見が分かれた。', translation: '围绕新计划意见出现了分歧。' },
  { id: 'g-n2-4', level: 'N2', pattern: '～わけにはいかない', meaning: '从社会责任或情理上不能做某事', formation: '动词辞书形 + わけにはいかない', example: '約束したので、行かないわけにはいかない。', translation: '因为答应过，所以不能不去。' },
  { id: 'g-n2-5', level: 'N2', pattern: '～かねない', meaning: '表示有发生不良结果的可能', formation: '动词ます形去ます + かねない', example: '確認を怠ると、大きな事故につながりかねない。', translation: '疏于确认可能会导致重大事故。' },
  { id: 'g-n1-1', level: 'N1', pattern: '～を余儀なくされる', meaning: '表示不得不接受某种结果或安排', formation: '名词 + を余儀なくされる', example: '大雪のため、計画の変更を余儀なくされた。', translation: '由于大雪，不得不更改计划。' },
  { id: 'g-n1-2', level: 'N1', pattern: '～ならでは', meaning: '表示某事物独有的特色或价值', formation: '名词 + ならでは（の）', example: 'これは職人の技ならではの作品だ。', translation: '这是只有工匠技艺才能完成的作品。' },
  { id: 'g-n1-3', level: 'N1', pattern: '～に即して', meaning: '按照事实、标准或实际情况', formation: '名词 + に即して', example: '現場の状況に即して対応を決める。', translation: '根据现场情况决定应对方式。' },
  { id: 'g-n1-4', level: 'N1', pattern: '～と相まって', meaning: '与其他因素共同作用，产生某种结果', formation: '名词 + と相まって', example: '経験と努力が相まって、成果につながった。', translation: '经验与努力共同作用，带来了成果。' },
  { id: 'g-n1-5', level: 'N1', pattern: '～を禁じ得ない', meaning: '无法抑制某种感情', formation: '名词 + を禁じ得ない', example: 'その知らせに驚きを禁じ得なかった。', translation: '听到那个消息，我不禁感到惊讶。' }
];

export const examples = [
  { id: 'e-1', level: 'N5', jp: '朝、コーヒーを飲んでから会社へ行きます。', zh: '早上喝过咖啡后去公司。', note: '「～てから」表示先后顺序。' },
  { id: 'e-2', level: 'N5', jp: '週末は家族と公園で散歩しました。', zh: '周末和家人在公园散步了。', note: '「で」标记动作发生的场所。' },
  { id: 'e-3', level: 'N5', jp: 'この店のパンは安くておいしいです。', zh: '这家店的面包又便宜又好吃。', note: 'い形容词用「て形」连接。' },
  { id: 'e-4', level: 'N4', jp: '電車が遅れたので、少し遅刻しました。', zh: '因为电车晚点，所以迟到了一会儿。', note: '「ので」说明原因。' },
  { id: 'e-5', level: 'N4', jp: '忘れないように、カレンダーに書いておきます。', zh: '为了不忘记，先记在日历上。', note: '「ように」表示目标；「ておく」表示事先做。' },
  { id: 'e-6', level: 'N4', jp: '子どものころ、よくこの川で遊んでいました。', zh: '小时候经常在这条河边玩。', note: '「ていました」表达过去持续或习惯。' },
  { id: 'e-7', level: 'N3', jp: '便利になった一方で、人と話す機会が減りました。', zh: '虽然变得方便了，但和人交谈的机会减少了。', note: '「一方で」可对比两方面。' },
  { id: 'e-8', level: 'N3', jp: 'この経験を通して、多くのことを学びました。', zh: '通过这次经历，我学到了很多。', note: '「を通して」表示媒介或过程。' },
  { id: 'e-9', level: 'N3', jp: '資料を確認したうえで、もう一度ご連絡します。', zh: '确认资料后，我会再次联系您。', note: '「たうえで」表示完成前项后再做后项。' },
  { id: 'e-10', level: 'N3', jp: '雨が降るかもしれないので、傘を持って行きましょう。', zh: '可能会下雨，我们带把伞去吧。', note: '「かもしれない」表示不确定推测。' },
  { id: 'e-n2-1', level: 'N2', jp: '利用者の増加に伴って、営業時間を延長しました。', zh: '随着使用者增加，延长了营业时间。', note: '「に伴って」说明同步变化。' },
  { id: 'e-n2-2', level: 'N2', jp: '予算に応じて、計画の規模を調整します。', zh: '根据预算调整计划规模。', note: '「に応じて」表示相应调整。' },
  { id: 'e-n2-3', level: 'N2', jp: 'この問題をめぐって、専門家の間で議論が続いている。', zh: '围绕这个问题，专家之间的讨论仍在继续。', note: '「をめぐって」表示围绕某议题。' },
  { id: 'e-n1-1', level: 'N1', jp: '制度の変更に伴い、現場は対応を余儀なくされた。', zh: '制度变更后，现场不得不作出应对。', note: '「に伴い」表示伴随变化；「を余儀なくされる」表示被迫。' },
  { id: 'e-n1-2', level: 'N1', jp: '地域の歴史と相まって、この祭りならではの魅力が生まれる。', zh: '与当地历史相结合，形成了这个节日独有的魅力。', note: '「と相まって」表示共同作用；「ならでは」表示独有。' },
  { id: 'e-n1-3', level: 'N1', jp: '規則に即して判断した結果、計画の見直しを決めた。', zh: '按照规定判断后，决定重新审视计划。', note: '「に即して」表示依据标准或事实。' },
  { id: 'e-n5-audio', level: 'N5', jp: '電車に乗ります。', zh: '乘坐电车。', note: '真人录音示例 · Wikimedia Commons · Fukujinzuke · CC BY 4.0', audio: 'https://upload.wikimedia.org/wikipedia/commons/e/e5/LL-Q5287_%28jpn%29-Fukujinzuke-%E9%9B%BB%E8%BB%8A%E3%81%AB%E4%B9%97%E3%82%8A%E3%81%BE%E3%81%99.wav' }
];
const exampleRelations = {
  'e-1': { words: ['v-n5-4', 'v-n5-9'], grammar: ['g-n5-5'] },
  'e-2': { words: ['v-n5-13', 'v-n5-16'], grammar: ['g-n5-6'] },
  'e-3': { words: ['v-n5-6', 'v-n5-15'], grammar: ['g-n5-7'] },
  'e-4': { words: ['v-n4-6'], grammar: ['g-n4-6'] },
  'e-5': { words: ['v-n4-1'], grammar: ['g-n4-7'] },
  'e-6': { words: ['v-n4-2'], grammar: ['g-n4-8'] },
  'e-7': { words: ['v-n3-5'], grammar: ['g-n3-6'] },
  'e-8': { words: ['v-n4-4'], grammar: ['g-n3-7'] },
  'e-9': { words: ['v-n3-10'], grammar: ['g-n3-8'] },
  'e-10': { words: ['v-n3-11'], grammar: ['g-n3-9'] },
  'e-n2-1': { words: ['v-n3-6'], grammar: ['g-n2-1'] },
  'e-n2-2': { words: ['v-n2-7'], grammar: ['g-n2-2'] },
  'e-n2-3': { words: ['v-n2-2'], grammar: ['g-n2-3'] },
  'e-n1-1': { words: ['v-n2-7'], grammar: ['g-n1-1'] },
  'e-n1-2': { words: ['v-n1-2'], grammar: ['g-n1-2', 'g-n1-4'] },
  'e-n1-3': { words: ['v-n3-3'], grammar: ['g-n1-3'] },
  'e-n5-audio': { words: ['v-n5-13'], grammar: [] }
};
examples.forEach((item) => Object.assign(item, { relatedWordIds: exampleRelations[item.id]?.words || [], relatedGrammarIds: exampleRelations[item.id]?.grammar || [] }));

export const readings = [
  { id: 'r-1', level: 'N5', title: 'わたしの一日', text: 'わたしは毎朝七時に起きます。朝ご飯を食べてから、電車で学校へ行きます。学校で日本語を勉強します。午後四時に家へ帰ります。夜は本を読んで、十一時に寝ます。', translation: '我每天早上七点起床。吃过早饭后，坐电车去学校。在学校学习日语。下午四点回家。晚上读书，十一点睡觉。', question: '作者几点回家？', choices: ['下午三点', '下午四点', '下午五点', '晚上十一点'], answer: 1 },
  { id: 'r-2', level: 'N4', title: '図書館での勉強', text: '私は試験の前によく図書館で勉強します。家ではテレビやスマートフォンが気になって、集中できないからです。図書館には静かな席がたくさんあります。昼休みには友達と話しますが、その後また勉強を続けます。', translation: '考试前我常在图书馆学习。因为在家会被电视和手机吸引，无法集中。图书馆有很多安静的座位。午休时和朋友聊天，之后继续学习。', question: '作者为什么去图书馆学习？', choices: ['家里太远', '那里可以看电视', '在家难以集中', '朋友在那里工作'], answer: 2 },
  { id: 'r-3', level: 'N3', title: '小さな習慣', text: '新しいことを続けるには、最初から大きな目標を立てるより、小さな習慣を作るほうがよいと言われています。たとえば、毎日一時間勉強するのではなく、まず五分だけ机に向かうのです。始めるまでの負担が小さければ、行動を続けやすくなります。習慣が身についたら、少しずつ時間を増やしていけばよいでしょう。', translation: '有人认为，要坚持新事物，与其一开始设定很大的目标，不如养成小习惯。例如，不必每天学习一小时，可以先只坐到书桌前五分钟。开始前的负担小，就更容易持续行动。养成习惯后，再逐渐增加时间即可。', question: '文章建议刚开始学习时怎么做？', choices: ['每天学习一小时', '先设定很高的目标', '先从五分钟的小习惯开始', '每天更换学习内容'], answer: 2, furigana: { '習慣': 'しゅうかん', '目標': 'もくひょう', '負担': 'ふたん', '行動': 'こうどう' } },
  { id: 'r-4', level: 'N2', title: '地域の交通を考える', text: '地方では、人口の減少に伴って公共交通の利用者も少なくなっている。一方、車を運転できない高齢者や学生にとって、バスや鉄道は生活に欠かせない。路線を維持するには費用がかかるが、単に利用者数だけで判断すると、必要な移動手段まで失われかねない。地域の実情に応じて、住民、自治体、事業者が役割を分担し、持続可能な仕組みを作ることが求められている。', translation: '在地方，随着人口减少，公共交通的使用者也在减少。另一方面，对无法开车的老人和学生来说，公交和铁路是生活中不可缺少的。维持线路需要成本，但如果只根据使用者数量判断，可能连必要的出行方式也会失去。需要根据当地实际情况，由居民、地方政府和运营方分担职责，建立可持续的机制。', question: '文章指出，决定是否维持交通线路时要注意什么？', choices: ['只看每条线路的成本', '不能只依据使用人数，还要考虑生活需求', '优先增加旅游线路', '由居民独自承担运营费用'], answer: 1, furigana: { '人口': 'じんこう', '利用者': 'りようしゃ', '維持': 'いじ', '実情': 'じつじょう', '持続可能': 'じぞくかのう' } },
  { id: 'r-5', level: 'N1', title: '技術と社会の変化', text: '新しい技術が広く普及すると、社会の仕組みそのものが変わることがある。しかし、その変化を技術の進歩だけで説明することはできない。制度、教育、人々の価値観といった要素が相まって、技術がどのように受け入れられるかが決まるからだ。したがって、導入の効果を評価する際は、短期的な効率だけでなく、誰にどのような利益や負担が生じるのかを、実際の状況に即して検討する必要がある。', translation: '新技术广泛普及后，有时会改变社会机制本身。不过，不能只用技术进步来解释这种变化。制度、教育、人们的价值观等因素共同作用，决定了技术会如何被接纳。因此，评估引入效果时，不仅要看短期效率，还要根据实际情况考察谁获得了何种利益、又承担了何种负担。', question: '文章认为评估新技术时应如何做？', choices: ['只关注短期效率', '先等待技术完全成熟', '结合制度和社会影响，依据实际情况评估', '以技术开发者的意见为准'], answer: 2, furigana: { '普及': 'ふきゅう', '価値観': 'かちかん', '導入': 'どうにゅう', '効率': 'こうりつ', '負担': 'ふたん' } }
];

export const listening = [
  { id: 'l-1', level: 'N5', title: '週末の予定', transcript: '週末、一緒に映画を見ませんか。土曜日はアルバイトがあります。日曜日なら大丈夫です。では、日曜日の午後二時に駅で会いましょう。', question: '两人约在什么时候见面？', choices: ['周六下午两点', '周日下午两点', '周日上午十点', '周日晚上七点'], answer: 1 },
  { id: 'l-4', level: 'N5', title: '短句辨听：乘电车', transcript: '電車に乗ります。', audio: 'https://upload.wikimedia.org/wikipedia/commons/e/e5/LL-Q5287_%28jpn%29-Fukujinzuke-%E9%9B%BB%E8%BB%8A%E3%81%AB%E4%B9%97%E3%82%8A%E3%81%BE%E3%81%99.wav', question: '这句话是什么意思？', choices: ['乘坐电车', '下电车', '开车', '等电车'], answer: 0 },
  { id: 'l-2', level: 'N4', title: '駅のアナウンス', transcript: 'お客様にご案内いたします。二番線の電車は、車両点検のため、十分ほど遅れております。お急ぎのところ、ご迷惑をおかけして申し訳ございません。', question: '电车晚点了多久？', choices: ['五分钟左右', '十分钟左右', '二十分钟左右', '三十分钟左右'], answer: 1 },
  { id: 'l-3', level: 'N3', title: '新しいサービス', transcript: 'この図書館では、来月から本の予約をオンラインでできるようになります。予約した本は、受付で受け取ることも、自動貸出機で借りることもできます。返却期限は今までと同じく二週間です。', question: '新服务有哪些变化？', choices: ['借书期限变成一个月', '可以在线预约书籍', '只能在柜台借书', '周末图书馆关闭'], answer: 1 },
  { id: 'l-5', level: 'N2', title: '公共交通の見直し', transcript: '市は利用者の減少を受けて、来年度から一部のバス路線を見直す方針です。廃止を決める前に、住民の意見を聞き、予約制の乗合交通で代替できるか検討するとしています。説明会は来月十日に開かれます。', question: '市は路線を廃止する前に何をする予定ですか？', choices: ['すぐに運賃を上げる', '住民の意見を聞き代替手段を検討する', '鉄道会社へ運営を任せる', '説明会を中止する'], answer: 1 },
  { id: 'l-6', level: 'N1', title: '新制度の評価', transcript: '新制度の導入から一年が経ちました。申請にかかる時間は短縮されましたが、窓口の混雑が解消したとは言い切れません。利用者の年齢や地域によって、オンライン手続きへの慣れに差があるためです。今後は利便性の向上と、対面で相談できる機会の確保を両立させる必要があります。', question: '話し手は新制度についてどう考えていますか？', choices: ['すべての問題が解決した', 'オンライン手続きだけに一本化すべきだ', '改善点はあるが、対面相談も維持すべきだ', '利用者の年齢差は関係ない'], answer: 2 }
];

Object.assign(readings.find((item) => item.id === 'r-1'), { furigana: { '毎朝': 'まいあさ', '学校': 'がっこう', '勉強': 'べんきょう' }, glossary: [['毎朝', 'まいあさ：每天早上'], ['帰ります', 'かえります：回去']] });
Object.assign(readings.find((item) => item.id === 'r-2'), { furigana: { '試験': 'しけん', '図書館': 'としょかん', '集中': 'しゅうちゅう' }, glossary: [['集中', 'しゅうちゅう：集中'], ['席', 'せき：座位']] });
Object.assign(readings.find((item) => item.id === 'r-3'), { glossary: [['習慣', 'しゅうかん：习惯'], ['負担', 'ふたん：负担'], ['身につく', 'みにつく：养成；掌握']] });
Object.assign(readings.find((item) => item.id === 'r-4'), { glossary: [['欠かせない', 'かかせない：不可缺少'], ['実情', 'じつじょう：实际情况'], ['分担する', 'ぶんたんする：分担']] });
Object.assign(readings.find((item) => item.id === 'r-5'), { glossary: [['相まって', 'あいまって：共同作用'], ['即して', 'そくして：根据；按照'], ['負担', 'ふたん：负担']] });
const listeningTranslations = {
  'l-1': '“周末一起看电影吗？星期六我要打工，星期天的话可以。那我们星期天下午两点在车站见吧。”',
  'l-4': '乘坐电车。',
  'l-2': '“向各位乘客通知：由于车辆检查，二号站台的列车将晚点约十分钟。给赶时间的各位造成不便，我们深表歉意。”',
  'l-3': '这家图书馆从下个月起可以在线预约图书。预约的书既可以在服务台领取，也可以通过自动借书机借阅。归还期限仍是两周。',
  'l-5': '市政府因使用者减少，计划从下年度起重新审视部分公交线路。在决定废止前，将听取居民意见，并研究能否用预约制拼车交通替代。说明会将在下月十日举行。',
  'l-6': '新制度实施已满一年。申请所需时间缩短了，但窗口拥挤还不能说已经解决。因为不同年龄和地区的使用者，对在线手续的熟悉程度存在差异。今后需要兼顾提高便利性和保留面对面咨询的机会。'
};
listening.forEach((item) => { item.translation = listeningTranslations[item.id] || ''; });
const licensedRecordings = {
  'v-n5-1': ['https://commons.wikimedia.org/wiki/File:LL-Q5287_(jpn)-Fukujinzuke-%E5%AD%A6%E6%A0%A1.wav', 'Fukujinzuke'],
  'v-n5-4': ['https://commons.wikimedia.org/wiki/File:LL-Q5287_(jpn)-Fukujinzuke-%E9%A3%9F%E3%81%B9%E3%82%8B.wav', 'Fukujinzuke'],
  'v-n5-10': ['https://commons.wikimedia.org/wiki/File:LL-Q5287_(jpn)-Fukujinzuke-%E8%AA%AD%E3%82%80.wav', 'Fukujinzuke'],
  'v-n5-greeting': ['https://commons.wikimedia.org/wiki/File:LL-Q5287_(jpn)-Fukujinzuke-%E3%81%93%E3%82%93%E3%81%AB%E3%81%A1%E3%81%AF.wav', 'Fukujinzuke'],
  'e-n5-audio': ['https://commons.wikimedia.org/wiki/File:LL-Q5287_(jpn)-Fukujinzuke-%E9%9B%BB%E8%BB%8A%E3%81%AB%E4%B9%97%E3%82%8A%E3%81%BE%E3%81%99.wav', 'Fukujinzuke'],
  'l-4': ['https://commons.wikimedia.org/wiki/File:LL-Q5287_(jpn)-Fukujinzuke-%E9%9B%BB%E8%BB%8A%E3%81%AB%E4%B9%97%E3%82%8A%E3%81%BE%E3%81%99.wav', 'Fukujinzuke']
};
for (const item of [...vocabulary, ...examples, ...listening]) {
  const attribution = licensedRecordings[item.id];
  if (attribution) Object.assign(item, { audioSource: attribution[0], audioCredit: attribution[1], audioSourceLabel: 'Wikimedia Commons · Lingua Libre', audioLicense: 'CC BY 4.0' });
}
for (const word of vocabulary) {
  const recording = humanWordRecordings[word.id];
  if (recording) Object.assign(word, recording);
}
const vocabularyByKey = new Map(vocabulary.map((word) => [`${word.kanji || word.reading}\u0000${word.reading}`, word]));
for (const word of communityVocabulary) {
  const key = `${word.kanji || word.reading}\u0000${word.reading}`;
  const existing = vocabularyByKey.get(key);
  if (existing) {
    existing.level = word.level;
    existing.otherForms = [...new Set([...(existing.otherForms || []), ...(word.otherForms || [])])];
    continue;
  }
  vocabulary.push(word);
  vocabularyByKey.set(key, word);
}

export const kanji = [
  { id: 'k-n5-1', level: 'N5', character: '日', meaning: '日；太阳；日期', on: 'ニチ、ジツ', kun: 'ひ、か', example: '日本の日は長いです。', translation: '日本的白天很长。' },
  { id: 'k-n5-2', level: 'N5', character: '月', meaning: '月亮；月份', on: 'ゲツ、ガツ', kun: 'つき', example: '来月、日本へ行きます。', translation: '下个月去日本。' },
  { id: 'k-n5-3', level: 'N5', character: '火', meaning: '火；星期二', on: 'カ', kun: 'ひ、ほ', example: '火曜日に会いましょう。', translation: '我们星期二见吧。' },
  { id: 'k-n5-4', level: 'N5', character: '水', meaning: '水；星期三', on: 'スイ', kun: 'みず', example: '水を一杯ください。', translation: '请给我一杯水。' },
  { id: 'k-n5-5', level: 'N5', character: '学', meaning: '学习；学问', on: 'ガク', kun: 'まなぶ', example: '大学で日本語を学びます。', translation: '在大学学习日语。' },
  { id: 'k-n4-1', level: 'N4', character: '会', meaning: '会面；会议；协会', on: 'カイ、エ', kun: 'あう', example: '駅で友達に会いました。', translation: '在车站见了朋友。' },
  { id: 'k-n4-2', level: 'N4', character: '社', meaning: '公司；社会；神社', on: 'シャ', kun: 'やしろ', example: '会社まで電車で通います。', translation: '坐电车去公司上班。' },
  { id: 'k-n4-3', level: 'N4', character: '旅', meaning: '旅行', on: 'リョ', kun: 'たび', example: '家族と旅をしました。', translation: '和家人旅行了。' },
  { id: 'k-n4-4', level: 'N4', character: '歩', meaning: '走路；步行', on: 'ホ、ブ', kun: 'あるく、あゆむ', example: '駅まで歩いて行きます。', translation: '走路去车站。' },
  { id: 'k-n4-5', level: 'N4', character: '近', meaning: '近；接近', on: 'キン', kun: 'ちかい', example: '家は駅の近くです。', translation: '家在车站附近。' },
  { id: 'k-n3-1', level: 'N3', character: '役', meaning: '职责；作用；角色', on: 'ヤク、エキ', kun: '—', example: '彼は大切な役を演じました。', translation: '他扮演了重要角色。' },
  { id: 'k-n3-2', level: 'N3', character: '返', meaning: '归还；返回；回答', on: 'ヘン', kun: 'かえす、かえる', example: '本を図書館に返しました。', translation: '把书还给了图书馆。' },
  { id: 'k-n3-3', level: 'N3', character: '予', meaning: '预先；预定', on: 'ヨ', kun: 'あらかじめ', example: '予定を確認してください。', translation: '请确认安排。' },
  { id: 'k-n3-4', level: 'N3', character: '連', meaning: '连接；连续；带领', on: 'レン', kun: 'つらなる、つれる', example: 'あとで電話で連絡します。', translation: '稍后打电话联系。' },
  { id: 'k-n3-5', level: 'N3', character: '信', meaning: '相信；信件；信息', on: 'シン', kun: '—', example: '友達から手紙を受け取りました。', translation: '收到了朋友的信。' },
  { id: 'k-n2-1', level: 'N2', character: '際', meaning: '时候；场合；边缘', on: 'サイ', kun: 'きわ', example: '申請の際は身分証が必要です。', translation: '申请时需要身份证件。' },
  { id: 'k-n2-2', level: 'N2', character: '限', meaning: '限制；限度', on: 'ゲン', kun: 'かぎる、かぎり', example: '時間に限りがあります。', translation: '时间有限。' },
  { id: 'k-n2-3', level: 'N2', character: '複', meaning: '重复；复数', on: 'フク', kun: '—', example: '複数の資料を比べます。', translation: '比较多份资料。' },
  { id: 'k-n2-4', level: 'N2', character: '維', meaning: '维持；维系', on: 'イ', kun: '—', example: '健康を維持することが大切です。', translation: '保持健康很重要。' },
  { id: 'k-n2-5', level: 'N2', character: '認', meaning: '认定；承认；认识', on: 'ニン', kun: 'みとめる', example: '努力が認められました。', translation: '努力得到了认可。' },
  { id: 'k-n1-1', level: 'N1', character: '憂', meaning: '忧虑；忧愁', on: 'ユウ', kun: 'うれえる、うれい', example: '将来を憂える声もあります。', translation: '也有人对未来感到忧虑。' },
  { id: 'k-n1-2', level: 'N1', character: '譲', meaning: '让与；谦让', on: 'ジョウ', kun: 'ゆずる', example: '席を譲ってもらいました。', translation: '有人给我让了座。' },
  { id: 'k-n1-3', level: 'N1', character: '膨', meaning: '膨胀；扩大', on: 'ボウ', kun: 'ふくらむ、ふくれる', example: '費用が予想以上に膨らみました。', translation: '费用比预想的扩大了。' },
  { id: 'k-n1-4', level: 'N1', character: '懸', meaning: '悬挂；牵挂', on: 'ケン', kun: 'かける、かかる', example: '懸命に課題へ取り組みました。', translation: '努力地处理了课题。' },
  { id: 'k-n1-5', level: 'N1', character: '概', meaning: '概括；大致', on: 'ガイ', kun: 'おおむね', example: '計画の概要を説明します。', translation: '说明计划概要。' }
];

export const conjugations = [
  { id: 'c-n5-1', level: 'N5', lemma: '書く', reading: 'かく', type: '五段动词', form: 'ます形', answer: '書きます', choices: ['書きます', '書います', '書くます', '書いてます'], explanation: '五段动词「く」变ます形时，词尾改为「き」再接ます。' },
  { id: 'c-n5-2', level: 'N5', lemma: '食べる', reading: 'たべる', type: '一段动词', form: 'ない形', answer: '食べない', choices: ['食べない', '食ばない', '食べません', '食べなく'], explanation: '一段动词去掉「る」后接「ない」。' },
  { id: 'c-n5-3', level: 'N5', lemma: '行く', reading: 'いく', type: '五段动词', form: 'て形', answer: '行って', choices: ['行いて', '行って', '行んで', '行きて'], explanation: '「行く」是特殊变化：て形为「行って」。' },
  { id: 'c-n4-1', level: 'N4', lemma: '読む', reading: 'よむ', type: '五段动词', form: 'ば形', answer: '読めば', choices: ['読めば', '読んだら', '読みれば', '読ばれば'], explanation: '五段动词词尾「む」变为え段「め」再接「ば」。' },
  { id: 'c-n4-2', level: 'N4', lemma: '始める', reading: 'はじめる', type: '一段动词', form: '意向形', answer: '始めよう', choices: ['始めよう', '始めろう', '始めおう', '始めるよう'], explanation: '一段动词去「る」后接「よう」。' },
  { id: 'c-n4-3', level: 'N4', lemma: '高い', reading: 'たかい', type: 'い形容词', form: 'て形', answer: '高くて', choices: ['高くて', '高いて', '高で', '高くって'], explanation: 'い形容词去掉「い」后接「くて」。' },
  { id: 'c-n3-1', level: 'N3', lemma: '持つ', reading: 'もつ', type: '五段动词', form: '受身形', answer: '持たれる', choices: ['持たれる', '持てられる', '持られる', '持つられる'], explanation: '五段动词词尾「つ」变为あ段「た」再接「れる」。' },
  { id: 'c-n3-2', level: 'N3', lemma: '書く', reading: 'かく', type: '五段动词', form: '可能形', answer: '書ける', choices: ['書ける', '書かれる', '書かせる', '書きられる'], explanation: '五段动词词尾改为え段后接「る」。' },
  { id: 'c-n3-3', level: 'N3', lemma: '来る', reading: 'くる', type: '不规则动词', form: '可能形', answer: '来られる', choices: ['来られる', '来れる', '来らる', '来させる'], explanation: '「来る」的标准可能形为「来られる」。' },
  { id: 'c-n2-1', level: 'N2', lemma: '使う', reading: 'つかう', type: '五段动词', form: '受身形', answer: '使われる', choices: ['使われる', '使られる', '使える', '使わせる'], explanation: '五段动词词尾「う」变为「あ」段「わ」再接「れる」。' },
  { id: 'c-n2-2', level: 'N2', lemma: '起きる', reading: 'おきる', type: '一段动词', form: '使役形', answer: '起きさせる', choices: ['起きさせる', '起こさせる', '起きられる', '起きれる'], explanation: '一段动词去「る」后接「させる」。' },
  { id: 'c-n2-3', level: 'N2', lemma: '早い', reading: 'はやい', type: 'い形容词', form: '假定形', answer: '早ければ', choices: ['早ければ', '早いなら', '早くれば', '早なら'], explanation: 'い形容词去「い」后接「ければ」。' },
  { id: 'c-n1-1', level: 'N1', lemma: '思い出す', reading: 'おもいだす', type: '五段动词', form: '使役受身形', answer: '思い出させられる', choices: ['思い出させられる', '思い出されさせる', '思い出させる', '思い出られる'], explanation: '五段动词先形成使役形，再变为使役受身形。' },
  { id: 'c-n1-2', level: 'N1', lemma: '述べる', reading: 'のべる', type: '一段动词', form: '受身形', answer: '述べられる', choices: ['述べられる', '述ばれる', '述べれる', '述べされる'], explanation: '一段动词去「る」后接「られる」。' },
  { id: 'c-n1-3', level: 'N1', lemma: '来る', reading: 'くる', type: '不规则动词', form: '使役受身形', answer: '来させられる', choices: ['来させられる', '来られさせる', '来させる', '来れる'], explanation: '「来る」的使役受身形为「来させられる」。' }
];

export const levels = ['全部等级', 'N5', 'N4', 'N3', 'N2', 'N1'];
