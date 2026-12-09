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
      onWalkEvent: playWalkCue,
      onBoatEvent: (type, info = {}) => {
        if (type === 'stroke') {
          spatialAudio.playOarStroke?.();
        } else if (type === 'board') {
          ensureAudioForInteraction().then((ok) => {
            if (ok) {
              spatialAudio.playSplash?.(0.72);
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
          const vKey = selected === 0 ? BOAT_STOP_VOICES[info.stopName] : null;
          if (vKey) speakVoiceIfOn(vKey);
          showPoeticToast(
            (info.boatName || '游览画舫') + ' · ' + (info.stopName || '水路胜境'),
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
          spatialAudio.playSplash?.(0.45);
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
        } else if (kind === 'figure') {
          const lbl = info.label || '画中高士';
          const dlg = FIGURE_DIALOGUES[lbl];
          if (dlg && dlg.lines.length) {
            const turn = figureTalkIdx[lbl] || 0;
            const entry = dlg.lines[turn % dlg.lines.length];
            figureTalkIdx[lbl] = (turn + 1) % dlg.lines.length;
            ensureAudioForInteraction().then((ok) => {
              if (ok) {
                spatialAudio.playFigureCue?.(dlg.cue || 'staff');
                if (ttsEnabled) spatialAudio.playVoice?.(entry.voiceKey);
              }
            });
            showPoeticToast(lbl + ' · 画中闲谈', entry.headline, entry.text, false, 16000);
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
    enterWorld(activeSite);
  };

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
      el.classList.add('fading');
      setTimeout(() => {
        if (el.classList.contains('fading')) {
          el.hidden = true;
          el.classList.remove('fading');
        }
      }, 420);
    }, ms);
  }

  function showPoeticToast(tag, poem, note, speakIt = true, autoHideMs = 0) {
    clearTimeout(toastTimer);
    toastAutoMs = autoHideMs;
    const el = $('poemToast');
    el.classList.remove('fading');
    $('toastTag').textContent = tag || WORKS[selected].title;
    $('toastPoem').textContent = poem || '';
    $('toastNote').textContent = note || '';
    if (poem) {
      lastPoemLines = poem.split(/\n|，|。/).map((s) => s.trim()).filter(Boolean).slice(0, 4);
    }
    el.hidden = false;
    if (speakIt && ttsEnabled) {
      poetryEngine.speak((poem ? poem + '。' : '') + (note || ''));
    }
    if (autoHideMs > 0) scheduleToastHide(autoHideMs);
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

  function applyAtmosphere(patch) {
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
          b.onclick = () => openSite(i);
          b.hidden = true;
          return b;
        })
      );
      $('mapList').replaceChildren(
        ...sites.map((s, i) => {
          const b = document.createElement('button');
          b.textContent = s.name;
          b.onclick = () => {
            landscape.inspect(i);
            setActiveSanYuanUI(null);
            spatialAudio.playGuqin('serene');
            showPoeticToast(s.name + ' · ' + s.sanyuan, '', s.text, false);
          };
          return b;
        })
      );

      renderQuickChips();
      currentAtmo = { ...WORKS[selected].defaultAtmosphere };
      currentEnv = { flowSpeed: 1.0, windStrength: 1.0, lanternOverride: null };
      syncAtmosphereUI();
      syncEnvUI();
      landscape.enter();
      landscape.setAtmosphere?.(currentAtmo);
      landscape.setEnvironment?.(currentEnv);
      ensureAudioForInteraction().then((ok) => {
        if (ok) {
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

  function leaveScene() {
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
    const guide = mode === 'guide';
    const sites = FIELD_GUIDES[selected].sites;

    if (mode === 'boat') {
      const bs = state.boatState || {};
      const stateTxt = bs.running === false ? '泊舟小憩' : (bs.stopName || '水路巡游');
      $('waypoint').textContent = (bs.name || '游览画舫') + ' · ' + stateTxt;
    } else if (mode === 'walk') {
      const ws = state.walkState || {};
      const surfName = ws.surface === 'pier' ? '步入柳岸渡口' : ws.surface === 'bridge' ? '踏桥廊行' : ws.surface === 'water' ? '涉浅水汀' : '登临青峰';
      $('waypoint').textContent = ws.grounded === false ? '轻功跃起 · 身临其境' : '身临其境 · ' + surfName;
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
      $('walkBtn').textContent = mode === 'walk' ? '退出步行' : '步行漫游';
    }
    if ($('boatBtn')) {
      $('boatBtn').classList.toggle('active', mode === 'boat');
      $('boatBtn').textContent = mode === 'boat' ? '弃舟登岸' : '画舫游船';
    }
    if ($('boatPauseBtn')) {
      $('boatPauseBtn').hidden = mode !== 'boat';
      const cruising = state.boatState?.running !== false;
      $('boatPauseBtn').classList.toggle('active', mode === 'boat' && !cruising);
      $('boatPauseBtn').textContent = cruising ? '泊舟停歇' : '启航续游';
    }
    if ($('jumpBtn')) $('jumpBtn').hidden = mode !== 'walk';
    $('freeBtn').hidden = mode === 'free';
    $('explodeBtn').classList.toggle('active', !!state.exploded);
    $('routeBar').hidden = !(guide || mode === 'boat');
    if ($('routeBarLabel')) {
      $('routeBarLabel').textContent = mode === 'boat' ? '画舫航程' : '游线进度';
    }
    $('navhint').textContent =
      mode === 'boat'
        ? '专属游船正沿特定水路巡游 · 拖动360°赏景 · Space 泊舟/启航 · W/S 调速 · B 登岸'
        : mode === 'walk'
          ? 'WASD 漫步 · Shift 缓跑 · Space 跳跃/轻功 · 拖动环顾（F 锁视角）· 近画舫按 E 登船'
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
    [...$('worldpins').children].forEach((b, i) => {
      const p = state.pins && state.pins[i];
      const ok =
        p &&
        p[0] > 0.08 && p[0] < 0.88 &&
        p[1] > 0.16 && p[1] < 0.72 &&
        p[2] < 50 &&
        !shown.some((q) => Math.abs(q[0] - p[0]) * innerWidth < 94 && Math.abs(q[1] - p[1]) * innerHeight < 36);
      b.hidden = !ok;
      if (ok) {
        shown.push(p);
        b.style.left = p[0] * 100 + '%';
        b.style.top = p[1] * 100 + '%';
      }
    });

    spatialAudio.update(state, currentAtmo);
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
    panel.hidden = !panel.hidden;
    $('atmoToggleBtn').classList.toggle('active', !panel.hidden);
  };
  $('atmoClose').onclick = () => {
    $('atmoPanel').hidden = true;
    $('atmoToggleBtn').classList.remove('active');
  };

  $('moodBtns').querySelectorAll('button').forEach((b) => {
    b.onclick = () => {
      applyAtmosphere({ mood: b.dataset.mood });
      spatialAudio.playGuqin(b.dataset.mood === 'night' ? 'serene' : 'bright');
    };
  });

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
  if ($('worldInteractPin')) {
    $('worldInteractPin').onclick = () => {
      const bp = worldState?.boatPrompt;
      if (bp?.state === 'ready') {
        if (bp.kind === 'figure') {
          landscape?.greetFigure?.(bp.figureIndex ?? 0);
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
      if (p.kind === 'boat') {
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
    $('mapPanel').hidden = !$('mapPanel').hidden;
    if (!$('mapPanel').hidden) paintMinimap();
  };
  $('mapClose').onclick = () => { $('mapPanel').hidden = true; };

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
      renderQuickChips();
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

  /* ================= POSTCARD EXPORT ================= */
  $('photoBtn').onclick = () => {
    if (!landscape) return;
    landscape.capture((sourceCanvas) => {
      const w = WORKS[selected];
      const composed = poetryEngine.composeForView(selected, worldState?.site ?? -1, currentSanYuan, currentAtmo);
      const poemLines = lastPoemLines.length
        ? lastPoemLines
        : composed.couplet.split(/\n|，|。/).map((s) => s.trim()).filter(Boolean);

      const res = postcardRenderer.render(sourceCanvas, {
        title: w.title,
        author: w.author,
        era: w.era,
        spotName: $('waypoint').textContent,
        sanyuanLabel: currentSanYuan ? SANYUAN_LABELS[currentSanYuan] : w.dominantSanYuan.split('·')[0].trim(),
        moodLabel: MOOD_LABELS[currentAtmo.mood] || '晴昼',
        weatherLabel: WEATHER_LABELS[currentAtmo.weather] || '晴朗',
        poemLines
      });
      $('postImage').src = res.dataUrl;
      $('savePhoto').href = res.dataUrl;
      $('savePhoto').download = res.filename;
      postcard.showModal();
    });
  };
  $('closePhoto').onclick = () => postcard.close();
  $('closePhotoTop').onclick = () => postcard.close();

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
          '已落脚长桥西侧柳岸：向右即可踏上跨江长桥与桥亭雅士叙诗；向前顺草坡步至桥北柳汀，走近画舫按 E 即可解缆环游内江与烟波卧岛。',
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

  window.addEventListener('keydown', (e) => {
    if (!stage.classList.contains('inside')) return;
    if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.code === 'KeyV' && !e.repeat && !document.querySelector('dialog[open]')) {
      $('walkBtn')?.click();
      return;
    }
    if (e.code === 'KeyB' && !e.repeat && !document.querySelector('dialog[open]')) {
      $('boatBtn')?.click();
      return;
    }
    if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
      if (document.pointerLockElement) return;
      if (!$('mapPanel').hidden) $('mapPanel').hidden = true;
      else if (!$('atmoPanel').hidden) { $('atmoPanel').hidden = true; $('atmoToggleBtn').classList.remove('active'); }
      else leaveScene();
    }
  });
  window.__landscape = landscape;
})();
