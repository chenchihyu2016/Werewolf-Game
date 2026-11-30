export default {
  sep: ' ',
  list: ', ',
  seatName: 'Player {seat} - {name}',
  defaultName: 'Player {n}',
  nightLabel: 'Night {n}',
  dayLabel: 'Day {n}',
  step: {
    open: {
      open: 'Night falls. Everyone, close your eyes.',
      cupid: 'Cupid, open your eyes. Choose two players to become lovers.',
      guard: 'Guard, open your eyes. Choose who to protect tonight.',
      wolf: 'Werewolves, open your eyes and find your teammates. Choose who to kill tonight.',
      wolfBeauty: 'Wolf Beauty, open your eyes. Choose who to charm tonight.',
      witch: 'Witch, open your eyes. You have one antidote and one poison.',
      seer: 'Seer, open your eyes. Choose who to check tonight.',
      gravekeeper: 'Gravekeeper, open your eyes.',
      dawn: 'Day breaks. Everyone, open your eyes.',
    },
    close: {
      cupid: 'Cupid, close your eyes.',
      guard: 'Guard, close your eyes.',
      wolf: 'Werewolves, close your eyes.',
      wolfBeauty: 'Wolf Beauty, close your eyes.',
      witch: 'Witch, close your eyes.',
      seer: 'Seer, close your eyes.',
      gravekeeper: 'Gravekeeper, close your eyes.',
    },
  },
  dawn: {
    peace: 'Day breaks. Everyone, open your eyes. Last night was peaceful. Nobody died.',
    deaths: 'Day breaks. Everyone, open your eyes. Last night, these players died: {names}.',
    growl: 'The Bear growls.',
    noGrowl: 'The Bear does not growl.',
  },
  win: {
    lovers: 'The third party eliminated every other side and wins.',
    goodThird: 'All werewolves and the third party are out.',
    good: 'All werewolves are out.',
    gods: 'All gods are out (side wipe).',
    villagers: 'All villagers are out (side wipe).',
    all: 'All good players are out (full wipe).',
    parity: 'Living werewolves now equal the good players.',
    forced: {
      god: 'The last god, {name}, cannot be protected tonight. The werewolves are sure to kill them, so the game ends early.',
      villager:
        'The last villager, {name}, cannot be protected tonight. The werewolves are sure to kill them, so the game ends early.',
    },
  },
  side: {
    good: 'The good side',
    wolf: 'The werewolf side',
    lovers: 'The third party',
  },
  log: {
    dealt: 'Roles are dealt. Check your role.',
    gameOver: 'Game over. {side} wins.',
    hunterAsk: '{name}, do you want to shoot?',
    lastWords: '{name}, please give your last words.',
    speechStart: '{name}, please start speaking.',
    alsoOut: '{names} also died.',
    pkVote: 'The tie-break vote starts. Players in the tie-break cannot vote.',
    vote: 'Voting starts now.',
    pkAllAbstain: 'Everyone abstained in the tie-break vote. Nobody is out this round.',
    allAbstain: 'Everyone abstained. Nobody is out this round.',
    tieAgain: 'Tied again. Nobody is out this round.',
    tie: '{names} are tied. Tie-break speeches start. {name}, please speak.',
    idiot: '{name} reveals as the Idiot, stays alive, and loses the vote.',
    votedOut: '{name} is voted out.',
    speak: '{name}, please speak.',
    shot: '{name} shot {target}.',
    detonate: '{name} self-destructs.',
    detonateTake: '{name} self-destructs and takes {target} along.',
    duelWin: 'The Knight wins the duel. {target} is a werewolf and is out.',
    duelLose: 'The Knight loses the duel. {target} is good, so the Knight {name} is out.',
  },
  secret: {
    mates: 'Your werewolf teammates: {names}.',
    loneWolf: 'You are the only werewolf who wakes up.',
    hiddenWolf:
      'You are the Hidden Wolf. Your teammates do not know who you are. When all other werewolves are out, you make the night kill. You cannot self-destruct.',
    graveWolf: 'Night {n}: {name}, voted out yesterday, is a werewolf.',
    graveGood: 'Night {n}: {name}, voted out yesterday, is not a werewolf.',
    graveNone: 'Night {n}: nobody was voted out yesterday.',
    cupid: 'You linked {a} and {b} as lovers.',
    lover: 'You and {name} are lovers. If one of you dies, the other dies too.',
    seerWolf: 'Night {n} check: {name} is a werewolf.',
    seerGood: 'Night {n} check: {name} is good.',
  },
  err: {
    minPlayers: 'At least {n} players are necessary.',
    countMismatch: 'The number of roles does not match the number of players.',
    notInGame: 'You are not in this game.',
    notDeal: 'It is not time to look at roles.',
    noLovers: 'You cannot link lovers now.',
    twoAlive: 'Choose two different living players.',
    noGuard: 'You cannot protect now.',
    guardAlive: 'You can only protect a living player.',
    guardRepeat: 'You cannot protect the same player two nights in a row.',
    noKill: 'You cannot choose a kill target now.',
    killAlive: 'You can only kill a living player.',
    noCharm: 'You cannot charm now.',
    charmAlive: 'You can only charm a living player.',
    noWitch: 'You cannot use a potion now.',
    noAntidote: 'You cannot use the antidote now.',
    poisonUsed: 'The poison is already used.',
    noDouble: 'You cannot use the antidote and the poison on the same night.',
    poisonAlive: 'You can only poison a living player.',
    noSeer: 'You cannot check now.',
    seerAlive: 'You can only check another living player.',
    noShoot: 'You cannot shoot now.',
    shootAlive: 'You can only shoot a living player.',
    notYourTurn: 'It is not your turn to speak.',
    noVote: 'You cannot vote now.',
    voteCandidate: 'You can only vote for a candidate.',
    noDetonate: 'You cannot self-destruct now.',
    takeOther: 'You can only take another living player.',
    noDuel: 'You cannot duel now.',
    duelOnce: 'The Knight can duel only once per game.',
    duelOther: 'You can only duel another living player.',
    unknown: 'Unknown action.',
    joinStarted: 'The game has started. You cannot join.',
    roomFull: 'The room is full (maximum {n} players).',
    renameStarted: 'You cannot change your name after the game starts.',
    noSeat: 'Your seat was not found.',
    seatStarted: 'You cannot change seats after the game starts.',
    seatChanged: 'The seat list changed. Refresh the page.',
    kickStarted: 'You cannot remove players after the game starts.',
    kickOwner: 'You cannot remove the room owner.',
    hostStarted: 'You cannot hand over the host after the game starts.',
    noPlayer: 'This player was not found.',
    hostOffline: 'This player is offline and cannot be the host.',
    configStarted: 'You cannot change settings after the game starts.',
    hostOnly: 'Only the host can {action}.',
    started: 'The game has already started.',
    notStarted: 'The game has not started.',
    noRoom: 'This room was not found.',
    rejoin: 'Your seat was not found. Join again.',
    kicked: 'The host removed you from the room.',
    createRoom: 'Could not create a room. Try again.',
  },
  action: {
    seat: 'change seats',
    kick: 'remove players',
    host: 'hand over the host',
    config: 'change settings',
    start: 'start the game',
    skip: 'force skip',
    again: 'start a new game',
  },
  app: {
    title: 'Werewolf',
  },
  home: {
    tagline: 'Use one device as the judge, or let everyone use their own phone.',
    createFailed: 'Could not create a room: {reason}{hint}',
    devHint: '. For local development, run yarn dev:server in another terminal.',
    online: 'Online',
    onlineNote:
      'Each player joins on their own phone and sees only their own role. You can also play remotely.',
    creating: 'Creating…',
    newRoom: 'Start a new game',
    code: 'Room code',
    join: 'Join room',
    judge: 'Single-device judge',
    judgeNote:
      'One device runs the game in person. Voice guides the flow and results are settled automatically.',
    startJudge: 'Start the judge',
    resumeJudge: 'Continue the current game',
  },
  nav: {
    rules: 'Roles and rules',
    rulings: 'Special rulings',
    glossary: 'Glossary',
    records: 'MVP records',
    thanks: 'Thanks',
    home: '← Home',
    back: '← Back',
    prev: '← Back',
  },
  common: {
    replay: 'Replay',
    close: 'Close',
    done: 'Done',
    cancel: 'Cancel',
    undo: 'Undo',
  },
  roster: {
    title: 'Players',
    note: 'Only the judge may see roles. Tap the area below to show them, and tap again to hide them.',
    reveal: 'Tap to show all roles',
  },
  top: {
    dealing: 'Dealing',
    result: 'Result',
    round: 'Game {n}',
    volume: 'Volume',
    roster: 'Players',
    restart: 'Restart',
    voice: 'Voice',
    music: 'Music',
    endTitle: 'End this game?',
    endNote:
      'You go back to setup and lose all progress in this game. The player list, board, and rule settings stay. MVP records are not affected.',
    endCancel: 'Cancel and keep playing',
    endConfirm: 'End the game',
  },
  records: {
    empty: 'No records yet. Records appear here after you pick an MVP at the end of a game.',
    session: 'This session',
    total: 'Games played: {n}',
    times: '×{n}',
    perGame: 'Per game',
    clear: 'End the session and clear all records',
    clearAsk: 'Clear all {n} records? You cannot undo this.',
    clearConfirm: 'Clear',
    storage:
      "Records stay in this device's browser and are not uploaded. They survive a refresh or a closed tab.",
  },
  rulingsPage: {
    intro:
      'Look here when a ruling in the game is unclear. Rules marked "default" can be changed in the room settings.',
    search: 'Search, for example: Cupid, last words, tie',
    searchLabel: 'Search rulings',
    none: 'No rulings match "{q}".',
  },
  glossaryPage: {
    title: 'Glossary',
    intro:
      'Look up a word here when you do not understand it. Slang differs by region. This page uses the terms heard most often at in-person games in Taiwan.',
  },
  rules: {
    tier: {
      core: 'Core roles',
      advanced: 'Advanced roles',
      expert: 'Expert roles',
    },
    tierNote: {
      core: 'Beginner boards use only these six.',
      advanced: 'Add these after a game or two.',
      expert: 'These interact with many rules. Use them when the whole table knows the game.',
    },
    winSide:
      'Side wipe: the werewolves win when all "gods" or all "villagers" are dead. The good side wins when all werewolves are voted out. The werewolves also win when the living werewolves equal the good players.',
    winAll:
      'Full wipe: the werewolves must kill all good players to win. The good side wins when all werewolves are voted out. The werewolves also win when the living werewolves equal the good players.',
    intro: 'For first-time players: you only need to remember the line for your own role.',
    myRole: 'My role',
    unpin: 'Unpin',
    pin: 'Pin',
    pinned: 'Pinned',
    strategy: 'Strategy',
    glossaryLink: 'Glossary (deep cover, charger…)',
    flowTitle: 'How a game goes',
    flowNight: 'Night: Guard protects → werewolves kill → Witch uses potions → Seer checks.',
    flowDay:
      'Day: deaths announced → last words (first-night deaths only) → speeches in turn → vote out (the voted-out player gives last words) → next night.',
    winTitle: 'How to win',
    mythsTitle: 'Common beginner mistakes',
    myths: [
      'A "good" check result does not mean the player is a god. Villagers are good too.',
      "The Witch's antidote saves only the player the werewolves attacked that night. It cannot save a player who was voted out.",
      'The Hunter cannot shoot when the Witch poisons them.',
      'The Guard cannot protect the same player two nights in a row.',
      'The Idiot stays alive after the reveal, but cannot vote after that.',
    ],
  },
  result: {
    wins: '{side} wins',
    roundOver: 'Game {n} is over',
    allRoles: 'All roles',
    pickMvp: 'Pick the MVP',
    pickMvpNote: 'Everyone calls it out, and the judge taps the player.',
    viewRecords: 'View records',
    rules: 'Rules',
    backToSetup: 'Back to setup',
    saveNext: 'Save and start the next game',
  },
  deal: {
    handTo: 'Hand the device to player {n}',
    privacy: 'Make sure nobody nearby can see the screen, then tap the card below.',
    reveal: 'Tap to show your role',
    hide: 'Tap again to hide it',
    footnote:
      'When you are done, tap "Hide" and pass the device to the next player. After everyone has seen their role, give the device back to the judge.',
    done: 'Done · Hide',
    tapFirst: 'Tap the card to see your role first',
  },
  night: {
    next: {
      open: 'Next',
      cupid: 'Cupid, close your eyes · Next',
      guard: 'Guard, close your eyes · Next',
      wolf: 'Werewolves, close your eyes · Next',
      wolfBeauty: 'Wolf Beauty, close your eyes · Next',
      witch: 'Witch, close your eyes · Next',
      seer: 'Seer, close your eyes · Next',
      gravekeeper: 'Gravekeeper, close your eyes · Next',
    },
    wait: 'Wait {n} s',
    pickSeer: 'Choose who to check first',
    pickTwo: 'Choose two players',
    hint: 'Go to the next step after everyone has heard this clearly.',
    hollow:
      '{role} is out and cannot use a skill. This step is called only to keep the flow the same.',
    autoNext: 'The next step starts automatically in {n} s.',
    openNote: 'Make sure all players have closed their eyes, then start the night.',
    cupidTitle: 'Which two players become lovers',
    picked: 'Selected: {names}',
    loversNote:
      'Tap these two players so they can see each other, then let them close their eyes. If one lover dies, the other dies too.',
    guardTitle: 'Who does the Guard protect',
    lastGuard:
      'Last night the Guard protected {name}. The Guard cannot protect them again tonight.',
    noGuard: 'Protect nobody tonight',
    wolfTitle: 'Who do the werewolves kill',
    noKill: 'No kill tonight',
    charmTitle: 'Who does the Wolf Beauty charm',
    charmNote: 'When the Wolf Beauty dies, the charmed player dies too.',
    charmed: '{name} is charmed now. A new choice replaces them.',
    keepCharm: 'Keep the same charm tonight',
    antidote: 'Antidote',
    antidoteUsed:
      'The antidote is used. By the rules, the Witch is no longer told who was attacked.',
    noVictim: 'The werewolves killed nobody tonight. No potion is needed.',
    victimBefore: 'Tonight the werewolves attacked ',
    victimAfter: '.',
    selfBlocked:
      'The victim is the Witch. By the rules, the Witch cannot save herself from the second night on.',
    useAntidote: 'Use the antidote',
    dontUse: 'Do not use',
    poison: 'Poison',
    poisonBlocked: 'The antidote was used tonight. By the rules, the Witch cannot also poison.',
    poisonWho: 'Who to poison? Skip this to not use it.',
    noPoison: 'Do not use the poison tonight',
    seerResult: 'Check result',
    seerIs: '{name} is',
    wolf: 'A werewolf',
    good: 'Good',
    seerGesture: 'Tell the Seer with a gesture (thumb up or down). Do not say it aloud.',
    seerTitle: 'Who does the Seer check',
    graveIs: '{name}, voted out yesterday,',
    isWolf: 'is a werewolf',
    notWolf: 'is not a werewolf',
    graveGesture: 'Tell the Gravekeeper with a gesture. Do not say it aloud.',
    graveNone: 'Nobody was voted out yesterday, so there is no information tonight.',
    graveKeep: 'Still let the Gravekeeper open and close their eyes, to keep the flow the same.',
  },
  day: {
    idiotSay:
      '{names} reveals as the Idiot, stays alive, and loses the vote. There is no more voting today.',
    pleaseSpeak: '{name}, please speak.',
    shotOut: '{name} is out. Please give your last words.',
    tie: 'It is a tie. Nobody is out this round.',
    votedOut: '{name} is voted out. Please give your last words.',
    notWolf: '{name} is not a werewolf and cannot self-destruct.',
    hiddenNoDetonate: 'The Hidden Wolf cannot self-destruct.',
    notKnight: '{name} is not the Knight and cannot duel.',
    dueled: 'The Knight has already dueled. The Knight can duel only once per game.',
    duelWin:
      'The Knight wins the duel. {target} is a werewolf and is out. The Knight {name} stays in the game.',
    duelLose: 'The Knight loses the duel. {target} is good. The Knight {name} is out.',
    noCause: 'The cause of death is not announced. ',
    firstNightWords: 'First-night deaths give last words, then reveal.',
    noWords: 'Night deaths give no last words and reveal at once.',
    growl: 'The Bear growls: a werewolf sits next to the Bear.',
    revealDone: 'Announced',
    flip: 'Reveal',
    isIdiot: 'is the Idiot, stays alive, and loses the vote from now on.',
    idiotNoVote: 'By the rules there is no more voting today. Night falls now.',
    nightfall: 'Night falls',
    duskHint: 'Start the night after everyone has heard this clearly.',
    skillCheck: 'Skill check',
    noShoot: 'Do not shoot',
    readAloud: 'Read the line above aloud. Do not say the role name.',
    speeches: 'Speeches {i} / {n}',
    pause: 'Pause',
    resume: 'Resume',
    startTimer: 'Start timer',
    nextSpeaker: 'Next speaker',
    events: 'Day events',
    skip: 'Skip',
    toVote: 'Go to vote',
    voteResult: 'Vote result',
    pickVoted: 'Choose the player who was voted out.',
    idiotNoRight: '{names} revealed as the Idiot and cannot vote (but can still be voted out).',
    tieButton: 'Tie · nobody is out',
    confirmVote: 'Confirm the vote',
    eventsNote:
      'Use these only when a player announces it. Buttons for roles on the board stay after that role is out, so nobody can tell from the buttons who is still alive.',
    detonateBtn: 'A werewolf self-destructs',
    duelBtn: 'The Knight reveals and duels',
    whoDetonated: 'Who self-destructed',
    detonateNote: 'After a self-destruct there is no vote that day. Night falls at once.',
    takeWho: 'Who to take along',
    takeNote: 'The White Wolf King can take one player along on self-destruct.',
    takeNobody: 'Take nobody',
    whoKnight: 'Who revealed as the Knight',
    knightNote: 'After the reveal, choose who to duel. The Knight can duel only once per game.',
    duelWho: 'Who does the Knight duel',
    duelNote:
      'If the target is a werewolf, the target is out. If the target is good, the Knight is out. In both cases night falls at once.',
    lastNight: 'Last night',
    peaceful: 'Peaceful night',
    nobodyDied: 'Nobody died.',
  },
  opt: {
    winMode: {
      title: 'Side wipe wins',
      desc: 'The werewolves win when all gods or all villagers are dead. Turn this off for a full wipe (all good players must die).',
      descShort:
        'The werewolves win when all gods or all villagers are dead. Turn this off for a full wipe.',
    },
    sameGuardSameSaveDies: {
      title: 'Guarded and saved still dies',
      desc: 'When the Guard protects and the Witch saves the same player, that player still dies.',
    },
    witchSelfSaveFirstNightOnly: {
      title: 'Witch self-save on night 1 only',
      desc: 'From the second night on, the Witch cannot use the antidote on herself.',
    },
    witchNoDoubleSameNight: {
      title: 'Witch: one potion per night',
      desc: 'After the Witch uses the antidote, she cannot poison on the same night.',
    },
    hunterBlockedByPoison: {
      title: 'Poisoned Hunter cannot shoot',
      desc: 'A Hunter poisoned by the Witch cannot use the skill.',
    },
    callDeadRoles: {
      title: 'Call roles that are out',
      desc: 'The night flow still calls a role after it is out, so nobody can work out roles from skipped steps.',
      descShort: 'The night flow still calls a role after it is out.',
    },
    godMinSeconds: {
      title: 'Minimum seconds for gods',
      desc: 'After a god step starts, the next step stays locked this long, so nobody can tell from the speed whether a skill was used.',
    },
    speechMode: {
      title: 'Speech timer',
      desc: 'How day speeches are timed.',
      none: 'No timer',
      countdown: 'Countdown',
      stopwatch: 'Stopwatch',
    },
    speechSeconds: 'Seconds per player',
    nightSound: {
      title: 'Night music',
      desc: 'Fades in and loops at night, and fades out at dawn. Set the level with "Volume" at the top.',
      howl: 'Howl',
      piano: 'Piano',
      snowfall: 'Snowfall',
    },
    nightSeconds: 'Night action limit',
    voteSeconds: 'Vote limit',
  },
  tag: {
    wolf: 'Wolf',
    god: 'God',
    villager: 'Villager',
  },
  setup: {
    title: 'Werewolf Judge',
    tagline: 'Voice host · automatic results · one device is enough',
    s1: '1 · Players',
    s2: '2 · Board',
    s3: '3 · Roles',
    s4: '4 · Player names',
    s5: '5 · Rules',
    s6: '6 · Voice',
    custom: 'Custom',
    customNote: 'Adjust the counts below',
    usedOnly: 'Show only roles in this game',
    moreRoles: 'More roles ({n} in total)',
    total: 'Total',
    players: '{n} players',
    resetBoard: 'Back to the recommended board',
    mismatch: 'The number of roles does not match the number of players. You cannot start.',
    namesNote:
      'Enter names in seat order. Hold ≡ on the right and drag to change seats. MVP picks and death announcements use these names.',
    seatLabel: 'Player {n}',
    voice: 'Voice',
    autoVoice: 'Automatic',
    preview: 'Preview',
    start: 'Start game {n} · deal',
  },
  lobby: {
    board: 'Board',
    needPlayers: 'At least {min} players are necessary to start. Now: {n}.',
    moreRoles: 'More roles',
    noBoard: 'The host has not chosen a board yet.',
    total: 'Roles: {total} / {n} players',
    mismatch: ' — the counts do not match, so you cannot start',
    rules: 'Rules',
    noLimit: 'None',
    limitNote:
      'Limits are in seconds. When time is up, players who did not act give up their turn (a missing vote counts as an abstain). With no limit, the game waits for everyone, or the host forces the next step.',
  },
  namePrefix: 'Player ',
  room: {
    reconnecting: 'Connection lost. Reconnecting…',
    volume: 'Volume: voice {voice} · music {music}',
    gone: 'This room no longer exists.',
    home: 'Home',
    yourName: 'Your name',
    join: 'Join',
    qrAlt: 'QR code to join the room',
    qrNote: 'Scan the QR code, or enter the room code {code} on the home page.',
    players: 'Players ({n})',
    hostNote: 'You are the host. Hold ≡ on the right and drag to change seats.',
    you: 'You',
    host: 'Host',
    offline: 'Offline',
    makeHost: 'Make host',
    remove: 'Remove {name}',
    waitHost: 'Waiting for the host to start the game…',
    phoneVolume: 'Volume on this phone',
    phoneVolumeNote:
      'Each phone has its own setting. When everyone is in the same place, keep sound on for one phone only so the voices do not overlap.',
    testVoice: 'Test voice',
  },
  tabs: {
    out: '{name} out',
    toPk: 'Tie, go to tie-break',
    nobodyOut: 'Nobody out',
    nightfall: 'Nightfall',
    noKill: 'no kill',
    step: 'Current step: {step}',
    lovers: 'Lovers: {names}',
    charmed: 'Charmed: {name}',
    guard: 'Guard protects: {name}',
    wolfPicks: 'Werewolf picks: {picks}',
    wolfLocked: 'Werewolf target: {name}',
    witchSave: 'The Witch uses the antidote',
    witchPoison: 'Witch poisons: {name}',
    seer: 'Seer checks: {name}',
    witchLeft: 'Witch has left: {stock}',
    none: 'nothing',
    votesTitle: 'Vote record',
    noVotes: 'No votes yet.',
    timeout: 'Timed out',
    abstain: 'Abstain',
    notes: 'Notes',
    notesNote: 'Stored on this phone only. Nobody else can see them.',
    notesPlaceholder: 'Write down your reasoning, who said what…',
    myRole: 'My role',
    showRole: 'Show my role',
    advanced: 'Advanced play',
    caution: 'Expert move, use with care: {tip}',
    hide: 'Hide',
    roster: 'Roster',
    rosterNote:
      'You are out. You can see all roles and night actions, but do not tell the players still in the game.',
    tonight: 'Tonight',
  },
  panel: {
    deal: 'Deal',
    game: 'Game',
    votes: 'Votes',
    seconds: '{n} s',
    skip: 'Force next',
    end: 'End',
    dealNote:
      'Make sure nobody nearby can see your screen, then open the "My role" tab. Tap "Hide" when you are done.',
    readyWait: 'Confirmed. Waiting for the other players',
    ready: 'I have seen it',
    deadQuiet: 'You are out. Please stay quiet.',
    wolfLocked: 'The werewolves agree. The target is locked.',
    sent: 'Sent. Close your eyes and wait.',
    confirmLink: 'Confirm the link',
    guardTitle: 'Who to protect tonight',
    lastGuard: 'Last night you protected {name}. You cannot protect them again tonight.',
    wolfTitle: 'Who to kill tonight',
    wolfNote:
      'The target locks only when all werewolves pick the same player. When time is up, the majority wins. A tie means no kill.',
    picks: 'Current picks: {picks}',
    charmTitle: 'Who to charm tonight',
    charmNote: 'When you die, the charmed player dies too.',
    charmed: '{name} is charmed now.',
    noAntidote: 'The antidote is used, or the werewolves killed nobody tonight.',
    cannotSave: 'By the rules, you cannot save this player tonight.',
    noDouble: 'You used the antidote, so you cannot poison on the same night.',
    confirm: 'Confirm',
    seerTitle: 'Who to check tonight',
    shootTitle: 'Who do you shoot',
    waitHunter: 'Waiting for {name} to decide whether to use the skill.',
    lastWords: 'Last words',
    pkSpeech: 'Tie-break speeches',
    speech: 'Speeches',
    doneSpeaking: 'Done speaking',
    pkVote: 'Tie-break vote',
    vote: 'Vote out',
    abstained: 'You abstained',
    noVote: 'You cannot vote this round.',
    voted: 'Voted: {voted} / {voters}. All votes are shown together when everyone has voted.',
    detonate: 'Self-destruct',
    duel: 'Knight duel',
    log: 'Announcements',
    players: 'Players',
    again: 'Play again',
    detonateAsk: 'Self-destruct?',
    detonateAlone: 'Self-destruct and take nobody',
    detonateConfirm: 'Self-destruct',
    duelAsk: 'Who do you duel?',
    duelNote:
      'If the target is a werewolf, the target is out. If the target is good, you are out. You can duel only once per game.',
    newGame: 'A new game started',
    clearNotesAsk: 'Clear the notes from the last game?',
    keep: 'Keep',
    clear: 'Clear',
    endNote: 'Everyone goes back to the room. Seats stay, and progress in this game is lost.',
  },
  dev: {
    tts: {
      defaultVoice: 'default',
      inTwo: 'Running in 2 s…',
      state: 'State speaking={speaking} pending={pending}',
      a: 'A. Speak one line, no music',
      b: 'B. Speak, then play music (online order)',
      c: 'C. Play music, then speak (single-device order)',
      d: 'D. Speak one line while music plays',
      unlock: 'Unlock method {label}',
      v1: 'V1. Current unlock (rate 10)',
      v2: 'V2. Rate 1, volume 0.01',
      v3: 'V3. Rate 1, volume 0.01, voice in the current language',
      v4: 'V4. Speak one line on the tap',
      stopped: 'Stopped everything',
      title: 'TTS diagnostics',
      note: 'V1–V4: refresh the page each time, then tap only one of them. It unlocks on the tap and says "Werewolves, open your eyes" 2 s later.',
      stopAll: 'Stop everything',
    },
    table: {
      createFailed: 'Could not create a room: {reason}. Make sure yarn dev:server is running.',
      title: 'God view',
      code: 'Room {code}',
      players: 'Players',
      newRoom: 'New room',
      allAuto: 'All auto',
      allManual: 'All manual',
      zoom: 'Zoom',
      auto: 'Auto',
      frame: 'Player P{n}',
    },
  },
  switchLang: '中文',
  tier: {
    novice: 'Beginner',
    advanced: 'Advanced',
    expert: 'Expert',
  },
  roles: {
    wolf: {
      name: 'Werewolf',
      summary:
        'Each night, kills one player together with the other werewolves. By day, pretends to be good and misleads the vote.',
      strategy:
        'On the first night, kill a god before a villager. By day, do not rush to take a side; let your teammates speak first. To earn trust, do not vote for the same player as your teammates.',
      advanced: [
        'Splitting the work beats everyone playing alone: one wolf counter-claims Seer, one backs the real Seer as deep cover, and the rest stay quiet. Do not bet the whole team on one story.',
        'The Guard cannot protect the same player twice in a row. Kill a claimed Seer two nights in a row; the second kill usually works.',
        'In a side wipe, count how many gods and villagers are left and focus on the smaller side. That is faster than spreading the kills.',
        "Online, werewolves cannot talk at night and see only each other's picks. The first pick is the proposal. To change the target, just pick again. When time is up the majority wins, and a tie means no kill.",
      ],
    },
    seer: {
      name: 'Seer',
      summary: 'Each night, checks one player and learns if that player is a "werewolf" or "good".',
      strategy:
        'On the first night, check an active speaker or a player in a key seat. Claim early and announce your check plan (who you will check next), so the good side knows your plan.',
      advanced: [
        'When you claim, also say who you want to check on the next two nights. If you die that night, the good side can still reason from your plan.',
        'Against a counter-claim, logic decides: explain why you checked this player and how the result changed your view.',
        'When the Hidden Wolf is in the game, a cleared player is not certainly good. Do not vouch for a cleared player to the end.',
        'After all other werewolves are out, the Hidden Wolf shows as a werewolf. If the board has a Hidden Wolf and only one wolf is still unfound, check the quietest player.',
      ],
    },
    witch: {
      name: 'Witch',
      summary:
        'Has one antidote and one poison, each usable once per game. The antidote saves only the player the werewolves attacked that night.',
      strategy:
        'Save on the first night if you can; from the second night, do not use the antidote carelessly. Keep the poison for a checked werewolf or a player whose speech clearly contradicts itself. The worst result is to take the poison to your grave.',
      advanced: [
        'A saved player is "silver", but not certainly good: a werewolf can attack itself to bait the antidote.',
        'With these rules, you cannot save yourself from the second night on, and you cannot poison on a night you save. If you save on the first night, the earliest poison is on the second night.',
        'After the antidote is gone, you no longer see who was attacked. Base later poison choices on day speeches and the vote record.',
        'Guarded and saved still dies: when the Guard has claimed and said who they will protect, do not save that player if attacked, or the two protections cancel out and the player dies.',
      ],
    },
    hunter: {
      name: 'Hunter',
      summary:
        'When out, can shoot and take any one player along. Cannot shoot when poisoned by the Witch.',
      strategy:
        'Your gun is a threat. Hinting "I have a skill" can keep the werewolves from killing you, but do not reveal too early. Watch out for the Witch: if she poisons you, you cannot shoot.',
      advanced: [
        'Count before you shoot: in a side wipe, shooting the wrong god or villager can hand the werewolves the win. If you are not sure, do not shoot.',
        'You can also shoot when voted out. When pushed, you can show the gun: "Vote me out and I take so-and-so with me."',
        'You cannot shoot when poisoned. When everyone suspects you and the Witch still has poison, think about claiming first so she does not poison you as a wolf.',
        'When the last god is the Hunter, the game does not end early, because you can still take the last wolf with you when you die. Hold on to the end.',
      ],
    },
    guard: {
      name: 'Guard',
      summary:
        'Each night, protects one player from the werewolf kill. Cannot protect the same player two nights in a row.',
      strategy:
        'Early on, protect the claimed Seer; mid-game, protect yourself. You cannot protect the same player twice in a row, so on the second night change targets or protect nobody.',
      advanced: [
        'Guarded and saved still dies. The Witch nearly always saves on the first night, so protecting nobody or yourself on night one avoids landing on the same player as her.',
        'You cannot protect the same player twice in a row, and the werewolves know this rule too. Vary your order so they cannot work out your next target.',
        'While the Guard is alive, the game does not end early. You are the last line of defense for the good side, so it is safer to come out late.',
        'A peaceful night can mean a successful guard, a save, or no kill. Do not rush to take credit by day, or you show yourself to the werewolves.',
      ],
    },
    villager: {
      name: 'Villager',
      summary: 'Has no skill. Finds the werewolves through reasoning, speeches, and votes.',
      strategy:
        'You have no skill, but your vote is the most important resource in the game. Listen closely, remember who said what, and do not just agree with others.',
      advanced: [
        'Listen for motives, not only conclusions: werewolves often reach the right conclusion but cannot explain how they got there.',
        'Online, the vote record is the strongest tool a villager has: check who always votes with whom, and who abstained in a key round.',
        {
          caution:
            'When the werewolves target a god, you can pretend to be that god to take the kill, but plan how to wrap it up first.',
        },
        'In a side wipe, the villagers are a side too. When few villagers are left, staying alive is itself protecting the good side.',
      ],
    },
    bear: {
      name: 'Bear',
      summary:
        'Each morning, the judge announces whether a werewolf sits among the nearest living neighbors on the left and right. If so, the Bear growls. The player takes no action.',
      strategy:
        'Your information is public. Point out changes such as "it growled yesterday but not today"; that is much more useful than one result alone. When a neighbor goes out, the Bear checks a new neighbor, so recount.',
      advanced: [
        'The growl checks only the nearest living neighbors. When a player next to you died last night, the check moves to the next player, so work it out again.',
        'After the Bear is out, the judge still says "The Bear does not growl" every morning. So "no growl" can also mean the Bear is dead.',
        'With the default rules, the Hidden Wolf does not make the Bear growl. With no growl, a neighbor can still be the Hidden Wolf.',
        'Your information is public without a claim. Let the growl results sink in first and claim only when needed, so the werewolves find it hard to target you.',
      ],
    },
    idiot: {
      name: 'Idiot',
      summary:
        'When voted out, reveals and does not die, but loses the vote from then on. Still dies to a werewolf kill or poison.',
      strategy:
        'After the reveal you are certainly good but have no vote, so give as much information as you can before that. Being voted out proves you are good, so do not fear being pushed.',
      advanced: [
        "When voted out you reveal and survive, but night falls at once. The werewolves may push you on purpose to waste a whole day of the good side's vote.",
        'After the reveal you cannot vote, but you can still speak. Give your full reasoning so the players with votes vote for you.',
        'You still die to a werewolf kill or poison. After the reveal you are a known good player and the werewolves will likely kill you that night, so share your information early.',
        'In a side wipe you count as a god. When few gods are left, your survival alone decides whether the good side loses.',
      ],
    },
    whiteWolfKing: {
      name: 'White Wolf King',
      summary:
        'By day, can self-destruct and take one player along; night falls at once. Cannot use this when voted out.',
      strategy:
        'Hiding as a villager and following the push is safest; save the self-destruct for when the good side is about to find a god. Counter-claiming Seer also works, but once you claim you are in plain sight and the self-destruct is worth less.',
      advanced: [
        'A self-destruct ends the day at once, with no vote. When the good side is about to vote out your teammate, self-destruct and take a god: you trade one player for two things.',
        'You cannot use the skill when voted out. Online, you can self-destruct during speeches or the vote, so decide before the votes are shown.',
        'Take a god who is already exposed, such as a claimed Seer or Witch. That is more reliable than a guess.',
        'You also kill with the werewolves at night. The longer you stay hidden by day, the bigger the self-destruct threat.',
      ],
    },
    hiddenWolf: {
      name: 'Hidden Wolf',
      summary:
        'Shows as good to the Seer. The other werewolves do not know who this is. Does not wake with the werewolves at night and cannot self-destruct. After all other werewolves are out, makes the night kill and shows as a werewolf when checked.',
      strategy:
        'Your edge is that checks cannot find you, so the best cover is an "honest villager". Do not counter-claim or charge. When your teammates are all gone you are the last kill, so staying alive to the end matters most.',
      advanced: [
        'Being checked as cleared is your best shield. Once cleared, you can step up and lead the table.',
        'You do not know your teammates and they do not know you. Guess them from night deaths and the vote record, and avoid voting for them.',
        'After all your teammates are out, you make the night kill and checks show you as a werewolf. Get checked once before that, and you are safer later.',
        'You cannot self-destruct, so you have no way to cut losses. When pushed, only your speech can save you, so build trust all game.',
      ],
    },
    knight: {
      name: 'Knight',
      summary:
        'By day, can reveal and duel one player: if the target is a werewolf, the werewolf dies; if good, the Knight dies. Night falls at once with no vote.',
      strategy:
        'Do not rush the duel. Wait until someone counter-claims Seer and you are 80% sure, then reveal. A successful duel removes a wolf without spending a vote.',
      advanced: [
        'Win or lose, night falls at once after a duel. When the good side already agrees to vote out a wolf, let the vote do it.',
        'The duel checks the side, so the Hidden Wolf counts as a werewolf. You can catch the Hidden Wolf that the Seer cannot find.',
        "You have one chance per game. Listen to everyone's speech first. Online, you can duel during speeches or the vote.",
        'In a side wipe you count as a god. A lost duel costs a god, so be extra careful when few gods are left.',
      ],
    },
    gravekeeper: {
      name: 'Gravekeeper',
      summary:
        'Each night, learns whether the player voted out the day before is a werewolf. Gets no information on the first night.',
      strategy:
        "Your information is one day late. Use it to confirm yesterday's reasoning rather than to lead. When you find that the wrong player was voted out, speak up at once.",
      advanced: [
        'You learn only about the player "voted out the day before". Players out by self-destruct, duel, or the Hunter\'s shot are not part of your information.',
        'An Idiot who reveals on a vote is not out, so you get no information that night.',
        'Your result can test the Seer: if the Seer called someone a werewolf but you see "not a werewolf" after the vote, that Seer is likely a counter-claim.',
        'You see the side, so a voted-out Hidden Wolf shows as "a werewolf". That fills the gap the Seer cannot cover.',
      ],
    },
    wolfBeauty: {
      name: 'Wolf Beauty',
      summary:
        'Each night, charms one player. When the Wolf Beauty dies, the charmed player dies too.',
      strategy:
        'Charm a god or a key speaker, so you take them along when you die. But that death exposes your link, so do not get yourself out too early.',
      advanced: [
        'You can change your charm each night; only the last one counts. When the game changes, move it to the most valuable player.',
        'Do not charm the player you kill tonight. When they die, your charm is wasted.',
        'In a side wipe, charm the smaller side. Your death takes them along and can empty that side.',
        'When the good side votes for you, your death takes a good player with you. Late in the game, when good and wolf numbers are close, you do not fear being pushed.',
      ],
    },
    cupid: {
      name: 'Cupid',
      summary:
        'On the first night, links two players as lovers; when one dies, both die. Two good lovers are on the good side. Two werewolf lovers, with Cupid, are on the werewolf side. With one werewolf and one good player, Cupid and the lovers form a third party, which wins only after eliminating everyone else.',
      strategy:
        'Linking two good players is safest. If you link a werewolf and a good player, you and the lovers form a third party. Even if the lovers die, you must survive alone until everyone else is out. Hard, but fun.',
      advanced: [
        'With one werewolf and one good lover, the lovers form a third party with you and win only after eliminating everyone else. After the lovers die, you are still the third party and must finish the wipe alone.',
        'With two good lovers, you all join the good side. With two werewolf lovers, you join the werewolf side and must help them win. When one lover dies the other dies too, which is one more weak point.',
        'Lovers should not expose the link when they speak. Once the werewolves know the lovers, killing the easier one takes out both.',
        'While a third-party player is alive, the game does not end early. Werewolves and good players must both eliminate the third party too to win.',
      ],
    },
  },
  boards: {
    n7: {
      label: 'Beginner',
      note: 'Few players and little room for error: one wrong kill of a god can collapse the game. Good for a quick try.',
    },
    'a7-hunter': {
      label: 'Hunter',
      note: 'Adds the Hunter, so the good side has one more counter. A 7-player game no longer collapses as soon as a god is killed.',
    },
    'a7-guard': {
      label: 'Guard',
      note: 'Adds the Guard for one more layer of night protection, but only two villagers are left, so a villager wipe is fast.',
    },
    n8: {
      label: 'Beginner',
      note: 'Recommended for starters. Simple roles, one kill a night, easy for beginners.',
    },
    'a8-guard': {
      label: 'Guard',
      note: 'Swaps the Hunter for the Guard. Gods are harder to kill at night, but there is less information by day.',
    },
    'a8-idiot': {
      label: 'Idiot',
      note: 'The Idiot can absorb one wrong vote. Good for beginner groups whose votes often go wrong.',
    },
    'a8-wwk': {
      label: 'White Wolf King',
      note: 'One werewolf becomes the White Wolf King, so the wolves get one more day-time comeback card.',
    },
    n9: {
      label: 'Beginner',
      note: 'The most recommended beginner game: three werewolves give the day enough room for discussion.',
    },
    'a9-guard': {
      label: 'Guard',
      note: 'The Guard replaces the Hunter. The wolves need an extra night of probing before they can reliably kill a god.',
    },
    'a9-wwk': {
      label: 'White Wolf King',
      note: 'One werewolf becomes the White Wolf King, who can self-destruct and take a player along at any time by day.',
    },
    'a9-bear': {
      label: 'Bear',
      note: 'The Bear gives neighbor information every morning, so the day has more clues.',
    },
    n10: {
      label: 'Beginner',
      note: 'Adds the Guard. Nights vary more. Good after a game or two.',
    },
    'a10-idiot': {
      label: 'Idiot',
      note: 'Four gods against three werewolves. The good side has plenty of information. Good for tables that like to reason.',
    },
    'a10-bear': {
      label: 'Bear',
      note: "The Bear's neighbor information plus the Hunter's gun takes a lot of day pressure off the good side.",
    },
    'e10-hidden': {
      label: 'Hidden Wolf',
      note: 'One werewolf becomes the Hidden Wolf: the Seer cannot find them, so the good side must rely on speeches, not checks.',
    },
    'e10-knight': {
      label: 'Knight',
      note: 'The Knight can reveal and duel by day. Counter-claim fights get very exciting.',
    },
    n11: {
      label: 'Beginner',
      note: 'Standard setup: three werewolves, four gods, four villagers. A steady pace.',
    },
    'a11-wwk': {
      label: 'White Wolf King',
      note: 'The wolves keep a self-destruct card, so the good side must push more carefully.',
    },
    'e11-grave': {
      label: 'Gravekeeper',
      note: "The Gravekeeper learns each night whether yesterday's voted-out player was a werewolf, so a wrong vote is caught at once.",
    },
    n12: {
      label: 'Beginner',
      note: 'A simpler version of the standard 12-player board. Good for big groups.',
    },
    'a12-idiot': {
      label: 'Classic 12',
      note: 'Seer, Witch, Hunter, and Idiot as the four gods: the most widely played standard board.',
    },
    'a12-wwk': {
      label: 'White Wolf King',
      note: 'One werewolf becomes the White Wolf King. The good side must watch for a god suddenly lost by day.',
    },
    'e12-beauty': {
      label: 'Wolf Beauty',
      note: 'The Wolf Beauty charms one player each night and takes them along on death. Think twice before pushing someone.',
    },
    'e12-knight': {
      label: 'Knight',
      note: 'Knight plus Guard gives the good side two counters, but each works only at the right moment.',
    },
    'e12-cupid': {
      label: 'Lovers',
      note: 'Cupid links two players on the first night; when one dies, both die. Cross-side lovers become a third party. The hardest board.',
    },
    n13: {
      label: 'Beginner',
      note: 'Standard setup: four werewolves, four gods, five villagers.',
    },
    'a13-idiot': {
      label: 'Five gods',
      note: 'Five gods against four werewolves. The good side has lots of room for error. Good when many players are new.',
    },
    'a13-wwk': {
      label: 'White Wolf King',
      note: 'The wolves keep a self-destruct card, which disrupts the mid and late game.',
    },
    n14: {
      label: 'Beginner',
      note: 'Standard setup: four werewolves, four gods, six villagers.',
    },
    'a14-six': {
      label: 'Six gods',
      note: 'Many gods give the good side a lot of information, but a side wipe also comes faster.',
    },
    'a14-wwk': {
      label: 'White Wolf King',
      note: 'White Wolf King plus Idiot: the most twists by day.',
    },
    n15: {
      label: 'Beginner',
      note: 'Standard setup: five werewolves, four gods, six villagers.',
    },
    'a15-wwk': {
      label: 'White Wolf King',
      note: 'Five werewolves including the White Wolf King. The good side needs five gods to hold.',
    },
    'e15-beauty': {
      label: 'Wolf Beauty',
      note: "The Wolf Beauty's link is deadly in big games. The good side should pin her down early.",
    },
    n16: {
      label: 'Beginner',
      note: 'Standard setup: five werewolves, four gods, seven villagers.',
    },
    'e16-chaos': {
      label: 'Chaos',
      note: 'White Wolf King, Wolf Beauty, Knight, and Idiot all in play. The most twists of any setup.',
    },
    'e16-cupid': {
      label: 'Lovers',
      note: 'A lovers game with many players is hard to close out, but a cross-side comeback is the best thing to see.',
    },
  },
  rulings: [
    {
      label: 'Winning',
      items: [
        {
          title: 'Side wipe and full wipe',
          body: 'The default is a side wipe: the werewolves win when they kill all gods or all villagers. When the room setting "Side wipe wins" is off, it is a full wipe, and they must kill all good players.',
        },
        {
          title: 'Werewolves equal the good players',
          body: 'When the living werewolves are equal to or more than the living good players, the werewolves win at once.',
        },
        {
          title: 'Good side wins',
          body: 'The good side wins when all werewolves are out. The Hidden Wolf counts as a werewolf and must be eliminated too.',
        },
        {
          title: 'Early end',
          body: 'In a side wipe, when the last god or the last villager has no protection tonight (the Guard is out, and the Witch has no antidote or cannot save herself), the werewolves are sure to kill them, so the werewolves win as night falls. The game does not end early when that last player is the Hunter, when one poison from the Witch can take out all werewolves, or while a third-party player is alive.',
        },
      ],
    },
    {
      label: 'Cupid and lovers',
      items: [
        {
          title: 'Lovers die together',
          body: 'When one lover is out, the other dies at once. Cupid can link themself.',
        },
        {
          title: 'Two good lovers',
          body: 'When both lovers are good, Cupid and the lovers are on the good side and win with it.',
        },
        {
          title: 'Two werewolf lovers',
          body: 'When both lovers are werewolves, Cupid joins the werewolf side too. The good side must also eliminate Cupid to win. In a side wipe, Cupid does not count as a god.',
        },
        {
          title: 'One werewolf, one good: third party',
          body: 'When the lovers are one werewolf and one good player, Cupid and the two lovers form a third party, which wins only after eliminating everyone else.',
        },
        {
          title: 'Cupid after the lovers die',
          body: 'After third-party lovers die, Cupid is still the third party and must survive alone until everyone else is out to win.',
        },
        {
          title: 'While the third party is alive',
          body: 'While a third-party player is alive, neither the werewolves nor the good side can win; side wipes and equal numbers do not count. In a side wipe, gods and villagers do not include third-party players.',
        },
      ],
    },
    {
      label: 'Night',
      items: [
        {
          title: 'Werewolf kill',
          body: 'The target locks only when all werewolves pick the same player. When time is up, the majority wins, and a tie means no kill. The werewolves can choose no kill, and can also kill a teammate or themselves.',
        },
        {
          title: 'Guard',
          body: 'Cannot protect the same player two nights in a row. Can protect themself, or nobody.',
        },
        {
          title: 'Guarded and saved',
          body: 'On by default: when the Guard protects and the Witch saves the same player on the same night, that player still dies. You can turn this off in the room settings.',
        },
        {
          title: "Witch's antidote",
          body: 'Saves only the player the werewolves attacked that night. By default the Witch cannot save herself from the second night on ("Witch self-save on night 1 only").',
        },
        {
          title: "Witch's poison",
          body: 'By default, after using the antidote the Witch cannot also poison on the same night ("Witch: one potion per night"). When one player is both attacked and poisoned, the cause of death is poison.',
        },
        {
          title: 'Seer',
          body: 'Cannot check themself. The Hidden Wolf shows as good until all other werewolves are out, and then shows as a werewolf.',
        },
        {
          title: 'Gravekeeper',
          body: 'Each night, learns whether the player voted out the day before is a werewolf. When nobody was voted out, the Gravekeeper is told so.',
        },
        {
          title: 'Wolf Beauty',
          body: 'Each night, can charm one player or keep the current one. When the Wolf Beauty is out, the charmed player dies too.',
        },
        {
          title: 'Call roles that are out',
          body: 'On by default: after a role is out, the night flow still calls it and waits a while, so nobody can tell from the flow who is out.',
        },
        {
          title: 'Night time limit',
          body: 'When a night time limit is set, a role that has not acted when time is up gives up its skill for that night.',
        },
      ],
    },
    {
      label: 'Day',
      items: [
        {
          title: 'Last words',
          body: 'Only first-night deaths give last words; from the second night on, night deaths give none. Players voted out by day and players shot by the Hunter give last words. Players out by self-destruct or a Knight duel that day give none.',
        },
        {
          title: 'Speech order',
          body: "Speeches start with the player after the highest-numbered seat among last night's deaths. After a peaceful night, the start is random.",
        },
        {
          title: 'Votes and ties',
          body: 'Online rooms: a missing vote or an abstain does not count, and the player with the most votes is out. On a tie, a tie-break starts: the tied players speak in seat order, then the others vote, and the tied players cannot vote. If the tie-break ties again or everyone abstains, nobody is out that day. In single-device judge mode, the judge enters the vote result.',
        },
        {
          title: 'Idiot',
          body: "The first time the Idiot is voted out, they reveal and do not die, but lose the vote from then on. They still die to a werewolf kill, poison, or a lover's death.",
        },
        {
          title: 'Hunter',
          body: 'When out, can shoot and take one player along, also when dying as a lover. By default, a Hunter poisoned by the Witch cannot shoot ("Poisoned Hunter cannot shoot").',
        },
        {
          title: 'Self-destruct',
          body: 'A werewolf (except the Hidden Wolf) can self-destruct during speeches or the vote. There is no more voting that day and night falls at once. The White Wolf King can take one player along.',
        },
        {
          title: 'Knight duel',
          body: 'During speeches or the vote, the Knight can duel one player, once per game. If the target is a werewolf (including the Hidden Wolf), the target is out; if good, the Knight is out. Night falls at once.',
        },
        {
          title: 'Bear growl',
          body: "Each morning, when a werewolf is among the nearest living players on the Bear's left and right, the judge announces that the Bear growls. After the Bear is out, it no longer growls. The Hidden Wolf does not make the Bear growl.",
        },
      ],
    },
  ],
  glossary: [
    {
      label: 'Checks and credibility',
      note: '"Water" (水) means how believable a player\'s role is.',
      terms: [
        {
          term: 'Cleared (金水)',
          def: 'A player the Seer checked and found good.',
          example: '"I checked player 3 last night. Player 3 is cleared."',
        },
        {
          term: 'Caught (查殺)',
          def: 'A player the Seer checked and found to be a werewolf.',
          example: '"Player 5 is caught. Today, push player 5 with me."',
        },
        {
          term: 'Silver (銀水)',
          def: 'A player the Witch saved with the antidote. Being saved does not prove a player is good; a werewolf can be saved too.',
        },
        {
          term: 'Bronze (銅水)',
          def: 'A player the Guard protected, who survived the werewolf kill because of it.',
        },
        {
          term: 'Showing water (表水)',
          def: 'Explaining your actions and reasoning clearly in a speech so others believe you are good.',
        },
        {
          term: 'Iron villager (鐵民)',
          def: 'A player everyone is nearly sure is a villager, usually one with simple speeches and no god information.',
        },
      ],
    },
    {
      label: 'Claiming',
      note: '"Jumping" (跳) means publicly claiming to be a role.',
      terms: [
        {
          term: 'Claim (起跳 / 跳身分)',
          def: 'Publicly saying you are a role.',
        },
        {
          term: 'Counter-claim (悍跳)',
          def: "A werewolf publicly claims a god role (usually Seer) to steal the good side's trust.",
        },
        {
          term: 'Claim fight (對跳)',
          def: 'Two players claim the same role. One of them must be a wolf, and the good side must decide who is real.',
          example: '"Players 3 and 7 both claim Seer. We can trust only one."',
        },
        {
          term: 'Fake claim (詐身分)',
          def: 'Pretending you are about to claim a role you do not have, to test how others react.',
        },
      ],
    },
    {
      label: 'Werewolf roles in play',
      note: 'Three common werewolf plays. The difference is which side they stand on.',
      terms: [
        {
          term: 'Counter-claim wolf (悍跳狼)',
          def: "The wolf who claims Seer. The goal is to win the good side's trust and make the real Seer look like a wolf.",
        },
        {
          term: 'Charger (衝鋒狼)',
          def: 'A wolf teammate who backs the counter-claim wolf, gathers votes for them, and attacks the real Seer hard. The cost is that they come under suspicion easily.',
          example:
            '"Player 7 keeps defending player 3 and rushes to push the real Seer. Looks like a charger."',
        },
        {
          term: 'Deep cover (倒鉤狼)',
          def: 'A wolf who backs the "real Seer" instead. They betray teammates to win the good side\'s trust, and turn later.',
          example:
            '"He followed the Seer all game, then voted out all the gods at the end. That was deep cover."',
        },
        {
          term: 'Quiet wolf (深水狼)',
          def: 'A wolf who stays low all game, takes no side, and survives to the end by not being noticed.',
        },
        {
          term: 'Self-destruct (自爆)',
          def: 'A werewolf admits to being a wolf by day and goes out. Night falls at once and there is no vote that day. Usually used to break a discussion that is going badly for the wolves.',
        },
        {
          term: 'Vote push (衝票 / 帶票)',
          def: 'The werewolves put all their votes on one good player to vote them out.',
        },
      ],
    },
    {
      label: 'Day speeches',
      note: 'Words about speech quality and pace.',
      terms: [
        {
          term: 'Paddling (劃水)',
          def: 'A speech with no information that only agrees with others. A good player who paddles helps the werewolves.',
        },
        {
          term: 'Push (推)',
          def: 'To argue for voting a player out.',
        },
        {
          term: 'Taking the push (扛推)',
          def: 'Keeping up the defense and trying to survive while the votes pile up on you.',
        },
        {
          term: 'Driving (帶節奏 / 開大車)',
          def: 'Leading the direction of the whole discussion so others vote your way.',
        },
        {
          term: 'Face slap (打臉)',
          def: 'Using later evidence to prove an earlier speech was false.',
        },
        {
          term: 'Ready hand (聽牌)',
          def: 'The game is clear and one last step decides it.',
        },
      ],
    },
    {
      label: 'Sheriff games',
      note: 'This tool has no sheriff yet, but it is common in person, so here are the basics.',
      terms: [
        {
          term: 'Running (上警)',
          def: 'Running for sheriff. Gods usually run to win speaking order and trust.',
        },
        {
          term: 'Badge (警徽)',
          def: "The sheriff's symbol. The sheriff's vote counts as 1.5 votes.",
        },
        {
          term: 'Badge flow (警徽流)',
          def: 'The Seer announces who they plan to check on the next few nights. If the Seer is killed, the good side still knows where to look.',
        },
        {
          term: 'Dropping out (退水)',
          def: 'Leaving the sheriff race after running.',
        },
      ],
    },
    {
      label: 'Rule terms',
      note: 'These change how this tool settles the game.',
      terms: [
        {
          term: 'Peaceful night (平安夜)',
          def: 'A night when nobody dies. The werewolves may have chosen no kill, or the target was saved or protected.',
        },
        {
          term: 'Side wipe (屠邊)',
          def: 'The werewolves win by killing all gods or all villagers. This is the default rule.',
        },
        {
          term: 'Full wipe (屠城)',
          def: 'The werewolves must kill all good players to win. Games take longer.',
        },
        {
          term: 'Guarded and saved (同守同救)',
          def: "The Guard's protection and the Witch's antidote both land on the same player. Most rule sets say the player dies: the two cancel out.",
        },
        {
          term: 'No kill (空刀)',
          def: 'The werewolves choose not to kill one night, usually to fake a "someone was saved" story.',
        },
        {
          term: "Lovers' death (殉情)",
          def: 'When one lover dies, the other goes out too.',
        },
      ],
    },
  ],
}
