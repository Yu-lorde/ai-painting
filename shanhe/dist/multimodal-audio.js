(function (w) {
  'use strict';

  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const num = (x, fallback) =>
    x != null && x !== '' && Number.isFinite(Number(x)) ? Number(x) : fallback;
  const str = x => typeof x === 'string' ? x : '';
  const firstString = (...xs) => xs.find(x => typeof x === 'string' && x.trim()) || '';

  const traditional = {
    圖: '图', 遠: '远', 橋: '桥', 島: '岛', 樹: '树', 雲: '云', 霧: '雾',
    畫: '画', 觀: '观', 遊: '游', 導: '导', 覽: '览', 體: '体', 視: '视',
    點: '点', 計: '计', 當: '当', 綠: '绿', 礬: '矾', 皴: '皴', 巖: '岩',
    黃: '黄', 貓: '猫', 熙: '熙', 鄉: '乡', 聲: '声', 聽: '听', 風: '风',
    飛: '飞', 開: '开', 間: '间', 獨: '独', 釣: '钓', 對: '对', 葉: '叶',
    兩: '两', 曉: '晓', 處: '处', 後: '后', 來: '来', 識: '识', 誰: '谁',
    麼: '么', 這: '这', 換: '换', 張: '张', 機: '机', 濃: '浓', 輕: '轻',
    說: '说', 講: '讲', 陰: '阴', 溪: '溪', 燈: '灯', 邊: '边', 萬: '万',
    鄴: '邺', 懷: '怀', 劉: '刘', 蘇: '苏', 軾: '轼', 維: '维', 題: '题',
    龜: '龟', 瀉: '泻', 靜: '静', 樂: '乐', 聯: '联', 繞: '绕', 應: '应',
    煙: '烟', 濕: '湿', 無: '无', 懸: '悬', 頂: '顶', 岸: '岸', 臺: '台',
    長: '长', 門: '门', 營: '营', 蟬: '蝉', 潛: '潜', 殘: '残', 轉: '转',
    燒: '烧', 盡: '尽', 時: '时', 層: '层', 勢: '势', 還: '还', 裏: '里',
    裡: '里', 國: '国', 線: '线', 遼: '辽', 關: '关', 切: '切'
  };
  function fold(x) {
    return str(x).normalize('NFKC').toLowerCase().replace(/[\u3400-\u9fff]/g, c => traditional[c] || c).trim();
  }
  function key(x) {
    return fold(x).replace(/[\s\p{P}\p{S}]+/gu, '');
  }

  const perspectiveLabel = { gaoyuan: '高远', shenyuan: '深远', pingyuan: '平远' };
  const moodLabel = { dawn: '破晓', day: '日间', dusk: '薄暮', night: '入夜' };
  const weatherLabel = { clear: '天清', rain: '烟雨', snow: '飞雪', mist: '烟岚', petals: '落英' };
  function perspective(x) {
    const s = fold(x);
    if (/高远|仰观|仰望|仰视|gaoyuan/.test(s)) return 'gaoyuan';
    if (/深远|窥山后|窥深|穿谷|shenyuan/.test(s)) return 'shenyuan';
    if (/平远|平望|平眺|平视|pingyuan/.test(s)) return 'pingyuan';
    return null;
  }
  function airState(a, base) {
    a = a || {};
    base = base || { mood: 'day', mist: 1, weather: 'clear' };
    const weather = a.weather === 'fog' ? 'mist' : a.weather;
    return {
      mood: Object.hasOwn(moodLabel, a.mood) ? a.mood : base.mood,
      mist: clamp(num(a.mist, base.mist), 0, 4),
      weather: Object.hasOwn(weatherLabel, weather) ? weather : base.weather
    };
  }
  function scaleFor(a, sy) {
    if (a.weather === 'snow') return 'winter';
    if (a.weather === 'rain' || a.mood === 'night') return 'serene';
    if (sy === 'gaoyuan' || a.mist >= 1.65) return 'solemn';
    return a.weather === 'clear' && (a.mood === 'day' || a.mood === 'dawn') ? 'bright' : 'serene';
  }

  const site = (name, image, words) => ({ name, image, words: words.split('|') });
  const paintings = [
    {
      title: '千里江山图', aliases: ['千里江山图', '千里江山'], sy: 'gaoyuan',
      sites: [
        site('江上长桥', '长桥卧浪', '跨江长桥|江上长桥|长桥|石桥|木桥|桥亭|桥头|桥'),
        site('石青峰顶', '青峰叠翠', '石青峰顶|石青峰|石青山峰|石青叠峰|青峰|群峰|山峰|山顶|峰'),
        site('烟波卧岛', '孤洲浮碧', '烟波卧岛|卧岛|江心岛|江心洲|洲岛|孤岛|沙洲|小岛|岛'),
        site('山坳庄院', '深谷雅庄', '山坳庄院|山间庄院|山庄|庄院|黛瓦山庄|山谷人家|庭院|庄'),
        site('山脚村落', '烟村傍水', '山脚村落|左岸江村|江村|水村|江岸人家|渔村|村落|村舍|农舍|人家')
      ],
      views: { gaoyuan: '仰看层碧', shenyuan: '一径穿青', pingyuan: '平波送棹' }
    },
    {
      title: '富春山居图', aliases: ['富春山居图', '富春山居', '富春图'], sy: 'pingyuan',
      sites: [
        site('坡脚疏林', '疏柯拂渚', '坡脚疏林|沙汀|岸树|疏林|疏树|古树|树'),
        site('披麻山脊', '缓脊拖青', '披麻山脊|山脊|缓坡|长坡|脊'),
        site('一水留白', '一水涵空', '一水留白|江面留白|江面|水面|留白'),
        site('洲渚山居', '草阁临汀', '洲渚山居|临水草堂|山居草堂|茅屋|茅舍|草庐|草堂|木栈|乌篷'),
        site('远岫叠翠', '远岫横眉', '远岫叠翠|隔岸远岫|远岫|远山|远岸')
      ],
      views: { gaoyuan: '举目苍崖', shenyuan: '溪回谷转', pingyuan: '一痕遥岸' }
    },
    {
      title: '早春图', aliases: ['早春图', '郭熙早春'], sy: 'shenyuan',
      sites: [
        site('溪岸古木', '老树虬枝', '蟹爪枝|蟹爪树|古木|古树|树梢|树'),
        site('曲涧飞瀑', '飞泉穿石', '曲涧|飞瀑|飞泉|瀑布|瀑'),
        site('云腰深壑', '云腰藏径', '山腰云海|云海|云腰|云壑|云深|云'),
        site('鬼面山岩', '怪石盘云', '鬼面石|鬼面岩|巨岩|山岩|岩壁|岩'),
        site('中轴主峰', '主峰拔地', '中轴主峰|主山|主峰|峰顶|山峰|峰')
      ],
      views: { gaoyuan: '危峰直上', shenyuan: '千盘涧路', pingyuan: '隔溪横望' }
    }
  ];
  const chips = [
    ['泛舟游江听暮雨', '两岸青山相对出', '明月松间照', '高远仰观石青峰'],
    ['孤舟蓑笠翁，独钓寒江雪', '泛舟一水留白', '春风又绿江南岸', '访临水草堂'],
    ['空山新雨后，天气晚来秋', '泛舟溪涧听瀑', '云深不知处', '什么是三远法？']
  ];
  function themeNumber(x, fallback = 0) {
    if (x && typeof x === 'object') x = x.index ?? x.id ?? x.title ?? x.name;
    if (x != null && /^[012]$/.test(String(x))) return Number(x);
    const k = key(x);
    const i = paintings.findIndex(p => p.aliases.some(a => k.includes(a)));
    return i < 0 ? fallback : i;
  }

  // Read lazily: also works with later-loaded classic scripts declaring top-level consts.
  function catalog(t) {
    const def = paintings[t];
    let works, guides;
    try { works = typeof WORKS !== 'undefined' ? WORKS : w.WORKS; } catch (_) {}
    try { guides = typeof FIELD_GUIDES !== 'undefined' ? FIELD_GUIDES : w.FIELD_GUIDES; } catch (_) {}
    const work = works?.[t] ?? works?.[def.title] ?? {};
    const title = firstString(work.title, work.name, work.titleCN, str(work), def.title);
    const guide = guides?.[t] ?? guides?.[work.id] ?? guides?.[title] ?? guides?.[def.title] ?? {};
    function list(x) {
      return x?.sites ?? x?.spots ?? x?.stops ?? x?.landmarks ?? x?.points ?? x?.stations ?? x;
    }
    const wl = list(work), gl = list(guide);
    const sites = def.sites.map((fallback, i) => {
      const a = wl?.[i], b = gl?.[i];
      function name(v) {
        return firstString(v?.spotName, v?.siteName, v?.name, v?.title, v?.label,
          v?.shortName, typeof v === 'string' && v.length <= 18 ? v : '');
      }
      const displayed = firstString(name(a), name(b), fallback.name);
      let best = fallback, score = 0;
      const k = key(displayed);
      for (const s of def.sites) {
        for (const word of [s.name, ...s.words]) {
          if (k.includes(word) && word.length > score) { best = s; score = word.length; }
        }
      }
      const aliases = [displayed, name(a), name(b), best.name, ...best.words];
      for (const v of [a, b]) {
        const extra = v?.aliases ?? v?.keywords;
        if (Array.isArray(extra)) aliases.push(...extra.filter(x => typeof x === 'string'));
        else if (typeof extra === 'string') aliases.push(...extra.split(/[|、,，\s]+/));
      }
      return {
        name: displayed,
        image: !score && displayed !== fallback.name && /^[\u3400-\u9fff]{4}$/.test(displayed)
          ? displayed : best.image,
        words: [...new Set(aliases.map(key).filter(Boolean))],
        sy: perspective(a?.sanyuan ?? b?.sanyuan)
      };
    });
    return { title, sites, aliases: [...def.aliases, title, str(work.shortTitle)].map(key).filter(Boolean) };
  }

  // Each record is an attested quotation. The view/atmosphere are curatorial
  // interpretations, not claims that the poet described the particular painting.
  function verse(author, title, lines, imagery, mood, mist, weather, sy, theme, heading, note) {
    return {
      author, title, lines: lines.split('|'), imagery: imagery.split('|'),
      atmosphere: { mood, mist, weather }, sy, theme, heading, note
    };
  }
  const verses = [
    verse('王维', '山居秋暝', '空山新雨后|天气晚来秋', '空山|新雨|晚秋|秋暝', 'dusk', 1.55, 'rain', 'shenyuan', 2, '空山新雨 · 秋暝入岫', '“后”字把雨声留在画外；以薄暮的湿气分隔近林与远壑，正宜循涧探深。'),
    verse('王维', '山居秋暝', '明月松间照|清泉石上流', '明月|松间|清泉|石上', 'night', 1.1, 'clear', 'shenyuan', 0, '松间明月 · 石上清泉', '月光穿过静松，泉声越过山石，一静一动，让夜山有了可听的纵深。'),
    verse('王维', '鹿柴', '返景入深林|复照青苔上', '返景|深林|青苔|斜光', 'dusk', 1.12, 'clear', 'shenyuan', 0, '返景深林 · 苔上微光', '斜阳不照整座山，只落在一小片青苔上；明处越小，越显林深。'),
    verse('王维', '终南山', '白云回望合|青霭入看无', '白云|回望|青霭|终南', 'day', 1.8, 'mist', 'shenyuan', 2, '回望云合 · 入岫青微', '回头看云层合拢，走近却不见边界；岚气随人的位置而变，不是一堵白墙。'),
    verse('王维', '汉江临泛', '江流天地外|山色有无中', '江流|天地外|山色|有无中', 'day', 1.42, 'mist', 'pingyuan', 1, '江流天外 · 澹墨遥岑', '水势向两侧舒展，远山只在有无之间，淡墨与空纸共同写出辽阔。'),
    verse('王维', '山中', '山路元无雨|空翠湿人衣', '空翠|山路|湿衣|元无雨', 'day', 1.48, 'mist', 'shenyuan', 2, '山路无雨 · 空翠沾衣', '山路原本无雨，浓翠却仿佛可以湿衣；这里写的是色与触觉的相通。'),
    verse('李白', '望天门山', '两岸青山相对出|孤帆一片日边来', '两岸|青山|孤帆|天门', 'day', 0.82, 'clear', 'pingyuan', 0, '青山对出 · 日边来帆', '“出”是舟行中才有的动势；两岸并不移动，移动的是观山的眼睛。'),
    verse('李白', '望庐山瀑布', '飞流直下三千尺|疑是银河落九天', '飞流|银河|九天|庐山瀑布', 'day', 1.16, 'clear', 'gaoyuan', 2, '银河垂练 · 仰见飞泉', '从崖下沿白练仰看，瀑声的来处反衬出山势的垂直尺度。'),
    verse('李白', '峨眉山月歌', '峨眉山月半轮秋|影入平羌江水流', '峨眉|半轮|月影|平羌', 'night', 0.95, 'clear', 'pingyuan', 1, '半轮秋月 · 一水平羌', '月在山头，影却随江水流走；一条水路把静景写成行旅。'),
    verse('李白', '独坐敬亭山', '相看两不厌|只有敬亭山', '独坐|相看|敬亭|孤山', 'day', 0.9, 'clear', 'gaoyuan', null, '独坐相看 · 一峰如晤', '诗人不只看山，也设想山在看人；停在峰前比匆匆掠过更合诗意。'),
    verse('李白', '早发白帝城', '朝辞白帝彩云间|千里江陵一日还', '白帝|彩云|江陵|朝辞', 'dawn', 1.08, 'clear', 'pingyuan', 0, '彩云辞峡 · 朝棹轻行', '高处的彩云是启程的标记，江面的行舟才是衡量千里距离的尺度。'),
    verse('柳宗元', '江雪', '孤舟蓑笠翁|独钓寒江雪', '孤舟|蓑笠|独钓|寒江', 'day', 1.45, 'snow', 'pingyuan', 1, '寒江飞雪 · 平远独钓', '一舟一人压住大片空寂；横展的江面越宽，寒江里的独钓者便越清晰。'),
    verse('柳宗元', '渔翁', '烟销日出不见人|欸乃一声山水绿', '烟销|欸乃|日出|山水绿', 'dawn', 1.12, 'clear', 'shenyuan', 1, '烟销日出 · 欸乃山青', '人影尚未出现，摇橹的声音已使整片山水鲜活起来。'),
    verse('苏轼', '饮湖上初晴后雨', '水光潋滟晴方好|山色空蒙雨亦奇', '潋滟|空蒙|湖光|晴雨', 'day', 1.5, 'rain', 'pingyuan', 1, '湖山晴雨 · 水墨空蒙', '晴时从水面看光，雨时从山色看气；这不是两处景物，而是两种观看条件。'),
    verse('苏轼', '题西林壁', '横看成岭侧成峰|远近高低各不同', '横看|侧看|成岭|侧峰', 'day', 0.93, 'clear', 'gaoyuan', 2, '横岭侧峰 · 移步换形', '岭与峰是同一山体在不同位置的形貌，换一个视角也是换一种认识。'),
    verse('苏轼', '六月二十七日望湖楼醉书', '黑云翻墨未遮山|白雨跳珠乱入船', '翻墨|跳珠|黑云|白雨', 'day', 1.68, 'rain', 'pingyuan', 0, '翻墨云低 · 跳珠入棹', '远山上的墨云与船头的雨珠一远一近，把骤雨的到来写成了空间变化。'),
    verse('杜甫', '望岳', '会当凌绝顶|一览众山小', '绝顶|众山|岱宗|登临', 'day', 0.85, 'clear', 'gaoyuan', 2, '凌空绝顶 · 众岭来朝', '诗中的登顶是从山下仰望时生出的想象；山的尺度也成了胸襟的尺度。'),
    verse('杜甫', '旅夜书怀', '星垂平野阔|月涌大江流', '星垂|平野|月涌|大江', 'night', 0.9, 'clear', 'pingyuan', 1, '星垂平野 · 月涌江流', '平野使星空显得低垂，流动的江水又让月影仿佛向上翻涌。'),
    verse('杜甫', '登高', '无边落木萧萧下|不尽长江滚滚来', '落木|萧萧|长江|滚滚', 'day', 1.05, 'clear', 'gaoyuan', 0, '落木江声 · 登临长望', '落木向下，江流自远而来，两种方向的运动交会在登高者眼前。'),
    verse('杜甫', '绝句', '两个黄鹂鸣翠柳|一行白鹭上青天', '黄鹂|翠柳|白鹭|青天', 'day', 0.74, 'clear', 'gaoyuan', 0, '翠柳鸣禽 · 白鹭凌青', '从近柳中的鸟鸣抬头望向高空的鹭行，色彩与声音一同引导目光。'),
    verse('张若虚', '春江花月夜', '春江潮水连海平|海上明月共潮生', '春江|海平|潮生|海月', 'night', 1.06, 'clear', 'pingyuan', 1, '春江潮平 · 海月同生', '平直的水际让江与海相连，“生”字又把月升与潮涨写在同一时刻。'),
    verse('孟浩然', '宿建德江', '野旷天低树|江清月近人', '野旷|低树|建德|月近人', 'night', 0.86, 'clear', 'pingyuan', 1, '野旷低树 · 清江近月', '远天低到树梢，水中月影却贴近行舟；远与近都从舟中人的位置生出。'),
    verse('孟浩然', '过故人庄', '绿树村边合|青山郭外斜', '绿树|村边|故人|郭外', 'day', 0.94, 'clear', 'pingyuan', 1, '绿树环村 · 青山郭外', '近处的树把村庄围合，外侧的山却斜向展开，围与放形成层次。'),
    verse('孟浩然', '望洞庭湖赠张丞相', '气蒸云梦泽|波撼岳阳城', '云梦|气蒸|波撼|岳阳', 'day', 1.58, 'mist', 'pingyuan', 0, '云梦蒸岚 · 湖波撼城', '水汽向上蒸腾，湖波横向撼城；空濛并不一定意味着纤弱。'),
    verse('刘禹锡', '望洞庭', '遥望洞庭山水翠|白银盘里一青螺', '洞庭|银盘|青螺|潭面', 'night', 1.02, 'clear', 'pingyuan', 0, '银盘秋水 · 一点青螺', '远望把君山缩成盘中青螺，山的大小要借整片湖面的尺度才能读出。'),
    verse('范仲淹', '江上渔者', '君看一叶舟|出没风波里', '一叶舟|渔者|出没|风波', 'day', 1.18, 'clear', 'pingyuan', 1, '风波一叶 · 江上渔人', '诗眼不在鱼味而在风波中的小舟；点景人物也可以是全幅的重心。'),
    verse('范仲淹', '苏幕遮·怀旧', '秋色连波|波上寒烟翠', '寒烟|秋色|黄叶|碧云天', 'dusk', 1.48, 'mist', 'pingyuan', 1, '秋波接野 · 寒烟凝翠', '秋色贴水延展，寒烟又从波上升起，词中的一层翠色兼有远近与冷暖。'),
    verse('王安石', '泊船瓜洲', '春风又绿江南岸|明月何时照我还', '江南岸|瓜洲|春风|归舟', 'day', 0.89, 'clear', 'pingyuan', 1, '春风染岸 · 江南望归', '“绿”把春风写成可见的变化；下句明月是对归时的设问，不必把眼前春岸改作黑夜。'),
    verse('贾岛', '寻隐者不遇', '只在此山中|云深不知处', '隐者|云深|松下|不知处', 'day', 1.85, 'mist', 'shenyuan', 2, '云深藏径 · 入山寻隐', '明知人在山中，却因云深无法指出去处；遮蔽本身便构成山的深度。'),
    verse('常建', '题破山寺后禅院', '曲径通幽处|禅房花木深', '曲径|幽处|禅房|花木', 'dawn', 1.18, 'clear', 'shenyuan', 2, '曲径花深 · 禅房在望', '曲径不把终点一次交代清楚，跟随小径观看，空间才一层层打开。'),
    verse('韦应物', '滁州西涧', '春潮带雨晚来急|野渡无人舟自横', '春潮|野渡|西涧|舟自横', 'dusk', 1.5, 'rain', 'pingyuan', 1, '春潮带雨 · 野渡横舟', '潮势急，渡舟却横在无人处；画面里的安静不等于水流的停息。'),
    verse('王之涣', '登鹳雀楼', '白日依山尽|黄河入海流', '白日|黄河|入海|鹳雀楼', 'dusk', 1.05, 'clear', 'pingyuan', 0, '白日依山 · 长河入海', '落日收在山际，河流却伸向目力以外；登楼所得不只是一个高视点。'),
    verse('王绩', '野望', '树树皆秋色|山山唯落晖', '树树|秋色|落晖|野望', 'dusk', 1.03, 'clear', 'pingyuan', 1, '树树含秋 · 山山落晖', '重复的树与山没有变得杂乱，因为同一片落晖把各层景物连在一起。'),
    verse('张继', '枫桥夜泊', '月落乌啼霜满天|江枫渔火对愁眠', '乌啼|渔火|江枫|枫桥', 'night', 1.16, 'clear', 'pingyuan', 0, '枫桥夜泊 · 隔水渔灯', '月落之后，耳中的啼声与眼前的渔火共同标出夜泊的位置。'),
    verse('白居易', '暮江吟', '一道残阳铺水中|半江瑟瑟半江红', '残阳|瑟瑟|江红|暮江', 'dusk', 0.86, 'clear', 'pingyuan', 0, '残阳铺水 · 半江丹碧', '“铺”字写斜光贴水而来；江流并无界线，颜色却把水面分作两半。')
  ];

  const qaBank = [
    [/三维|3d|重构|多模态|系统原理|程序声|空间声|声音.*位置|本系统|这个系统/,
      '画境如何重构', '重构把峰、岸、林与水的遮挡关系组织成可移动视点的近似空间，并非从古画量出唯一的真实地形。文字或本机语音给出地标、三远与天候，镜头、题句和按距离与方位合成的声景据此呼应。'],
    [/散点|焦点透视|移动视点|透视法/, '移步换景与定点投影',
      '焦点透视从一个固定眼点组织投影；所谓散点透视，则是概括画家把不同位置所见经营在一幅画里的说法。沿长卷移步读景，不必寻找统摄全卷的一个消失点。'],
    [/三远|三种远|高远.*[深平]远|深远.*[平高]远|平远.*[高深]远/, '郭熙的三远法',
      '《林泉高致》以山下仰山巅为高远、山前窥山后为深远、近山望远山为平远。三者分别经营高势、层深与横向的辽阔，可在同一幅中交织，并非三个固定机位。'],
    [/高远/, '高远 · 从山下仰山巅', '高远从山脚仰观山巅，用近树、危崖的尺度衬出峰顶的高势。它不是站到高处俯拍。'],
    [/深远/, '深远 · 从山前窥山后', '深远靠近山遮远山、谷口露一线溪路，让目光向画里行进。雾能分层，但并不是有雾就有深远。'],
    [/平远/, '平远 · 从近山望远山', '平远从近山横望远山，以水面、沙汀和淡墨远岫延长视线。画幅开阔之外，近浓远淡的层次也很要紧。'],
    [/留白|计白当黑|空白/, '计白当黑 · 水天空处',
      '留白不是尚未完成的部分，空纸可以成为水、天或云；它的形状由两旁实景共同限定。“计白当黑”就是经营空处也像经营墨迹一样审慎。'],
    [/披麻/, '披麻皴 · 土山的纤维',
      '披麻皴以长短相搭、略带弧势的线条累积山体，形如披散的麻丝。《富春山居图》的坡脚与缓脊宜沿着笔势看，不宜只按轮廓看。'],
    [/卷云皴|鬼面石|蟹爪|郭熙.*皴/, '卷云石骨 · 蟹爪寒枝',
      '读郭熙山水，可沿卷曲如云的皴纹体会山石结体；岩面奇突、凹凸相间，常被形容为鬼面石。蟹爪枝说的是树枝屈伸下垂的形态，不是另一种山石皴法。'],
    [/青绿|三矾九染|石青|石绿|矿物色/, '青绿山水 · 层染积色',
      '青绿山水常以石青、石绿等矿物色分层敷染，须使色层与山体结构相合。“三矾九染”强调胶矾固色与反复薄染的工序，并非每幅画都可按字面数出相同遍数。'],
    [/王希孟|希孟|千里江山/, '王希孟与千里江山',
      '据卷后蔡京跋，北宋王希孟十八岁时进献此卷。山体以青绿积色立骨，桥梁、行舟与村舍则让连绵群峰有了人的尺度。'],
    [/黄公望|大痴|富春|无用师|南楼援笔/, '黄公望与富春山居',
      '元代黄公望号大痴，《富春山居图》卷末自题记他与无用师同往富春、于南楼援笔，数载间断续经营。疏密相生的坡岸和舒展的披麻皴，使长卷可以一段一段地游读。'],
    [/郭熙|早春图|林泉高致/, '郭熙与早春山气',
      '北宋郭熙的《早春图》以主峰统摄全幅，溪谷、云腰与寒枝却把初春的生气分散到各个层次。其画论由子郭思整理，见《林泉高致》。']
  ];
  const questionCue = /[?？]|什么|为何|为什么|怎么|怎样|如何|何谓|何为|谁|哪位|请问|请教|区别|不同之处|比较|解释|请介绍|介绍一下|讲讲|说说|原理|意思|特点|关系|能否说明|想了解|吗\s*$/;
  const bareConcept = /^(?:三远法?|(?:高远|深远|平远)法|披麻皴|卷云皴|鬼面石|蟹爪枝|青绿山水|三矾九染|计白当黑|散点透视(?:与焦点透视)?|焦点透视|王希孟|黄公望|郭熙|多模态|三维重构)$/;
  function question(s, t) {
    if (!questionCue.test(s) && !bareConcept.test(key(s))) return null;
    let entry = qaBank.find(q => q[0].test(s));
    if (!entry && /作者|画家|谁.*画|谁.*作|哪位.*画|何人.*画|这幅|此画/.test(s)) {
      entry = qaBank.find(q => q[0].test(paintings[t].title));
    }
    return entry ? { title: entry[1], answer: entry[2] } : null;
  }

  function matchVerse(text, theme) {
    const k = key(text);
    if (k.length < 2) return null;
    let winner = null, high = 0;
    for (const v of verses) {
      let score = 0;
      const mask = [];
      for (const line of v.lines) {
        if (k.includes(line)) {
          score += 48 + line.length * 2;
          mask.push(line);
        } else {
          let fragment = '';
          for (let n = line.length - 1; n >= 4 && !fragment; --n) {
            for (let i = 0; i + n <= line.length; ++i) {
              const sub = line.slice(i, i + n);
              if (k.includes(sub)) { fragment = sub; break; }
            }
          }
          if (fragment) { score += 16 + fragment.length; mask.push(fragment); }
        }
      }
      const title = key(v.title);
      if (k.includes(title) && (title.length > 2 || k === title ||
          k.includes(key(v.author)) || /诗|朗|吟|首|读|背|听/.test(text) || title === '江雪')) {
        score += 32;
        mask.push(v.title);
      }
      const hits = v.imagery.filter(a => k.includes(a));
      if (!score && hits.length < 2) continue;
      score += hits.length * 4 + (v.theme === theme ? 0.6 : 0) + (k.includes(v.author) ? 7 : 0);
      if (score > high) { high = score; winner = { v, mask }; }
    }
    return winner;
  }

  const negTail = /(?:不要|不用|不必|不想|不去|不是|无需|取消|别|莫)(?:再|去|看|去看|到|切换到|切到|换成|换到|进入|模式|下|下场|来场|开启|开|对着|给我|帮我){0,4}$/;
  function negated(s, i) { return negTail.test(s.slice(Math.max(0, i - 16), i)); }
  // Prefer the last instruction; when matches end together prefer the more specific phrase.
  function lastRule(s, rules) {
    let end = -1, len = 0, value = null;
    for (const [pattern, v] of rules) {
      for (const m of s.matchAll(new RegExp(pattern.source, 'g'))) {
        const e = m.index + m[0].length;
        if (!negated(s, m.index) && (e > end || (e === end && m[0].length > len))) {
          end = e; len = m[0].length; value = v;
        }
      }
    }
    return value;
  }
  function explicitTheme(text, cats) {
    let best = null, end = -1;
    cats.forEach((c, t) => c.aliases.forEach(a => {
      const i = text.lastIndexOf(a);
      if (i >= 0 && !negated(text, i) && i + a.length > end) { end = i + a.length; best = t; }
    }));
    return best;
  }
  function namedSite(text, sites, current) {
    const ord = /第([一二三四五12345])(?:个)?(?:站|景|处|地标|景点)/.exec(text);
    if (ord && !negated(text, ord.index)) return '一二三四五'.includes(ord[1])
      ? '一二三四五'.indexOf(ord[1]) : Number(ord[1]) - 1;
    if (/下一(?:站|处|景|个地标)/.test(text)) return (current + 1) % 5;
    if (/上一(?:站|处|景|个地标)/.test(text)) return (current + 4) % 5;
    let best = null, rank = -1;
    sites.forEach((s, i) => s.words.forEach(word => {
      let p = text.indexOf(word);
      while (p >= 0) {
        const before = text.slice(Math.max(0, p - 10), p);
        const after = text.slice(p + word.length, p + word.length + 4);
        // "云量"/"树立"/"云雾" are not requests for a landmark.
        const incidental = (word === '云' && /^(?:量|雾|层|天|散)/.test(after)) ||
          (word === '树' && /^立/.test(after));
        if (!incidental && !negated(text, p)) {
          const directed = /(?:到|往|访|去|看|寻|向|飞近|停在)(?:了|那座|那片|一下)?$/.test(before);
          const r = (directed ? 100000 : 0) + (p + word.length) * 24 + Math.min(word.length, 23);
          if (r > rank) { best = i; rank = r; }
        }
        p = text.indexOf(word, p + Math.max(1, word.length));
      }
    }));
    return best;
  }
  function airCommand(s, base) {
    const out = {};
    const kind = lastRule(s, [
      [/晴天|天晴|放晴|散雾|雾散|晴朗|晴空|万里无云|雨过天青|雨霁|雪霁|雨停(?:了)?|雪停(?:了)?|停雨|停雪|关掉雨|关掉雪|无雨|无雪|清朗/, 'clear'],
      [/雨天|下(?:一场|场|点)?(?:春|秋|细|小|大)?雨|降雨|听雨|春雨|烟雨|细雨|暮雨|夜雨|雨丝|雨幕|飘雨|雨/, 'rain'],
      [/雪天|下(?:一场|场|点)?(?:大|小)?雪|降雪|飘雪|飞雪|寒江雪|雪/, 'snow'],
      [/雾天|雾景|起雾|云雾|烟岚|烟霭|大雾|浓雾|薄雾|轻雾|晨雾/, 'mist'],
      [/落英|落花|飞花|花瓣|桃花雨/, 'petals']
    ]);
    if (kind === 'clear') Object.assign(out, { mood: 'day', mist: 0.7, weather: 'clear' });
    if (kind === 'rain') Object.assign(out, { mist: 1.5, weather: 'rain' });
    if (kind === 'snow') Object.assign(out, { mist: 1.45, weather: 'snow' });
    if (kind === 'mist') Object.assign(out, { mist: /薄雾|轻雾/.test(s) ? 1.2 : 1.72, weather: 'mist' });
    if (kind === 'petals') Object.assign(out, { mist: 0.95, weather: 'petals' });
    const mood = lastRule(s, [
      [/黎明|晨曦|晨光|破晓|清晨|晨雾|拂晓|日出|早晨|朝霞|清早/, 'dawn'],
      [/白天|白昼|日间|正午|午后|中午|日景/, 'day'],
      [/暮雨|暮霭|黄昏|傍晚|薄暮|日暮|日落|落日|夕照|夕阳|晚霞|暮色|残阳|晚来秋/, 'dusk'],
      [/夜色|夜晚|夜景|夜间|夜里|晚上|明月|月夜|入夜|夜雨|雨夜|夜雪|雪夜|星空|深夜|月光/, 'night']
    ]);
    if (mood) out.mood = mood;
    const delta = lastRule(s, [
      [/雾(?:气)?(?:再|更)?(?:淡|薄|少)(?:些|一点)?|减(?:少|淡|弱)(?:一点)?雾/, -0.25],
      [/雾(?:气)?(?:再|更)?(?:浓|重|多)(?:些|一点)?|加(?:重|浓|一点)?雾/, 0.25]
    ]);
    if (delta != null) out.mist = Math.round(clamp(num(out.mist, base.mist) + delta, 0.3, 2.6) * 100) / 100;
    const density = /雾(?:量|度|密度|浓度)(?:调到|设为|为|到|[:=])?\s*(\d+(?:\.\d+)?)/.exec(s);
    if (density) out.mist = clamp(Number(density[1]), 0, 4);
    return out;
  }

  function compose(theme, si, sy, at) {
    const t = themeNumber(theme), c = catalog(t);
    const i = clamp(Math.trunc(num(si, 0)), 0, 4), loc = c.sites[i];
    sy = perspective(sy) || loc.sy || paintings[t].sy;
    const air = airState(at);
    const timeInk = {
      dawn: '迎初曙', day: '承天光', dusk: '入苍茫', night: '夜无声'
    };
    const lightInk = {
      dawn: '染朝晖', day: '映晴光', dusk: '收晚照', night: '浸月华'
    };
    const distant = {
      clear: air.mist > 1.35 ? '烟际微' : '天际明',
      mist: air.mist < 1.35 ? '隔轻纱' : '淡欲无',
      rain: air.mist > 1.6 ? '雨冥冥' : '雨丝斜', snow: '雪初匀', petals: '落英飞'
    };
    const a = loc.image + (air.weather === 'clear' ? lightInk : timeInk)[air.mood];
    const b = paintings[t].views[sy] + distant[air.weather];
    return {
      couplet: a + '\n' + b,
      caption: `《${c.title}》 · ${loc.name} · ${perspectiveLabel[sy]} · ${moodLabel[air.mood]}${weatherLabel[air.weather]}｜即景题句`,
      sealTitle: loc.name + ' · ' + perspectiveLabel[sy] + '游观'
    };
  }

  const poetryEvent = 'multimodal-audio:poetry';

  w.createPoetryEngine = function () {
    let listening = null, pendingVoice = null;

    function interpret(rawText, ctx) {
      ctx = ctx || {};
      const text = fold(str(rawText).slice(0, 2048));
      const oldTheme = themeNumber(ctx.theme);
      const cats = [catalog(0), catalog(1), catalog(2)];
      const named = explicitTheme(key(text), cats);
      const t = named ?? oldTheme, c = cats[t];
      const switchTheme = t !== oldTheme ? t : null;
      let current = switchTheme == null ? (ctx.siteIndex ?? ctx.site ?? 0) : 0;
      if (typeof current === 'object') current = current.index ?? current.siteIndex ?? current.name;
      current = clamp(Math.trunc(num(current, namedSite(key(current), c.sites, 0) ?? 0)), 0, 4);
      const base = airState(ctx.atmosphere);
      let qa = null;
      const actions = [];
      // Keep questions out of the command parser ("什么是留白" must not move the camera).
      const clauses = text.replace(/(?:然后|顺便|并且|再请|并请)/g, '；')
        .match(/[^，,。!！?？；;\n]+[?？]?/g) || [];
      for (const clause of clauses) {
        const q = question(clause, t);
        if (q) qa = q;
        else actions.push(clause);
      }
      const action = actions.join('，');
      const k = key(action);
      const hit = matchVerse(action, t);
      let commands = action;
      if (hit) {
        // Don't interpret quoted words as overriding their own poem's preset.
        for (const fragment of hit.mask.slice().sort((a, b) => b.length - a.length)) {
          commands = commands.split(fragment).join(' ');
        }
      }
      const v = hit?.v;
      const explicitSy = lastRule(commands, [
        [/高远|仰观|仰望|仰视|山下仰山巅|gaoyuan/, 'gaoyuan'],
        [/深远|窥山后|向深处|深入山谷|穿入山谷|shenyuan/, 'shenyuan'],
        [/平远|平望|平视|平眺|横望|近山望远山|pingyuan/, 'pingyuan']
      ]);
      const sanyuan = explicitSy || v?.sy || null;
      const siteIndex = namedSite(k, c.sites, current);
      let mode = lastRule(commands, [
        [/自由(?:模式|探索|游览|漫游|飞行)?|手动|退出导览|停止导览|关闭导览|free/, 'free'],
        [/导览(?:模式)?|导游|自动(?:游览|漫游|巡游)|讲解模式|guide/, 'guide']
      ]);
      if (!mode && /切换模式|换个模式/.test(commands)) mode = ctx.mode === 'guide' ? 'free' : 'guide';
      const takePhoto = lastRule(commands, [[/留影|拍照|拍(?:一张|个|张)照(?:片)?|明信片|生成卡片|截(?:张)?图/, true]]) === true;
      const boatAction = lastRule(commands, [
        [/下船|离船|弃舟|登岸|上岸|退出(?:泛舟|坐船)/, 'exit'],
        [/坐船|泛舟|登舟|划船|划桨|游船|开船|乘舟|撑船|行舟|上船/, 'enter']
      ]);
      const flowSpeed = lastRule(commands, [
        [/急流|湍流|激流|水流(?:变快|加快|湍急|更急)/, 2.1],
        [/静水|止水|平波|水流(?:变慢|放慢|平缓|静止)/, 0.4],
        [/缓流|正常水流|水流恢复/, 1.0]
      ]);
      const windStrength = lastRule(commands, [
        [/大风|狂风|劲风|松风阵阵|起风|风(?:变大|更大|加大)/, 2.1],
        [/微风|风停|无风|风(?:变小|减弱)/, 0.5]
      ]);
      const lanternAction = lastRule(commands, [
        [/点灯|亮灯|开灯|燃灯|点亮灯火|渔火点亮/, true],
        [/关灯|熄灯|灭灯/, false]
      ]);
      const rippleAction = lastRule(commands, [[/点水|涟漪|戏水|泛起波纹/, true]]) === true;
      const patch = Object.assign({}, v?.atmosphere, airCommand(commands, v?.atmosphere || base));
      const atmosphere = Object.keys(patch).length ? patch : null;
      const air = airState(patch, base);
      const viewSy = sanyuan || (switchTheme == null && perspective(ctx.sanyuan)) ||
        c.sites[siteIndex ?? current].sy || paintings[t].sy;
      const view = compose(t, siteIndex ?? current, viewSy, air);
      const changes = [];
      if (switchTheme != null) changes.push(`展卷《${c.title}》`);
      if (boatAction === 'enter') changes.push('登舟泛游');
      if (boatAction === 'exit') changes.push('弃舟登岸');
      if (flowSpeed != null) changes.push(flowSpeed > 1.4 ? '江流湍急' : flowSpeed < 0.7 ? '江波平缓' : '水流舒缓');
      if (windStrength != null) changes.push(windStrength > 1.4 ? '松风渐起' : '微风轻拂');
      if (lanternAction != null) changes.push(lanternAction ? '点亮亭桥灯火' : '收息灯火');
      if (rippleAction) changes.push('点水生漪');
      if (siteIndex != null) changes.push(`驻目${c.sites[siteIndex].name}`);
      if (sanyuan) changes.push(`取${perspectiveLabel[sanyuan]}势`);
      if (atmosphere) changes.push(`${moodLabel[air.mood]}${weatherLabel[air.weather]}`);
      if (mode) changes.push(mode === 'free' ? '自由游观' : '循迹导览');
      if (takePhoto) changes.push('题笺留影');
      const plan = {
        replyTitle: qa ? '策展问答 · ' + qa.title : v?.heading ||
          (boatAction === 'enter' ? '泛舟游观 · 轻棹随流' :
            takePhoto ? '游观留影 · ' + c.sites[siteIndex ?? current].name : view.sealTitle),
        poem: v ? v.lines.join('\n') : view.couplet,
        narration: qa?.answer || (v ? `${v.author}《${v.title}》：${v.note}` : changes.length
          ? `${changes.join('，')}。${view.caption}。`
          : `眼前是《${c.title}》的${c.sites[current].name}。可点题“${chips[t][0]}”，或问“什么是三远法？”`),
        switchTheme, siteIndex, sanyuan, mode, atmosphere, takePhoto,
        boatAction, flowSpeed, windStrength, lanternAction, rippleAction,
        guqinScale: scaleFor(air, viewSy)
      };
      if (text) {
        try { w.dispatchEvent(new w.CustomEvent(poetryEvent, { detail: { style: plan.guqinScale } })); } catch (_) {}
      }
      return plan;
    }

    function hasVoiceInput() {
      try { return !!(w.SpeechRecognition || w.webkitSpeechRecognition); } catch (_) { return false; }
    }
    function stopVoice() { if (listening) listening.stop(); }

    // A constructor alone doesn't guarantee offline dictation. Never start a
    // cloud recognizer, request a language-pack download, or fall back to one.
    function startVoice(hooks = {}) {
      if (listening) listening.cancel();
      let rec = null, done = false, stopping = false;
      function call(name, arg) { try { if (typeof hooks?.[name] === 'function') hooks[name](arg); } catch (_) {} }
      function finish() {
        if (done) return;
        done = true;
        if (listening === session) listening = null;
        if (rec) rec.onresult = rec.onerror = rec.onend = null;
        call('onEnd');
      }
      function stop() {
        if (done || stopping) return;
        stopping = true;
        try { rec.stop(); } catch (_) { finish(); }
      }
      function cancel() {
        try { if (rec && !done) rec.abort(); } catch (_) {}
        finish();
      }
      const session = { stop, cancel };
      stop.stop = stop; // Either handle() or handle.stop().
      listening = session;
      try {
        const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
        if (!Recognition) throw new Error('speech-recognition-unavailable');
        rec = new Recognition();
        if (!('processLocally' in rec)) throw new Error('offline-recognition-unavailable');
        rec.processLocally = true;
        if (rec.processLocally !== true) throw new Error('offline-recognition-unavailable');
        rec.lang = 'zh-CN';
        rec.continuous = false;
        rec.interimResults = true;
        rec.maxAlternatives = 1;
        rec.onresult = e => {
          if (done) return;
          let interim = '', finalText = '';
          for (let i = e.resultIndex || 0; i < e.results.length; i++) {
            const result = e.results[i], s = result[0]?.transcript || '';
            if (result.isFinal) finalText += s; else interim += s;
          }
          if (interim) call('onInterim', interim);
          if (finalText) call('onFinal', finalText.trim());
        };
        rec.onerror = e => { if (!done) call('onError', e.error || 'recognition-error'); finish(); };
        rec.onend = finish;
        rec.start();
      } catch (err) {
        call('onError', err?.message || 'offline-recognition-unavailable');
        finish();
      }
      return stop;
    }

    function stopSpeak() {
      try {
        if (pendingVoice) pendingVoice();
        w.speechSynthesis?.cancel();
      } catch (_) {}
    }
    function speak(_text) {
      /* Robotic OS speechSynthesis disabled; natural neural offline voiceovers run through SpatialAudio.playVoice(). */
      stopSpeak();
    }
    return {
      getQuickChips: t => chips[themeNumber(t)].slice(),
      interpret, composeForView: compose, hasVoiceInput, startVoice, stopVoice, speak, stopSpeak
    };
  };

  const tuning = [196, 220, 261.6, 293.7, 329.6, 392, 440, 523.3];
  const gestures = {
    bright: [[1, 3, 4, 6], [2, 4, 5], [4, 7, 6], [0, 2, 4]],
    serene: [[2, 3, 1], [4, 2], [1, 2, 4, 2], [5, 3, 2]],
    solemn: [[0, 2, 3], [3, 2, 0], [0, 1, 3, 5]],
    winter: [[3, 1, 0], [2, 0], [5, 3, 1], [1, 2, 1, 0]]
  };

  w.createSpatialAudio = function () {
    let ac = null, g = null, wanted = false, generation = 0, listening = false;
    let camera = {}, air = airState(null), lastView = '', nextBird = 0, nextChime = 0, nextBgm = 0, lastPluck = -Infinity;
    let bgmEnabled = false;
    const mixVol = { amb: 1.0, voice: 1.0, music: 1.0 };
    let t = 0, spot = '', sy = '', inFlight = false;
    let ambLoaded = { river: false, wind: false, fall: false, night: false };
    let activeVoiceSrc = null, voiceTicket = 0;
    let lastVoiceKey = '', lastVoicePan = 0, voiceStartAc = 0, voiceDur = 0;
    const voiceBufCache = new Map();
    const voices = new Set();
    const targets = new WeakMap();
    const rnd = (a, b) => a + Math.random() * (b - a);
    const ignore = p => { if (p && typeof p.catch === 'function') p.catch(() => {}); };
    function smooth(param, value, tc, force = false) {
      if (!param || !Number.isFinite(value)) return;
      if (!force && Math.abs((targets.get(param) ?? Infinity) - value) < 0.00035) return;
      const now = ac.currentTime;
      param.cancelScheduledValues(now);
      param.setTargetAtTime(value, now, tc);
      targets.set(param, value);
    }
    function gain(value, out) {
      const n = ac.createGain();
      n.gain.value = value;
      if (out) n.connect(out);
      return n;
    }
    function filter(kind, freq, q, out) {
      const n = ac.createBiquadFilter();
      n.type = kind;
      n.frequency.value = Math.min(ac.sampleRate * 0.46, freq);
      n.Q.value = q;
      n.connect(out);
      return n;
    }
    function lfo(freq, depth, param) {
      const o = ac.createOscillator(), amount = gain(depth, param);
      o.frequency.value = freq;
      o.connect(amount);
      o.start();
    }
    function noiseBuffer(kind, seconds) {
      const sr = ac.sampleRate, n = Math.max(64, Math.floor(seconds * sr));
      const b = ac.createBuffer(1, n, sr), data = b.getChannelData(0);
      const fade = Math.min(n >> 2, Math.floor(0.045 * sr));
      let b0 = 0, b1 = 0, b2 = 0, brown = 0, drop = 0;
      const drain = Math.exp(-1 / (sr * 0.0095));
      for (let i = 0; i < n + fade; i++) {
        const white = Math.random() * 2 - 1;
        let v = white;
        if (kind === 'river' || kind === 'pink') {
          b0 = 0.99765 * b0 + white * 0.099046;
          b1 = 0.963 * b1 + white * 0.2965164;
          b2 = 0.57 * b2 + white * 1.0526913;
          brown = 0.986 * brown + 0.123 * white;
          v = (b0 + b1 + b2 + white * 0.1848) * 0.245;
          if (kind === 'river') v = v * 0.48 + brown * 0.65;
        } else if (kind === 'patter') {
          if (Math.random() < 63 / sr) drop = rnd(0.25, 1.0);
          drop *= drain;
          v = white * (0.055 + drop);
        }
        // Crossfade a genuine continuation into the loop head, not a fade to silence.
        if (i < n) data[i] = v;
        else {
          const j = i - n, f = j / fade;
          data[j] = v * (1 - f) + data[j] * f;
        }
      }
      return b;
    }
    function loop(buffer, out, offset = 0) {
      const n = ac.createBufferSource();
      n.buffer = buffer;
      n.loop = true;
      n.connect(out);
      n.start(0, offset % buffer.duration);
    }
    function panNode(out) {
      if (!ac.createStereoPanner) return null;
      const p = ac.createStereoPanner();
      p.connect(out);
      return p;
    }
    function buildValleyReverb(seconds = 1.55) {
      const sr = ac.sampleRate, len = Math.floor(sr * seconds);
      const ir = ac.createBuffer(2, len, sr);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const u = i / len;
          const env = Math.pow(1 - u, 2.75) * (i < 900 ? i / 900 : 1);
          const raw = (Math.random() * 2 - 1) * env;
          lp = lp * 0.72 + raw * 0.28;
          d[i] = lp * 0.42;
        }
      }
      const conv = ac.createConvolver();
      conv.buffer = ir;
      return conv;
    }
    function loadAmbienceLoops() {
      const ticket = generation;
      const tracks = [
        ['river', 'audio/ambience/qianli_river_stereo.mp3', () => g?.waterRealGain, () => g?.waterProcGain],
        ['wind', 'audio/ambience/qianli_forest_wind.mp3', () => g?.windRealGain, () => g?.windProcGain],
        ['fall', 'audio/ambience/qianli_waterfall_stereo.mp3', () => g?.fallRealGain, () => g?.fallProcGain],
        ['night', 'audio/ambience/qianli_night_ambience.mp3', () => g?.nightRealGain, null]
      ];
      tracks.forEach(([keyName, url, getReal, getProc]) => {
        fetch(url)
          .then(r => (r.ok && ticket === generation ? r.arrayBuffer() : null))
          .then(ab => (ab && ticket === generation && ac && ac.state !== 'closed' ? ac.decodeAudioData(ab) : null))
          .then(buf => {
            if (!buf || ticket !== generation || !ac || !g || ac.state === 'closed') return;
            const realBus = getReal();
            if (!realBus) return;
            const src = ac.createBufferSource();
            src.buffer = buf;
            src.loop = true;
            src.connect(realBus);
            src.start(0, Math.random() * Math.max(0.5, buf.duration * 0.4));
            ambLoaded[keyName] = true;
            smooth(realBus.gain, 1.0, 0.45, true);
            const procBus = getProc ? getProc() : null;
            if (procBus) smooth(procBus.gain, 0.0, 0.45, true);
          })
          .catch(() => {});
      });
    }
    function build() {
      const master = gain(0);
      const limiter = ac.createDynamicsCompressor();
      limiter.threshold.value = -14;
      limiter.knee.value = 14;
      limiter.ratio.value = 3.2;
      limiter.attack.value = 0.008;
      limiter.release.value = 0.24;
      master.connect(limiter);
      limiter.connect(ac.destination);
      let recDest = null;
      try {
        if (typeof ac.createMediaStreamDestination === 'function') {
          recDest = ac.createMediaStreamDestination();
          limiter.connect(recDest);
        }
      } catch (_) {}

      const ambBus = gain(mixVol.amb, master);
      const voiceBus = gain(0.96 * mixVol.voice, master);
      const revSend = gain(0.24, master);
      const valleyRev = buildValleyReverb(1.55);
      valleyRev.connect(revSend);

      const river = noiseBuffer('river', 4.31), pink = noiseBuffer('pink', 5.17);
      const spray = noiseBuffer('white', 2.83), drops = noiseBuffer('patter', 4.73);

      const waterGain = gain(0, ambBus);
      const waterFilter = filter('lowpass', 2400, 0.62, waterGain);
      const waterRealGain = gain(0, waterFilter);
      const waterProcGain = gain(0.42, waterFilter);
      const swell = gain(0.78, waterProcGain);
      lfo(0.22, 0.16, swell.gain);
      loop(river, filter('lowpass', 880, 0.64, swell));

      const fallPan = panNode(ambBus), fallGain = gain(0, fallPan || ambBus);
      const fallRealGain = gain(0, fallGain);
      const fallProcGain = gain(0.45, fallGain);
      loop(pink, filter('bandpass', 1220, 0.67, fallProcGain), 1.7);
      loop(spray, filter('highpass', 4050, 0.64, gain(0.24, fallProcGain)), 0.84);

      const windGain = gain(0, ambBus);
      const windRealGain = gain(0, windGain);
      const windProcGain = gain(0.38, windGain);
      const gust = gain(0.84, windProcGain);
      const pine = filter('bandpass', 645, 1.05, gust);
      lfo(0.051, 180, pine.frequency);
      lfo(0.087, 0.15, gust.gain);
      loop(pink, pine, 3.46);

      const nightGain = gain(0, ambBus);
      const nightRealGain = gain(0, nightGain);

      const weatherGain = gain(0, ambBus);
      const rainShelter = filter('lowpass', 16000, 0.65, weatherGain);
      const rain = gain(0, rainShelter), snow = gain(0, weatherGain);
      const canopyRain = gain(0, weatherGain);
      loop(drops, filter('highpass', 2550, 0.61, rain));
      loop(drops, filter('bandpass', 620, 1.35, canopyRain), 1.9);
      loop(river, filter('lowpass', 670, 0.65, snow), 2.52);

      const qin = gain(0.76 * mixVol.music, master);
      qin.connect(valleyRev);
      const delay = ac.createDelay(0.5);
      delay.delayTime.value = 0.165;
      qin.connect(delay);
      delay.connect(filter('lowpass', 1750, 0.6, gain(0.11, master)));
      g = {
        master, ambBus, voiceBus, valleyRev, recDest,
        waterGain, waterFilter, waterRealGain, waterProcGain,
        fallGain, fallPan, fallRealGain, fallProcGain,
        windGain, pine, windRealGain, windProcGain,
        nightGain, nightRealGain,
        weatherGain, rainShelter, rain, canopyRain, snow, qin, spray, pink
      };
      ambLoaded = { river: false, wind: false, fall: false, night: false };
      loadAmbienceLoops();
    }

    // A note owns all of its nodes, including modulation. Nothing is left
    // oscillating after the string dies away or the listener switches audio off.
    function transient(buildVoice) {
      const nodes = [], sources = [];
      const own = n => { nodes.push(n); return n; };
      const src = n => { sources.push(n); return own(n); };
      function dispose() {
        if (!voices.delete(dispose)) return;
        for (const n of sources) {
          n.onended = null;
          try { n.stop(); } catch (_) {}
        }
        for (const n of nodes) { try { n.disconnect(); } catch (_) {} }
      }
      voices.add(dispose);
      try {
        const longest = buildVoice(own, src);
        longest.onended = dispose;
      } catch (_) { dispose(); }
    }
    function stringNote(f, when, velocity, style) {
      const tail = (style === 'winter' ? 1.74 : style === 'solemn' ? 2.48 : 2.08) * rnd(0.94, 1.07);
      transient((own, src) => {
        const bus = own(gain(velocity, g.qin));
        const v = src(ac.createOscillator()), depth = own(gain(0));
        v.frequency.value = rnd(4.05, 5.05);
        depth.gain.setValueAtTime(0, when);
        depth.gain.setValueAtTime(0, when + 0.095);
        depth.gain.linearRampToValueAtTime(style === 'winter' ? 3.1 : 6.4, when + 0.43);
        depth.gain.linearRampToValueAtTime(1.1, when + tail);
        v.connect(depth);
        v.start(when);
        v.stop(when + tail);
        let fundamental;
        const warmth = style === 'bright' ? 1.13 : style === 'winter' ? 0.76 : 1;
        [1, 0.36, 0.19, 0.088].forEach((amp, i) => {
          const o = src(ac.createOscillator()), env = own(gain(0, bus));
          const end = when + tail / (1 + i * 0.39);
          const level = amp * (i ? warmth : 1);
          o.type = 'sine';
          o.frequency.value = f * (i + 1);
          o.detune.setValueAtTime(5 + i * 0.5, when);
          o.detune.exponentialRampToValueAtTime(0.12 + i * 0.2, when + 0.073);
          depth.connect(o.detune);
          env.gain.setValueAtTime(0.00008, when);
          env.gain.linearRampToValueAtTime(level, when + 0.004 + i * 0.0006);
          env.gain.exponentialRampToValueAtTime(level * 0.34, when + 0.115);
          env.gain.exponentialRampToValueAtTime(0.00009, end);
          o.connect(env);
          o.start(when);
          o.stop(end + 0.016);
          if (!i) fundamental = o;
        });
        const nail = src(ac.createBufferSource()), tap = own(gain(0, bus));
        const wood = own(filter('bandpass', f * 6.4, 0.88, tap));
        nail.buffer = g.spray;
        tap.gain.setValueAtTime(0.0001, when);
        tap.gain.linearRampToValueAtTime(0.2 * warmth, when + 0.002);
        tap.gain.exponentialRampToValueAtTime(0.0001, when + 0.035);
        nail.connect(wood);
        nail.start(when, rnd(0, 1.8));
        nail.stop(when + 0.04);
        return fundamental;
      });
    }
    function isEnabled() {
      try { return !!(wanted && ac && g && ac.state === 'running'); } catch (_) { return false; }
    }
    function playGuqin(style = 'serene') {
      try {
        if (!isEnabled()) return;
        const now = ac.currentTime;
        // One gesture can produce both a poetry event and a camera update.
        if (now - lastPluck < 0.27) return;
        lastPluck = now;
        if (!Object.hasOwn(gestures, style)) style = 'serene';
        const bank = gestures[style], notes = bank[Math.floor(Math.random() * bank.length)];
        let when = now + 0.024;
        notes.forEach((n, i) => {
          stringNote(tuning[n], when, (i ? 0.18 : 0.205) * rnd(0.88, 1), style);
          when += rnd(0.26, 0.39) * (style === 'bright' ? 0.92 : style === 'winter' ? 1.37 : 1.14);
        });
      } catch (_) {}
    }
    function calm() {
      return air.weather === 'clear' && air.mist < 1.5 && (air.mood === 'day' || air.mood === 'dawn');
    }
    function playBird() {
      try {
        if (!isEnabled() || !calm() || ambLoaded.wind) return;
        const base = rnd(1830, 2530), side = rnd(-0.75, 0.75);
        const start = ac.currentTime + 0.018;
        for (let i = 0; i < 2; i++) {
          const when = start + 0.21 * i, f = base * (i ? 1.11 : 1);
          transient((own, src) => {
            const o = src(ac.createOscillator());
            const p = panNode(g.master);
            if (p) { own(p); p.pan.value = side; }
            const env = own(gain(0, p || g.master));
            o.frequency.setValueAtTime(f, when);
            o.frequency.exponentialRampToValueAtTime(f * 1.34, when + 0.048);
            o.frequency.exponentialRampToValueAtTime(f * 0.98, when + 0.13);
            env.gain.setValueAtTime(0.00001, when);
            env.gain.linearRampToValueAtTime(i ? 0.017 : 0.022, when + 0.027);
            env.gain.exponentialRampToValueAtTime(0.00002, when + 0.145);
            o.connect(env);
            o.start(when);
            o.stop(when + 0.15);
            return o;
          });
        }
      } catch (_) {}
    }
    function vector(a, def) {
      if (!a || typeof a === 'function') return def;
      const x = num(a[0] ?? a.x, NaN), y = num(a[1] ?? a.y, NaN), z = num(a[2] ?? a.z, NaN);
      return Number.isFinite(x + y + z) ? [x, y, z] : def;
    }
    function rightOf(c, eye) {
      let r = vector(c.camRight ?? c.right, null);
      if (!r) {
        const m = c.viewMatrix ?? c.view;
        if (m?.length === 16) r = vector([m[0], m[4], m[8]], null);
      }
      if (!r) {
        let f = vector(c.forward ?? c.direction ?? c.dir, null);
        const look = vector(c.target ?? c.center ?? c.lookAt, null);
        if (!f && look) f = look.map((x, i) => x - eye[i]);
        if (f) {
          const u = vector(c.up, [0, 1, 0]);
          r = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]];
        }
      }
      if (!r || Math.hypot(...r) < 1e-7) {
        const yaw = num(c.yaw, 0);
        r = [Math.cos(yaw), 0, Math.sin(yaw)];
      }
      const length = Math.hypot(...r);
      return r.map(x => x / length);
    }
    function update(cameraState, atmosphere) {
      try {
        if (cameraState) camera = cameraState;
        if (atmosphere) air = airState(atmosphere, air);
        const c = camera;
        t = themeNumber(c.theme ?? c.themeIndex ?? atmosphere?.theme, t);
        const id = c.siteIndex ?? c.site ?? c.spotIndex ?? c.landmarkIndex;
        if (id != null) spot = typeof id === 'object' ? (id.index ?? id.id ?? id.name ?? '') : id;
        sy = perspective(c.sanyuan ?? c.perspective) || sy;
        if (!isEnabled()) return;
        const eye = vector(c.eye ?? c.position, [0, 4, 9]);
        const y = eye[1], shoreDist = Math.max(0, Math.abs(y - 2) - 2);
        const shore = 1 / (1 + shoreDist * 0.24);
        const flow = clamp(num(c.flowSpeed, 1), 0.2, 2.5);
        const wind = clamp(num(c.windStrength, 1), 0.3, 2.5);
        const boatSpd = clamp(num(c.boatSpeed, 0), 0, 6);
        const shelter = clamp(num(c.shelterAmt, 0), 0, 1);
        const bridgeBoost = c.onBridge ? 0.08 : 0;
        const nearBridge = t === 0 && Math.hypot(eye[0] + 5.5, eye[2] + 15.0) < 7.5;
        const coveBoost = t === 0 && Math.hypot(eye[0] + 10.8, eye[2] + 17.6) < 4.5 ? 0.06 : 0;
        smooth(g.waterGain.gain, ((t === 2 ? 0.10 : 0.34) * shore + 0.032 + bridgeBoost + coveBoost) * (0.68 + 0.42 * flow) + boatSpd * 0.028, 0.25);
        smooth(g.waterFilter?.frequency, clamp(1350 + flow * 950 + boatSpd * 180 + (c.onBridge ? 360 : nearBridge ? 180 : 0), 900, 4800), 0.35);
        if (g.valleyRev && g.waterGain && !g.waterBridgeSend) {
          g.waterBridgeSend = gain(0, g.valleyRev);
          g.waterGain.connect(g.waterBridgeSend);
        }
        if (g.waterBridgeSend) {
          smooth(g.waterBridgeSend.gain, (c.onBridge || nearBridge) ? 0.18 : 0.02, 0.4);
        }

        const wfPos = vector(c.waterfallPos, t === 2 ? [6.8, 11.8, -17.6] : [-28.8, 3.6, -23.2]);
        const dx = wfPos[0] - eye[0], dy = wfPos[1] - y, dz = wfPos[2] - eye[2];
        const d = Number.isFinite(c.distanceToWaterfall) ? c.distanceToWaterfall : Math.hypot(dx, dy, dz);
        const right = rightOf(c, eye);
        const pan = d > 1e-6 && d < 500 ? (dx * right[0] + dy * right[1] + dz * right[2]) / Math.max(1, Math.hypot(dx, dy, dz)) : 0;
        smooth(g.fallPan?.pan, clamp(pan, -0.95, 0.95), 0.085);
        smooth(g.fallGain.gain, d < 80 ? (0.58 * (0.72 + 0.34 * flow)) / (1 + (d / 10.5) ** 1.55) : 0, 0.21);

        const height = clamp((y - 1) / 26, 0, 1);
        const haze = clamp(air.mist - 1, 0, 1);
        const windy = air.weather === 'snow' ? 0.088 : air.weather === 'mist' ? 0.052 : 0;
        smooth(g.windGain.gain, (0.14 + 0.18 * height + 0.065 * haze + windy) * (0.58 + 0.48 * wind) * (1 - shelter * 0.28), 0.48);
        smooth(g.pine.frequency, clamp((545 + 355 * height + 105 * haze) * (0.78 + 0.28 * wind), 340, 1800), 0.58);

        const isNightWet = air.weather === 'rain' || air.weather === 'snow';
        const nightTarget = isNightWet ? 0 : air.mood === 'night' ? 0.44 : air.mood === 'dusk' ? 0.16 : 0;
        smooth(g.nightGain?.gain, nightTarget, 0.55);

        smooth(g.rainShelter?.frequency, 16000 - shelter * 15050, 0.22);
        smooth(g.rain.gain, air.weather === 'rain' ? (1 - shelter * 0.25) : 0, 0.14);
        smooth(g.canopyRain?.gain, air.weather === 'rain' ? shelter * 0.72 : 0, 0.18);
        smooth(g.snow.gain, air.weather === 'snow' ? 0.76 : 0, 0.33);
        smooth(g.weatherGain.gain, air.weather === 'rain' ? 0.35 : air.weather === 'snow' ? 0.17 : 0, 0.29);

        const view = [t, spot, sy].join('/'), flying = !!(c.flying ?? c.isFlying);
        if (lastView !== view || (flying && !inFlight)) playGuqin(scaleFor(air, sy));
        lastView = view;
        inFlight = flying;
        if (ac.currentTime >= nextBird) {
          if (calm()) playBird();
          nextBird = ac.currentTime + rnd(10, 24);
        }
        /* Sparse procedural Guqin & Bamboo Xiao ambient BGM (I1) — ducks cleanly when voices speak */
        if (bgmEnabled && ac.currentTime >= nextBgm && !activeVoiceSrc) {
          playAmbientPhrase(scaleFor(air, sy));
          nextBgm = ac.currentTime + rnd(5.8, 9.6);
        }
        /* Restrained landmark ambient bell / bronze wind-chime near bridge pavilion or mountain manor */
        if (t === 0 && ac.currentTime >= nextChime && !activeVoiceSrc) {
          const dBridge = Math.hypot(eye[0] + 5.5, eye[2] + 15.0);
          const dManor = Math.hypot(eye[0] - 10.65, eye[2] + 20.0);
          const dComp = Math.hypot(eye[0] - 30.8, eye[2] + 22.2);
          if (dBridge < 8.5 || dManor < 11.0 || dComp < 13.0) {
            playLandmarkChime(dBridge < 8.5 ? 'windchime' : 'bell', rnd(-0.45, 0.45));
          }
          nextChime = ac.currentTime + rnd(16, 28);
        }
      } catch (_) {}
    }

    function onPoetry(e) { try { playGuqin(e.detail?.style); } catch (_) {} }
    function disable() {
      const ticket = ++generation;
      wanted = false;
      stopVoice();
      try {
        if (listening) { w.removeEventListener(poetryEvent, onPoetry); listening = false; }
        for (const dispose of voices) dispose();
        if (ac && g && ac.state !== 'closed') {
          smooth(g.master.gain, 0, 0.023, true);
          const ctx = ac;
          w.setTimeout(() => {
            try { if (ticket === generation && !wanted && ctx.state !== 'closed') ignore(ctx.suspend()); } catch (_) {}
          }, 135);
        }
      } catch (_) {}
      return false;
    }
    // Call from a gesture. Resolves false (never rejects) on a blocked context.
    async function enable() {
      try {
        if (isEnabled() && listening) return true;
        const ticket = ++generation;
        wanted = true;
        if (!ac || ac.state === 'closed' || !g) {
          const Context = w.AudioContext || w.webkitAudioContext;
          if (!Context) { wanted = false; return false; }
          ac = new Context();
          try { build(); }
          catch (_) {
            try { ignore(ac.close()); } catch (_) {}
            ac = null; g = null; wanted = false;
            return false;
          }
        }
        const ctx = ac;
        try { await ctx.resume(); }
        catch (_) { if (ticket === generation) disable(); return false; }
        if (ticket !== generation || !wanted) return false;
        if (ctx.state !== 'running') return disable();
        if (!listening) { w.addEventListener(poetryEvent, onPoetry); listening = true; }
        lastView = ''; inFlight = false; lastPluck = -Infinity;
        nextBird = ctx.currentTime + rnd(5, 13);
        nextChime = ctx.currentTime + rnd(12, 20);
        nextBgm = ctx.currentTime + 2.2;
        smooth(g.master.gain, 0.78, 0.052, true);
        update(camera, air);
        return true;
      } catch (_) { disable(); return false; }
    }
    function playSplash(intensity = 0.65) {
      try {
        if (!isEnabled()) return;
        const now = ac.currentTime, amp = clamp(intensity, 0.15, 1.2);
        transient((own, src) => {
          const n = src(ac.createBufferSource()), env = own(gain(0, g.master));
          const bp = own(filter('bandpass', rnd(750, 1250), 1.4, env));
          n.buffer = g.spray;
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(0.11 * amp, now + 0.014);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
          n.connect(bp); n.start(now, rnd(0, 1.5)); n.stop(now + 0.26);
          const o = src(ac.createOscillator()), oEnv = own(gain(0, g.master));
          o.type = 'sine';
          const f0 = rnd(390, 560);
          o.frequency.setValueAtTime(f0, now + 0.01);
          o.frequency.exponentialRampToValueAtTime(f0 * 1.92, now + 0.11);
          oEnv.gain.setValueAtTime(0.0001, now + 0.01);
          oEnv.gain.linearRampToValueAtTime(0.055 * amp, now + 0.025);
          oEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
          o.connect(oEnv); o.start(now + 0.01); o.stop(now + 0.16);
          return n;
        });
      } catch (_) {}
    }
    function playOarStroke() {
      try {
        if (!isEnabled()) return;
        const now = ac.currentTime;
        transient((own, src) => {
          const n = src(ac.createBufferSource()), env = own(gain(0, g.master));
          const lp = own(filter('lowpass', 620, 0.8, env));
          n.buffer = g.pink;
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(0.13, now + 0.09);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
          n.connect(lp); n.start(now, rnd(0, 3.0)); n.stop(now + 0.45);
          const wOsc = src(ac.createOscillator()), wEnv = own(gain(0, g.master));
          wOsc.type = 'triangle';
          wOsc.frequency.setValueAtTime(rnd(165, 205), now + 0.03);
          wOsc.frequency.exponentialRampToValueAtTime(rnd(115, 145), now + 0.24);
          wEnv.gain.setValueAtTime(0.0001, now + 0.03);
          wEnv.gain.linearRampToValueAtTime(0.024, now + 0.08);
          wEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
          wOsc.connect(wEnv); wOsc.start(now + 0.03); wOsc.stop(now + 0.28);
          return n;
        });
      } catch (_) {}
    }
    function playWindRustle() {
      try {
        if (!isEnabled()) return;
        const now = ac.currentTime;
        transient((own, src) => {
          const n = src(ac.createBufferSource()), env = own(gain(0, g.master));
          const bp = own(filter('bandpass', 1450, 0.9, env));
          n.buffer = g.pink;
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(0.14, now + 0.16);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
          n.connect(bp); n.start(now, rnd(0, 3.0)); n.stop(now + 0.82);
          return n;
        });
      } catch (_) {}
    }
    function playCraneCall() {
      try {
        if (!isEnabled()) return;
        const now = ac.currentTime, side = rnd(-0.62, 0.62);
        transient((own, src) => {
          const p = panNode(g.master);
          if (p) { own(p); p.pan.value = side; }
          const out = p || g.master;
          if (g.valleyRev) {
            const send = own(gain(0.55, g.valleyRev));
            out.connect(send);
          }
          const body = own(filter('bandpass', 1480, 2.2, out));
          const env = own(gain(0, body));
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(0.085, now + 0.065);
          env.gain.exponentialRampToValueAtTime(0.048, now + 0.26);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 0.64);
          const o1 = src(ac.createOscillator());
          o1.type = 'sawtooth';
          o1.frequency.setValueAtTime(980, now);
          o1.frequency.exponentialRampToValueAtTime(1440, now + 0.14);
          o1.frequency.exponentialRampToValueAtTime(1120, now + 0.58);
          o1.connect(env); o1.start(now); o1.stop(now + 0.66);
          const vib = src(ac.createOscillator()), vAmt = own(gain(24, o1.frequency));
          vib.frequency.value = 28;
          vib.connect(vAmt); vib.start(now); vib.stop(now + 0.66);
          return o1;
        });
      } catch (_) {}
    }
    function playFigureCue(style = 'staff') {
      try {
        if (!isEnabled()) return;
        const now = ac.currentTime;
        if (style === 'staff') {
          /* Gentle bamboo walking staff tapping twice on warm cedar plank / stone */
          [0, 0.19].forEach((dt, idx) => {
            transient((own, src) => {
              const t0 = now + dt;
              const n = src(ac.createBufferSource()), env = own(gain(0, g.master));
              const bp = own(filter('bandpass', idx ? 640 : 580, 4.2, env));
              n.buffer = g.pink;
              env.gain.setValueAtTime(0.0001, t0);
              env.gain.linearRampToValueAtTime(idx ? 0.12 : 0.16, t0 + 0.006);
              env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.085);
              n.connect(bp); n.start(t0, rnd(0, 2.0)); n.stop(t0 + 0.095);
              return n;
            });
          });
          stringNote(293.7, now + 0.08, 0.10, 'serene');
        } else if (style === 'fan') {
          /* Crisp silk round-fan flutter breeze + airy guqin harmonic */
          transient((own, src) => {
            const n = src(ac.createBufferSource()), env = own(gain(0, g.master));
            const bp = own(filter('bandpass', 1850, 1.4, env));
            bp.frequency.exponentialRampToValueAtTime(920, now + 0.24);
            n.buffer = g.pink;
            env.gain.setValueAtTime(0.0001, now);
            env.gain.linearRampToValueAtTime(0.11, now + 0.05);
            env.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
            n.connect(bp); n.start(now, rnd(0, 2.5)); n.stop(now + 0.30);
            return n;
          });
          stringNote(392.0, now + 0.06, 0.095, 'bright');
        } else {
          /* Soft silk wide-sleeve brush + gentle water-side guqin harmonic */
          transient((own, src) => {
            const n = src(ac.createBufferSource()), env = own(gain(0, g.master));
            const bp = own(filter('bandpass', 1150, 1.1, env));
            n.buffer = g.pink;
            env.gain.setValueAtTime(0.0001, now);
            env.gain.linearRampToValueAtTime(0.085, now + 0.08);
            env.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
            n.connect(bp); n.start(now, rnd(0, 2.5)); n.stop(now + 0.36);
            return n;
          });
          stringNote(329.6, now + 0.07, 0.095, 'serene');
        }
      } catch (_) {}
    }
    function stopVoice() {
      voiceTicket++;
      try {
        if (activeVoiceSrc) {
          activeVoiceSrc.onended = null;
          try { activeVoiceSrc.stop(); } catch (_) {}
          try { activeVoiceSrc.disconnect(); } catch (_) {}
          activeVoiceSrc = null;
        }
        if (ac && g?.ambBus && ac.state === 'running') {
          smooth(g.ambBus.gain, mixVol.amb, 0.28, true);
        }
      } catch (_) {}
    }
    async function playVoice(voiceKey, pan = 0) {
      if (!voiceKey) return false;
      const ticket = ++voiceTicket;
      try {
        if (!isEnabled()) {
          const ok = await enable();
          if (!ok || ticket !== voiceTicket) return false;
        }
        if (activeVoiceSrc) {
          activeVoiceSrc.onended = null;
          try { activeVoiceSrc.stop(); } catch (_) {}
          try { activeVoiceSrc.disconnect(); } catch (_) {}
          activeVoiceSrc = null;
        }
        const url = `audio/voices/${voiceKey}.mp3`;
        let buf = voiceBufCache.get(url);
        if (!buf) {
          const res = await fetch(url);
          if (!res.ok) return false;
          const ab = await res.arrayBuffer();
          if (!ac || ac.state === 'closed' || ticket !== voiceTicket) return false;
          buf = await ac.decodeAudioData(ab);
          voiceBufCache.set(url, buf);
        }
        if (!ac || !g || ac.state !== 'running' || ticket !== voiceTicket) return false;
        const src = ac.createBufferSource();
        src.buffer = buf;
        /* T1: Gentle 3D stereo voice panning toward the speaking scholar's world direction */
        const vPan = panNode(g.voiceBus);
        if (vPan) {
          vPan.pan.value = clamp(num(pan, 0), -0.68, 0.68);
          src.connect(vPan);
        } else {
          src.connect(g.voiceBus);
        }
        activeVoiceSrc = src;
        lastVoiceKey = voiceKey;
        lastVoicePan = pan;
        voiceStartAc = ac.currentTime;
        voiceDur = buf.duration || 0;
        smooth(g.ambBus.gain, 0.42 * mixVol.amb, 0.18, true);
        src.onended = () => {
          if (vPan) { try { vPan.disconnect(); } catch (_) {} }
          if (activeVoiceSrc === src) {
            activeVoiceSrc = null;
            voiceStartAc = 0;
            if (ac && g?.ambBus && ac.state === 'running') {
              smooth(g.ambBus.gain, mixVol.amb, 0.36, true);
            }
          }
        };
        src.start(0);
        return true;
      } catch (_) {
        if (ac && g?.ambBus && ac.state === 'running') smooth(g.ambBus.gain, mixVol.amb, 0.28, true);
        return false;
      }
    }
    function replayVoice() {
      if (!lastVoiceKey) return Promise.resolve(false);
      return playVoice(lastVoiceKey, lastVoicePan);
    }
    function getVoiceProgress() {
      if (!activeVoiceSrc || !ac || !voiceDur) {
        return { playing: false, progress: 0, key: lastVoiceKey };
      }
      const p = clamp((ac.currentTime - voiceStartAc) / voiceDur, 0, 1);
      return { playing: true, progress: p, key: lastVoiceKey };
    }
    function playDistantThunder() {
      try {
        if (!isEnabled()) return;
        const now = ac.currentTime;
        transient((own, src) => {
          const n = src(ac.createBufferSource()), env = own(gain(0, g.ambBus));
          const lp = own(filter('lowpass', rnd(92, 135), 0.72, env));
          n.buffer = g.pink;
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(0.22, now + 0.55);
          env.gain.linearRampToValueAtTime(0.14, now + 1.45);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
          n.connect(lp); n.start(now, rnd(0, 1.5)); n.stop(now + 3.5);
          return n;
        });
      } catch (_) {}
    }
    function playAmbientPhrase(style = 'serene') {
      try {
        if (!isEnabled()) return;
        const now = ac.currentTime;
        const bank = gestures[style] || gestures.serene;
        const notes = bank[Math.floor(Math.random() * bank.length)];
        let when = now + 0.04;
        notes.forEach((n, idx) => {
          stringNote(tuning[n], when, (idx === 0 ? 0.115 : 0.095) * rnd(0.85, 1.05), style);
          when += rnd(0.45, 0.72);
        });
        /* Soft bamboo Xiao (洞箫) airy harmonic drone on ~55% of phrases */
        if (Math.random() < 0.55) {
          const fXiao = tuning[notes[0]] * 2.0;
          const dur = rnd(2.8, 4.2);
          transient((own, src) => {
            const bus = own(gain(0, g.qin));
            const lp = own(filter('lowpass', fXiao * 2.4, 0.8, bus));
            const o = src(ac.createOscillator());
            o.type = 'triangle';
            o.frequency.setValueAtTime(fXiao * 0.992, now + 0.18);
            o.frequency.linearRampToValueAtTime(fXiao, now + 0.65);
            const vib = src(ac.createOscillator()), vGain = own(gain(3.2, o.frequency));
            vib.frequency.value = rnd(4.2, 5.2);
            vib.connect(vGain); vib.start(now + 0.18); vib.stop(now + 0.18 + dur);
            const breath = src(ac.createBufferSource());
            const bFilt = own(filter('bandpass', fXiao, 4.5, bus));
            const bGain = own(gain(0.025, bFilt));
            breath.buffer = g.pink;
            breath.connect(bGain); breath.start(now + 0.18, rnd(0, 2.5)); breath.stop(now + 0.18 + dur);
            bus.gain.setValueAtTime(0.0001, now + 0.18);
            bus.gain.linearRampToValueAtTime(0.042, now + 1.05);
            bus.gain.exponentialRampToValueAtTime(0.0001, now + 0.18 + dur);
            o.connect(lp); o.start(now + 0.18); o.stop(now + 0.22 + dur);
            return o;
          });
        }
      } catch (_) {}
    }
    function playRopeUntie() {
      try {
        if (!isEnabled()) return;
        const now = ac.currentTime;
        /* Hemp rope uncoiling friction + soft wood creak + bow splash */
        transient((own, src) => {
          const n = src(ac.createBufferSource()), env = own(gain(0, g.master));
          const bp = own(filter('bandpass', 920, 1.8, env));
          bp.frequency.exponentialRampToValueAtTime(520, now + 0.34);
          n.buffer = g.pink;
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(0.11, now + 0.05);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
          n.connect(bp); n.start(now, rnd(0, 2.5)); n.stop(now + 0.38);
          return n;
        });
        playSplash(0.55);
      } catch (_) {}
    }
    function playDockBump() {
      try {
        if (!isEnabled()) return;
        const now = ac.currentTime;
        /* Hollow wooden hull bumping gently against cedar mooring post + splash */
        transient((own, src) => {
          const n = src(ac.createBufferSource()), env = own(gain(0, g.master));
          const bp = own(filter('bandpass', 165, 3.2, env));
          n.buffer = g.pink;
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(0.22, now + 0.014);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
          n.connect(bp); n.start(now, rnd(0, 2.5)); n.stop(now + 0.26);
          return n;
        });
        playSplash(0.45);
      } catch (_) {}
    }
    function setMixVolumes(patch = {}) {
      if (Number.isFinite(patch.amb)) mixVol.amb = clamp(patch.amb, 0, 1.5);
      if (Number.isFinite(patch.voice)) mixVol.voice = clamp(patch.voice, 0, 1.5);
      if (Number.isFinite(patch.music)) mixVol.music = clamp(patch.music, 0, 1.5);
      if (ac && g && ac.state === 'running') {
        smooth(g.ambBus.gain, activeVoiceSrc ? 0.42 * mixVol.amb : mixVol.amb, 0.12, true);
        smooth(g.voiceBus.gain, 0.96 * mixVol.voice, 0.12, true);
        smooth(g.qin.gain, 0.76 * mixVol.music, 0.12, true);
      }
    }
    function setBgmEnabled(on) {
      bgmEnabled = Boolean(on);
      if (bgmEnabled && ac && ac.state === 'running') {
        nextBgm = Math.min(nextBgm, ac.currentTime + 0.4);
      }
      return bgmEnabled;
    }
    function playLandmarkChime(kind = 'windchime', side = 0) {
      try {
        if (!isEnabled()) return;
        const now = ac.currentTime;
        const freqs = kind === 'bell' ? [261.6, 523.3] : [659.3, 987.8, 1318.5];
        const dur = kind === 'bell' ? 2.6 : 1.5;
        freqs.forEach((f, idx) => {
          transient((own, src) => {
            const p = panNode(g.qin);
            if (p) { own(p); p.pan.value = side; }
            const o = src(ac.createOscillator()), env = own(gain(0, p || g.qin));
            o.type = 'sine'; o.frequency.value = f * rnd(0.996, 1.004);
            const t0 = now + idx * (kind === 'bell' ? 0.01 : 0.14);
            const peak = kind === 'bell' ? (idx ? 0.014 : 0.032) : (0.018 / (idx + 1));
            env.gain.setValueAtTime(0.00005, t0);
            env.gain.linearRampToValueAtTime(peak, t0 + 0.016);
            env.gain.exponentialRampToValueAtTime(0.00005, t0 + dur);
            o.connect(env); o.start(t0); o.stop(t0 + dur + 0.05);
            return o;
          });
        });
      } catch (_) {}
    }
    function playLanternChime() {
      try {
        if (!isEnabled()) return;
        const now = ac.currentTime;
        [523.3, 784.0].forEach((f, idx) => {
          transient((own, src) => {
            const o = src(ac.createOscillator()), env = own(gain(0, g.qin));
            o.type = 'sine'; o.frequency.value = f;
            const t0 = now + idx * 0.07;
            env.gain.setValueAtTime(0.0001, t0);
            env.gain.linearRampToValueAtTime(idx ? 0.06 : 0.09, t0 + 0.012);
            env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.95);
            o.connect(env); o.start(t0); o.stop(t0 + 1.0);
            return o;
          });
        });
      } catch (_) {}
    }
    function playFootstep(surface = 'mountain', sprinting = false) {
      try {
        if (!isEnabled()) return;
        const now = ac.currentTime;
        const gainMul = sprinting ? 1.32 : 0.92;
        if (surface === 'water') {
          playSplash(sprinting ? 0.62 : 0.42);
          return;
        }
        transient((own, src) => {
          const isWood = surface === 'bridge' || surface === 'pier';
          /* 1. Natural sole scuff / gravel crunch from filtered noise */
          const scuff = src(ac.createBufferSource()), sEnv = own(gain(0, g.master));
          const sBp = own(filter('bandpass', isWood ? rnd(520, 780) : rnd(950, 1750), isWood ? 1.8 : 1.15, sEnv));
          scuff.buffer = isWood ? g.pink : g.spray;
          sEnv.gain.setValueAtTime(0.0001, now);
          sEnv.gain.linearRampToValueAtTime((isWood ? 0.065 : 0.052) * gainMul, now + 0.012);
          sEnv.gain.exponentialRampToValueAtTime(0.0001, now + (isWood ? 0.09 : 0.11));
          scuff.connect(sBp); scuff.start(now, rnd(0, 1.8)); scuff.stop(now + 0.13);

          /* 2. Soft low-end heel-strike body resonance (hollow cedar plank + subtle bridge cavity reverb vs damp earth) */
          const thud = src(ac.createBufferSource()), tEnv = own(gain(0, g.master));
          const tLp = own(filter(isWood ? 'bandpass' : 'lowpass', isWood ? rnd(185, 255) : rnd(125, 175), isWood ? 3.2 : 0.9, tEnv));
          thud.buffer = g.pink;
          tEnv.gain.setValueAtTime(0.0001, now);
          tEnv.gain.linearRampToValueAtTime((isWood ? 0.15 : 0.12) * gainMul, now + 0.009);
          tEnv.gain.exponentialRampToValueAtTime(0.0001, now + (isWood ? 0.115 : 0.095));
          thud.connect(tLp);
          if (isWood && g.valleyRev) {
            const bridgeSend = own(gain(0.24, g.valleyRev));
            tEnv.connect(bridgeSend);
          }
          thud.start(now, rnd(0, 2.5)); thud.stop(now + 0.13);
          return scuff;
        });
        /* I4: Occasional subtle aged-cedar bridge plank creak underfoot */
        if ((surface === 'bridge' || surface === 'pier') && Math.random() < 0.24) {
          transient((own, src) => {
            const o = src(ac.createOscillator()), env = own(gain(0, g.master));
            const bp = own(filter('bandpass', rnd(340, 480), 6.0, env));
            o.type = 'sawtooth';
            const f0 = rnd(260, 350);
            o.frequency.setValueAtTime(f0, now + 0.02);
            o.frequency.exponentialRampToValueAtTime(f0 * 0.78, now + 0.16);
            env.gain.setValueAtTime(0.0001, now + 0.02);
            env.gain.linearRampToValueAtTime(0.018, now + 0.055);
            env.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
            o.connect(bp); o.start(now + 0.02); o.stop(now + 0.19);
            return o;
          });
        }
      } catch (_) {}
    }
    /* I1: Interactive 5-note Pentatonic Guqin Pluck (宫 商 角 徴 羽) */
    function playGuqinNote(idx = 0) {
      try {
        if (!isEnabled()) return;
        const notes = [293.66, 329.63, 392.00, 440.00, 493.88];
        const f = notes[((idx | 0) % 5 + 5) % 5];
        stringNote(f, ac.currentTime + 0.008, 0.17, 'bright');
      } catch (_) {}
    }
    /* S1: White Egret startled wing-flutter + shallow water take-off splash */
    function playEgretFlush() {
      try {
        if (!isEnabled()) return;
        const now = ac.currentTime;
        playSplash(0.45);
        [0.04, 0.19, 0.35, 0.52].forEach((dt, idx) => {
          transient((own, src) => {
            const t0 = now + dt;
            const n = src(ac.createBufferSource()), env = own(gain(0, g.master));
            const bp = own(filter('bandpass', 620 + idx * 90, 1.3, env));
            n.buffer = g.pink;
            env.gain.setValueAtTime(0.0001, t0);
            env.gain.linearRampToValueAtTime(0.085 * (1 - idx * 0.16), t0 + 0.035);
            env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
            n.connect(bp); n.start(t0, rnd(0, 2.0)); n.stop(t0 + 0.16);
            return n;
          });
        });
      } catch (_) {}
    }
    function playFeedKoi() {
      try {
        if (!isEnabled()) return;
        const now = ac.currentTime;
        [0, 0.11, 0.23, 0.38].forEach((dt, idx) => {
          transient((own, src) => {
            const t0 = now + dt;
            const o = src(ac.createOscillator()), env = own(gain(0, g.master));
            o.type = 'sine';
            const f0 = rnd(540, 820) + idx * 70;
            o.frequency.setValueAtTime(f0, t0);
            o.frequency.exponentialRampToValueAtTime(f0 * 1.42, t0 + 0.055);
            env.gain.setValueAtTime(0.0001, t0);
            env.gain.linearRampToValueAtTime(0.055, t0 + 0.008);
            env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.075);
            o.connect(env); o.start(t0); o.stop(t0 + 0.09);
            return o;
          });
        });
      } catch (_) {}
    }
    function playLanternRelease() {
      try {
        if (!isEnabled()) return;
        playSplash(0.38);
        playLanternChime();
      } catch (_) {}
    }
    function playWalkJump(isDouble = false) {
      try {
        if (!isEnabled()) return;
        const now = ac.currentTime;
        transient((own, src) => {
          const n = src(ac.createBufferSource()), env = own(gain(0, g.master));
          const bp = own(filter('bandpass', isDouble ? 1150 : 620, 1.1, env));
          bp.frequency.exponentialRampToValueAtTime(isDouble ? 2100 : 1080, now + 0.16);
          n.buffer = g.pink;
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(isDouble ? 0.09 : 0.065, now + 0.04);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 0.20);
          n.connect(bp); n.start(now, rnd(0, 2.5)); n.stop(now + 0.22);
          return n;
        });
      } catch (_) {}
    }
    function playWalkLand(surface = 'mountain', impact = 0.12) {
      try {
        if (!isEnabled()) return;
        if (surface === 'water') {
          playSplash(clamp(0.55 + impact * 2.4, 0.5, 1.15));
          return;
        }
        const now = ac.currentTime, amp = clamp(0.85 + impact * 3.2, 0.7, 1.6);
        transient((own, src) => {
          const isWood = surface === 'bridge' || surface === 'pier';
          const n = src(ac.createBufferSource()), env = own(gain(0, g.master));
          const lp = own(filter(isWood ? 'bandpass' : 'lowpass', isWood ? 210 : 150, isWood ? 2.6 : 0.85, env));
          n.buffer = g.pink;
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(0.16 * amp, now + 0.012);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
          n.connect(lp); n.start(now, rnd(0, 2.5)); n.stop(now + 0.18);
          return n;
        });
      } catch (_) {}
    }
    /* S2: Automatically suspend WebAudio when browser tab is hidden to save battery */
    if (w.document && !w.__shanheAudioVisBound) {
      w.__shanheAudioVisBound = true;
      w.document.addEventListener('visibilitychange', () => {
        if (!ac || !wanted) return;
        if (w.document.hidden) { try { ac.suspend(); } catch (_) {} }
        else { try { ac.resume(); } catch (_) {} }
      });
    }
    return {
      toggle: () => wanted ? Promise.resolve(disable()) : enable(),
      enable, disable, isEnabled, update, playGuqin, playGuqinNote, playBird, playEgretFlush,
      playSplash, playOarStroke, playWindRustle, playCraneCall, playLanternChime,
      playRopeUntie, playDockBump, setMixVolumes, setBgmEnabled, isBgmEnabled: () => bgmEnabled,
      getAudioStream: () => (isEnabled() && g?.recDest ? g.recDest.stream : null),
      playFigureCue, playVoice, stopVoice, replayVoice, getVoiceProgress, playDistantThunder, playFeedKoi, playLanternRelease,
      playFootstep, playWalkJump, playWalkLand
    };
  };

  const paperInk = '#243d34', silkInk = '#b9a882', paper = '#f1ebda';
  const brush = '"KaiTi","STKaiti","Kaiti SC","Songti SC","SimSun",serif';
  const book = '"Songti SC","STSong","SimSun","Noto Serif CJK SC",serif';
  function paperGround(ctx, width, height) {
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, width, height);
    const wash = ctx.createLinearGradient(0, 0, width, height);
    wash.addColorStop(0, 'rgba(173,140,87,0.073)');
    wash.addColorStop(0.44, 'rgba(255,255,247,0.14)');
    wash.addColorStop(1, 'rgba(169,132,79,0.095)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, height);
    let seed = 0x51bbd413;
    function rand() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const area = width * height;
    ctx.fillStyle = 'rgba(107,83,51,0.095)';
    for (let i = 0, n = Math.min(23000, area / 67); i < n; i++) {
      ctx.fillRect(rand() * width, rand() * height, 0.42 + rand() * 1.3, 0.4 + rand() * 0.85);
    }
    ctx.lineWidth = 0.66;
    for (let layer = 0; layer < 2; layer++) {
      ctx.strokeStyle = layer ? 'rgba(255,253,237,0.41)' : 'rgba(132,110,78,0.13)';
      ctx.beginPath();
      for (let i = 0, n = Math.min(4400, area / 470); i < n; i++) {
        const x = rand() * width, y = rand() * height, dx = (rand() - 0.46) * 6.2;
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + dx * 0.45, y - 0.7, x + dx, y + rand() * 2.9 - 1.1);
      }
      ctx.stroke();
    }
  }
  function border(ctx, x, y, width, height, color, line) {
    ctx.strokeStyle = color;
    ctx.lineWidth = line;
    ctx.strokeRect(x, y, width, height);
  }
  function shortText(x, max = 120) {
    return Array.from(str(x).trim()).slice(0, max).join('');
  }
  function vertical(ctx, lines, xLeft, xRight, top, bottom, preferred, min, family, color) {
    const strings = lines.map(s => Array.from(s.replace(/[\s《》〈〉，。；、,;]+/gu, ''))).filter(s => s.length);
    if (!strings.length || bottom <= top || xRight <= xLeft) return;
    let size = preferred, rows, pitch, advance, slots;
    for (;;) {
      pitch = size * 1.16;
      advance = size * 1.36;
      rows = Math.max(1, Math.floor((bottom - top) / pitch));
      slots = Math.max(1, Math.floor((xRight - xLeft) / advance));
      if (strings.reduce((a, b) => a + Math.ceil(b.length / rows), 0) <= slots || size <= min) break;
      size--;
    }
    const cols = [];
    for (const s of strings) {
      for (let i = 0; i < s.length; i += rows) cols.push(s.slice(i, i + rows));
    }
    if (cols.length > slots) {
      cols.length = slots;
      cols[slots - 1][cols[slots - 1].length - 1] = '⋮';
    }
    ctx.save();
    ctx.font = `${size}px ${family}`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    cols.forEach((column, c) => {
      const x = xRight - advance * (c + 0.5);
      column.forEach((ch, r) => ctx.fillText(ch, x, top + pitch * (r + 0.5), size * 1.12));
    });
    ctx.restore();
  }
  function seasonName(date) {
    try {
      const parts = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
        year: 'numeric', month: 'long'
      }).formatToParts(date);
      const year = parts.find(p => p.type === 'yearName')?.value;
      const month = parts.find(p => p.type === 'month')?.value.replace(/[闰閏月]/g, '');
      const months = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
      let i = months.indexOf(month);
      if (i < 0 && month === '冬') i = 10;
      if (i < 0 && (month === '腊' || month === '臘')) i = 11;
      if (i < 0 && month === '一') i = 0;
      if (year && i >= 0) return year + '孟仲季'[i % 3] + '春夏秋冬'[Math.floor(i / 3)];
      if (year) return year + '年';
    } catch (_) {}
    return String(date.getFullYear()).replace(/\d/g, d => '〇一二三四五六七八九'[Number(d)]) + '年';
  }
  function seal(ctx, cx, cy, size, style = 'baiwen') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.033);
    ctx.scale(size / 64, size / 64);
    ctx.translate(-32, -32);
    const isZhuwen = style === 'zhuwen';
    if (isZhuwen) {
      ctx.fillStyle = paper;
      ctx.fillRect(1, 1, 62, 62);
      border(ctx, 2.4, 2.4, 59.2, 59.2, '#a13d30', 2.8);
      border(ctx, 6.2, 6.2, 51.6, 51.6, 'rgba(161,61,48,0.45)', 0.9);
      ctx.fillStyle = '#a13d30';
    } else {
      ctx.fillStyle = '#a13d30';
      ctx.beginPath();
      ctx.moveTo(1.3, 0.9); ctx.lineTo(61.7, 0.3); ctx.lineTo(63.4, 2.1);
      ctx.lineTo(63, 61.9); ctx.lineTo(61.8, 63.4); ctx.lineTo(0.8, 62.7);
      ctx.lineTo(0.3, 2.2); ctx.closePath(); ctx.fill();
      border(ctx, 3.3, 3.4, 57.3, 56.9, '#f4dfbf', 1.15);
      ctx.fillStyle = '#fff3df';
    }
    ctx.font = 'bold 25px "STLiti","LiSu","STFangsong","FangSong","KaiTi",serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Seal order is top-to-bottom, starting with the right-hand pair.
    ctx.fillText('山', 45.3, 19, 24);
    ctx.fillText('河', 45.3, 45.5, 24);
    ctx.fillText('游', 18.9, 19, 24);
    ctx.fillText('观', 18.9, 45.5, 24);
    if (!isZhuwen) {
      ctx.fillStyle = 'rgba(244,231,203,0.53)';
      for (let i = 1; i <= 95; i++) {
        const x = ((i * 157 + i * i * 7) % 619) / 10 + 0.7;
        const y = ((i * 263 + i * i * 3) % 617) / 10 + 0.8;
        ctx.fillRect(x, y, i % 4 === 0 ? 1.63 : 0.79, i % 3 === 0 ? 1.02 : 0.59);
      }
      ctx.fillStyle = paper;
      [[0.2, 13, 2.1, 1.1], [61.7, 38, 2.3, 1.6], [24, 0, 1.6, 2.2], [8, 61.2, 1.3, 2.3]]
        .forEach(r => ctx.fillRect(...r));
    }
    ctx.restore();
  }

  w.createPostcardRenderer = function () {
    function render(sourceCanvas, options = {}) {
      options = options || {};
      const sw = num(sourceCanvas?.width, 0), sh = num(sourceCanvas?.height, 0);
      if (sw <= 0 || sh <= 0) throw new TypeError('题笺需要非空的画面 canvas');
      const isVertical = options.layout === 'vertical';
      const sealStyle = options.sealStyle === 'zhuwen' ? 'zhuwen' : 'baiwen';
      const FILTER_MAP = {
        orig: 'none',
        ink: 'grayscale(0.58) contrast(1.08) sepia(0.22) brightness(1.04)',
        gold: 'saturate(1.26) contrast(1.07) sepia(0.12)',
        moon: 'hue-rotate(12deg) saturate(0.88) brightness(0.92) contrast(1.08)'
      };
      const imgFilter = FILTER_MAP[options.filter] || 'none';
      const title = shortText(options.title) || '山水游观';
      const author = shortText(options.author), era = shortText(options.era);
      const place = shortText(options.spotName) || '山水间';
      const sy = shortText(options.sanyuanLabel);
      const mood = shortText(options.moodLabel), weather = shortText(options.weatherLabel);
      let lines = (Array.isArray(options.poemLines) ? options.poemLines : [options.poemLines])
        .slice(0, 32).flatMap(s => shortText(s, 512).split(/[\r\n，,。！？!?；;]+/)).map(s => s.trim()).filter(Boolean);
      if (!lines.length) lines = ['山光自入无声画', '一水徐开不尽天'];
      const date = new Date();
      const canvas = w.document.createElement('canvas');

      if (isVertical) {
        /* Hanging Scroll (竖轴装裱) layout */
        canvas.width = 920;
        canvas.height = 1360;
        const W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) throw new Error('Canvas 2D 不可用');
        paperGround(ctx, W, H);
        border(ctx, 16, 16, W - 32, H - 32, paperInk, 1.6);
        border(ctx, 22, 22, W - 44, H - 44, silkInk, 0.9);
        const padX = 46, imgW = W - padX * 2, imgH = 740, imgY = 66;
        ctx.fillStyle = paperInk;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        ctx.font = `15px ${book}`;
        ctx.fillText('山 河 游 观   /   竖 轴 画 笺', padX, 42);
        ctx.textAlign = 'right';
        ctx.fillText(seasonName(date), W - padX, 42);

        /* Center-crop source canvas neatly into hanging scroll painting aperture */
        const srcAsp = sw / sh, dstAsp = imgW / imgH;
        let sx = 0, sy0 = 0, scw = sw, sch = sh;
        if (srcAsp > dstAsp) { scw = sh * dstAsp; sx = (sw - scw) * 0.5; }
        else { sch = sw / dstAsp; sy0 = (sh - sch) * 0.5; }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.save();
        ctx.filter = imgFilter;
        ctx.drawImage(sourceCanvas, sx, sy0, scw, sch, padX, imgY, imgW, imgH);
        ctx.restore();
        border(ctx, padX - 0.5, imgY - 0.5, imgW + 1, imgH + 1, paperInk, 1.1);
        border(ctx, padX - 4, imgY - 4, imgW + 8, imgH + 8, silkInk, 0.9);

        const colTop = imgY + imgH + 34, colBot = H - 78;
        ctx.strokeStyle = silkInk;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(padX, colTop - 14); ctx.lineTo(W - padX, colTop - 14);
        ctx.stroke();

        const ss = 54;
        vertical(ctx, lines, W * 0.34, W - padX, colTop, colBot, 34, 14, brush, '#28392f');
        vertical(ctx, [
          title,
          [place, sy].filter(Boolean).join('·'),
          [mood, weather].filter(Boolean).join('·')
        ], padX + 8, W * 0.32, colTop + 6, colBot - ss - 16, 19, 10, book, '#535548');
        seal(ctx, padX + 68, colBot - ss / 2 - 4, ss, sealStyle);

        ctx.font = `15px ${book}`;
        ctx.fillStyle = paperInk;
        ctx.textAlign = 'left';
        ctx.fillText([`《${title}》`, era, author].filter(Boolean).join('　'), padX, H - 40);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#626656';
        ctx.fillText('山河游观　制笺', W - padX, H - 40);
      } else {
        const imgW = Math.round(clamp(sw, 1120, 1400));
        const imgH = Math.round(clamp(imgW * sh / sw, 200, 3000));
        canvas.width = imgW + 280;
        canvas.height = imgH + 92;
        const W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) throw new Error('Canvas 2D 不可用');

        paperGround(ctx, W, H);
        border(ctx, 12.5, 12.5, W - 25, H - 25, paperInk, 1.5);
        border(ctx, 17.5, 17.5, W - 35, H - 35, silkInk, 0.9);
        const x = 29, y = 46;
        const factor = Math.min(imgW / sw, imgH / sh);
        const dw = Math.min(imgW, sw * factor), dh = Math.min(imgH, sh * factor);
        const dx = x + (imgW - dw) / 2, dy = y + (imgH - dh) / 2;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.save();
        ctx.filter = imgFilter;
        ctx.drawImage(sourceCanvas, 0, 0, sw, sh, dx, dy, dw, dh);
        ctx.restore();
        border(ctx, dx - 0.5, dy - 0.5, dw + 1, dh + 1, paperInk, 1.0);
        border(ctx, dx - 3.5, dy - 3.5, dw + 7, dh + 7, silkInk, 0.85);

        const L = x + imgW + 17, R = W - 30, split = L + (R - L) * 0.435;
        ctx.strokeStyle = silkInk;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(L - 5.5, y - 3); ctx.lineTo(L - 5.5, y + imgH + 3);
        ctx.stroke();

        ctx.fillStyle = paperInk;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        ctx.font = `14px ${book}`;
        ctx.fillText('山 河 游 观   /   山 水 画 笺', x, 31, imgW);
        ctx.textAlign = 'right';
        ctx.fillText('题　跋', R, 31);
        const ss = clamp(imgH * 0.145, 39, 53);
        vertical(ctx, lines, split + 3, R, y + 4, y + imgH - 4, 30, 11, brush, '#28392f');
        vertical(ctx, [
          title,
          [place, sy].filter(Boolean).join('·'),
          [seasonName(date), mood, weather].filter(Boolean).join('·')
        ], L + 1, split, y + 7, y + imgH - ss - 14, 17, 9, book, '#535548');
        seal(ctx, (L + split) / 2, y + imgH - ss / 2 - 4, ss, sealStyle);

        ctx.font = `15px ${book}`;
        ctx.fillStyle = paperInk;
        ctx.textAlign = 'left';
        ctx.fillText([`《${title}》`, era, author].filter(Boolean).join('　'), x, H - 31, imgW * 0.59);
        ctx.textAlign = 'right';
        ctx.font = `13px ${book}`;
        ctx.fillStyle = '#626656';
        ctx.fillText([place, sy, mood, weather].filter(Boolean).join(' · '), x + imgW, H - 31, imgW * 0.39);
        ctx.fillText('山河游观　制笺', R, H - 31, R - L);
      }

      const pad = n => String(n).padStart(2, '0');
      const stamp = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-` +
        `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
      const stem = shortText([title, place, sy].filter(Boolean).join('-'), 72)
        .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').replace(/[.\s]+$/g, '');
      return { dataUrl: canvas.toDataURL('image/png'), filename: `山河游观-${stem}-${stamp}.png` };
    }
    return { render };
  };
})(window);
