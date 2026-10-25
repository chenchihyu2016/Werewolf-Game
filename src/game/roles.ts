import type { RoleKey, Player, Team } from './types'

export interface RoleDef {
  key: RoleKey
  name: string
  team: Team
  god: boolean
  tier: 'core' | 'advanced' | 'expert'
  summary: string
  strategy: string
  advanced?: (string | { caution: string })[]
  wakesAtNight: boolean
}

export const ROLES: Record<RoleKey, RoleDef> = {
  wolf: {
    key: 'wolf',
    name: '狼人',
    team: 'wolf',
    god: false,
    tier: 'core',
    summary: '每晚與同伴共同擊殺一名玩家，白天偽裝成好人誤導投票。',
    strategy:
      '首夜優先刀神職而不是平民。白天別急著站邊，讓隊友先表態；想拿信任就別跟隊友投同一個人。',
    advanced: [
      '分工比各自發揮重要：一隻悍跳預言家，一隻倒鉤站真預言家，其他深水。不要整隊押在同一個說法上。',
      '守衛不能連守同一人。預言家起跳後連刀他兩晚，第二刀通常會成功。',
      '屠邊時數清楚神職和平民各剩幾人，集中刀人數少的一邊，比平均分配快。',
      '多人版遠端時狼人不能交談，只看得到彼此的選擇。先點的人就是提案；想換目標就直接改點，時間到取多數，平手會空刀。',
    ],
    wakesAtNight: true,
  },
  seer: {
    key: 'seer',
    name: '預言家',
    team: 'good',
    god: true,
    tier: 'core',
    summary: '每晚查驗一名玩家，得知對方是「狼人」或「好人」。',
    strategy:
      '第一晚驗發言積極或位置關鍵的人。跳身份要快，並公布查驗計畫（接下來打算驗誰），讓好人知道你的計畫。',
    advanced: [
      '起跳時一併公布接下來兩晚想驗誰。就算你晚上死了，好人也能從你的計畫推理。',
      '被悍跳時比的是邏輯：說清楚為什麼驗這個人，以及結果改變了你哪些判斷。',
      '隱狼在場時，金水不代表一定是好人。別替金水擔保到底。',
      '其他狼人都出局後，隱狼會被驗成狼人。板子有隱狼又只剩一隻狼沒找到時，大膽驗最安靜的人。',
    ],
    wakesAtNight: true,
  },
  witch: {
    key: 'witch',
    name: '女巫',
    team: 'good',
    god: true,
    tier: 'core',
    summary: '解藥與毒藥各一瓶，全場各限用一次。解藥只能救當晚被狼人擊殺的人。',
    strategy:
      '首夜能救就救，第二夜起別亂用。毒藥留給已被驗出的狼或發言明顯矛盾的人 —— 最糟的結局是把毒藥帶進棺材。',
    advanced: [
      '救過的人是銀水，但不一定是好人：狼人可能自刀騙解藥。',
      '本局規則下，第二夜起不能自救，而且同一晚救了就不能毒。首夜救人後，毒藥最早第二夜才能用。',
      '解藥用掉後，你就看不到誰被刀了。之後的毒藥要靠白天的發言和投票紀錄決定。',
      '同守同救會死：守衛起跳並說好要守某人時，那人被刀別再救，否則兩個保護抵消他還是會死。',
    ],
    wakesAtNight: true,
  },
  hunter: {
    key: 'hunter',
    name: '獵人',
    team: 'good',
    god: true,
    tier: 'core',
    summary: '出局時可開槍帶走任一名玩家。被女巫毒死時無法開槍。',
    strategy:
      '你的槍是威懾。適度表明「我有技能」能讓狼不敢刀你，但別太早翻牌。要小心女巫：被毒死就開不了槍。',
    advanced: [
      '開槍前先算局勢：屠邊時錯殺一位神職或平民，可能直接讓狼人贏。沒把握就別開。',
      '被投票出局也能開槍。被推時可以亮槍：「投我出局，我會帶走某某。」',
      '被女巫毒死時不能開槍。被大家懷疑、女巫又還有毒藥時，可以考慮先起跳，避免被當狼毒掉。',
      '最後一位神職是獵人時，遊戲不會提前結束，因為你死時仍可能帶走最後一隻狼。撐到最後一刻。',
    ],
    wakesAtNight: false,
  },
  guard: {
    key: 'guard',
    name: '守衛',
    team: 'good',
    god: true,
    tier: 'core',
    summary: '每晚守護一名玩家使其免於狼刀，不能連續兩晚守同一人。',
    strategy: '前期守跳出來的預言家，中期守自己。不能連守同一人，第二晚務必換人或空守。',
    advanced: [
      '同守同救會死。首夜女巫幾乎一定會救人，首夜空守或守自己，可以避免和女巫撞在同一人身上。',
      '不能連守同一人，狼人也知道這條規則。守的順序要有變化，不要讓狼人算出你下一晚守誰。',
      '守衛活著時，遊戲不會提前結束。你是好人最後的防線，晚一點曝光比較安全。',
      '平安夜可能是守中、救中或狼人空刀。白天不急著認領，以免把自己暴露給狼人。',
    ],
    wakesAtNight: true,
  },
  villager: {
    key: 'villager',
    name: '平民',
    team: 'good',
    god: false,
    tier: 'core',
    summary: '沒有技能。用推理、發言與投票找出狼人。',
    strategy:
      '你沒有技能，但你的票是全場最重要的資源。專心聽發言、記住誰說了什麼，別當只會附和的劃水民。',
    advanced: [
      '聽動機，不只聽結論：狼人常講出對的結論，卻說不清自己是怎麼想到的。',
      '多人版的投票紀錄表是平民最強的工具：比對每輪誰總是跟誰投同一人、誰在關鍵輪棄票。',
      { caution: '神職被狼人盯上時，你可以裝成神職替他擋刀，但要先想好之後怎麼收尾。' },
      '屠邊時平民也是一邊。平民剩不多時，好好活著本身就是在保護好人。',
    ],
    wakesAtNight: false,
  },
  bear: {
    key: 'bear',
    name: '熊人',
    team: 'good',
    god: true,
    tier: 'advanced',
    summary: '每天早上法官宣布左右最近的存活鄰座是否有狼，有則咆哮。玩家不需操作。',
    strategy:
      '你的資訊是全場共有的。講清楚「昨天有咆哮、今天沒有」這種變化，比單看一次結果有用得多。鄰座出局後偵測對象會換人，記得重算。',
    advanced: [
      '咆哮只看左右最近的存活鄰座。昨晚你旁邊有人死亡，偵測對象就換成下一位，要重新推算。',
      '熊人出局後，每天早上仍會宣告「熊人沒有咆哮」。所以「沒有咆哮」也可能是熊人已經死了。',
      '預設規則下，隱狼不會觸發咆哮。沒有咆哮時，鄰座仍可能是隱狼。',
      '你的資訊不用起跳也會公開。先讓咆哮結果發酵，必要時再跳，狼人就難以鎖定你。',
    ],
    wakesAtNight: false,
  },
  idiot: {
    key: 'idiot',
    name: '白痴',
    team: 'good',
    god: true,
    tier: 'advanced',
    summary: '被投票出局時翻牌不死，但從此失去投票權。被狼刀或被毒仍會死亡。',
    strategy:
      '翻牌後你是鐵好人但沒有票，所以翻牌前的發言要盡量給資訊。被票出反而能自證清白，不用怕被推。',
    advanced: [
      '被投出時翻牌不死，但當天直接天黑。狼人可能故意推你，浪費好人一整天的放逐。',
      '翻牌後沒有投票權，但還能發言。把推理講滿，讓有票的人替你投。',
      '被狼刀或被毒仍會死。翻牌後你是明牌好人，狼人很可能當晚就刀你，要把資訊提早說完。',
      '屠邊時你算神職。其他神職所剩不多時，你的存活本身就決定好人會不會輸。',
    ],
    wakesAtNight: false,
  },
  whiteWolfKing: {
    key: 'whiteWolfKing',
    name: '白狼王',
    team: 'wolf',
    god: false,
    tier: 'advanced',
    summary: '白天可自爆並帶走一名玩家，自爆後立刻天黑。被投票出局時不能發動。',
    strategy:
      '藏身份當平民、跟著大家推人最穩，把自爆留到好人快找到神職時再用。悍跳預言家也可行，但跳了就站在明處，自爆的價值會下降。',
    advanced: [
      '自爆會立刻結束白天，當天不投票。好人準備投出你的隊友時自爆帶走一位神職，等於用你一人換兩件事。',
      '被投票出局時不能發動技能。多人版在發言或投票階段都能自爆，要在票數公布前決定。',
      '帶走的人選以已暴露的神職優先，例如已起跳的預言家或女巫，比猜測的神職可靠。',
      '你也會在夜晚和狼隊一起刀人。白天身分藏得越久，自爆的威脅越大。',
    ],
    wakesAtNight: true,
  },
  hiddenWolf: {
    key: 'hiddenWolf',
    name: '隱狼',
    team: 'wolf',
    god: false,
    tier: 'advanced',
    summary:
      '預言家查驗顯示為好人，狼隊友不知道他是誰，夜晚不與狼人一起睜眼，也不能自爆。其他狼人全部出局後，改由他刀人，查驗也會顯示為狼人。',
    strategy:
      '你的優勢是驗不出來，所以最好的偽裝就是「老實的平民」。別悍跳也別衝鋒，隊友全滅後你就是最後的刀，活到最後比什麼都重要。',
    advanced: [
      '被驗成金水是你最大的護身符。拿到金水後可以大方站出來帶節奏。',
      '你不知道隊友是誰，隊友也不知道你。從夜晚死亡和投票紀錄推測隊友，避免投票時投到他們。',
      '隊友全部出局後，你改成夜晚刀人，查驗也會顯示狼人。在那之前讓自己被驗過一次，之後就更安全。',
      '你不能自爆，沒有停損的手段。被推出局時只能靠發言扛推，所以平常就要累積信任。',
    ],
    wakesAtNight: false,
  },
  knight: {
    key: 'knight',
    name: '騎士',
    team: 'good',
    god: true,
    tier: 'expert',
    summary: '白天可翻牌與一人決鬥：對方是狼則狼死，是好人則騎士死，當天直接天黑不投票。',
    strategy:
      '別急著決鬥。等到有人悍跳預言家、你有八成把握時再翻牌 —— 決鬥成功等於白拿一狼還不用花票。',
    advanced: [
      '決鬥不論成敗，當天都直接天黑。好人已經有共識要投出某隻狼時，讓投票處理就好。',
      '決鬥看的是陣營，隱狼也算狼人。預言家驗不出來的隱狼，你可以直接抓。',
      '每局只有一次機會。決鬥前先聽完大家的發言，多人版在發言或投票階段都可以發動。',
      '屠邊時你算神職。決鬥失敗的代價是少一位神職，神職剩不多時更要謹慎。',
    ],
    wakesAtNight: false,
  },
  gravekeeper: {
    key: 'gravekeeper',
    name: '守墓人',
    team: 'good',
    god: true,
    tier: 'expert',
    summary: '每晚得知昨天被投票出局的人是不是狼人。第一夜沒有資訊。',
    strategy:
      '你的資訊晚一天，適合拿來驗證昨天的推論而不是主導節奏。一旦發現票錯人，要立刻站出來。',
    advanced: [
      '你只知道「前一天被投票出局」的人。被自爆、決鬥、獵人帶走的人不會出現在你的資訊裡。',
      '白痴被投票翻牌不算出局，那一晚你不會拿到資訊。',
      '你的結果可以驗證預言家：預言家說某人是狼，被投出後你卻看到「不是狼人」，那位預言家很可能是悍跳。',
      '你看的是陣營，隱狼被投出時會顯示「是狼人」，可以補上預言家驗不出的缺口。',
    ],
    wakesAtNight: true,
  },
  wolfBeauty: {
    key: 'wolfBeauty',
    name: '狼美人',
    team: 'wolf',
    god: false,
    tier: 'expert',
    summary: '每晚魅惑一名玩家，狼美人死亡時被魅惑者殉情。',
    strategy:
      '魅惑神職或發言關鍵的人，你死時能一起帶走。但殉情會暴露你們的連結，所以別太早讓自己出局。',
    advanced: [
      '你每晚可以換魅惑對象，只有最後一次有效。局勢改變時，記得換到最有價值的人。',
      '別魅惑今晚要刀的人。他死了，你的魅惑就白費了。',
      '屠邊時看哪一邊人少就魅惑哪一邊。你一死就帶走他，可能直接讓那一邊見底。',
      '好人要投你時，你的死會帶走一位好人。所以晚期好人與狼人數接近時，你反而不怕被推。',
    ],
    wakesAtNight: true,
  },
  cupid: {
    key: 'cupid',
    name: '丘比特',
    team: 'good',
    god: true,
    tier: 'expert',
    summary:
      '首夜連結兩名玩家成為情侶，一死俱死。雙好人情侶歸好人陣營；雙狼人情侶連同丘比特歸狼人陣營；一狼一好人時，丘比特和情侶組成第三方，要淘汰其他所有人才獲勝。',
    strategy:
      '連結兩個好人最安全。連到一狼一好人時，你會和情侶組成第三方陣營，就算情侶殉情，你也要獨自撐到其他人全部出局，難度高但很有趣。',
    advanced: [
      '連到一狼一好人時，情侶會和你組成第三方，要淘汰其他所有人才獲勝。情侶殉情後你仍是第三方，要獨自完成屠城。',
      '連到兩個好人時，你們都歸好人陣營；連到兩個狼人時，你也跟著歸狼人陣營，要幫狼人獲勝。一人死另一人殉情，等於多一個弱點。',
      '情侶發言時別暴露關係。狼人知道誰是情侶後，只要刀比較好刀的那位，就能一次帶走兩人。',
      '第三方還有人活著時，遊戲不會提前結束；狼人和好人都要連第三方一起淘汰才算獲勝。',
    ],
    wakesAtNight: true,
  },
}

export const ROLE_ORDER: RoleKey[] = [
  'wolf',
  'whiteWolfKing',
  'hiddenWolf',
  'wolfBeauty',
  'seer',
  'witch',
  'hunter',
  'guard',
  'idiot',
  'bear',
  'knight',
  'gravekeeper',
  'cupid',
  'villager',
]

export const isWolf = (p: Player): boolean => ROLES[p.role].team === 'wolf'
export const isGod = (p: Player): boolean => ROLES[p.role].team === 'good' && ROLES[p.role].god
export const isPlainVillager = (p: Player): boolean =>
  ROLES[p.role].team === 'good' && !ROLES[p.role].god

export const canDetonate = (p: Player): boolean => isWolf(p) && p.role !== 'hiddenWolf'

export function seerSeesWolf(players: Player[], target: Player): boolean {
  if (!isWolf(target)) return false
  if (target.role !== 'hiddenWolf') return true
  return !players.some((p) => p.alive && p.id !== target.id && isWolf(p))
}

export function wolfKillers(players: Player[]): Player[] {
  const living = players.filter((p) => p.alive && isWolf(p))
  const awake = living.filter((p) => ROLES[p.role].wakesAtNight)
  return awake.length ? awake : living
}
