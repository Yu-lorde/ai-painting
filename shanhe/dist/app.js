/* 山河游观 · Master Exhibition Orchestrator */
(function () {
  const $ = (id) => document.getElementById(id);

  const stage = document.querySelector('.stage');
  const tour = $('tour');
  const directory = $('directory');
  const siteDetail = $('siteDetail');
  const postcard = $('postcard');
  const workshop = $('workshop');
  const detailImg = $('detail');
  const positionSlider = $('position');

  const MOOD_LABELS = { dawn: '晨曦', day: '晴昼', dusk: '暮霭', night: '月夜' };
  const WEATHER_LABELS = { clear: '晴朗', mist: '烟岚', rain: '烟雨', snow: '飞雪', petals: '落英' };
  const SANYUAN_LABELS = { gaoyuan: '高远视角', shenyuan: '深远视角', pingyuan: '平远视角' };

  const artPath = (w) => 'art/' + w.file + '.webp';
  const thumbPath = (w) => 'art/thumb_' + w.file + '.webp';

  let selected = 0;
  let activeSite = 0;
  let worldState = null;
  let mapMode = 'original'; // 'original' | 'terrain'
  let ttsEnabled = true;
  let userMutedAudio = false;
  let customRecon = null;
  let activeCustom = false;
  let currentAtlasMode = 'painted';
  let currentSanYuan = null;
  let currentAtmo = { mood: 'day', mist: 1.0, weather: 'clear' };
  let currentEnv = { flowSpeed: 1.0, windStrength: 1.0, lanternOverride: null };
  let lastPoemLines = [];
  let toastTimer = null;
  let currentInteractPrompt = null;
  const figureTalkIdx = Object.create(null);
  const visitedFigures = new Set();
  const TOTAL_QIANLI_FIGURES = 6;

  /* Natural painting-grounded dialogues for Northern Song figures in 《千里江山图》 (paired with offline neural voiceovers) */
  const FIGURE_DIALOGUES = {
    '桥上携杖高士': {
      cue: 'staff',
      lines: [
        {
          voiceKey: 'fig_bridge_staff_0',
          headline: '「踏桥听水 · 宋画木构」',
          text: '脚下这座跨江长桥，正是王希孟笔下最见匠心的一笔。两侧敞露木栈架柱跨水，中间挑起十字重檐桥亭。走在桥板上听江水从木桩间流过，才真正懂得古人说的“可游、可望”。'
        },
        {
          voiceKey: 'fig_bridge_staff_1',
          headline: '「三矾九染 · 青绿笔骨」',
          text: '你看对面那片重峦，先以赭石打底，山腰铺染石绿，峰巅再厚厚罩上一层石青。王希孟十八岁绘就这卷青绿江山，走的正是三矾九染的古法，走近了连斧劈皴的笔骨都历历在目。'
        }
      ]
    },
    '桥亭执扇雅士': {
      cue: 'fan',
      lines: [
        {
          voiceKey: 'fig_bridge_pav_0',
          headline: '「凭栏北望 · 烟波卧岛」',
          text: '站在这重檐桥亭北侧凭栏远望，视野最是开阔。左手垂柳水湾里泊着一叶观览画舫，正前方四面环水的青绿孤岛，就是卷中极耐看的“烟波卧岛”。'
        },
        {
          voiceKey: 'fig_bridge_pav_1',
          headline: '「一亭览尽 · 郭熙三远」',
          text: '北宋郭熙论山水，讲高远、深远、平远。你看我们此刻立在桥心：平眺江心孤岛便是平远，抬头仰望东侧石青主峰是高远，透过谷口烟岚望进山坳深处，正是深远。'
        }
      ]
    },
    '桥东展卷雅士': {
      cue: 'sleeve',
      lines: [
        {
          voiceKey: 'fig_bridge_east_0',
          headline: '「山坳庄院 · 可居烟火」',
          text: '顺着桥东这片柳岸往山坳里细看，林木间藏着一座双层黛瓦山庄，门屋、敞廊、山亭一应俱全。古人营构千里江山，再雄伟的峰峦之间，也总要留几处可居的人间烟火。'
        },
        {
          voiceKey: 'fig_bridge_east_1',
          headline: '「四时天光 · 暮夜灯影」',
          text: '这幅长卷原本画的是晴昼金碧气象。你若兴起，不妨把天光换成暮霭或月夜，等亭桥与山村里的暖灯次第亮起，倒映在这片江波里，又是另一番幽静味道。'
        }
      ]
    },
    '桥头临风高士': {
      cue: 'sleeve',
      lines: [
        {
          voiceKey: 'fig_bridgehead_0',
          headline: '「西岸水村 · 步下柳汀」',
          text: '我身后依山而建的是竹篱茅舍与二层民居，全是北宋水村的旧模样。从这片草坡顺路往桥北柳汀走几步，便能直接登舟入江，一路看山听水，不必翻山越岭。'
        },
        {
          voiceKey: 'fig_bridgehead_1',
          headline: '「九百载古绢 · 暖茶底色」',
          text: '你细看天光与江水的底色，并非刺眼的纯白，而是北宋古绢历经九百年沉淀出来的暖茶调。正因为有了这层温润绢色压阵，浓重的石青石绿才显得沉静而贵气。'
        }
      ]
    },
    '柳汀候舟雅士': {
      cue: 'sleeve',
      lines: [
        {
          voiceKey: 'fig_cove_0',
          headline: '「柳汀候舟 · 内江环游」',
          text: '画舫就静静泊在身旁这片深水湾里。上船后不必穿桥，顺着内江清波一路绕行烟波卧岛，遥望石青主峰与西峡飞瀑。水势平缓得很，走近船边按 E 就能解缆启航。'
        },
        {
          voiceKey: 'fig_cove_1',
          headline: '「惜墨画水 · 唤醒江波」',
          text: '王希孟画水极惜墨，整片江面大多顺绢留白，只以细笔轻勾波纹与行舟。你若轻点水面，或是登舟摇橹，便像把这幅静止了九百年的江水轻轻唤醒。'
        }
      ]
    },
    '水榭凭栏雅士': {
      cue: 'sleeve',
      lines: [
        {
          voiceKey: 'fig_waterpav_0',
          headline: '「西岸水榭 · 回望长卷」',
          text: '难得有游人走到最西边这座临水小榭来。其实从这里回望跨江长桥和连绵青峰，最能体会长卷徐徐展开的辽阔气度，仿佛整片山河都在眼前缓缓流动。'
        },
        {
          voiceKey: 'fig_waterpav_1',
          headline: '「西峡飞瀑 · 云气断山」',
          text: '听见后山传来的水声和鹤鸣了吗？绝壁深处一道飞瀑直落幽潭，山腰那带浮云把前后峰峦虚实隔开，画论里叫“云气断山”，山势顿时就有了万仞之高。'
        }
      ]
    }
  };

  /* Mood / Weather reactive即景 dialogues (fires first in night/dusk/rain/snow; day/clear keeps original 2 voice lines intact) */
  const FIGURE_ATMO_LINES = {
    night: {
      '桥上携杖高士': { headline: '「月夜听桥 · 渔火映波」', text: '入夜后整座长桥的暖灯倒映在碧波里，明月升起在山脊之上。白昼看的是石青石绿的浓丽，月夜听的才是木桩下潺潺的江声。' },
      '桥亭执扇雅士': { headline: '「星河入江 · 亭下纳凉」', text: '月色铺满内江，连远处的烟波卧岛都笼在银辉里。此时立在重檐亭下，微风里还带着柳岸流萤的微光。' },
      '桥东展卷雅士': { headline: '「灯影山村 · 夜色可居」', text: '你看东岸山坳庄院里也点起了灯火。王希孟画的是晴昼长卷，如今添上这一脉月色与人间灯影，更觉山水有情。' },
      '桥头临风高士': { headline: '「夜静水村 · 虫鸣柳岸」', text: '白日里水村竹篱历历分明，到了月夜便化作一派沉静剪影，只余虫声、水声与桥头几点暖灯相伴。' },
      '柳汀候舟雅士': { headline: '「夜泊柳汀 · 月涌大江」', text: '画舫船头的两盏宫灯已经亮起。夜里解缆游江，看月光在水波上碎作一片银鳞，最是清绝。' },
      '水榭凭栏雅士': { headline: '「孤榭望月 · 回睇长桥」', text: '从西岸水榭遥望夜色中的跨江长桥，三处灯影连成一线浮光，仿佛把整幅长卷点活了一般。' }
    },
    rain: {
      '桥上携杖高士': { headline: '「烟雨踏桥 · 湿墨生润」', text: '细雨打湿了青绿山色，石青石绿反而显得愈发沉润。快步入桥亭避雨，听雨点敲在黛瓦上的声音吧。' },
      '桥亭执扇雅士': { headline: '「桥亭听雨 · 涟漪满江」', text: '躲在这十字重檐桥亭下听雨最妙——檐外雨丝打得江面涟漪层层叠叠，亭内雨声却柔和了许多。' },
      '桥东展卷雅士': { headline: '「雨霁烟岚 · 深远益显」', text: '烟雨起时，山谷里的岚气把前后峰峦隔得更分明，正应了古人“山色空蒙雨亦奇”的意趣。' },
      '桥头临风高士': { headline: '「雨洗水村 · 翠柳含烟」', text: '一场春雨洗过，西岸垂柳愈发青翠，连竹篱茅舍都透出几分江南烟雨的湿润气韵。' },
      '柳汀候舟雅士': { headline: '「听雨泛舟 · 篷底清音」', text: '雨天登舟别有滋味——坐在画舫乌篷之下听雨打船篷，看雨滴在碧波上激起圈圈水纹。' },
      '水榭凭栏雅士': { headline: '「西榭看雨 · 瀑声更壮」', text: '雨中后山飞瀑水势益急，水雾与山腰烟岚融为一体，站在这里凭栏听瀑，尘虑顿消。' }
    },
    snow: {
      '桥上携杖高士': { headline: '「青绿披雪 · 别开生面」', text: '王希孟原卷满目春山青绿，如今覆上一层薄雪，赭石与石青从雪影间隐隐透出，倒生出几分北宋寒林的清气。' },
      '桥亭执扇雅士': { headline: '「雪落长桥 · 独守桥心」', text: '飞雪落在重檐黛瓦与桥板之上，远望烟波卧岛一片素洁，此刻手执团扇，倒真成了雪中雅客。' },
      '桥东展卷雅士': { headline: '「雪映庄院 · 炊烟微起」', text: '山坳庄院屋脊积了薄雪，几缕淡烟缓缓升起，寒山之中见得人间暖意。' },
      '桥头临风高士': { headline: '「寒岸水村 · 竹篱缀雪」', text: '竹篱茅舍覆上新雪，踏在桥板与山坡上的脚步声都沉静了几分。' },
      '柳汀候舟雅士': { headline: '「寒江泊舟 · 独候清游」', text: '柳丝带雪，画舫静泊水湾。此时登舟绕岛，恰似古人雪夜访戴的清雅兴致。' },
      '水榭凭栏雅士': { headline: '「雪映西峡 · 冰练垂空」', text: '雪色衬得西峡飞瀑愈发皎洁，从临水小榭望去，真是一幅静谧的雪霁江山图。' }
    },
    dusk: {
      '桥上携杖高士': { headline: '「暮霭长桥 · 残阳铺水」', text: '夕阳斜照在长桥木构上，金红余晖把古绢底色染得愈发温厚，亭桥灯火也渐渐亮了起来。' },
      '桥亭执扇雅士': { headline: '「晚风凭栏 · 霞染青峰」', text: '黄昏时分石青峰顶染上一抹晚霞，水面上暖金与青碧交织，是一日之中色彩最丰富的时候。' },
      '桥东展卷雅士': { headline: '「归鸦炊烟 · 暮色山庄」', text: '暮色四合，山坳庄院里炊烟袅袅、灯火初明，最见北宋山水“可居”的温情。' },
      '桥头临风高士': { headline: '「夕照水村 · 倦鸟归林」', text: '趁着暮色未尽，顺着西岸柳坡去桥北渡口乘一程晚舟，看江面渐次亮起灯影吧。' },
      '柳汀候舟雅士': { headline: '「暮色解缆 · 渔火初生」', text: '傍晚的江风最柔，画舫灯笼刚刚点亮，此时泛舟内江，可一路看到暮霭化作月夜。' },
      '水榭凭栏雅士': { headline: '「西榭晚眺 · 霞落平波」', text: '夕阳正好从西侧斜斜掠过水面，整座跨江长桥化作一道温暖剪影。' }
    }
  };
  const FIGURE_HINTS = {
    '桥上携杖高士': '跨江长桥西段木栈上',
    '桥头临风高士': '长桥西头北侧草坡处',
    '桥亭执扇雅士': '长桥中央重檐桥亭北栏',
    '桥东展卷雅士': '跨江长桥东段桥面上',
    '柳汀候舟雅士': '桥北柳汀渡口画舫旁',
    '水榭凭栏雅士': '最西岸临水茅亭水榭内'
  };
  const FIGURE_VOICE_PREFIX = {
    '桥上携杖高士': 'bridge_staff',
    '桥亭执扇雅士': 'bridge_pav',
    '桥东展卷雅士': 'bridge_east',
    '桥头临风高士': 'bridgehead',
    '柳汀候舟雅士': 'cove',
    '水榭凭栏雅士': 'waterpav'
  };
  const figureAtmoShown = Object.create(null);
  const PREFS_KEY = 'shanhe_qianli_prefs_v1';
  const visitedTreasures = new Set();
  const visitedBoatStops = new Set();
  const collectedQuotes = [];
  let savedBookmarks = [];
  let lastTalkFigureIdx = -1;
  let activeTreasureIdx = -1;
  let bloomOn = true;
  let planarReflOn = true;
  let comfortOn = false;
  let pinsVisible = false;
  let liveFilterName = 'orig';
  let prePhotoFov = 44;
  let cinemaUiActive = false;
  let cinemaStartedDayCycle = false;
  let idleTimer = null;
  const savedPrefs = (() => {
    try { return JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {}; } catch { return {}; }
  })();
  if (Array.isArray(savedPrefs.figures)) savedPrefs.figures.forEach((n) => visitedFigures.add(n));
  if (Array.isArray(savedPrefs.treasures)) savedPrefs.treasures.forEach((id) => visitedTreasures.add(id));
  if (Array.isArray(savedPrefs.boatStops)) savedPrefs.boatStops.forEach((s) => visitedBoatStops.add(s));
  if (Array.isArray(savedPrefs.bookmarks)) savedBookmarks = savedPrefs.bookmarks.slice(0, 12);
  if (typeof savedPrefs.bloom === 'boolean') bloomOn = savedPrefs.bloom;
  if (typeof savedPrefs.planarRefl === 'boolean') planarReflOn = savedPrefs.planarRefl;
  if (typeof savedPrefs.comfort === 'boolean') comfortOn = savedPrefs.comfort;
  if (typeof savedPrefs.liveFilter === 'string') liveFilterName = savedPrefs.liveFilter;
  function updateHomeStampBadge() {
    const b = $('homeStampBadge');
    if (!b) return;
    if (!landscape) return;
    b.hidden = false;
    b.textContent = stampProgress();
  }
  function stampProgress() {
    const points = landscape.getTreasuresInfo(selected);
    const stops = landscape.getBoatStops(selected);
    const done = points.filter(t => visitedTreasures.has(t.id)).length + stops.filter(s => visitedBoatStops.has(s.name)).length;
    const people = selected === 0 ? TOTAL_QIANLI_FIGURES : 0;
    return `已集印 ${done + (people ? visitedFigures.size : 0)} / ${points.length + stops.length + people}`;
  }
  function savePrefs(extra = {}) {
    try {
      const prev = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {};
      const next = {
        ...prev,
        ...extra,
        figures: [...visitedFigures],
        treasures: [...visitedTreasures],
        boatStops: [...visitedBoatStops],
        bookmarks: savedBookmarks,
        bloom: bloomOn,
        planarRefl: planarReflOn,
        comfort: comfortOn,
        liveFilter: liveFilterName
      };
      localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    } catch {}
    updateHomeStampBadge();
  }
  const postcardState = { canvas: null, layout: 'horizontal', sealStyle: 'baiwen', filter: 'orig', customPoem: '' };
  let mediaRecorder = null;
  let recordTimer = null;
  let recordCountdown = 0;

  const BOAT_STOP_VOICES = {
    '桥北柳汀': 'boat_stop_0',
    '回望长桥': 'boat_stop_1',
    '翠谷望庄': 'boat_stop_2',
    '烟波卧岛': 'boat_stop_3',
    '西峡听瀑': 'boat_stop_4',
    '归棹柳岸': 'boat_stop_5'
  };

  async function ensureAudioForInteraction(force = false) {
    if (spatialAudio.isEnabled()) return true;
    if (userMutedAudio && !force) return false;
    const ok = await spatialAudio.enable();
    syncAudioButtons();
    return ok;
  }

  function speakVoiceIfOn(voiceKey) {
    if (!ttsEnabled || !voiceKey || userMutedAudio) return;
    ensureAudioForInteraction().then((ok) => {
      if (ok && ttsEnabled) spatialAudio.playVoice?.(voiceKey);
    });
  }

  /* Preload thumbnails for dual-mode original painting minimap */
  const paintingImages = WORKS.map((w) => {
    const im = new Image();
    im.src = thumbPath(w);
    return im;
  });

  /* Instantiate Engines */
  const poetryEngine = window.createPoetryEngine();
  const spatialAudio = window.createSpatialAudio();
  const postcardRenderer = window.createPostcardRenderer();

  /* Organic WebAudio footstep, jump & landing cues routed through SpatialAudio */
  function playWalkCue(type, info = {}) {
    if (!spatialAudio.isEnabled()) return;
    if (type === 'step') spatialAudio.playFootstep?.(info.surface, info.sprinting);
    else if (type === 'jump') spatialAudio.playWalkJump?.(Boolean(info.double));
    else if (type === 'land') spatialAudio.playWalkLand?.(info.surface, info.impact);
  }

  let landscape = null;
  try {
    landscape = window.buildLandscapeEngine($('land'), {
      onTravel: (p, active) => {
        $('routePosition').value = Math.round(p * 1000);
        $('sailBtn').textContent = active ? '暂停导览' : '随卷导览';
      },
      onLoadProgress: (info = {}) => {
        const veil = $('loadVeil');
        if (!veil || info.theme !== selected || !stage.classList.contains('inside')) return;
        const pct = Math.max(8, Math.min(100, Math.round((info.ratio || 0) * 100)));
        if ($('loadBarFill')) $('loadBarFill').style.width = pct + '%';
        if ($('loadStat')) $('loadStat').textContent = info.ready ? '山河已就绪，请君入画' : `正在铺陈三维画境 (${pct}%)…`;
        if (info.ready) {
          veil.classList.add('done');
          setTimeout(() => { if (veil.classList.contains('done')) veil.hidden = true; }, 480);
        } else {
          veil.hidden = false;
          veil.classList.remove('done');
        }
      },
      onWalkEvent: playWalkCue,
      onBoatEvent: (type, info = {}) => {
        if (type === 'stroke') {
          spatialAudio.playOarStroke?.();
        } else if (type === 'board') {
          ensureAudioForInteraction().then((ok) => {
            if (ok) {
              spatialAudio.playRopeUntie?.();
              spatialAudio.playGuqin('serene');
            }
          });
          if (selected === 0) speakVoiceIfOn('boat_stop_0');
          showPoeticToast(
            WORKS[selected].title + ' · ' + (info.name || '游览画舫') + '启航',
            info.poem || '一叶画舫随波去\n两岸青山入画来',
            info.note || '已登上专属游览画舫，正沿画中内江水路缓缓巡游：拖动画面可 360° 自由赏景，按空格泊舟听水，W/S 调节船速，拖动进度条可任意移步换景。',
            false,
            11000
          );
        } else if (type === 'stop') {
          spatialAudio.playGuqin('serene');
          if (landscape.getBoatStops().some(s => s.name === info.stopName)) {
            visitedBoatStops.add(info.stopName);
            savePrefs();
          }
          const vKey = (selected === 0 && !info.silentVoice) ? BOAT_STOP_VOICES[info.stopName] : null;
          if (vKey) speakVoiceIfOn(vKey);
          const stopTag = Number.isInteger(info.stopIdx) && info.stopCount > 0
            ? `${info.boatName || '游览画舫'} · ${info.stopIdx + 1}/${info.stopCount} ${info.stopName || '水路胜境'}`
            : `${info.boatName || '游览画舫'} · ${info.stopName || '水路胜境'}`;
          showPoeticToast(
            stopTag,
            info.poem || '',
            info.note || '',
            false,
            10500
          );
        } else if (type === 'progress') {
          if (worldState?.mode === 'boat') {
            $('routePosition').value = Math.round((info.progress || 0) * 1000);
          }
        } else if (type === 'exit') {
          spatialAudio.stopVoice?.();
          spatialAudio.playDockBump?.();
        }
      },
      onDayCycleMood: (mood, tVal) => {
        currentAtmo.mood = mood;
        syncAtmosphereUI();
        if (Number.isFinite(tVal)) syncTimeSliderUI(tVal);
      },
      onWeatherEvent: (ev) => {
        if (ev === 'thunder') spatialAudio.playDistantThunder?.();
      },
      onCinemaShot: (_idx, sh) => {
        if (!sh) return;
        if ($('cinemaSub')) $('cinemaSub').hidden = false;
        if ($('cinemaSubTitle')) $('cinemaSubTitle').textContent = sh.title || '';
        if ($('cinemaSubText')) $('cinemaSubText').textContent = sh.sub || '';
        if (ttsEnabled && sh.voiceKey && selected === 0) {
          spatialAudio.playVoice?.(sh.voiceKey, 0);
        }
      },
      onEnvInteract: (kind, info = {}) => {
        if (kind === 'water') {
          ensureAudioForInteraction().then((ok) => { if (ok) spatialAudio.playSplash?.(0.75); });
        } else if (kind === 'tree') {
          ensureAudioForInteraction().then((ok) => { if (ok) spatialAudio.playWindRustle?.(); });
          showPoeticToast('松风落叶 · ' + (info.label || '古木松柳'), '风动疏林叶影轻', '轻触画中林木，山风拂动枝叶并惊落飞叶浮英。', false, 5200);
        } else if (kind === 'lantern') {
          ensureAudioForInteraction().then((ok) => { if (ok) spatialAudio.playLanternChime?.(); });
          currentEnv.lanternOverride = info.on;
          syncEnvUI();
          showPoeticToast(
            (info.label || '亭桥院落') + (info.on ? ' · 暖灯初上' : ' · 灯火渐息'),
            info.on ? '渔火微明映碧波' : '万籁俱寂归画色',
            info.on ? '已点亮画中亭台长桥与山村灯火，水面同步映出暖黄灯影。' : '已收息画中灯火，随四时天光自然明暗。',
            false,
            5200
          );
        } else if (kind === 'crane') {
          ensureAudioForInteraction().then((ok) => { if (ok) spatialAudio.playCraneCall?.(); });
          showPoeticToast('凌空仙鹤 · 闻声振翼', '晴空一鹤排云上', '仙鹤应声振翼盘旋，掠过青峰与江面烟岚。', false, 5200);
        } else if (kind === 'egret_flush') {
          ensureAudioForInteraction().then((ok) => { if (ok) spatialAudio.playEgretFlush?.(); });
        } else if (kind === 'gull') {
          ensureAudioForInteraction().then((ok) => { if (ok) spatialAudio.playBird?.(); });
        } else if (kind === 'figure') {
          const lbl = info.label || '画中高士';
          const dlg = FIGURE_DIALOGUES[lbl];
          const fIdx = Number.isInteger(info.figureIndex) ? info.figureIndex : -1;
          if (fIdx >= 0) {
            lastTalkFigureIdx = fIdx;
            landscape?.focusFigure?.(fIdx);
          }
          if (dlg && dlg.lines.length) {
            visitedFigures.add(lbl);
            savePrefs();
            renderFigureQuestUI();
            const visitBadge = visitedFigures.size >= TOTAL_QIANLI_FIGURES
              ? '六位高士尽数结缘'
              : `已访 ${visitedFigures.size}/${TOTAL_QIANLI_FIGURES}`;
            const atmoKey = (currentAtmo.weather === 'rain' || currentAtmo.weather === 'snow')
              ? currentAtmo.weather
              : (currentAtmo.mood === 'night' || currentAtmo.mood === 'dusk') ? currentAtmo.mood : null;
            const atmoLine = atmoKey ? FIGURE_ATMO_LINES[atmoKey]?.[lbl] : null;
            const atmoToken = atmoKey ? `${lbl}:${atmoKey}` : '';
            let voicePan = 0;
            if (Array.isArray(info.point) && Array.isArray(worldState?.eye) && Array.isArray(worldState?.camRight)) {
              const dx = info.point[0] - worldState.eye[0], dz = info.point[2] - worldState.eye[2];
              const d = Math.hypot(dx, dz);
              if (d > 0.15) voicePan = ((dx * worldState.camRight[0] + dz * worldState.camRight[2]) / d) * 0.65;
            }
            if (atmoLine && !figureAtmoShown[atmoToken]) {
              figureAtmoShown[atmoToken] = true;
              const prefix = FIGURE_VOICE_PREFIX[lbl];
              const atmoVoiceKey = prefix ? `fig_atmo_${prefix}_${atmoKey}` : null;
              const cleanQuote = atmoLine.headline.replace(/[「」]/g, '');
              if (cleanQuote && !collectedQuotes.includes(cleanQuote)) collectedQuotes.push(cleanQuote);
              ensureAudioForInteraction().then((ok) => {
                if (ok) {
                  spatialAudio.playFigureCue?.(dlg.cue || 'staff');
                  if (ttsEnabled && atmoVoiceKey) spatialAudio.playVoice?.(atmoVoiceKey, voicePan);
                }
              });
              showPoeticToast(`${lbl} · 即景闲谈 · ${visitBadge}`, atmoLine.headline, atmoLine.text, false, 15000, fIdx >= 0);
            } else {
              const turn = figureTalkIdx[lbl] || 0;
              const entry = dlg.lines[turn % dlg.lines.length];
              figureTalkIdx[lbl] = (turn + 1) % dlg.lines.length;
              const cleanQuote = entry.headline.replace(/[「」]/g, '');
              if (cleanQuote && !collectedQuotes.includes(cleanQuote)) collectedQuotes.push(cleanQuote);
              ensureAudioForInteraction().then((ok) => {
                if (ok) {
                  spatialAudio.playFigureCue?.(dlg.cue || 'staff');
                  if (ttsEnabled) spatialAudio.playVoice?.(entry.voiceKey, voicePan);
                }
              });
              showPoeticToast(`${lbl} · 画中闲谈 · ${visitBadge}`, entry.headline, entry.text, false, 16000, fIdx >= 0);
            }
          } else {
            ensureAudioForInteraction().then((ok) => { if (ok) spatialAudio.playFigureCue?.('sleeve'); });
            showPoeticToast(lbl + ' · 画中闲谈', '「同游千里江山」', '北宋高士驻足致意，邀君细看这卷青绿山水的笔墨匠心。', false, 7000);
          }
        }
      },
      onCamera: handleWorldUpdate
    });
  } catch (err) {
    console.warn('Landscape engine unavailable:', err);
    $('enter').hidden = true;
  }

  let reliefAtlas = null;
  try {
    reliefAtlas = window.createReliefAtlas($('relief'), $('atlaspins'), {
      onSite: (siteIdx) => openSite(siteIdx)
    });
  } catch (err) {
    console.warn('Relief atlas unavailable:', err);
    document.querySelector('.relief-room').classList.add('plain');
  }

  /* ================= COLLECTION CARDS ================= */
  function createWorkCard(w, i) {
    const btn = document.createElement('button');
    btn.className = 'work';
    const im = new Image();
    im.src = thumbPath(w);
    im.alt = '';
    im.style.objectPosition = w.focus * 100 + '% center';
    const wrap = document.createElement('span');
    const title = document.createElement('strong');
    const by = document.createElement('small');
    const tag = document.createElement('em');
    title.textContent = w.title;
    by.textContent = w.era + ' · ' + w.author;
    tag.textContent = w.dominantSanYuan;
    wrap.append(title, by, tag);
    btn.append(im, wrap);
    btn.onclick = () => {
      selectPainting(i);
      if (directory.open) directory.close();
    };
    return btn;
  }

  for (const containerId of ['shelf', 'list']) {
    WORKS.forEach((w, i) => $(containerId).append(createWorkCard(w, i)));
  }

  /* ================= SELECT PAINTING & ATLAS MODES ================= */
  function updateAtlasLegend() {
    const legend = $('atlasLegend');
    if (currentAtlasMode === 'painted') {
      legend.hidden = true;
      return;
    }
    legend.hidden = false;
    const w = activeCustom && customRecon ? null : WORKS[selected];
    const keysEl = $('legendKeys');
    keysEl.replaceChildren();

    if (currentAtlasMode === 'composition') {
      $('legendTitle').textContent = activeCustom ? '自选画作 · 三远构图解构' : w.title + ' · 三远构图解析';
      $('legendSub').textContent = activeCustom ? customRecon.stats.dominantSanYuan : w.dominantSanYuan;
      $('legendText').textContent = activeCustom ? customRecon.stats.note : w.compositionNote;
      const items = [
        ['#b84d37', '高远主峰'],
        ['#2f6c5f', '深远层峦'],
        ['#c59d4f', '平远留白'],
        ['#d9623b', '游观 S 形气脉']
      ];
      for (const [col, text] of items) {
        const span = document.createElement('span');
        span.className = 'legend-key';
        span.innerHTML = `<i class="legend-swatch" style="background:${col}"></i>${text}`;
        keysEl.append(span);
      }
    } else {
      $('legendTitle').textContent = '二维笔墨 → 三维高程重构场';
      $('legendSub').textContent = activeCustom ? '网格 ' + customRecon.stats.gridSize : '等高地形可视化';
      $('legendText').textContent = '以“绢纸留白压平 + 墨韵色阶提峰 + 下近上远三远先验”构建连续高程场，每条等高线对应画幅山势起伏。';
      const items = [
        ['#2e5a54', '留白水岸'],
        ['#b9a878', '坡脚缓丘'],
        ['#4f8368', '中景山腰'],
        ['#2c6282', '石青高脊'],
        ['#f0e8d1', '峰巅高程']
      ];
      for (const [col, text] of items) {
        const span = document.createElement('span');
        span.className = 'legend-key';
        span.innerHTML = `<i class="legend-swatch" style="background:${col}"></i>${text}`;
        keysEl.append(span);
      }
    }
  }

  function setAtlasMode(mode) {
    currentAtlasMode = mode;
    document.querySelectorAll('.mode-tab').forEach((btn) => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    reliefAtlas?.setViewMode?.(mode);
    updateAtlasLegend();
  }

  document.querySelectorAll('.mode-tab').forEach((btn) => {
    btn.onclick = () => setAtlasMode(btn.dataset.mode);
  });

  function selectPainting(i) {
    selected = i;
    activeCustom = false;
    $('customBanner').hidden = true;
    $('enter').hidden = !landscape;
    $('original').hidden = false;

    const w = WORKS[i];
    stage.dataset.painting = w.file;
    if (location.hash !== '#' + w.file) {
      try { history.replaceState(null, '', '#' + w.file); } catch {}
    }

    $('sanyuanBadge').textContent = w.dominantSanYuan;
    updateHomeStampBadge();
    $('title').textContent = w.title;
    $('author').textContent = w.era + '　·　' + w.author + '　·　' + w.medium;
    $('poem').textContent = w.poem;
    $('count').textContent = String(i + 1).padStart(2, '0') + ' / 03';
    stage.style.setProperty('--original', 'url(' + artPath(w) + ')');

    document.querySelectorAll('.work').forEach((btn, idx) => {
      btn.setAttribute('aria-current', String(idx % WORKS.length === i));
    });

    currentAtmo = { ...w.defaultAtmosphere };
    currentEnv = { flowSpeed: 1.0, windStrength: 1.0, lanternOverride: null };
    lastPoemLines = [];
    setActiveSanYuanUI(null);
    syncAtmosphereUI();
    syncEnvUI();
    landscape?.select(i);
    landscape?.setEnvironment?.(currentEnv);
    reliefAtlas?.select(i);
    reliefAtlas?.setViewMode?.(currentAtlasMode);
    updateAtlasLegend();
    renderQuickChips();

    if (!reliefAtlas) {
      $('atlaspins').replaceChildren(
        ...FIELD_GUIDES[i].sites.map((site, idx) => {
          const b = document.createElement('button');
          b.className = 'atlaspin';
          b.innerHTML = '<i></i><span></span>';
          b.lastChild.textContent = site.name;
          b.onclick = () => openSite(idx);
          return b;
        })
      );
    }
  }

  function selectFromHash() {
    const idx = WORKS.findIndex((w) => '#' + w.file === location.hash);
    selectPainting(idx < 0 ? 0 : idx);
  }
  selectFromHash();

  window.addEventListener('hashchange', () => {
    if (tour.open) tour.close();
    if (stage.classList.contains('inside')) leaveScene();
    selectFromHash();
  });

  /* ================= HEADER & AUDIO CONTROLS ================= */
  $('catalogBtn').onclick = () => directory.showModal();
  directory.querySelector('.close').onclick = () => directory.close();
  directory.addEventListener('click', (e) => {
    if (e.target === directory) directory.close();
  });

  function syncAudioButtons() {
    const on = spatialAudio.isEnabled();
    $('audioBtn').setAttribute('aria-pressed', String(on));
    $('soundText').textContent = on ? '空间声景' : '静音';
    $('audioBtnIn').setAttribute('aria-pressed', String(on));
    $('audioBtnIn').textContent = on ? '声景：开' : '声景';
  }

  $('audioBtn').onclick = async () => {
    const on = await spatialAudio.toggle();
    userMutedAudio = !on;
    if (on) spatialAudio.playGuqin('serene');
    syncAudioButtons();
  };

  $('audioBtnIn').onclick = async () => {
    const on = await spatialAudio.toggle();
    userMutedAudio = !on;
    if (on) spatialAudio.playGuqin('serene');
    syncAudioButtons();
  };

  $('ttsBtn').onclick = () => {
    ttsEnabled = !ttsEnabled;
    $('ttsBtn').setAttribute('aria-pressed', String(ttsEnabled));
    $('ttsBtn').textContent = ttsEnabled ? '人声导览：开' : '人声导览：关';
    if (!ttsEnabled) {
      poetryEngine.stopSpeak();
      spatialAudio.stopVoice?.();
    }
  };

  /* ================= SITE CURATORIAL DETAIL MODAL ================= */
  function openSite(siteIdx) {
    activeSite = siteIdx;
    activeTreasureIdx = -1;
    const isCustom = activeCustom && customRecon;
    const guide = isCustom ? customRecon.guide : FIELD_GUIDES[selected];
    const site = guide.sites[siteIdx];
    if (!site) return;

    const meta = isCustom ? customRecon.meta : reliefAssets[selected];
    const titleStr = isCustom ? customRecon.title : WORKS[selected].title;

    $('siteBy').textContent = titleStr + '　/　局部构图细读';
    $('siteTag').textContent = site.sanyuan || '山水景致';
    $('siteName').textContent = site.name;
    $('siteTech').textContent = site.technique ? '技法构图：' + site.technique : '';
    $('siteText').textContent = site.text || site.desc || site.description || '';

    const visitBtn = $('visitSite');
    if (isCustom || !landscape) {
      visitBtn.hidden = true;
    } else {
      visitBtn.hidden = false;
      visitBtn.textContent = site.action || '飞临此景';
    }

    const box = $('studyImage');
    const img = new Image();
    box.replaceChildren(img);
    img.alt = site.name + '原画局部';
    img.onload = () => {
      if (!img.isConnected) return;
      const patch = site.patch || 0.36;
      const scale = Math.max(box.clientWidth / img.naturalWidth, box.clientHeight / (img.naturalHeight * patch));
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      img.style.width = w + 'px';
      img.style.height = h + 'px';
      img.style.left = Math.min(0, Math.max(box.clientWidth - w, box.clientWidth * 0.5 - w * site.u)) + 'px';
      img.style.top = Math.min(0, Math.max(box.clientHeight - h, box.clientHeight * 0.5 - h * site.v)) + 'px';
    };
    img.src = 'data:image/jpeg;base64,' + meta.texture;

    if (!siteDetail.open) siteDetail.showModal();
  }

  $('siteClose').onclick = () => siteDetail.close();
  $('nextSite').onclick = () => {
    const list = (activeCustom && customRecon ? customRecon.guide : FIELD_GUIDES[selected]).sites;
    openSite((activeSite + 1) % list.length);
  };
  $('visitSite').onclick = () => {
    siteDetail.close();
    if (activeTreasureIdx >= 0) {
      const ti = activeTreasureIdx;
      activeTreasureIdx = -1;
      landscape?.inspectTreasure?.(ti);
      setActiveSanYuanUI(null);
      return;
    }
    enterWorld(activeSite);
  };

  function openTreasure(trIdx) {
    const list = landscape?.getTreasuresInfo?.() || [];
    const tr = list[trIdx];
    if (!tr) return;
    activeTreasureIdx = trIdx;
    visitedTreasures.add(tr.id);
    savePrefs();
    renderTreasureQuestUI();
    $('siteBy').textContent = WORKS[selected].title + '　/　画中寻珍 · 笔墨细读';
    $('siteTag').textContent = tr.tag || '宋画笔墨';
    $('siteName').textContent = tr.name;
    $('siteTech').textContent = '笔墨技法：' + (tr.technique || '');
    $('siteText').textContent = tr.text || '';
    const visitBtn = $('visitSite');
    visitBtn.hidden = false;
    visitBtn.textContent = '飞临细观';
    const box = $('studyImage');
    const img = new Image();
    box.replaceChildren(img);
    img.alt = tr.name + '故宫原画局部';
    img.onload = () => {
      if (!img.isConnected) return;
      const patch = tr.patch || 0.25;
      const scale = Math.max(box.clientWidth / img.naturalWidth, box.clientHeight / (img.naturalHeight * patch));
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      img.style.width = w + 'px';
      img.style.height = h + 'px';
      img.style.left = Math.min(0, Math.max(box.clientWidth - w, box.clientWidth * 0.5 - w * tr.u)) + 'px';
      img.style.top = Math.min(0, Math.max(box.clientHeight - h, box.clientHeight * 0.5 - h * tr.v)) + 'px';
    };
    img.src = artPath(WORKS[selected]);
    if (!siteDetail.open) siteDetail.showModal();
  }

  /* ================= HIGH-RES ORIGINAL SCROLL VIEWER ================= */
  let zoom = 1, pos = 0.92, cross = 0.5, auto = false, sign = -1, prevTime = 0, rafId = 0, drag = null, dw = 0, dh = 0;

  function paintViewer() {
    if (!detailImg.naturalWidth || !tour.open) return;
    const vw = tour.clientWidth, vh = tour.clientHeight;
    const iw = detailImg.naturalWidth, ih = detailImg.naturalHeight;
    const s = Math.max(vw / iw, vh / ih) * zoom;
    dw = s * iw;
    dh = s * ih;
    const vert = WORKS[selected].vertical;
    detailImg.style.width = dw + 'px';
    detailImg.style.height = dh + 'px';
    detailImg.style.transform =
      'translate3d(' + (vw - dw) * (vert ? cross : pos) + 'px,' + (vh - dh) * (vert ? pos : cross) + 'px,0)';
    positionSlider.value = Math.round(pos * 1000);
    $('plusZoom').disabled = zoom >= 4;
    $('minusZoom').disabled = zoom <= 1;
  }

  function setViewerPlayback(v) {
    auto = v;
    $('playTour').textContent = v ? '暂停巡游' : '自动巡游';
  }

  function viewerTick(now) {
    if (!tour.open) return;
    if (auto && !document.hidden) {
      const dt = Math.min(50, now - prevTime);
      pos += sign * dt * 0.000014;
      if (pos <= 0 || pos >= 1) {
        pos = Math.max(0, Math.min(1, pos));
        sign = -sign;
      }
      paintViewer();
    }
    prevTime = now;
    rafId = requestAnimationFrame(viewerTick);
  }

  $('original').onclick = () => {
    const w = WORKS[selected];
    pos = 0.92;
    cross = 0.5;
    zoom = 1.12;
    sign = -1;
    detailImg.alt = w.title + '原作细节';
    detailImg.onload = paintViewer;
    detailImg.src = artPath(w);
    $('viewtitle').textContent = w.title;
    $('spot').textContent = w.spot;
    $('reading').textContent = w.reading;
    $('note').hidden = true;
    $('note').replaceChildren();
    const strong = document.createElement('strong');
    strong.textContent = w.title;
    const a = document.createElement('a');
    a.href = w.source;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = '典藏图像出处';
    $('note').append(
      strong,
      document.createElement('br'),
      w.era + ' · ' + w.author + '　' + w.medium,
      document.createElement('br'),
      w.museum + '藏',
      document.createElement('br'),
      w.dominantSanYuan,
      document.createElement('br'),
      a
    );
    tour.showModal();
    document.body.style.overflow = 'hidden';
    paintViewer();
    setViewerPlayback(!matchMedia('(prefers-reduced-motion: reduce)').matches);
    prevTime = performance.now();
    rafId = requestAnimationFrame(viewerTick);
  };

  $('exitTour').onclick = () => tour.close();
  tour.addEventListener('close', () => {
    cancelAnimationFrame(rafId);
    document.body.style.overflow = stage.classList.contains('inside') ? 'hidden' : '';
    drag = null;
  });
  $('infoBtn').onclick = () => { $('note').hidden = !$('note').hidden; };
  $('playTour').onclick = () => setViewerPlayback(!auto);
  positionSlider.oninput = () => {
    setViewerPlayback(false);
    pos = Number(positionSlider.value) / 1000;
    paintViewer();
  };
  function magnifyViewer(f) {
    zoom = Math.max(1, Math.min(4, zoom * f));
    paintViewer();
  }
  $('plusZoom').onclick = () => magnifyViewer(1.25);
  $('minusZoom').onclick = () => magnifyViewer(0.8);

  const viewerEl = tour.firstElementChild;
  viewerEl.onwheel = (e) => {
    if (e.target.closest('button,input,aside')) return;
    e.preventDefault();
    magnifyViewer(e.deltaY < 0 ? 1.08 : 1 / 1.08);
  };
  viewerEl.onpointerdown = (e) => {
    if (e.target.closest('button,input,label,aside,a')) return;
    setViewerPlayback(false);
    drag = [e.clientX, e.clientY, pos, cross];
    viewerEl.setPointerCapture(e.pointerId);
  };
  viewerEl.onpointermove = (e) => {
    if (!drag) return;
    const dx = (e.clientX - drag[0]) / Math.max(1, dw - tour.clientWidth);
    const dy = (e.clientY - drag[1]) / Math.max(1, dh - tour.clientHeight);
    const vert = WORKS[selected].vertical;
    pos = Math.max(0, Math.min(1, drag[2] - (vert ? dy : dx)));
    cross = Math.max(0, Math.min(1, drag[3] - (vert ? dx : dy)));
    paintViewer();
  };
  viewerEl.onpointerup = viewerEl.onpointercancel = () => { drag = null; };
  window.addEventListener('resize', paintViewer);

  /* ================= IMMERSIVE 3D LIVING WORLD ================= */
  let toastAutoMs = 0;
  function scheduleToastHide(ms) {
    clearTimeout(toastTimer);
    if (!ms || ms <= 0) return;
    toastTimer = setTimeout(() => {
      const el = $('poemToast');
      if (!el || el.hidden) return;
      /* #10: Never auto-hide toast while human neural recitation is still actively playing! */
      if (spatialAudio.getVoiceProgress?.().playing) {
        scheduleToastHide(1800);
        return;
      }
      el.classList.add('fading');
      setTimeout(() => {
        if (el.classList.contains('fading')) {
          el.hidden = true;
          el.classList.remove('fading');
        }
      }, 420);
    }, ms);
  }

  /* 1C: Keep floating panels mutually exclusive so only one panel opens at a time */
  function closeFloatingPanels(exceptId = '') {
    if (exceptId !== 'mapPanel' && $('mapPanel')) $('mapPanel').hidden = true;
    if (exceptId !== 'atmoPanel' && $('atmoPanel')) {
      $('atmoPanel').hidden = true;
      $('atmoToggleBtn')?.classList.remove('active');
    }
    if (exceptId !== 'settingsPanel' && $('settingsPanel')) {
      $('settingsPanel').hidden = true;
      $('settingsBtn')?.classList.remove('active');
    }
    if (exceptId !== 'mmPop' && $('mmPop')) {
      $('mmPop').hidden = true;
      $('mmToggleBtn')?.setAttribute('aria-expanded', 'false');
    }
    if (exceptId !== 'storyBar' && $('storyBar')) {
      $('storyBar').hidden = true;
      $('storyGuideBtn')?.classList.remove('active');
    }
  }

  function showPoeticToast(tag, poem, note, speakIt = true, autoHideMs = 0, showContinue = false) {
    clearTimeout(toastTimer);
    /* 1A: Always auto-fade compact slip cleanly (default 7.5s when unspecified) */
    const effMs = autoHideMs > 0 ? autoHideMs : 7500;
    toastAutoMs = effMs;
    const el = $('poemToast');
    el.classList.remove('fading', 'expanded');
    $('toastTag').textContent = tag || WORKS[selected].title;
    $('toastPoem').textContent = poem || '';
    $('toastNote').textContent = note || '';
    const hasNote = Boolean((note || '').trim());
    if ($('toastExpandBtn')) {
      $('toastExpandBtn').hidden = !hasNote;
      $('toastExpandBtn').textContent = '详注 ▾';
    }
    if ($('toastNextBtn')) $('toastNextBtn').hidden = !showContinue;
    if ($('toastActions')) {
      $('toastActions').hidden = !showContinue && !hasNote && !spatialAudio.getVoiceProgress?.().key;
    }
    if (poem) {
      lastPoemLines = poem.split(/\n|，|。/).map((s) => s.trim()).filter(Boolean).slice(0, 4);
    }
    el.hidden = false;
    /* #9: Never mix robotic browser speechSynthesis into Qianli's 46 studio neural recitations */
    if (speakIt && ttsEnabled && selected !== 0) {
      poetryEngine.speak((poem ? poem + '。' : '') + (note || ''));
    }
    scheduleToastHide(effMs);
  }
  if ($('toastExpandBtn')) {
    $('toastExpandBtn').onclick = () => {
      const el = $('poemToast');
      const exp = el.classList.toggle('expanded');
      $('toastExpandBtn').textContent = exp ? '收起 ▴' : '详注 ▾';
      if (exp) clearTimeout(toastTimer);
      else if (toastAutoMs > 0) scheduleToastHide(4000);
    };
  }

  $('poemToast').addEventListener('pointerenter', () => {
    clearTimeout(toastTimer);
    $('poemToast').classList.remove('fading');
  });
  $('poemToast').addEventListener('pointerleave', () => {
    if (toastAutoMs > 0 && !$('poemToast').hidden) scheduleToastHide(2400);
  });

  $('toastClose').onclick = () => {
    clearTimeout(toastTimer);
    $('poemToast').classList.remove('fading');
    $('poemToast').hidden = true;
    poetryEngine.stopSpeak();
    spatialAudio.stopVoice?.();
  };

  function syncAtmosphereUI() {
    document.querySelectorAll('#moodBtns button').forEach((b) => {
      b.classList.toggle('active', b.dataset.mood === currentAtmo.mood);
    });
    document.querySelectorAll('#weatherBtns button').forEach((b) => {
      b.classList.toggle('active', b.dataset.weather === currentAtmo.weather);
    });
    $('mistSlider').value = Math.round((currentAtmo.mist ?? 1.0) * 100);
    updateLivePill();
  }

  function syncEnvUI() {
    if ($('flowSlider')) $('flowSlider').value = Math.round((currentEnv.flowSpeed ?? 1.0) * 100);
    if ($('windSlider')) $('windSlider').value = Math.round((currentEnv.windStrength ?? 1.0) * 100);
    if ($('lanternToggleBtn')) {
      const lit = currentEnv.lanternOverride === true || (currentEnv.lanternOverride === null && (currentAtmo.mood === 'night' || currentAtmo.mood === 'dusk'));
      $('lanternToggleBtn').classList.toggle('active', lit);
      $('lanternToggleBtn').textContent = lit ? '收息亭桥灯火' : '点亮亭桥灯火';
    }
  }

  function applyEnvironment(patch) {
    currentEnv = { ...currentEnv, ...patch };
    landscape?.setEnvironment?.(currentEnv);
    syncEnvUI();
  }

  const MOOD_TO_T_INIT = { dawn: 0.04, day: 0.28, dusk: 0.54, night: 0.80 };
  function applyAtmosphere(patch) {
    if (patch && patch.mood) {
      if (landscape?.isDayCycle?.()) {
        landscape.setDayCycle(false);
        if ($('dayCycleBtn')) { $('dayCycleBtn').classList.remove('active'); $('dayCycleBtn').textContent = '四时流转'; }
      }
      landscape?.setTimeOfDay?.(null);
      syncTimeSliderUI(MOOD_TO_T_INIT[patch.mood] ?? 0.28);
    }
    currentAtmo = { ...currentAtmo, ...patch };
    landscape?.setAtmosphere?.(currentAtmo);
    syncAtmosphereUI();
    syncEnvUI();
  }

  function updateLivePill() {
    const moodStr = MOOD_LABELS[currentAtmo.mood] || '晴昼';
    const weatherStr = currentAtmo.weather === 'clear' ? '' : ' · ' + (WEATHER_LABELS[currentAtmo.weather] || '');
    const syStr = currentSanYuan ? ' · ' + SANYUAN_LABELS[currentSanYuan] : '';
    $('liveMoodPill').textContent = moodStr + weatherStr + syStr;
  }

  function setActiveSanYuanUI(kind) {
    currentSanYuan = kind || null;
    document.querySelectorAll('.sy-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.sy === kind);
    });
    updateLivePill();
  }

  function enterWorld(siteIdx = null) {
    if (!landscape) return;
    if (!stage.classList.contains('inside')) {
      stage.classList.add('inside');
      $('journey').hidden = false;
      $('atmoPanel').hidden = true;
      document.body.style.overflow = 'hidden';
      $('journeyTitle').textContent = WORKS[selected].title;

      const sites = FIELD_GUIDES[selected].sites;
      $('worldpins').replaceChildren(
        ...sites.map((s, i) => {
          const b = document.createElement('button');
          b.className = 'worldpin';
          b.textContent = s.name;
          b.onclick = () => { activeTreasureIdx = -1; openSite(i); };
          b.hidden = true;
          return b;
        })
      );
      renderTreasurePins();
      $('mapList').replaceChildren(
        ...sites.map((s, i) => {
          const b = document.createElement('button');
          b.textContent = s.name;
          b.onclick = () => {
            closeCompareCurtain();
            exitPhotoFrameMode(true);
            exitCinemaShowcase();
            landscape.inspect(i);
            setActiveSanYuanUI(null);
            spatialAudio.playGuqin('serene');
            showPoeticToast(s.name + ' · ' + s.sanyuan, '', s.text, false);
          };
          return b;
        })
      );

      renderQuickChips();
      renderBoatStopsBar();
      renderFigureQuestUI();
      renderTreasureQuestUI();
      renderBookmarksUI();
      if ($('loadVeil') && !landscape.isLoaded?.(selected)) {
        if ($('loadTitle')) $('loadTitle').textContent = `正在展卷《${WORKS[selected].title}》`;
        $('loadVeil').classList.remove('done');
        $('loadVeil').hidden = false;
      }
      stage.classList.toggle('bloom-on', bloomOn);
      stage.classList.toggle('bloom-off', !bloomOn);
      landscape.setBloom?.(bloomOn);
      landscape.setPlanarReflection?.(planarReflOn);
      landscape.setComfortMode?.(comfortOn);
      landscape.setLiveFilter?.(liveFilterName);
      $('liveFilterBtns')?.querySelectorAll('button').forEach((x) => x.classList.toggle('active', x.dataset.lf === liveFilterName));
      if ($('seasonBtns')) {
        $('seasonBtns').querySelectorAll('button').forEach((x) => x.classList.toggle('active', x.dataset.season === 'spring'));
        $('seasonBtns').hidden = selected !== 0;
      }
      renderStorySteps();
      if ($('riverLanternBtn')) $('riverLanternBtn').hidden = selected !== 0;
      if ($('feedKoiBtn')) $('feedKoiBtn').hidden = selected !== 0;
      if ($('touchLanternBtn')) $('touchLanternBtn').hidden = selected !== 0;
      if ($('touchFeedBtn')) $('touchFeedBtn').hidden = selected !== 0;
      if ($('comfortToggleBtn')) {
        $('comfortToggleBtn').classList.toggle('active', comfortOn);
        $('comfortToggleBtn').textContent = comfortOn ? '舒缓视角：开' : '舒缓视角：关';
      }
      if (savedPrefs.quality) {
        landscape.setQuality?.(savedPrefs.quality);
        $('qualityBtns')?.querySelectorAll('button').forEach((x) => x.classList.toggle('active', x.dataset.q === savedPrefs.quality));
      }
      if (Number.isFinite(savedPrefs.sens)) {
        landscape.setLookSensitivity?.(savedPrefs.sens);
        if ($('sensSlider')) $('sensSlider').value = String(Math.round(savedPrefs.sens * 100));
      }
      if ($('volAmbSlider') && Number.isFinite(savedPrefs.volAmb)) {
        $('volAmbSlider').value = String(Math.round(savedPrefs.volAmb * 100));
        spatialAudio.setMixVolumes?.({ amb: savedPrefs.volAmb });
      }
      if ($('volVoiceSlider') && Number.isFinite(savedPrefs.volVoice)) {
        $('volVoiceSlider').value = String(Math.round(savedPrefs.volVoice * 100));
        spatialAudio.setMixVolumes?.({ voice: savedPrefs.volVoice });
      }
      if ($('volMusicSlider') && Number.isFinite(savedPrefs.volMusic)) {
        $('volMusicSlider').value = String(Math.round(savedPrefs.volMusic * 100));
        spatialAudio.setMixVolumes?.({ music: savedPrefs.volMusic });
      }
      if ($('reflToggleBtn')) {
        $('reflToggleBtn').classList.toggle('active', planarReflOn);
        $('reflToggleBtn').textContent = planarReflOn ? '水面倒影：开' : '水面倒影：关';
      }
      if ($('bloomToggleBtn')) {
        $('bloomToggleBtn').classList.toggle('active', bloomOn);
        $('bloomToggleBtn').textContent = bloomOn ? '柔光暗角：开' : '柔光暗角：关';
      }
      currentAtmo = { ...WORKS[selected].defaultAtmosphere };
      currentEnv = { flowSpeed: 1.0, windStrength: 1.0, lanternOverride: null };
      syncAtmosphereUI();
      syncEnvUI();
      syncTimeSliderUI(MOOD_TO_T[currentAtmo.mood] ?? 0.28);
      if (savedPrefs.bgm) {
        if ($('bgmToggleBtn')) {
          $('bgmToggleBtn').classList.add('active');
          $('bgmToggleBtn').textContent = '古琴洞箫：开';
        }
      }
      landscape.enter();
      landscape.setAtmosphere?.(currentAtmo);
      landscape.setEnvironment?.(currentEnv);
      ensureAudioForInteraction().then((ok) => {
        if (ok) {
          if (savedPrefs.bgm) spatialAudio.setBgmEnabled?.(true);
          spatialAudio.playGuqin('bright');
          if (selected === 0 && ttsEnabled) {
            setTimeout(() => {
              if (stage.classList.contains('inside') && selected === 0 && ttsEnabled) {
                spatialAudio.playVoice?.('intro_qianli');
              }
            }, 650);
          }
        }
      });

      const w = WORKS[selected];
      showPoeticToast(w.title + ' · ' + w.dominantSanYuan, w.poem, w.compositionNote, false, 11000);
    }

    if (siteIdx !== null && siteIdx !== undefined) {
      const s = FIELD_GUIDES[selected].sites[siteIdx];
      landscape.inspect(siteIdx);
      setActiveSanYuanUI(null);
      if (s) showPoeticToast(s.name + ' · ' + s.sanyuan, '', s.text, false);
    }
  }

  function setCleanHud(on) {
    stage.classList.toggle('hud-clean', Boolean(on));
    if ($('restoreHudBtn')) $('restoreHudBtn').hidden = !on;
    if ($('cleanHudBtn')) $('cleanHudBtn').setAttribute('aria-pressed', String(Boolean(on)));
  }

  function renderBoatStopsBar() {
    const bar = $('boatStopsBar');
    if (!bar || !landscape) return;
    const stops = landscape.getBoatStops?.() || [];
    bar.replaceChildren(
      ...stops.map((st, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.stopIdx = String(idx);
        b.textContent = `${idx + 1} ${st.name}`;
        b.onclick = () => {
          landscape.jumpBoatStop?.(idx);
          $('land').focus();
        };
        return b;
      })
    );
  }

  function renderFigureQuestUI() {
    const box = $('figureQuestBox');
    const list = $('figureQuestList');
    const cnt = $('figureQuestCount');
    if (!box || !list) return;
    if (selected !== 0 || !landscape) {
      box.hidden = true;
      return;
    }
    const figs = landscape.getFiguresInfo?.() || [];
    box.hidden = figs.length === 0;
    if (cnt) cnt.textContent = `${visitedFigures.size} / ${figs.length}`;
    list.replaceChildren(
      ...figs.map((fg) => {
        const done = visitedFigures.has(fg.label);
        const b = document.createElement('button');
        b.type = 'button';
        b.classList.toggle('visited', done);
        b.title = (FIGURE_HINTS[fg.label] || '画中胜景') + ' · 点击步行前往附近';
        b.textContent = (done ? '✓ ' : '○ ') + fg.label.replace(/高士|雅士/, '');
        b.onclick = () => {
          closeCompareCurtain();
          exitPhotoFrameMode(true);
          exitCinemaShowcase();
          /* Verified dry/bridge-deck standing vantage in front of each of the 6 Song scholars (zero river drops!) */
          let tx = fg.x + 0.9, tz = fg.z + 0.85;
          if (fg.label === '桥上携杖高士') { tx = fg.x - 1.15; tz = -14.96; }
          else if (fg.label === '桥亭执扇雅士') { tx = -5.50; tz = -14.95; }
          else if (fg.label === '桥东展卷雅士') { tx = fg.x - 1.15; tz = -15.04; }
          else if (fg.label === '桥头临风高士') { tx = -10.85; tz = -13.15; }
          else if (fg.label === '柳汀候舟雅士') { tx = -11.20; tz = -16.65; }
          else if (fg.label === '水榭凭栏雅士') { tx = -26.55; tz = -10.60; }
          const yaw = Math.atan2(fg.x - tx, fg.z - tz);
          landscape.setWalkPose?.(tx, tz, yaw, -0.02);
          showPoeticToast(fg.label + ' · 寻访指引', FIGURE_HINTS[fg.label] || '画中高士', '已步至高士近旁，走近按 E 即可攀谈赏画。', false, 5200);
          $('land').focus();
        };
        return b;
      })
    );
  }

  function renderTreasurePins() {
    $('treasurepins').replaceChildren(...landscape.getTreasuresInfo().map((tr, i) => {
      const b = document.createElement('button');
      b.className = 'treasurepin';
      b.innerHTML = '<i>珍</i><span></span>';
      b.lastChild.textContent = tr.name;
      b.onclick = () => openTreasure(i);
      b.hidden = true;
      return b;
    }));
  }
  function renderTreasureQuestUI() {
    const box = $('treasureQuestBox');
    const list = $('treasureQuestList');
    const cnt = $('treasureQuestCount');
    if (!box || !list) return;
    if (!landscape) return;
    const items = landscape.getTreasuresInfo();
    box.hidden = items.length === 0;
    if (cnt) cnt.textContent = `${items.filter(t => visitedTreasures.has(t.id)).length} / ${items.length}`;
    list.replaceChildren(
      ...items.map((tr, i) => {
        const done = visitedTreasures.has(tr.id);
        const b = document.createElement('button');
        b.type = 'button';
        b.classList.toggle('visited', done);
        b.title = `${tr.tag} · 点击对照故宫原画笔墨`;
        b.textContent = (done ? '✓ ' : '◈ ') + tr.name;
        b.onclick = () => openTreasure(i);
        return b;
      })
    );
    if ($('treasurepins')) {
      [...$('treasurepins').children].forEach((pin, idx) => {
        if (items[idx]) pin.classList.toggle('found', visitedTreasures.has(items[idx].id));
      });
    }
  }

  function closeCompareCurtain() {
    landscape?.exitCompareView?.();
    if ($('compareCurtain')) $('compareCurtain').hidden = true;
    if ($('curtainBtn')) $('curtainBtn').classList.remove('active');
  }

  function exitCinemaShowcase() {
    const wasCinema = cinemaUiActive || Boolean(landscape?.isCinemaMode?.());
    if (!wasCinema) return;
    cinemaUiActive = false;
    if (landscape?.isCinemaMode?.()) landscape.setCinemaMode(false);
    if (cinemaStartedDayCycle) {
      cinemaStartedDayCycle = false;
      landscape?.setDayCycle?.(false);
      if ($('dayCycleBtn')) {
        $('dayCycleBtn').classList.remove('active');
        $('dayCycleBtn').textContent = '四时流转';
      }
    }
    setCleanHud(false);
    spatialAudio.stopVoice?.();
    if ($('cinemaSub')) $('cinemaSub').hidden = true;
    if ($('exitCinemaBtn')) $('exitCinemaBtn').hidden = true;
    if ($('cinemaBtn')) $('cinemaBtn').classList.remove('active');
  }

  function leaveScene() {
    exitCinemaShowcase();
    exitPhotoFrameMode();
    if ($('storyBar')) $('storyBar').hidden = true;
    if ($('guqinBar')) $('guqinBar').hidden = true;
    stopCanvasRecording();
    closeCompareCurtain();
    setCleanHud(false);
    clearTimeout(idleTimer);
    stage.classList.remove('hud-idle');
    updateHomeStampBadge();
    if ($('loadVeil')) $('loadVeil').hidden = true;
    landscape?.setDayCycle?.(false);
    landscape?.setTimeOfDay?.(null);
    landscape?.setSeason?.('spring');
    if ($('dayCycleBtn')) {
      $('dayCycleBtn').classList.remove('active');
      $('dayCycleBtn').textContent = '四时流转';
    }
    if ($('seasonBtns')) {
      $('seasonBtns').querySelectorAll('button').forEach((x) => x.classList.toggle('active', x.dataset.season === 'spring'));
    }
    syncTimeSliderUI(0.28);
    if ($('settingsPanel')) $('settingsPanel').hidden = true;
    if ($('settingsBtn')) $('settingsBtn').classList.remove('active');
    stage.classList.remove('inside');
    $('journey').hidden = true;
    $('mapPanel').hidden = true;
    $('atmoPanel').hidden = true;
    $('poemToast').hidden = true;
    if ($('interactHint')) $('interactHint').hidden = true;
    if ($('worldInteractPin')) $('worldInteractPin').hidden = true;
    document.body.style.overflow = '';
    poetryEngine.stopSpeak();
    spatialAudio.stopVoice?.();
    poetryEngine.stopVoice?.();
    landscape?.exit();
    reliefAtlas?.refresh?.();
    $('enter').focus({ preventScroll: true });
  }

  function handleWorldUpdate(state) {
    worldState = state;
    const mode = state.mode;
    /* #4: Auto-clean cinema subtitles & exit button whenever ANY action transitions engine out of cinema mode */
    if (cinemaUiActive && mode !== 'cinema') {
      exitCinemaShowcase();
    }
    const guide = mode === 'guide';
    const sites = FIELD_GUIDES[selected].sites;

    if (mode === 'boat') {
      const bs = state.boatState || {};
      const idxPrefix = (Number.isInteger(bs.stopIdx) && bs.stopIdx >= 0 && bs.stopCount > 0)
        ? `${bs.stopIdx + 1}/${bs.stopCount} `
        : '';
      const stateTxt = bs.running === false ? '泊舟小憩' : (idxPrefix + (bs.stopName || '水路巡游'));
      $('waypoint').textContent = (bs.name || '游览画舫') + ' · ' + stateTxt;
    } else if (mode === 'walk') {
      const ws = state.walkState || {};
      const hillLabel = (state.eye?.[1] || 0) > 2.2 ? '登临青峰' : '漫步柳岸';
      const surfName = ws.surface === 'pier' ? '步入柳岸渡口' : ws.surface === 'bridge' ? '踏桥廊行' : ws.surface === 'water' ? '涉浅水汀' : hillLabel;
      $('waypoint').textContent = ws.seated
        ? `凭栏小坐 · ${ws.seatName || '亭栏观澜'}`
        : ws.grounded === false ? '轻功跃起 · 身临其境' : '身临其境 · ' + surfName;
    } else if (mode === 'site' && state.site >= 0 && sites[state.site]) {
      $('waypoint').textContent = sites[state.site].name;
    } else if (guide) {
      $('waypoint').textContent = TOUR_ROUTES[selected].name;
    } else if (currentSanYuan) {
      $('waypoint').textContent = WORKS[selected].sanyuan[currentSanYuan].name;
    } else {
      $('waypoint').textContent = '自由寻览';
    }

    $('sailBtn').textContent = guide && state.running ? '暂停导览' : guide ? '继续导览' : '随卷导览';
    if ($('walkBtn')) {
      $('walkBtn').classList.toggle('active', mode === 'walk');
      $('walkBtn').textContent = mode === 'walk' ? '退出步行' : '步行';
    }
    if ($('boatBtn')) {
      $('boatBtn').classList.toggle('active', mode === 'boat');
      $('boatBtn').textContent = mode === 'boat' ? '登岸' : '画舫';
    }
    if ($('boatPauseBtn')) {
      $('boatPauseBtn').hidden = mode !== 'boat' || Boolean(state.boatState?.freeHelm);
      const cruising = state.boatState?.running !== false;
      $('boatPauseBtn').classList.toggle('active', mode === 'boat' && !cruising);
      $('boatPauseBtn').textContent = cruising ? '泊舟' : '启航';
    }
    if ($('boatHelmBtn')) {
      $('boatHelmBtn').hidden = mode !== 'boat';
      const isHelm = Boolean(state.boatState?.freeHelm);
      $('boatHelmBtn').classList.toggle('active', mode === 'boat' && isHelm);
      $('boatHelmBtn').textContent = isHelm ? '定线' : '掌舵';
    }
    if ($('boatCamBtn')) {
      $('boatCamBtn').hidden = mode !== 'boat';
      const isChase = state.boatState?.camMode === 'chase';
      $('boatCamBtn').classList.toggle('active', mode === 'boat' && isChase);
      $('boatCamBtn').textContent = isChase ? '船头' : '跟拍';
    }
    if ($('boatResetLookBtn')) $('boatResetLookBtn').hidden = mode !== 'boat';
    if ($('quickLanternBtn')) $('quickLanternBtn').hidden = selected !== 0 || (mode !== 'walk' && mode !== 'boat');
    const canFeed = Boolean(state.canFeedKoi);
    if ($('quickFeedBtn')) {
      $('quickFeedBtn').hidden = selected !== 0 || (mode !== 'walk' && mode !== 'boat');
      $('quickFeedBtn').classList.toggle('is-unavailable', !canFeed);
      $('quickFeedBtn').title = canFeed ? '在身前水面撒饵引鲤（快捷键 K）' : '请移步至岸边、长桥或乘舟临水后再喂鱼';
    }
    if ($('feedKoiBtn')) {
      $('feedKoiBtn').classList.toggle('is-unavailable', !canFeed);
      $('feedKoiBtn').title = canFeed ? '在身前水面撒饵引鲤（快捷键 K）' : '当前离水尚远，请移步至岸边、长桥或乘舟临水后喂鱼';
    }
    if ($('touchFeedBtn')) {
      $('touchFeedBtn').classList.toggle('is-unavailable', !canFeed);
    }
    if ($('boatStopsBar')) {
      $('boatStopsBar').hidden = mode !== 'boat' || Boolean(state.boatState?.freeHelm);
      if (mode === 'boat' && !state.boatState?.freeHelm) {
        const activeStop = state.boatState?.stopIdx ?? -1;
        [...$('boatStopsBar').children].forEach((btn) => {
          btn.classList.toggle('active', Number(btn.dataset.stopIdx) === activeStop);
        });
      }
    }
    if ($('jumpBtn')) $('jumpBtn').hidden = mode !== 'walk';
    $('freeBtn').hidden = mode === 'free';
    $('explodeBtn').classList.toggle('active', !!state.exploded);
    $('routeBar').hidden = !(guide || (mode === 'boat' && !state.boatState?.freeHelm));
    if ($('routeBarLabel')) {
      if (mode === 'boat') {
        const bs = state.boatState || {};
        const stepStr = (Number.isInteger(bs.stopIdx) && bs.stopIdx >= 0 && bs.stopCount > 0)
          ? ` · ${bs.stopIdx + 1}/${bs.stopCount} ${bs.stopName || ''}`
          : '';
        $('routeBarLabel').textContent = '画舫航程' + stepStr;
      } else {
        $('routeBarLabel').textContent = '游线进度';
      }
    }
    $('navhint').textContent =
      mode === 'boat'
        ? (state.boatState?.freeHelm
          ? '自由掌舵模式 · W/S 进退 · A/D 转向 · C 跟拍 · M 恢复定线 · E 归泊登岸'
          : '沿内江巡游 · 拖动360°赏景 · M 自由掌舵 · C 跟拍 · R 回正 · 1-6 切站 · E 登岸')
        : mode === 'walk'
          ? 'WASD 漫步 · Shift 缓跑 · Space 跳跃/轻功 · 拖动环顾（F 锁视角）· 近舟/高士按 E 交互'
          : mode === 'site'
            ? '拖动绕景细观 · 滚轮推近 · 点击景签或水面/画舫/林木交互'
            : matchMedia('(pointer:coarse)').matches
              ? '左侧摇杆移动 · 拖动环顾 · 点击水面/画舫/林木交互'
              : 'WASD 飞游 · 点「画舫游船」(B) 沿水路巡游 · 点「步行漫游」(V) · 点击水/树/亭/鹤交互';

    currentInteractPrompt = state.interactPrompt || null;
    const hintBtn = $('interactHint');
    if (hintBtn) {
      const showPrompt = currentInteractPrompt && !document.querySelector('dialog[open]');
      hintBtn.hidden = !showPrompt;
      if (showPrompt) {
        hintBtn.classList.toggle('has-key', Boolean(currentInteractPrompt.key));
        if (currentInteractPrompt.key) {
          const kEl = document.createElement('span');
          kEl.className = 'interact-key';
          kEl.textContent = currentInteractPrompt.key;
          const tEl = document.createElement('span');
          tEl.textContent = currentInteractPrompt.label;
          hintBtn.replaceChildren(kEl, tEl);
        } else {
          hintBtn.textContent = currentInteractPrompt.label;
        }
      }
    }

    const worldPin = $('worldInteractPin');
    if (worldPin) {
      const bp = state.boatPrompt;
      const showBp = Boolean(bp) && !document.querySelector('dialog[open]') && ($('atmoPanel')?.hidden !== false);
      worldPin.hidden = !showBp;
      if (showBp) {
        const isReady = bp.state === 'ready';
        worldPin.classList.toggle('is-ready', isReady);
        worldPin.classList.toggle('is-nearby', !isReady);
        if (isReady) {
          const kEl = document.createElement('span');
          kEl.className = 'interact-key';
          kEl.textContent = bp.key || 'E';
          const tEl = document.createElement('span');
          tEl.textContent = bp.title;
          const sEl = document.createElement('span');
          sEl.className = 'pin-sub';
          sEl.textContent = '· ' + bp.sub;
          worldPin.replaceChildren(kEl, tEl, sEl);
        } else {
          worldPin.textContent = bp.title;
        }
        const vw = window.innerWidth || 1280;
        const vh = window.innerHeight || 760;
        const pinW = worldPin.offsetWidth || 130;
        const pinH = worldPin.offsetHeight || 30;
        const padX = Math.max(14, pinW * 0.5 + 10);
        let px = Math.min(vw - padX, Math.max(padX, bp.x * vw));
        let py = Math.min(vh - 20, Math.max(82 + pinH, bp.y * vh));
        const avoidEls = [document.querySelector('.navdock'), $('mmDock'), document.querySelector('.tourbar')];
        for (const el of avoidEls) {
          if (!el || el.hidden) continue;
          const r = el.getBoundingClientRect();
          if (r.width <= 0 || r.height <= 0) continue;
          const pinL = px - pinW * 0.5, pinR = px + pinW * 0.5;
          const pinT = py - pinH, pinB = py;
          if (pinR > r.left - 8 && pinL < r.right + 8 && pinB > r.top - 8 && pinT < r.bottom + 8) {
            if (r.top > 110 + pinH) py = r.top - 12;
            else py = Math.min(vh - 20, r.bottom + pinH + 12);
          }
        }
        worldPin.style.left = px.toFixed(1) + 'px';
        worldPin.style.top = py.toFixed(1) + 'px';
      }
    }

    const shown = [];
    /* 1B: Landmark & treasure floating pins stay cleanly hidden until user toggles Tab / 雅具 */
    const showLandPins = pinsVisible && mode !== 'walk' && mode !== 'boat';
    [...$('worldpins').children].forEach((b, i) => {
      const p = state.pins && state.pins[i];
      const ok =
        showLandPins &&
        p &&
        p[0] > 0.08 && p[0] < 0.88 &&
        p[1] > 0.16 && p[1] < 0.72 &&
        p[2] > 6.5 && p[2] < 50 &&
        !shown.some((q) => Math.abs(q[0] - p[0]) * innerWidth < 94 && Math.abs(q[1] - p[1]) * innerHeight < 36);
      b.hidden = !ok;
      if (ok) {
        shown.push(p);
        b.style.left = p[0] * 100 + '%';
        b.style.top = p[1] * 100 + '%';
      }
    });

    if ($('treasurepins')) {
      const showTr = pinsVisible && mode !== 'guide' && ($('compareCurtain')?.hidden !== false);
      [...$('treasurepins').children].forEach((b, i) => {
        const p = state.treasurePins && state.treasurePins[i];
        const ok =
          showTr &&
          p &&
          p[0] > 0.08 && p[0] < 0.90 &&
          p[1] > 0.16 && p[1] < 0.78 &&
          p[2] > 2.2 && p[2] < 32 &&
          !shown.some((q) => Math.abs(q[0] - p[0]) * innerWidth < 92 && Math.abs(q[1] - p[1]) * innerHeight < 34);
        b.hidden = !ok;
        if (ok) {
          shown.push(p);
          b.style.left = p[0] * 100 + '%';
          b.style.top = p[1] * 100 + '%';
        }
      });
    }

    spatialAudio.update(state, currentAtmo);
    /* W1: Live narration progress bar + replay/mute buttons inside poemToast */
    if (!$('poemToast').hidden) {
      const vp = spatialAudio.getVoiceProgress?.() || { playing: false, progress: 0, key: '' };
      if ($('toastVoiceBar')) $('toastVoiceBar').hidden = !vp.playing;
      if ($('toastVoiceFill') && vp.playing) $('toastVoiceFill').style.width = Math.round(vp.progress * 100) + '%';
      if ($('toastReplayBtn')) $('toastReplayBtn').hidden = !vp.key;
      if ($('toastMuteVoiceBtn')) $('toastMuteVoiceBtn').hidden = !vp.playing;
      if ($('toastActions')) {
        const anyBtn = !$('toastExpandBtn')?.hidden || !$('toastNextBtn')?.hidden || !$('toastReplayBtn')?.hidden || !$('toastMuteVoiceBtn')?.hidden;
        $('toastActions').hidden = !anyBtn;
      }
    }
    if ($('perfStatus') && !$('settingsPanel')?.hidden) {
      const qLabel = { high: '高画质', standard: '标准', eco: '节能' }[landscape?.getQuality?.() || 'high'] || '高画质';
      $('perfStatus').textContent = `实时帧率：${state.fps || '--'} FPS · ${qLabel} · ${state.loaded ? '模型已就绪' : '载入中…'}`;
    }
    if (!$('mapPanel').hidden) paintMinimap();
  }

  /* ================= SAN YUAN BUTTONS ================= */
  document.querySelectorAll('.sy-btn').forEach((btn) => {
    btn.onclick = () => {
      const sy = btn.dataset.sy;
      setActiveSanYuanUI(sy);
      landscape?.setSanYuan?.(sy);
      const preset = WORKS[selected].sanyuan[sy];
      const composed = poetryEngine.composeForView(selected, -1, sy, currentAtmo);
      showPoeticToast(preset.name, composed.couplet, preset.quote, false, 9500);
      ensureAudioForInteraction().then((ok) => {
        if (ok) {
          spatialAudio.playGuqin(sy === 'gaoyuan' ? 'solemn' : sy === 'pingyuan' ? 'serene' : 'bright');
          if (selected === 0 && ttsEnabled) spatialAudio.playVoice?.('sy_' + sy);
        }
      });
    };
  });

  /* ================= ATMOSPHERE CONTROLS ================= */
  $('atmoToggleBtn').onclick = () => {
    const panel = $('atmoPanel');
    const opening = panel.hidden;
    if (opening) closeFloatingPanels('atmoPanel');
    panel.hidden = !opening;
    $('atmoToggleBtn').classList.toggle('active', opening);
  };
  $('atmoClose').onclick = () => {
    $('atmoPanel').hidden = true;
    $('atmoToggleBtn').classList.remove('active');
  };

  const SHICHEN_NAMES = ['卯时·破晓', '辰时·晨光', '巳时·初晴', '午时·晴昼', '未时·暖阳', '申时·斜晖', '酉时·暮霭', '戌时·华灯', '亥时·静夜', '子时·深宵', '丑时·寒星', '寅时·黎明'];
  function syncTimeSliderUI(t01) {
    const v = Math.max(0, Math.min(0.999, Number(t01) || 0));
    if ($('timeSlider')) $('timeSlider').value = String(Math.round(v * 1000));
    if ($('shichenLabel')) $('shichenLabel').textContent = SHICHEN_NAMES[Math.floor(v * 12) % 12];
  }
  const MOOD_TO_T = { dawn: 0.04, day: 0.28, dusk: 0.54, night: 0.80 };

  $('moodBtns').querySelectorAll('button').forEach((b) => {
    b.onclick = () => {
      if (landscape?.isDayCycle?.()) {
        landscape.setDayCycle(false);
        if ($('dayCycleBtn')) { $('dayCycleBtn').classList.remove('active'); $('dayCycleBtn').textContent = '四时流转'; }
      }
      landscape?.setTimeOfDay?.(null);
      applyAtmosphere({ mood: b.dataset.mood });
      syncTimeSliderUI(MOOD_TO_T[b.dataset.mood] ?? 0.25);
      spatialAudio.playGuqin(b.dataset.mood === 'night' ? 'serene' : 'bright');
    };
  });
  if ($('timeSlider')) {
    $('timeSlider').oninput = (e) => {
      const t01 = Number(e.target.value) / 1000;
      if ($('dayCycleBtn')) { $('dayCycleBtn').classList.remove('active'); $('dayCycleBtn').textContent = '四时流转'; }
      landscape?.setTimeOfDay?.(t01);
      syncTimeSliderUI(t01);
    };
  }

  $('weatherBtns').querySelectorAll('button').forEach((b) => {
    b.onclick = () => {
      const weather = b.dataset.weather;
      const mistBoost = weather === 'mist' ? 1.85 : weather === 'rain' ? 1.55 : weather === 'snow' ? 1.45 : 1.0;
      applyAtmosphere({ weather, mist: mistBoost });
      spatialAudio.playGuqin(weather === 'snow' ? 'winter' : 'serene');
    };
  });

  $('mistSlider').oninput = (e) => {
    applyAtmosphere({ mist: Number(e.target.value) / 100 });
  };

  if ($('flowSlider')) {
    $('flowSlider').oninput = (e) => {
      applyEnvironment({ flowSpeed: Number(e.target.value) / 100 });
    };
  }
  if ($('windSlider')) {
    $('windSlider').oninput = (e) => {
      applyEnvironment({ windStrength: Number(e.target.value) / 100 });
    };
  }
  if ($('lanternToggleBtn')) {
    $('lanternToggleBtn').onclick = () => {
      const lit = currentEnv.lanternOverride === true || (currentEnv.lanternOverride === null && (currentAtmo.mood === 'night' || currentAtmo.mood === 'dusk'));
      applyEnvironment({ lanternOverride: !lit });
      spatialAudio.playLanternChime?.();
    };
  }
  if ($('rippleDemoBtn')) {
    $('rippleDemoBtn').onclick = () => {
      landscape?.spawnWaterRipple?.(null, null, 1.35);
      spatialAudio.playSplash?.(0.8);
    };
  }
  if ($('riverLanternBtn')) {
    $('riverLanternBtn').onclick = async () => {
      if (landscape?.releaseRiverLantern?.()) {
        await ensureAudioForInteraction();
        spatialAudio.playLanternRelease?.();
        showPoeticToast('暮夜放河灯 · 莲灯顺流', '一盏莲灯浮碧水\n清光缓缓向远山', '宋式莲花河灯已放入江面，将随碧波缓缓漂向内江远岫。', false, 4800);
      }
    };
  }
  if ($('feedKoiBtn')) {
    $('feedKoiBtn').onclick = async () => {
      const res = landscape?.feedKoi?.();
      if (res && res.ok) {
        await ensureAudioForInteraction();
        spatialAudio.playFeedKoi?.();
        const spotTxt = res.spotName || '岸边浅湾';
        const cntTxt = res.count > 0 ? `${res.count} 尾锦鲤正顺水游来争食。` : '锦鲤正闻声聚拢争食。';
        showPoeticToast(`${spotTxt}撒饵 · 锦鲤聚游`, '轻撒金饵涟漪起\n红鲤闻声逐波来', `金饵已落于身前${spotTxt}水面，${cntTxt}`, false, 4800);
      } else if (selected === 0) {
        const isHigh = res?.reason === 'too_high';
        showPoeticToast(
          isHigh ? '离水尚远 · 暂不可喂鱼' : '未临水畔 · 暂不可喂鱼',
          isHigh ? '登高望远难投饵\n移步临波可唤鱼' : '须至水岸或桥畔\n方好投饵引游鱼',
          isHigh
            ? '当前位置过高或远离水面，请降至岸边低处、踏上跨江长桥或乘画舫临水后再撒饵喂鱼。'
            : '身旁暂无开阔水面，请移步至江岸浅滩、跨江长桥、水榭或乘舟后再撒饵喂鱼。',
          false,
          4600
        );
      }
    };
  }
  if ($('worldInteractPin')) {
    $('worldInteractPin').onclick = () => {
      const bp = worldState?.boatPrompt;
      if (bp?.state === 'ready') {
        if (bp.kind === 'figure') {
          landscape?.greetFigure?.(bp.figureIndex ?? 0);
        } else if (bp.kind === 'sit') {
          landscape?.sitAtPavilion?.(bp.seatIndex ?? 0);
        } else {
          setActiveSanYuanUI(null);
          landscape?.enterBoat?.();
        }
      }
      $('land').focus();
    };
  }
  if ($('interactHint')) {
    $('interactHint').onclick = () => {
      const p = currentInteractPrompt;
      if (!p) return;
      if (p.kind === 'stand') {
        landscape?.standUp?.();
      } else if (p.kind === 'boat') {
        setActiveSanYuanUI(null);
        landscape?.enterBoat?.(p.boatIdx);
      } else if (p.kind === 'disembark') {
        setActiveSanYuanUI(null);
        landscape?.exitBoat?.();
      } else if (p.kind === 'water') {
        landscape?.spawnWaterRipple?.(null, null, 1.3);
        spatialAudio.playSplash?.(0.8);
      } else if (p.kind === 'arch') {
        $('lanternToggleBtn')?.click();
      } else if (p.kind === 'crane') {
        spatialAudio.playCraneCall?.();
      } else if (p.kind === 'tree') {
        spatialAudio.playWindRustle?.();
      } else if (p.kind === 'figure') {
        landscape?.greetFigure?.(p.figureIndex ?? 0);
      }
      $('land').focus();
    };
  }

  /* ================= DUAL-MODE MINIMAP ================= */
  function paintMinimap() {
    if (!worldState || !landscape) return;
    const canvas = $('map');
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const sites = FIELD_GUIDES[selected].sites;

    if (mapMode === 'original') {
      const im = paintingImages[selected];
      ctx.fillStyle = '#ddd6c2';
      ctx.fillRect(0, 0, w, h);
      if (im && im.complete && im.naturalWidth) {
        const aspect = im.naturalWidth / im.naturalHeight;
        let dw = w, dh = w / aspect, ox = 0, oy = (h - dh) / 2;
        if (dh > h) {
          dh = h;
          dw = h * aspect;
          ox = (w - dw) / 2;
          oy = 0;
        }
        ctx.drawImage(im, ox, oy, dw, dh);
        canvas._rect = { ox, oy, dw, dh };

        /* Draw SanYuan S-curve sightline */
        const line = WORKS[selected].sightline;
        if (line && line.length > 1) {
          ctx.save();
          ctx.strokeStyle = 'rgba(222, 180, 92, 0.85)';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          line.forEach(([u, v], idx) => {
            const x = ox + u * dw, y = oy + v * dh;
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();
          ctx.restore();
        }

        /* Draw 5 painting landmark anchors */
        sites.forEach((s, idx) => {
          const sx = ox + s.u * dw;
          const sy = oy + s.v * dh;
          ctx.fillStyle = worldState.site === idx ? '#e2a84b' : '#9c4330';
          ctx.beginPath();
          ctx.arc(sx, sy, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#f8f0d8';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        });

        /* U1: Draw inner-bay tour boat route + live boat dot on original painting minimap */
        const bmOrig = landscape.getBoatMapState();
        if (bmOrig && bmOrig.route?.length > 1) {
          ctx.save();
          ctx.strokeStyle = 'rgba(130, 214, 190, 0.72)';
          ctx.lineWidth = 1.4;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          bmOrig.route.forEach((pt, idx) => {
            const x = ox + pt.u * dw, y = oy + pt.v * dh;
            if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          });
          ctx.stroke();
          ctx.setLineDash([]);
          const bx = ox + bmOrig.u * dw, by = oy + bmOrig.v * dh;
          ctx.fillStyle = '#38a386';
          ctx.strokeStyle = '#fff5d8';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        /* Draw live synced camera dot + field-of-view cone */
        const uv = worldState.uv || landscape.worldToUV?.(worldState.eye[0], worldState.eye[2]) || [0.5, 0.5];
        const cx = ox + Math.max(0.03, Math.min(0.97, uv[0])) * dw;
        const cy = oy + Math.max(0.04, Math.min(0.96, uv[1])) * dh;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(worldState.heading || 0);
        ctx.fillStyle = 'rgba(30, 82, 70, 0.34)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 26, -Math.PI * 0.72, -Math.PI * 0.28);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#183730';
        ctx.strokeStyle = '#f9e7b2';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    } else {
      const tMap = landscape.terrainMap();
      ctx.drawImage(tMap, 0, 0, w, h);
      const xy = (x, z) => [((x + 41) / 82) * w, ((z + 60) / 84) * h];
      sites.forEach((s, idx) => {
        const [x, y] = xy(s.xyz[0], s.xyz[2]);
        ctx.fillStyle = worldState.site === idx ? '#d69d40' : '#944432';
        ctx.beginPath();
        ctx.arc(x, y, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f4ead0';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
      /* U1: Draw inner-bay tour boat dashed route & live moving boat icon on 3D terrain map */
      const bmTerr = landscape.getBoatMapState();
      if (bmTerr && bmTerr.route?.length > 1) {
        ctx.save();
        ctx.strokeStyle = 'rgba(116, 210, 184, 0.80)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        bmTerr.route.forEach((pt, idx) => {
          const [rx, ry] = xy(pt.x, pt.z);
          if (idx === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
        });
        ctx.stroke();
        ctx.setLineDash([]);
        const [bx, by] = xy(bmTerr.x, bmTerr.z);
        ctx.translate(bx, by);
        ctx.rotate(-(bmTerr.heading || 0));
        ctx.fillStyle = '#349e82';
        ctx.strokeStyle = '#f8f0d8';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -6.5); ctx.lineTo(4.2, 4.5); ctx.lineTo(-4.2, 4.5);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      /* Draw 6 Song scholar quest markers on terrain map (live strolling coords synced!) */
      if (selected === 0 && landscape.getFiguresInfo) {
        for (const fg of landscape.getFiguresInfo()) {
          const [fx, fy] = xy(fg.x, fg.z);
          const done = visitedFigures.has(fg.label);
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = done ? '#2b7a62' : '#f3d999';
          ctx.strokeStyle = done ? '#f6eed8' : '#7c4e24';
          ctx.lineWidth = 1.3;
          ctx.fillRect(-3.6, -3.6, 7.2, 7.2);
          ctx.strokeRect(-3.6, -3.6, 7.2, 7.2);
          ctx.restore();
        }
      }
      const [ex, ey] = xy(worldState.eye[0], worldState.eye[2]);
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(worldState.heading || 0);
      ctx.fillStyle = '#18322c';
      ctx.strokeStyle = '#f5e7be';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(7, 7);
      ctx.lineTo(0, 4);
      ctx.lineTo(-7, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  $('tabOriginalMap').onclick = () => {
    mapMode = 'original';
    $('tabOriginalMap').classList.add('active');
    $('tabTerrainMap').classList.remove('active');
    $('mapHint').textContent = '红点为画中名胜 · 青标为实时映射视野 · 点击名胜飞临';
    paintMinimap();
  };

  $('tabTerrainMap').onclick = () => {
    mapMode = 'terrain';
    $('tabTerrainMap').classList.add('active');
    $('tabOriginalMap').classList.remove('active');
    $('mapHint').textContent = '点击等高图任意处步行前往 · 点红点绕景细观';
    paintMinimap();
  };

  $('map').onclick = (e) => {
    const r = e.target.getBoundingClientRect();
    const sites = FIELD_GUIDES[selected].sites;
    if (mapMode === 'original' && $('map')._rect) {
      const { ox, oy, dw, dh } = $('map')._rect;
      const px = ((e.clientX - r.left) / r.width) * $('map').width;
      const py = ((e.clientY - r.top) / r.height) * $('map').height;
      const u = (px - ox) / dw;
      const v = (py - oy) / dh;
      let best = -1, bestD = 0.14;
      sites.forEach((s, i) => {
        const d = Math.hypot(s.u - u, s.v - v);
        if (d < bestD) { bestD = d; best = i; }
      });
      if (best >= 0) {
        landscape.inspect(best);
        setActiveSanYuanUI(null);
        spatialAudio.playGuqin('serene');
      }
      return;
    }

    const x = ((e.clientX - r.left) / r.width) * 82 - 41;
    const z = ((e.clientY - r.top) / r.height) * 84 - 60;
    const idx = sites.findIndex((s) => Math.hypot(s.xyz[0] - x, s.xyz[2] - z) < 3.2);
    if (idx >= 0) {
      landscape.inspect(idx);
      setActiveSanYuanUI(null);
    } else {
      landscape.travelTo(x, z);
    }
  };

  $('mapBtn').onclick = () => {
    const opening = $('mapPanel').hidden;
    if (opening) closeFloatingPanels('mapPanel');
    $('mapPanel').hidden = !opening;
    if (opening) {
      renderFigureQuestUI();
      renderTreasureQuestUI();
      paintMinimap();
    }
  };
  $('mapClose').onclick = () => { $('mapPanel').hidden = true; };
  if ($('cleanHudBtn')) $('cleanHudBtn').onclick = () => setCleanHud(!stage.classList.contains('hud-clean'));
  if ($('restoreHudBtn')) $('restoreHudBtn').onclick = () => setCleanHud(false);

  /* ================= MULTIMODAL POETRY & VOICE ================= */
  function renderQuickChips() {
    const wrap = $('quickChips');
    const chips = poetryEngine.getQuickChips(selected);
    wrap.replaceChildren(
      ...chips.map((text) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chip-btn';
        btn.textContent = text;
        btn.onclick = () => executeMultimodalCommand(text);
        return btn;
      })
    );
  }

  function executeMultimodalCommand(rawText) {
    const query = (rawText || '').trim();
    if (!query) return;
    if ($('mmPop')) $('mmPop').hidden = true;
    if ($('mmToggleBtn')) $('mmToggleBtn').setAttribute('aria-expanded', 'false');

    /* V1: Direct natural-language & poetic intent routing (Qianli-only intents strictly gated to selected === 0) */
    if (selected === 0 && /河灯|莲灯|水灯|放灯/.test(query)) { $('riverLanternBtn')?.click(); return; }
    if (selected === 0 && /喂鱼|撒饵|锦鲤|引鱼/.test(query)) { $('feedKoiBtn')?.click(); return; }
    if (selected === 0 && /小坐|坐下|凭栏|歇息/.test(query)) {
      landscape?.setWalkPose?.(-5.50, -15.85, 3.14, -0.02);
      landscape?.sitAtPavilion?.(0);
      showPoeticToast('重檐桥亭 · 凭栏小坐', '凭栏听碧水\n闲看青峰远', '已于跨江长桥中央重檐桥亭凭栏落座，按 E 或移动即可起身。', false, 6000);
      return;
    }
    if (selected === 0 && /漫展|巡演|电影模式|自动放映/.test(query)) { $('cinemaBtn')?.click(); return; }
    if (/自由掌舵|手动划船|自己划船|自己开船/.test(query)) {
      if (!landscape?.isBoating?.()) landscape?.enterBoat?.();
      setTimeout(() => { landscape?.toggleBoatHelm?.(); }, 180);
      return;
    }
    if (/跟拍|第三人称|船尾视角/.test(query)) {
      if (!landscape?.isBoating?.()) landscape?.enterBoat?.();
      setTimeout(() => { landscape?.toggleBoatCamera?.(); }, 180);
      return;
    }
    if (/卷帘|原画对比|对比原画/.test(query)) { $('curtainBtn')?.click(); return; }
    if (/印谱|印章|纪念卡|打卡/.test(query)) { $('passportBtn')?.click(); return; }
    if (/清屏|隐藏界面|纯粹观画/.test(query)) { setCleanHud(true); return; }
    if (selected === 0 && /西峡|飞瀑|瀑布|听瀑/.test(query)) { landscape?.inspectTreasure?.(3); return; }
    if (selected === 0 && /水榭|西岸小榭/.test(query)) { landscape?.setWalkPose?.(-27.15, -10.65, 0.25, -0.04); return; }

    if (/分层|拆解|展开|层级|白描|线框|解构/.test(query)) {
      const next = !landscape?.isExploded?.();
      landscape?.setExploded?.(next);
      $('explodeBtn').classList.toggle('active', next);
      showPoeticToast(
        WORKS[selected].title + (next ? ' · 白描线框与三远解构' : ' · 复归青绿墨境'),
        next ? '白描立骨见山势\n三远游线贯古今' : WORKS[selected].poem,
        next
          ? '切换至实时三维雕塑白描线框与等高地形模式，叠加三远空间 S 形游观视脉与建筑地形高程线，直击二维画卷重构为真实三维体的结构骨架。'
          : '退去等高白描线框，复归全彩青绿水墨沉浸画境。',
        true
      );
      spatialAudio.playGuqin('bright');
      return;
    }

    const plan = poetryEngine.interpret(query, {
      theme: selected,
      mode: worldState?.mode || 'free',
      site: worldState?.site ?? -1,
      atmosphere: currentAtmo
    });

    if (plan.switchTheme !== null && plan.switchTheme !== undefined && plan.switchTheme !== selected) {
      closeCompareCurtain();
      exitPhotoFrameMode(true);
      exitCinemaShowcase();
      if ($('storyBar')) $('storyBar').hidden = true;
      if ($('guqinBar')) $('guqinBar').hidden = true;
      selectPainting(plan.switchTheme);
      $('journeyTitle').textContent = WORKS[selected].title;
      landscape.enter();
      const sites = FIELD_GUIDES[selected].sites;
      $('worldpins').replaceChildren(
        ...sites.map((s, i) => {
          const b = document.createElement('button');
          b.className = 'worldpin';
          b.textContent = s.name;
          b.onclick = () => openSite(i);
          b.hidden = true;
          return b;
        })
      );
      $('mapList').replaceChildren(
        ...sites.map((s, i) => {
          const b = document.createElement('button');
          b.textContent = s.name;
          b.onclick = () => landscape.inspect(i);
          return b;
        })
      );
      const isQ = selected === 0;
      renderStorySteps();
      renderTreasurePins();
      if ($('riverLanternBtn')) $('riverLanternBtn').hidden = !isQ;
      if ($('feedKoiBtn')) $('feedKoiBtn').hidden = !isQ;
      if ($('touchLanternBtn')) $('touchLanternBtn').hidden = !isQ;
      if ($('touchFeedBtn')) $('touchFeedBtn').hidden = !isQ;
      if ($('seasonBtns')) $('seasonBtns').hidden = !isQ;
      renderQuickChips();
      renderBoatStopsBar();
      renderFigureQuestUI();
      renderTreasureQuestUI();
      renderBookmarksUI();
    }

    if (plan.atmosphere) {
      applyAtmosphere(plan.atmosphere);
    }
    if (plan.flowSpeed != null) applyEnvironment({ flowSpeed: plan.flowSpeed });
    if (plan.windStrength != null) applyEnvironment({ windStrength: plan.windStrength });
    if (plan.lanternAction != null) {
      applyEnvironment({ lanternOverride: plan.lanternAction });
      spatialAudio.playLanternChime?.();
    }
    if (plan.rippleAction) {
      landscape?.spawnWaterRipple?.(null, null, 1.35);
      spatialAudio.playSplash?.(0.8);
    }

    if (plan.boatAction === 'enter') {
      setActiveSanYuanUI(null);
      landscape?.enterBoat?.(-1);
    } else if (plan.boatAction === 'exit') {
      setActiveSanYuanUI(null);
      landscape?.exitBoat?.();
    } else if (plan.siteIndex !== null && plan.siteIndex !== undefined && plan.siteIndex >= 0) {
      setActiveSanYuanUI(null);
      landscape?.inspect(plan.siteIndex);
    } else if (plan.sanyuan) {
      setActiveSanYuanUI(plan.sanyuan);
      landscape?.setSanYuan?.(plan.sanyuan);
    } else if (plan.mode === 'guide') {
      setActiveSanYuanUI(null);
      landscape?.guide();
    } else if (plan.mode === 'free') {
      setActiveSanYuanUI(null);
      landscape?.free();
    }

    showPoeticToast(plan.replyTitle, plan.poem, plan.narration, true);
    spatialAudio.playGuqin(plan.guqinScale || 'serene');

    if (plan.takePhoto) {
      setTimeout(() => $('photoBtn').click(), 650);
    }
  }

  $('mmForm').onsubmit = (e) => {
    e.preventDefault();
    const val = $('mmInput').value;
    if (!val.trim()) return;
    executeMultimodalCommand(val);
    $('mmInput').value = '';
  };

  let voiceActive = false;
  $('voiceBtn').onclick = () => {
    if (!poetryEngine.hasVoiceInput()) {
      showPoeticToast('语音识别提示', '轻吟诗句，键入亦可入境', '当前浏览器未开启 Web Speech 语音接口，请直接输入诗词或点击上方诗笺。', false);
      $('mmInput').focus();
      return;
    }
    if (voiceActive) {
      poetryEngine.stopVoice();
      return;
    }
    voiceActive = true;
    $('voiceBtn').classList.add('listening');
    $('voiceLabel').textContent = '聆听中';
    poetryEngine.startVoice({
      onInterim: (txt) => { $('mmInput').value = txt; },
      onFinal: (txt) => {
        $('mmInput').value = txt;
        executeMultimodalCommand(txt);
        $('mmInput').value = '';
      },
      onEnd: () => {
        voiceActive = false;
        $('voiceBtn').classList.remove('listening');
        $('voiceLabel').textContent = '语音';
      },
      onError: () => {
        voiceActive = false;
        $('voiceBtn').classList.remove('listening');
        $('voiceLabel').textContent = '语音';
      }
    });
  };

  /* ================= POSTCARD EXPORT & CUSTOMIZATION (J1) ================= */
  function renderPostcardPreview() {
    if (!postcardState.canvas) return;
    const w = WORKS[selected];
    const composed = poetryEngine.composeForView(selected, worldState?.site ?? -1, currentSanYuan, currentAtmo);
    const custom = (postcardState.customPoem || '').trim();
    const poemLines = custom
      ? custom.split(/\n|，|。|、/).map((s) => s.trim()).filter(Boolean)
      : lastPoemLines.length
        ? lastPoemLines
        : composed.couplet.split(/\n|，|。/).map((s) => s.trim()).filter(Boolean);
    const res = postcardRenderer.render(postcardState.canvas, {
      title: w.title,
      author: w.author,
      era: w.era,
      spotName: $('waypoint').textContent,
      sanyuanLabel: currentSanYuan ? SANYUAN_LABELS[currentSanYuan] : w.dominantSanYuan.split('·')[0].trim(),
      moodLabel: MOOD_LABELS[currentAtmo.mood] || '晴昼',
      weatherLabel: WEATHER_LABELS[currentAtmo.weather] || '晴朗',
      poemLines,
      layout: postcardState.layout,
      sealStyle: postcardState.sealStyle,
      filter: postcardState.filter
    });
    $('postImage').src = res.dataUrl;
    $('savePhoto').href = res.dataUrl;
    $('savePhoto').download = res.filename;
  }

  $('photoBtn').onclick = () => {
    if (!landscape) return;
    landscape.capture((sourceCanvas) => {
      const snap = document.createElement('canvas');
      snap.width = sourceCanvas.width;
      snap.height = sourceCanvas.height;
      snap.getContext('2d').drawImage(sourceCanvas, 0, 0);
      postcardState.canvas = snap;
      const sel = $('postPresetSelect');
      if (sel) {
        const defaults = [
          '沿一脉青绿，越千重山峦',
          '解缆桥北岸，垂柳拂清波',
          '回首长桥卧，飞檐映碧澜',
          '孤岛浮青黛，苍松带晓烟',
          '悬崖垂白练，幽谷起松风'
        ];
        const allQ = [...new Set([...collectedQuotes, ...defaults])];
        sel.replaceChildren(
          Object.assign(document.createElement('option'), { value: '', textContent: '选用画中句段…' }),
          ...allQ.map((q) => Object.assign(document.createElement('option'), { value: q, textContent: q }))
        );
      }
      renderPostcardPreview();
      postcard.showModal();
    });
  };
  if ($('postPoemInput')) {
    $('postPoemInput').oninput = (e) => {
      postcardState.customPoem = e.target.value;
      renderPostcardPreview();
    };
  }
  if ($('postPresetSelect')) {
    $('postPresetSelect').onchange = (e) => {
      if (!e.target.value) return;
      postcardState.customPoem = e.target.value;
      if ($('postPoemInput')) $('postPoemInput').value = e.target.value;
      renderPostcardPreview();
    };
  }
  if ($('postLayoutBtns')) {
    $('postLayoutBtns').querySelectorAll('button').forEach((b) => {
      b.onclick = () => {
        postcardState.layout = b.dataset.layout || 'horizontal';
        $('postLayoutBtns').querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
        renderPostcardPreview();
      };
    });
  }
  if ($('postSealBtns')) {
    $('postSealBtns').querySelectorAll('button').forEach((b) => {
      b.onclick = () => {
        postcardState.sealStyle = b.dataset.seal || 'baiwen';
        $('postSealBtns').querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
        renderPostcardPreview();
      };
    });
  }
  if ($('postFilterBtns')) {
    $('postFilterBtns').querySelectorAll('button').forEach((b) => {
      b.onclick = () => {
        postcardState.filter = b.dataset.filter || 'orig';
        $('postFilterBtns').querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
        renderPostcardPreview();
      };
    });
  }
  $('closePhoto').onclick = () => postcard.close();
  $('closePhotoTop').onclick = () => postcard.close();

  /* ================= H2, H4, F4, I1/I2, J2, U-Y CONTROLS ================= */
  if ($('toastNextBtn')) {
    $('toastNextBtn').onclick = () => {
      if (lastTalkFigureIdx >= 0) landscape?.greetFigure?.(lastTalkFigureIdx);
      $('land').focus();
    };
  }
  if ($('toastReplayBtn')) {
    $('toastReplayBtn').onclick = () => { spatialAudio.replayVoice?.(); $('land').focus(); };
  }
  if ($('toastMuteVoiceBtn')) {
    $('toastMuteVoiceBtn').onclick = () => { spatialAudio.stopVoice?.(); $('land').focus(); };
  }
  if ($('quickLanternBtn')) $('quickLanternBtn').onclick = () => $('riverLanternBtn')?.click();
  if ($('quickFeedBtn')) $('quickFeedBtn').onclick = () => $('feedKoiBtn')?.click();
  if ($('touchInteractBtn')) $('touchInteractBtn').onclick = () => landscape?.triggerPrimaryInteract?.();
  if ($('touchJumpBtn')) $('touchJumpBtn').onclick = () => landscape?.triggerJump?.();
  if ($('touchLanternBtn')) $('touchLanternBtn').onclick = () => $('riverLanternBtn')?.click();
  if ($('touchFeedBtn')) $('touchFeedBtn').onclick = () => $('feedKoiBtn')?.click();
  if ($('comfortToggleBtn')) {
    $('comfortToggleBtn').onclick = () => {
      comfortOn = !comfortOn;
      landscape?.setComfortMode?.(comfortOn);
      $('comfortToggleBtn').classList.toggle('active', comfortOn);
      $('comfortToggleBtn').textContent = comfortOn ? '舒缓视角：开' : '舒缓视角：关';
      savePrefs();
    };
  }
  /* E4: Season Switch (青绿春山 / 秋山染丹) + G4: Live 3D Song Filter */
  $('seasonBtns')?.querySelectorAll('button').forEach((b) => {
    b.onclick = () => {
      const s = b.dataset.season || 'spring';
      landscape?.setSeason?.(s);
      currentAtmo.season = s;
      $('seasonBtns').querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
      showPoeticToast(s === 'autumn' ? '季相流变 · 秋山染丹' : '季相流变 · 青绿春山',
        s === 'autumn' ? '霜林微染赭红意' : '石青石绿复春山',
        s === 'autumn' ? '青绿峰峦渐染北宋秋林赭丹色韵，山风起时红叶随波飘落。' : '群峰复归王希孟原卷明丽春山青绿。',
        false, 5200);
    };
  });
  $('liveFilterBtns')?.querySelectorAll('button').forEach((b) => {
    b.onclick = () => {
      liveFilterName = b.dataset.lf || 'orig';
      landscape?.setLiveFilter?.(liveFilterName);
      $('liveFilterBtns').querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
      savePrefs();
    };
  });

  /* I1: Interactive 5-String Pentatonic Guqin Pluck Bar (宫商角徴羽) */
  async function pluckGuqinKey(idx) {
    await ensureAudioForInteraction(true);
    spatialAudio.playGuqinNote?.(idx);
    const btn = $('guqinBar')?.querySelector(`button[data-note="${idx}"]`);
    if (btn) {
      btn.classList.add('plucked');
      setTimeout(() => btn.classList.remove('plucked'), 160);
    }
  }
  if ($('guqinBarBtn') && $('guqinBar')) {
    $('guqinBarBtn').onclick = () => {
      closeToolsMenu();
      $('guqinBar').hidden = !$('guqinBar').hidden;
      $('guqinBarBtn').classList.toggle('active', !$('guqinBar').hidden);
    };
    if ($('guqinCloseBtn')) $('guqinCloseBtn').onclick = () => { $('guqinBar').hidden = true; $('guqinBarBtn').classList.remove('active'); };
    $('guqinBar').querySelectorAll('button[data-note]').forEach((b) => {
      b.onclick = () => pluckGuqinKey(Number(b.dataset.note));
    });
  }

  /* I2: Photography Viewfinder Mode (Rule of Thirds + Focal Length + Shallow DOF + Restore FOV on exit!) */
  function exitPhotoFrameMode(restoreFov = true) {
    if (!$('photoFrameOverlay') || $('photoFrameOverlay').hidden) return;
    $('photoFrameOverlay').hidden = true;
    setCleanHud(false);
    landscape?.setDofBlur?.(0);
    if (restoreFov && Number.isFinite(prePhotoFov)) landscape?.setCameraFov?.(prePhotoFov);
    if ($('photoDofSlider')) $('photoDofSlider').value = '0';
    if ($('photoFrameBtn')) $('photoFrameBtn').classList.remove('active');
  }
  if ($('photoFrameBtn') && $('photoFrameOverlay')) {
    $('photoFrameBtn').onclick = () => {
      closeToolsMenu();
      const opening = $('photoFrameOverlay').hidden;
      if (opening) {
        closeFloatingPanels();
        const curPose = landscape?.getCameraPose?.();
        prePhotoFov = curPose?.fov || 44;
        if ($('photoFovSlider')) $('photoFovSlider').value = String(Math.round(prePhotoFov));
        setCleanHud(true);
        if ($('restoreHudBtn')) $('restoreHudBtn').hidden = true;
        $('photoFrameOverlay').hidden = false;
        $('photoFrameBtn').classList.add('active');
      } else {
        exitPhotoFrameMode(true);
      }
    };
    if ($('photoGridToggle')) {
      $('photoGridToggle').onclick = () => {
        const show = $('thirdsGrid').hidden;
        $('thirdsGrid').hidden = !show;
        $('photoGridToggle').classList.toggle('active', show);
      };
    }
    if ($('photoFovSlider')) $('photoFovSlider').oninput = (e) => landscape?.setCameraFov?.(Number(e.target.value));
    if ($('photoDofSlider')) $('photoDofSlider').oninput = (e) => landscape?.setDofBlur?.(Number(e.target.value) / 100);
    if ($('photoFrameExit')) $('photoFrameExit').onclick = () => exitPhotoFrameMode(true);
    if ($('photoSnapBtn')) {
      $('photoSnapBtn').onclick = () => {
        $('photoFrameOverlay').hidden = true;
        setCleanHud(false);
        $('photoBtn').click();
        landscape?.setDofBlur?.(0);
        if (Number.isFinite(prePhotoFov)) landscape?.setCameraFov?.(prePhotoFov);
        if ($('photoDofSlider')) $('photoDofSlider').value = '0';
        $('photoFrameBtn').classList.remove('active');
      };
    }
  }

  /* I3: 5-Chapter Guided Narrative ("卧游引路") */
  const STORY_CHAPTERS = [
    { name: '① 入桥观构', run: () => { landscape?.setWalkPose?.(-8.95, -14.98, 1.56, -0.02); showPoeticToast('第一幕 · 入桥观构', '踏桥听碧水，界画见毫厘', '已登临跨江长桥西栈，走近前方高士按 E 可听其讲述宋代界画木构。', false, 8000); } },
    { name: '② 访村听风', run: () => { landscape?.setWalkPose?.(-11.20, -12.85, -0.45, -0.02); showPoeticToast('第二幕 · 访村听风', '竹篱茅舍外，古绢暖茶烟', '漫步桥头水村草坡，与临风高士叙谈北宋古绢底色与可居意趣。', false, 8000); } },
    { name: '③ 柳汀泛舟', run: () => { landscape?.enterBoat?.(); showPoeticToast('第三幕 · 柳汀泛舟', '解缆柳汀湾，清波入画来', '画舫已离岸巡游内江，可按 C 切跟拍、M 自由掌舵或 L 放莲花河灯。', false, 8000); } },
    { name: '④ 西峡听瀑', run: () => { landscape?.inspectTreasure?.(3); showPoeticToast('第四幕 · 西峡听瀑', '云气断山势，白练落幽潭', '遥观西峡双峰立体飞瀑，体会王希孟“云气断山”的深远空间法。', false, 8000); } },
    { name: '⑤ 仰瞻青峰', run: () => { setActiveSanYuanUI('gaoyuan'); landscape?.setSanYuan?.('gaoyuan'); showPoeticToast('第五幕 · 仰瞻青峰', '三矾九染就，万里大宋青', '自山下仰观石青主峰与重峦叠翠，尽览《千里江山图》高远清明气象。', false, 8000); } }
  ];
  function renderStorySteps() {
    const chapters = selected === 0 ? STORY_CHAPTERS : landscape.getTreasuresInfo().map((tr, i) => ({
      name: `${i + 1} ${tr.name}`,
      run() {
        if (i === 0) landscape.enterWalk();
        else if (i === 1 && selected === 1) landscape.enterBoat();
        else landscape.inspectTreasure(i);
        showPoeticToast(tr.name, tr.technique, tr.text, false, 8000);
      }
    }));
    $('storySteps').replaceChildren(
      ...chapters.map((ch, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = ch.name;
        b.onclick = () => {
          $('storySteps').querySelectorAll('button').forEach((x, xi) => x.classList.toggle('active', xi === idx));
          ch.run();
          $('land').focus();
        };
        return b;
      })
    );
  }
  if ($('storyGuideBtn') && $('storyBar') && $('storySteps')) {
    $('storyGuideBtn').onclick = () => {
      closeToolsMenu();
      const opening = $('storyBar').hidden;
      if (opening) closeFloatingPanels('storyBar');
      $('storyBar').hidden = !opening;
      $('storyGuideBtn').classList.toggle('active', opening);
      if (opening) $('storySteps').firstElementChild?.click();
    };
    if ($('storyCloseBtn')) $('storyCloseBtn').onclick = () => { $('storyBar').hidden = true; $('storyGuideBtn').classList.remove('active'); };
  }

  /* U2: 12-second idle HUD auto-dim when quietly admiring the painting */
  function bumpIdleTimer() {
    stage.classList.remove('hud-idle');
    clearTimeout(idleTimer);
    if (!stage.classList.contains('inside')) return;
    idleTimer = setTimeout(() => {
      const anyOpen = Boolean(
        document.querySelector('dialog[open]') ||
        !$('mapPanel').hidden || !$('atmoPanel').hidden ||
        ($('settingsPanel') && !$('settingsPanel').hidden) ||
        ($('mmPop') && !$('mmPop').hidden) ||
        ($('toolsDropMenu') && !$('toolsDropMenu').hidden) ||
        ($('storyBar') && !$('storyBar').hidden) ||
        ($('guqinBar') && !$('guqinBar').hidden) ||
        ($('photoFrameOverlay') && !$('photoFrameOverlay').hidden)
      );
      if (stage.classList.contains('inside') && !stage.classList.contains('hud-clean') && !anyOpen) {
        stage.classList.add('hud-idle');
      }
    }, 12000);
  }
  ['pointermove', 'pointerdown', 'keydown', 'wheel'].forEach((ev) => {
    window.addEventListener(ev, bumpIdleTimer, { passive: true });
  });

  function setPinsVisible(on) {
    pinsVisible = Boolean(on);
    if ($('pinsToggleBtn')) {
      $('pinsToggleBtn').setAttribute('aria-pressed', String(pinsVisible));
      $('pinsToggleBtn').classList.toggle('active', pinsVisible);
      $('pinsToggleBtn').textContent = pinsVisible ? '景签与寻珍：开 (Tab)' : '景签与寻珍：关 (Tab)';
    }
  }
  if ($('pinsToggleBtn')) {
    $('pinsToggleBtn').onclick = () => {
      closeToolsMenu();
      setPinsVisible(!pinsVisible);
    };
  }
  if ($('mmToggleBtn') && $('mmPop')) {
    $('mmToggleBtn').onclick = (e) => {
      e.stopPropagation();
      const open = $('mmPop').hidden;
      if (open) closeFloatingPanels('mmPop');
      $('mmPop').hidden = !open;
      $('mmToggleBtn').setAttribute('aria-expanded', String(open));
      if (open) $('mmInput')?.focus();
    };
    document.addEventListener('click', (e) => {
      if (!$('mmPop').hidden && !e.target.closest('#mmDock')) {
        $('mmPop').hidden = true;
        $('mmToggleBtn').setAttribute('aria-expanded', 'false');
      }
    });
  }
  if ($('dayCycleBtn')) {
    $('dayCycleBtn').onclick = () => {
      const next = !landscape?.isDayCycle?.();
      landscape?.setDayCycle?.(next);
      $('dayCycleBtn').classList.toggle('active', next);
      $('dayCycleBtn').textContent = next ? '停止流转' : '四时流转';
    };
  }
  if ($('boatHelmBtn')) {
    $('boatHelmBtn').onclick = () => {
      landscape?.toggleBoatHelm?.();
      $('land').focus();
    };
  }
  /* S1: Cinema Showcase Mode + S2: Song Stamp Passport + S3: Camera Bookmarks */
  if ($('cinemaBtn')) {
    $('cinemaBtn').onclick = async () => {
      closeToolsMenu();
      const on = !landscape?.isCinemaMode?.();
      if (on) {
        exitPhotoFrameMode(true);
        cinemaUiActive = true;
        cinemaStartedDayCycle = !landscape?.isDayCycle?.();
        landscape?.setCinemaMode?.(true);
        landscape?.setDayCycle?.(true);
        if ($('dayCycleBtn')) { $('dayCycleBtn').classList.add('active'); $('dayCycleBtn').textContent = '停止流转'; }
        const ok = await ensureAudioForInteraction(true);
        if (ok && !spatialAudio.isBgmEnabled?.()) {
          spatialAudio.setBgmEnabled?.(true);
          if ($('bgmToggleBtn')) { $('bgmToggleBtn').classList.add('active'); $('bgmToggleBtn').textContent = '古琴洞箫：开'; }
        }
        setCleanHud(true);
        if ($('restoreHudBtn')) $('restoreHudBtn').hidden = true;
        if ($('exitCinemaBtn')) $('exitCinemaBtn').hidden = false;
        $('cinemaBtn').classList.add('active');
      } else {
        exitCinemaShowcase();
      }
    };
  }
  if ($('exitCinemaBtn')) $('exitCinemaBtn').onclick = exitCinemaShowcase;

  function renderBookmarksUI() {
    const list = $('bookmarkList');
    if (!list) return;
    const forTheme = savedBookmarks.map((bm, origIdx) => ({ bm, origIdx })).filter(({ bm }) => (bm.theme ?? 0) === selected);
    if (!forTheme.length) {
      list.innerHTML = '<small style="color:#77725e;font-size:11px;">尚未存留机位，可点击右上角保存当前构图（最多 4 组）</small>';
      return;
    }
    list.replaceChildren(
      ...forTheme.map(({ bm, origIdx }, idx) => {
        const wrap = document.createElement('span');
        wrap.className = 'bm-chip';
        const go = document.createElement('button');
        go.type = 'button';
        go.textContent = bm.name || `机位 ${idx + 1}`;
        go.onclick = () => {
          landscape?.flyToPose?.(bm.eye, bm.target, bm.fov || 44);
          if (bm.mood) applyAtmosphere({ mood: bm.mood });
          $('land').focus();
        };
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'bm-del';
        del.textContent = '×';
        del.title = '删除此书签';
        del.onclick = () => {
          savedBookmarks.splice(origIdx, 1);
          savePrefs();
          renderBookmarksUI();
        };
        wrap.append(go, del);
        return wrap;
      })
    );
  }
  if ($('saveBookmarkBtn')) {
    $('saveBookmarkBtn').onclick = () => {
      const pose = landscape?.getCameraPose?.();
      if (!pose) return;
      const curForTheme = savedBookmarks.filter((bm) => (bm.theme ?? 0) === selected);
      const name = ($('waypoint')?.textContent || '自定机位').split('·').pop().trim().slice(0, 6) || `机位 ${curForTheme.length + 1}`;
      if (curForTheme.length >= 4) {
        const firstIdx = savedBookmarks.findIndex((bm) => (bm.theme ?? 0) === selected);
        if (firstIdx >= 0) savedBookmarks.splice(firstIdx, 1);
      }
      savedBookmarks.push({ theme: selected, name, ...pose, mood: currentAtmo.mood });
      savePrefs();
      renderBookmarksUI();
      showPoeticToast('机位书签已存', `「${name}」已收入图录`, '随时可在构图对照面板一键飞回此视角。', false, 3800);
    };
  }

  function renderPassportDialog() {
    const figs = (landscape?.getFiguresInfo?.() || []).map((f) => f.label);
    const trs = (landscape?.getTreasuresInfo?.() || []).map((t) => ({ id: t.id, name: t.name }));
    const stops = (landscape?.getBoatStops?.() || []).map((s) => s.name);
    $('passportTitle').textContent = WORKS[selected].title + ' · 卧游印谱';
    $('passportProgressText').textContent = stampProgress();
    const secEl = $('passportSections');
    if (!secEl) return;
    const mkSec = (title, items) => {
      const div = document.createElement('div');
      div.className = 'pass-sec';
      const h = document.createElement('h4');
      h.textContent = title;
      const row = document.createElement('div');
      row.className = 'pass-stamps';
      items.forEach(({ label, done }) => {
        const sp = document.createElement('span');
        sp.className = 'pass-stamp' + (done ? ' done' : '');
        sp.textContent = (done ? '印 · ' : '未访 · ') + label;
        row.appendChild(sp);
      });
      div.append(h, row);
      return div;
    };
    secEl.replaceChildren(
      ...(selected === 0 ? [mkSec('高士结缘', figs.map(l => ({ label:l, done:visitedFigures.has(l) })))] : []),
      mkSec('原画寻珍', trs.map(t => ({ label:t.name, done:visitedTreasures.has(t.id) }))),
      mkSec('泛舟行迹', stops.map(s => ({ label:s, done:visitedBoatStops.has(s) })))
    );
  }
  function exportPassportPng() {
    const c = document.createElement('canvas');
    c.width = 960; c.height = 640;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f1ebda';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = '#243d34'; ctx.lineWidth = 2; ctx.strokeRect(18, 18, c.width - 36, c.height - 36);
    ctx.strokeStyle = '#b9a882'; ctx.lineWidth = 1; ctx.strokeRect(26, 26, c.width - 52, c.height - 52);
    ctx.fillStyle = '#243d34'; ctx.font = 'bold 28px "Songti SC","SimSun",serif';
    ctx.fillText(`《${WORKS[selected].title}》卧 游 印 谱`, 52, 78);
    ctx.fillStyle = '#944432'; ctx.font = '15px "Songti SC","SimSun",serif';
    ctx.fillText(`${stampProgress()}  ·  ${new Date().toLocaleDateString('zh-CN')}`, 52, 110);
    const groups = [
      ['六位高士结缘', (landscape?.getFiguresInfo?.() || []).map((f) => [f.label, visitedFigures.has(f.label)])],
      ['五处原画寻珍', (landscape?.getTreasuresInfo?.() || []).map((t) => [t.name, visitedTreasures.has(t.id)])],
      ['泛舟行迹', landscape.getBoatStops().map(s => [s.name, visitedBoatStops.has(s.name)])]
    ].slice(selected === 0 ? 0 : 1);
    let y = 165;
    groups.forEach(([title, arr]) => {
      ctx.fillStyle = '#3c4a42'; ctx.font = 'bold 17px "Songti SC","SimSun",serif';
      ctx.fillText(title, 52, y);
      let x = 52; y += 22;
      arr.forEach(([lbl, done]) => {
        ctx.fillStyle = done ? '#a13d30' : '#d8d0bc';
        ctx.fillRect(x, y, 136, 44);
        ctx.strokeStyle = done ? '#f6ebd5' : '#9c9580';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(x + 3, y + 3, 130, 38);
        ctx.fillStyle = done ? '#fff5e4' : '#6c6859';
        ctx.font = '14px "Songti SC","SimSun",serif';
        ctx.fillText(lbl, x + 12, y + 27);
        x += 146;
      });
      y += 96;
    });
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `山河游观-${WORKS[selected].title}卧游印谱-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  if ($('passportBtn') && $('passportDialog')) {
    $('passportBtn').onclick = () => {
      closeToolsMenu();
      renderPassportDialog();
      $('passportDialog').showModal();
    };
    if ($('passportClose')) $('passportClose').onclick = () => $('passportDialog').close();
    if ($('exportPassportBtn')) $('exportPassportBtn').onclick = exportPassportPng;
    $('passportDialog').addEventListener('click', (e) => { if (e.target === $('passportDialog')) $('passportDialog').close(); });
  }

  /* M1: Compact topbar "雅具" dropdown */
  function closeToolsMenu() {
    if ($('toolsDropMenu')) $('toolsDropMenu').hidden = true;
    if ($('toolsDropBtn')) $('toolsDropBtn').setAttribute('aria-expanded', 'false');
  }
  if ($('toolsDropBtn') && $('toolsDropMenu')) {
    $('toolsDropBtn').onclick = (e) => {
      e.stopPropagation();
      /* #8: Clicking the flashing topbar countdown button stops recording immediately! */
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        stopCanvasRecording();
        return;
      }
      const open = $('toolsDropMenu').hidden;
      $('toolsDropMenu').hidden = !open;
      $('toolsDropBtn').setAttribute('aria-expanded', String(open));
    };
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.tools-drop')) closeToolsMenu();
    });
  }
  if ($('shortcutsBtn') && $('shortcutsDialog')) {
    $('shortcutsBtn').onclick = () => { closeToolsMenu(); $('shortcutsDialog').showModal(); };
    if ($('shortcutsClose')) $('shortcutsClose').onclick = () => $('shortcutsDialog').close();
    $('shortcutsDialog').addEventListener('click', (e) => {
      if (e.target === $('shortcutsDialog')) $('shortcutsDialog').close();
    });
  }

  /* H4: Split-Curtain Original Painting Comparator (with viewport-adaptive alignment & Arrow key scrubbing!) */
  let curtainPct = 50;
  function setCurtainPercent(pct) {
    curtainPct = Math.max(5, Math.min(95, pct));
    if ($('curtainClip')) $('curtainClip').style.clipPath = `inset(0 ${(100 - curtainPct).toFixed(2)}% 0 0)`;
    if ($('curtainHandle')) {
      $('curtainHandle').style.left = curtainPct.toFixed(2) + '%';
      $('curtainHandle').setAttribute('aria-valuenow', String(Math.round(curtainPct)));
    }
  }
  if ($('curtainBtn') && $('compareCurtain')) {
    const pan = $('curtainPan');
    function framePainting() {
      const horizontal = landscape.enterCompareView(pan.valueAsNumber / 100);
      $('curtainImg').style.objectPosition = `${pan.value}% ${pan.value}%`;
      $('panLabel').textContent = horizontal ? '左右移卷' : '上下移卷';
    }
    pan.oninput = framePainting;
    $('curtainBtn').onclick = () => {
      closeToolsMenu();
      const opening = $('compareCurtain').hidden;
      if (opening) {
        exitCinemaShowcase();
        exitPhotoFrameMode(true);
        closeFloatingPanels();
        $('compareCurtain').hidden = false;
        $('curtainBtn').classList.add('active');
        $('curtainHandle').focus();
        setCurtainPercent(50);
        const img = $('curtainImg');
        img.src = ['hybrid/qianli/reference.webp', 'hybrid/fuchun/reference.webp', 'art/zaochun.webp'][selected];
        img.alt = $('curtainTitle').textContent = ['《千里江山图》局部', '《富春山居图》中段', '《早春图》局部'][selected];
        pan.value = 50;
        framePainting();
      } else {
        closeCompareCurtain();
      }
    };
    window.addEventListener('resize', () => { if (!$('compareCurtain').hidden) framePainting(); });
    pan.onkeydown = e => { if (e.key === 'Escape') closeCompareCurtain(); };
    if ($('exitCurtainBtn')) $('exitCurtainBtn').onclick = closeCompareCurtain;
    let draggingCurtain = false;
    const moveCurtain = (clientX) => {
      const r = $('compareCurtain').getBoundingClientRect();
      if (r.width > 0) setCurtainPercent(((clientX - r.left) / r.width) * 100);
    };
    $('compareCurtain').addEventListener('pointerdown', (e) => {
      if (e.target.closest('.curtain-bar')) return;
      draggingCurtain = true;
      $('compareCurtain').setPointerCapture(e.pointerId);
      moveCurtain(e.clientX);
    });
    $('compareCurtain').addEventListener('pointermove', (e) => {
      if (draggingCurtain) moveCurtain(e.clientX);
    });
    $('compareCurtain').addEventListener('pointerup', () => { draggingCurtain = false; });
    $('compareCurtain').addEventListener('pointercancel', () => { draggingCurtain = false; });
  }

  /* I1/I2/F1/F3/L3: Audio Mixer & Quality Settings Popover (persisted to localStorage) */
  if ($('settingsBtn') && $('settingsPanel')) {
    $('settingsBtn').onclick = () => {
      closeToolsMenu();
      const show = $('settingsPanel').hidden;
      if (show) closeFloatingPanels('settingsPanel');
      $('settingsPanel').hidden = !show;
      $('settingsBtn').classList.toggle('active', show);
    };
    if ($('settingsClose')) {
      $('settingsClose').onclick = () => {
        $('settingsPanel').hidden = true;
        $('settingsBtn').classList.remove('active');
      };
    }
    $('qualityBtns')?.querySelectorAll('button').forEach((b) => {
      b.onclick = () => {
        const q = landscape?.setQuality?.(b.dataset.q);
        $('qualityBtns').querySelectorAll('button').forEach((x) => x.classList.toggle('active', x.dataset.q === q));
        planarReflOn = q !== 'eco';
        if ($('reflToggleBtn')) {
          $('reflToggleBtn').classList.toggle('active', planarReflOn);
          $('reflToggleBtn').textContent = planarReflOn ? '水面倒影：开' : '水面倒影：关';
        }
        savePrefs({ quality: q });
      };
    });
    if ($('bgmToggleBtn')) {
      $('bgmToggleBtn').onclick = async () => {
        const next = !spatialAudio.isBgmEnabled?.();
        if (next) await ensureAudioForInteraction(true);
        spatialAudio.setBgmEnabled?.(next);
        $('bgmToggleBtn').classList.toggle('active', next);
        $('bgmToggleBtn').textContent = next ? '古琴洞箫：开' : '古琴洞箫：关';
        savePrefs({ bgm: next });
      };
    }
    if ($('reflToggleBtn')) {
      $('reflToggleBtn').onclick = () => {
        planarReflOn = !planarReflOn;
        landscape?.setPlanarReflection?.(planarReflOn);
        $('reflToggleBtn').classList.toggle('active', planarReflOn);
        $('reflToggleBtn').textContent = planarReflOn ? '水面倒影：开' : '水面倒影：关';
        savePrefs();
      };
    }
    if ($('bloomToggleBtn')) {
      $('bloomToggleBtn').onclick = () => {
        bloomOn = !bloomOn;
        landscape?.setBloom?.(bloomOn);
        stage.classList.toggle('bloom-on', bloomOn);
        stage.classList.toggle('bloom-off', !bloomOn);
        $('bloomToggleBtn').classList.toggle('active', bloomOn);
        $('bloomToggleBtn').textContent = bloomOn ? '柔光暗角：开' : '柔光暗角：关';
        savePrefs();
      };
    }
    if ($('volAmbSlider')) $('volAmbSlider').oninput = (e) => { const v = Number(e.target.value) / 100; spatialAudio.setMixVolumes?.({ amb: v }); savePrefs({ volAmb: v }); };
    if ($('volVoiceSlider')) $('volVoiceSlider').oninput = (e) => { const v = Number(e.target.value) / 100; spatialAudio.setMixVolumes?.({ voice: v }); savePrefs({ volVoice: v }); };
    if ($('volMusicSlider')) $('volMusicSlider').oninput = (e) => { const v = Number(e.target.value) / 100; spatialAudio.setMixVolumes?.({ music: v }); savePrefs({ volMusic: v }); };
    if ($('sensSlider')) $('sensSlider').oninput = (e) => { const v = Number(e.target.value) / 100; landscape?.setLookSensitivity?.(v); savePrefs({ sens: v }); };
    if ($('resetQuestBtn')) {
      $('resetQuestBtn').onclick = () => {
        visitedFigures.clear();
        visitedTreasures.clear();
        visitedBoatStops.clear();
        savePrefs();
        renderFigureQuestUI();
        renderTreasureQuestUI();
        showPoeticToast('寻访记录已重置', '重整行囊，再入青绿', '六位高士、五处笔墨寻珍与六站航程印记均已清空。', false, 4000);
      };
    }
  }

  /* J2 + L2: 12-Second Audible Clean WebM Short-Video Recorder (Canvas Video + SpatialAudio Master Mix!) */
  function stopCanvasRecording() {
    clearInterval(recordTimer);
    recordTimer = null;
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      try { mediaRecorder.stop(); } catch {}
    }
    if ($('recordBtn')) {
      $('recordBtn').classList.remove('recording');
      $('recordBtn').textContent = '录制游江视频 (12s)';
    }
    if ($('toolsDropBtn')) {
      $('toolsDropBtn').classList.remove('recording');
      $('toolsDropBtn').textContent = '雅具 ▾';
    }
  }
  if ($('recordBtn')) {
    $('recordBtn').onclick = async () => {
      closeToolsMenu();
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        stopCanvasRecording();
        return;
      }
      const cvs = landscape?.getCanvas?.() || $('land');
      if (!cvs || typeof cvs.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
        showPoeticToast('录影提示', '当前浏览器不支持画布录影', '请使用新版 Edge 或 Chrome 浏览器体验 WebM 游江录影。', false, 5000);
        return;
      }
      /* #8: Ensure SpatialAudio is awake before capturing stream so exported WebM includes live audio */
      await ensureAudioForInteraction();
      const vidStream = cvs.captureStream(30);
      const audStream = spatialAudio.getAudioStream?.();
      const tracks = [...vidStream.getVideoTracks()];
      const hasAudio = Boolean(audStream && audStream.getAudioTracks().length);
      if (hasAudio) tracks.push(...audStream.getAudioTracks());
      const mixedStream = new MediaStream(tracks);
      const mime = hasAudio && MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
      const chunks = [];
      mediaRecorder = new MediaRecorder(mixedStream, { mimeType: mime, videoBitsPerSecond: 4500000 });
      mediaRecorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
      mediaRecorder.onstop = () => {
        vidStream.getTracks().forEach((tr) => tr.stop());
        if (!chunks.length) return;
        const blob = new Blob(chunks, { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `山河游观-千里江山游影-${Date.now()}.webm`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        showPoeticToast('游江录影完成', '一卷流光已收入囊中', (hasAudio ? '有声' : '无声') + '高清无界面画境短视频（WebM）已自动下载。', false, 5000);
      };
      mediaRecorder.start();
      recordCountdown = 12;
      $('recordBtn').classList.add('recording');
      $('recordBtn').textContent = `停止录影 (${recordCountdown}s)`;
      if ($('toolsDropBtn')) {
        $('toolsDropBtn').classList.add('recording');
        $('toolsDropBtn').textContent = `录影 ${recordCountdown}s`;
      }
      recordTimer = setInterval(() => {
        recordCountdown--;
        if (recordCountdown <= 0) stopCanvasRecording();
        else {
          if ($('recordBtn')) $('recordBtn').textContent = `停止录影 (${recordCountdown}s)`;
          if ($('toolsDropBtn')) $('toolsDropBtn').textContent = `录影 ${recordCountdown}s`;
        }
      }, 1000);
    };
  }

  /* ================= OFFLINE 2D->3D RECONSTRUCTION WORKSHOP ================= */
  function runOfflineReconstruction(img, title) {
    const result = window.reconstructLandscapeFromImage(img, title);
    customRecon = { ...result, title };
    $('reconOrig').src = result.analysis.original;
    $('reconSem').src = result.analysis.semantic;
    $('reconDepth').src = result.analysis.depth;
    const br = result.stats.blankRatio <= 1 ? (result.stats.blankRatio * 100).toFixed(1) : result.stats.blankRatio;
    $('reconStats').innerHTML =
      `<strong>${title}</strong> · 网格 ${result.stats.gridSize} · 留白占比 ${br}% · 自动提取山峰/景标 ${result.stats.peakCount} 处<br>` +
      `构图判断：<strong>${result.stats.dominantSanYuan}</strong> — ${result.stats.note}`;
    $('reconResult').hidden = false;
  }

  $('workshopBtn').onclick = () => workshop.showModal();
  $('workshopClose').onclick = () => workshop.close();
  workshop.addEventListener('click', (e) => {
    if (e.target === workshop) workshop.close();
  });

  $('paintUpload').onchange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const cleanName = file.name.replace(/\.[^.]+$/, '');
        runOfflineReconstruction(img, cleanName);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  document.querySelectorAll('.sample-btn').forEach((btn) => {
    btn.onclick = () => {
      const idx = Number(btn.dataset.sample);
      const w = WORKS[idx];
      const img = new Image();
      img.onload = () => runOfflineReconstruction(img, w.title + '（离线算法实测）');
      img.src = artPath(w);
    };
  });

  $('applyReconBtn').onclick = () => {
    if (!customRecon || !reliefAtlas) return;
    activeCustom = true;
    workshop.close();
    reliefAtlas.loadCustom(customRecon.meta, customRecon.guide, customRecon.zones, customRecon.sightline);
    $('customLabel').textContent = '自选重构 · ' + customRecon.title;
    $('customBanner').hidden = false;
    $('sanyuanBadge').textContent = customRecon.stats.dominantSanYuan;
    $('title').textContent = customRecon.title.replace(/（.*）/, '');
    $('author').textContent = '离线二维转三维构图重构 · ' + customRecon.stats.gridSize;
    $('poem').textContent = customRecon.stats.note;
    $('enter').hidden = true;
    $('original').hidden = true;
    setAtlasMode('painted');
  };

  $('openAnalysisBtn').onclick = () => workshop.showModal();
  $('exitCustomBtn').onclick = () => selectPainting(selected);

  /* ================= BASIC NAVIGATION BUTTONS & TOUCH ================= */
  $('enter').onclick = () => enterWorld();
  $('leaveBtn').onclick = leaveScene;
  if ($('walkBtn')) {
    $('walkBtn').onclick = () => {
      setActiveSanYuanUI(null);
      landscape?.toggleWalk?.();
      if (landscape?.isWalking?.()) {
        spatialAudio.playGuqin('serene');
        const spotHints = [
          '已踏上跨江长桥西段木栈：正前方即是桥上高士与重檐桥亭，走近按 E 攀谈赏画；向西步下桥头即可赴桥北柳汀登舟环游内江。',
          '已落脚临水草堂沙洲：WASD 漫步水墨坡岸、Space 轻功跃丘、涉水可激起涟漪，靠近渔舟可按 E 泛舟富春江。',
          '已落脚早春溪岸木桥：WASD 循涧登高、Space 轻功跃岩、点松木可惊起松风，靠近溪舟可按 E 登舟听瀑。'
        ];
        showPoeticToast(
          WORKS[selected].title + ' · 身临其境步行漫游',
          '踏桥听碧水，举步入青峰',
          spotHints[selected] || spotHints[0],
          false,
          7000
        );
      }
      $('land').focus();
    };
  }
  if ($('boatBtn')) {
    $('boatBtn').onclick = () => {
      setActiveSanYuanUI(null);
      renderBoatStopsBar();
      landscape?.toggleBoat?.();
      $('land').focus();
    };
  }
  if ($('boatPauseBtn')) {
    $('boatPauseBtn').onclick = () => {
      landscape?.toggleBoatPause?.();
      $('land').focus();
    };
  }
  if ($('boatCamBtn')) {
    $('boatCamBtn').onclick = () => {
      landscape?.toggleBoatCamera?.();
      $('land').focus();
    };
  }
  if ($('boatResetLookBtn')) {
    $('boatResetLookBtn').onclick = () => {
      landscape?.resetBoatLook?.();
      $('land').focus();
    };
  }
  if ($('jumpBtn')) {
    $('jumpBtn').onclick = () => {
      landscape?.triggerJump?.();
      $('land').focus();
    };
  }
  $('sailBtn').onclick = () => {
    setActiveSanYuanUI(null);
    landscape?.toggle();
    $('land').focus();
  };
  $('freeBtn').onclick = () => {
    setActiveSanYuanUI(null);
    landscape?.free();
    $('land').focus();
  };
  $('explodeBtn').onclick = () => {
    const next = !landscape?.isExploded?.();
    landscape?.setExploded?.(next);
    $('explodeBtn').classList.toggle('active', next);
    setActiveSanYuanUI(null);
    spatialAudio.playGuqin('bright');
    if (next) {
      showPoeticToast(
        WORKS[selected].title + ' · 白描线框与三远解构',
        '白描立骨见山势\n三远游线贯古今',
        '实时切换至三维雕塑白描线框与等高地形视域，高亮三远空间游观视脉与每处建筑、山峰的立体拓扑结构。',
        true
      );
    }
  };
  $('routePosition').oninput = (e) => {
    const p = Number(e.target.value) / 1000;
    if (worldState?.mode === 'boat') landscape?.seekBoat?.(p);
    else landscape?.seek(p);
  };
  $('compareBtn').onclick = () => $('original').click();

  const pad = $('pad');
  function updateStick(e) {
    const r = pad.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) / (r.width * 0.4);
    const y = (e.clientY - r.top - r.height / 2) / (r.height * 0.4);
    const n = Math.max(1, Math.hypot(x, y));
    landscape?.joystick(x / n, y / n);
    pad.firstElementChild.style.transform = `translate(${(x / n) * 18}px,${(y / n) * 18}px)`;
  }
  pad.onpointerdown = (e) => { pad.setPointerCapture(e.pointerId); updateStick(e); };
  pad.onpointermove = (e) => { if (pad.hasPointerCapture(e.pointerId)) updateStick(e); };
  pad.onpointerup = pad.onpointercancel = () => {
    landscape?.joystick(0, 0);
    pad.firstElementChild.style.transform = '';
  };

  for (const [id, dir] of [['upHill', 1], ['downHill', -1]]) {
    const btn = $(id);
    btn.onpointerdown = (e) => { btn.setPointerCapture(e.pointerId); landscape?.climb(dir); };
    btn.onpointerup = btn.onpointercancel = () => landscape?.climb(0);
  }

  /* #5: Capture-phase listener for Guqin Z/X/C/V/B so keys NEVER leak into boat camera (C) or walk/boat toggles (V/B)! */
  window.addEventListener('keydown', (e) => {
    if (!stage.classList.contains('inside')) return;
    if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if ($('guqinBar') && !$('guqinBar').hidden && !document.querySelector('dialog[open]')) {
      const qIdx = ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB'].indexOf(e.code);
      if (qIdx >= 0) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!e.repeat) pluckGuqinKey(qIdx);
      }
    }
  }, true);

  window.addEventListener('keydown', (e) => {
    if (!stage.classList.contains('inside')) return;
    if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.code === 'KeyV' && !e.repeat && !document.querySelector('dialog[open]')) {
      closeCompareCurtain();
      exitPhotoFrameMode(true);
      exitCinemaShowcase();
      $('walkBtn')?.click();
      return;
    }
    if (e.code === 'KeyB' && !e.repeat && !document.querySelector('dialog[open]')) {
      closeCompareCurtain();
      exitPhotoFrameMode(true);
      exitCinemaShowcase();
      $('boatBtn')?.click();
      return;
    }
    if (e.code === 'KeyH' && !e.repeat && !document.querySelector('dialog[open]')) {
      if ($('photoFrameOverlay') && !$('photoFrameOverlay').hidden) {
        exitPhotoFrameMode(true);
        return;
      }
      if (cinemaUiActive) {
        exitCinemaShowcase();
        return;
      }
      closeToolsMenu();
      setCleanHud(!stage.classList.contains('hud-clean'));
      return;
    }
    if (e.code === 'Tab' && !e.repeat && !document.querySelector('dialog[open]')) {
      e.preventDefault();
      setPinsVisible(!pinsVisible);
      return;
    }
    if (e.code === 'KeyL' && !e.repeat && !document.querySelector('dialog[open]') && selected === 0) {
      $('riverLanternBtn')?.click();
      return;
    }
    if (e.code === 'KeyK' && !e.repeat && !document.querySelector('dialog[open]') && selected === 0) {
      $('feedKoiBtn')?.click();
      return;
    }
    if (e.key === '/' && !e.repeat && !document.querySelector('dialog[open]')) {
      e.preventDefault();
      if ($('mmPop')) {
        $('mmPop').hidden = false;
        $('mmToggleBtn')?.setAttribute('aria-expanded', 'true');
        $('mmInput')?.focus();
      }
      return;
    }
    if ((e.key === '?' || (e.code === 'Slash' && e.shiftKey)) && !e.repeat) {
      const dlg = $('shortcutsDialog');
      if (dlg) {
        e.preventDefault();
        if (dlg.open) dlg.close(); else dlg.showModal();
      }
      return;
    }
    if ($('compareCurtain') && !$('compareCurtain').hidden && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
      e.preventDefault();
      setCurtainPercent(curtainPct + (e.code === 'ArrowLeft' ? -4 : 4));
      return;
    }
    if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
      if (document.pointerLockElement) return;
      if ($('photoFrameOverlay') && !$('photoFrameOverlay').hidden) exitPhotoFrameMode(true);
      else if (cinemaUiActive || landscape?.isCinemaMode?.()) exitCinemaShowcase();
      else if ($('toolsDropMenu') && !$('toolsDropMenu').hidden) closeToolsMenu();
      else if ($('compareCurtain') && !$('compareCurtain').hidden) closeCompareCurtain();
      else if ($('mmPop') && !$('mmPop').hidden) { $('mmPop').hidden = true; $('mmToggleBtn')?.setAttribute('aria-expanded', 'false'); }
      else if ($('storyBar') && !$('storyBar').hidden) { $('storyBar').hidden = true; $('storyGuideBtn')?.classList.remove('active'); }
      else if ($('guqinBar') && !$('guqinBar').hidden) { $('guqinBar').hidden = true; $('guqinBarBtn')?.classList.remove('active'); }
      else if (stage.classList.contains('hud-clean')) setCleanHud(false);
      else if ($('settingsPanel') && !$('settingsPanel').hidden) { $('settingsPanel').hidden = true; $('settingsBtn')?.classList.remove('active'); }
      else if (!$('mapPanel').hidden) $('mapPanel').hidden = true;
      else if (!$('atmoPanel').hidden) { $('atmoPanel').hidden = true; $('atmoToggleBtn').classList.remove('active'); }
      else leaveScene();
    }
  });
  window.__landscape = landscape;
})();
