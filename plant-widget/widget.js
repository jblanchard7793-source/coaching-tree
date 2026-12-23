// A houseplant to water, trim and move between sun and shade. How it is cared for on 3 days decides which flower opens.
const M = Modifier, P = ColorProvider, middle = Alignment.CenterVertically, gap = n => Arrangement.spacedBy(n);
const K = { ground: P("#DDEFD8", "#12301F"), ink: P("#12301F", "#FFFFFF"), soft: P("#3A5A45", "#B4CDBC"), box: P("#C4DFBE", "#1E4630"), line: P("#6E9478", "#5C8A6C"), accent: P("#1F6B3A", "#9BE0AE"), onAccent: P("#FFFFFF", "#12301F"), track: P("#B2D3AC", "#2C5A3F"),
  leaf: P("#2F8A4A", "#5DBB78"), stem: P("#256F3B", "#469C60"), shoot: P("#8DB52F", "#B5D95A"), dry: P("#A08A3C", "#C2AC5E"), pot: P("#C4552D", "#D2673E"), rim: P("#A84421", "#B95430"), sun: P("#F7CF57", "#C99A2B") };
// The 4 flowers, the hardest first: the first one whose rule all 3 days meet is the one that opens.
const WAYS = [
  { id: "rose", name: "Rose", hint: "Trim each day", petal: "#E0588A", eye: "#A62C5B", n: 6, fits: d => d.trim },
  { id: "marigold", name: "Marigold", hint: "Sun, water by noon", petal: "#F08A1D", eye: "#B4530B", n: 9, fits: d => d.sun && d.hour < 12 },
  { id: "bell", name: "Bellflower", hint: "Shade, water after 6", petal: "#7A68DA", eye: "#F3E27A", n: 5, fits: d => !d.sun && d.hour >= 18 },
  { id: "daisy", name: "Daisy", hint: "Water on 3 days", petal: "#FFFFFF", eye: "#F2B51F", n: 8, fits: () => true },
];
const HOUR = 3600000, SHOOT = 18 * HOUR, GOAL = 3;
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  const p = {};
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date(when))) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const hourOf = ctx => Number(formatOf("en-US", { timeZone: ctx.timeZone, hour: "numeric", hourCycle: "h23" }).format(new Date(ctx.now)));

const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const pill = (text, onClick, fill, ink, m = M, enabled = true, high = 40) => Button(m.height(high), { onClick, enabled, shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: fill, contentColor: ink }), contentPadding: PaddingValues({ horizontal: 8 }) }, say(text, 15, FontWeight.SemiBold));
const disc = (icon, says, onClick, size = 40) => FilledIconButton(M.size(size), { onClick, colors: IconButtonDefaults.filledIconButtonColors({ containerColor: K.track, contentColor: K.ink }) }, Icon(icon, M.size(20), { bold: true, contentDescription: says }));

// PLANT STATE. Soil is 0 to 120: it dries by 40 a day in shade, 50 in sun. Over 100 is too wet, 0 drops the buds.
const rate = s => (s.sun ? 50 : 40) / DAY;
const look = ctx => {
  const s = ctx.state, at = s.at || ctx.now, today = dayOf(ctx.now, ctx.timeZone), soil = Math.max(0, s.soil - (ctx.now - at) * rate(s));
  const dryAt = at + s.soil / rate(s), third = s.days[GOAL - 1]?.day;
  const lost = ctx.now >= dryAt && !(third !== undefined && dayOf(dryAt, ctx.timeZone) > third), days = lost ? [] : s.days;
  const way = days.length ? WAYS.find(w => days.every(w.fits)) : null;
  return { soil, today, days, way, open: days.length >= GOAL && today > days[GOAL - 1].day, wet: soil > 100, shoots: Math.max(0, Math.min(3, Math.floor((ctx.now - (s.trimAt || at - SHOOT)) / SHOOT))) };
};
const settle = ctx => { const v = look(ctx), s = ctx.state; if (!s.trimAt) s.trimAt = ctx.now - SHOOT; s.soil = v.soil; s.at = ctx.now; s.days = v.days; return v; };

// THE DRAWING, in 100 x 120, the pot on its floor.
const oval = (d, x, y, rx, ry, color) => d.drawOval({ color, topLeft: Offset(x - rx, y - ry), size: Size(rx * 2, ry * 2) });
const bloom = (d, x, y, r, way) => {
  for (let i = 0; i < way.n; i++) { const a = i / way.n * Math.PI * 2 - Math.PI / 2; d.drawCircle({ color: way.petal, radius: r * (way.n > 7 ? 0.36 : 0.45), center: Offset(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6) }); }
  d.drawCircle({ color: way.eye, radius: r * 0.34, center: Offset(x, y) });
};
const flower = (way, s) => Canvas(M.size(s), { viewport: [40, 40] }, d => bloom(d, 20, 20, 19, way));
const plant = (s, v, m, says) => {
  const limp = v.soil <= 0 ? 2 : v.soil <= 30 ? 1 : 0, green = limp === 2 ? K.dry : K.leaf, n = Math.min(6, 4 + Math.floor(s.grown / 3)), top = 70 - n * 8 + limp * 5, lean = limp * 7, sky = Math.max(0, top - (v.open ? 27 : 18));   // the view ends just over the plant, so a young one is large too
  return Canvas(m.semantics({ contentDescription: says }), { viewport: [84, 120 - sky] }, c => c.translate(-8, -sky, () => { const d = c;
  if (s.sun) d.drawCircle({ color: K.sun, radius: 15, center: Offset(76, sky + 16) });
  const xAt = y => 50 + lean * ((88 - y) / (88 - top)) ** 2;
  const stroke = (path, color, width) => d.drawPath({ path: Path(path), color, style: Stroke({ width, cap: StrokeCap.Round }) });
  const leafAt = (x, y, k, size, color) => { const q = (a, b) => (x + a * k * size) + " " + (y + b * size); d.drawPath({ path: Path(limp ? `M${q(0, 0)}Q${q(16, -4)} ${q(23, 15)}Q${q(5, 14)} ${q(0, 0)}Z` : `M${q(0, 0)}Q${q(8, -16)} ${q(29, -11)}Q${q(19, 7)} ${q(0, 0)}Z`), color }); };
  for (let i = 0; i < v.shoots; i++) { const k = i % 2 ? -1 : 1, y = 66 - i * 9, x = xAt(y), ex = x + k * (27 - i * 3), ey = y - 24 + limp * 12; stroke(`M${x} ${y}Q${x + k * 19} ${y} ${ex} ${ey}`, K.shoot, 3); oval(d, ex, ey - 4, 4, 7, K.shoot); }
  stroke(`M50 90Q50 ${(90 + top) / 2} ${xAt(top)} ${top}`, K.stem, 5);
  for (let i = 0; i < n; i++) { const y = 72 - i * 8 + limp * (i / n) * 5; leafAt(xAt(y), y, i % 2 ? -1 : 1, 1 - i * 0.07, green); }
  const x = xAt(top);
  if (v.open) bloom(d, x, top - 6, 19, v.way);
  else if (v.days.length) oval(d, x, top - 5, 3 + v.days.length * 1.5, 5 + v.days.length * 2, v.way.petal);
  else oval(d, x, top - 3, 4, 7, green);
  d.drawPath({ path: Path("M33 94L67 94L62 118L38 118Z"), color: K.pot });
  d.drawRoundRect({ color: K.rim, topLeft: Offset(29, 87), size: Size(42, 10), cornerRadius: CornerRadius(3) });
  })); };

widget = {
  initialState: { soil: 25, at: 0, trimAt: 0, sun: false, days: [], trims: [], grown: 0, log: [], cut: {}, ways: {} }, refreshMinutes: 360,
  leftOut: { small: ["light", "ways"], wide: ["ways", "light"], tall: ["ways", "light"], large: ["ways"] },   // the narrowest cells have no room for these 2. Large always lists the ways to bloom
  async load(ctx) { settle(ctx); },
  timeline(ctx) { const d = new Date(ctx.now), night = n => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime() + 1000;
    const s = ctx.state, from = s.at || ctx.now, trimAt = s.trimAt || from - SHOOT, out = [night(1), night(2), night(3)];
    for (let k = 0; k < s.soil; k += 10) out.push(from + (s.soil - k) / rate(s) + 1000);   // each step of the water bar
    for (let k = 1; k <= 3; k++) out.push(trimAt + k * SHOOT + 1000);   // each new shoot
    return [...new Set(out.map(Math.ceil))].filter(at => at > ctx.now && at < ctx.now + 3.5 * DAY).sort((a, b) => a - b).map(at => ({ at, state: {} })); },
  actions: {
    water(ctx) { const v = settle(ctx), s = ctx.state; if (v.wet) return;
      s.soil = Math.min(120, v.soil + 45);
      if (!s.log.includes(v.today)) { s.log = [...s.log, v.today].slice(-60); s.grown++; }
      if (!v.open && s.days.length < GOAL && !s.days.some(d => d.day === v.today)) s.days = [...s.days, { day: v.today, hour: hourOf(ctx), sun: s.sun, trim: s.trims.includes(v.today) }]; },
    trim(ctx) { const v = settle(ctx), s = ctx.state;
      if (v.open) { s.cut = { ...s.cut, [v.way.id]: (s.cut[v.way.id] ?? 0) + 1 }; s.days = []; return; }
      if (!v.shoots) return;
      s.trimAt = ctx.now - (v.shoots - 1) * SHOOT; s.trims = [...s.trims, v.today].slice(-6);
      s.days = s.days.map(d => (d.day === v.today ? { ...d, trim: true } : d)); },
    light(ctx) { settle(ctx); ctx.state.sun = !ctx.state.sun; },
    ways(ctx) { settle(ctx); ctx.state.ways = { ...ctx.state.ways, [ctx.size]: !ctx.state.ways[ctx.size] }; },
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, s = ctx.state, E = edge(ctx), v = look(ctx), fs = Math.min(ctx.fontScale, 1.3), n = v.days.length;
    const word = v.soil <= 0 ? "Wilting" : v.open ? "In bloom" : v.soil <= 30 ? "Thirsty" : v.wet ? "Too wet" : v.shoots > 1 ? "Leggy" : n >= GOAL ? "Budding" : "Growing";
    const next = v.open ? v.way.name : n >= GOAL ? v.way.name + (f === "large" && W >= 320 ? " tomorrow" : " next") : "Bloom " + n + " of 3";
    const says = "Plant, " + word + (v.shoots ? ", " + v.shoots + " long shoots" : "") + (s.sun ? ", in sun" : ", in shade");
    const hero = (size = 28) => say(word, size, FontWeight.Bold, K.ink), meta = (m = M) => say(next, 15, FontWeight.Normal, K.soft, m);
    const step = Math.min(100, Math.ceil(v.soil / 10) * 10), bar = (m = M.fillMaxWidth()) => Row(m.semantics({ contentDescription: "Soil water " + step + "%" }), { verticalAlignment: middle, horizontalArrangement: gap(8) }, say("Water", 13, FontWeight.Normal, K.soft), LinearProgressIndicator(M.weight(1).height(8), { progress: step / 100, color: K.accent, trackColor: K.track }));
    const art = m => plant(s, v, m, says);
    const water = (m, high) => pill("Water", action("water"), K.accent, K.onAccent, m, !v.wet, high), trim = (m, main, high) => pill(v.open ? "Cut" : "Trim", action("trim"), main ? K.accent : K.track, main ? K.onAccent : K.ink, m, v.open || v.shoots > 0, high);
    const smart = (m, high) => (v.soil > 30 && (v.open || v.shoots) ? trim(m, true, high) : water(m, high));   // 1 button: what the plant needs now
    const light = () => disc(s.sun ? "sunFilled" : "cloud", s.sun ? "In sun, move to shade" : "In shade, move to sun", action("light"));
    const open = !!s.ways[f], book = () => disc(open ? "x" : "info", open ? "Close ways to bloom" : "Ways to bloom", action("ways"));
    const row = (w, high, slim) => { const got = s.cut[w.id] ?? 0, on = v.way === w && !v.open;
      return Row(M.fillMaxWidth().height(high * fs), { verticalAlignment: middle, horizontalArrangement: gap(slim ? 8 : 12) }, slim && W < 150 ? null : flower(w, slim ? 24 : 32),
        Column(M.weight(1), { verticalArrangement: gap(4) }, say(w.name + (on && !slim ? " · next" : ""), 15, FontWeight.SemiBold, on ? K.accent : K.ink), say(w.hint, 13, FontWeight.Normal, K.soft, M, { maxLines: slim ? 2 : 1 })),
        got && !slim ? say(got + " cut", 13, FontWeight.Normal, K.soft) : null); };
    const list = (m, high = 52, slim = false) => LazyColumn(m, items(WAYS, { key: w => w.id }, w => row(w, high, slim)));
    const root = (...kids) => MaterialTheme({ colorScheme: { primary: K.accent, onPrimary: K.onAccent } }, Surface({ color: K.ground, contentColor: K.ink }, Column(M.fillMaxSize().padding(E), kids)));
    const keys = () => Row(M.fillMaxWidth(), { horizontalArrangement: gap(8), verticalAlignment: middle }, water(M.weight(1)), trim(M.weight(1)), light());

    if (f === "wide" && H < 160) return root(Row(M.fillMaxSize(), { verticalAlignment: middle, horizontalArrangement: gap(12) }, art(M.fillMaxHeight().aspectRatio(100 / 120)), Column(M.weight(1), hero(20), meta()), W >= 380 ? [water(M), trim(M), light()] : smart(M)));
    if (f === "small") { const tight = H - 2 * E - 92 - 40 * fs < 44;
      return root(Row(M.fillMaxWidth(), { verticalAlignment: Alignment.Top }, open ? say("To bloom", 15, FontWeight.SemiBold, K.ink, M.weight(1).padding({ top: 8 })) : Column(M.weight(1), hero(W < 160 ? 17 : 20), meta(M.padding({ top: 4 })))),
        open ? list(M.weight(1).fillMaxWidth(), 56, true) : Box(M.weight(1).fillMaxWidth().padding({ vertical: tight ? 4 : 6 }), { contentAlignment: Alignment.BottomCenter }, art(M.fillMaxSize())), Row(M.fillMaxWidth(), { horizontalArrangement: gap(8), verticalAlignment: middle }, smart(M.weight(1)), W >= 160 ? book() : null)); }
    if (f === "wide") { const side = Math.round(Math.min(W * 0.4, H - 40));
      return root(Row(M.weight(1).fillMaxWidth(), { horizontalArrangement: gap(12) },
        open ? list(M.weight(1).fillMaxHeight(), (H - 2 * E - 52) / Math.max(1, Math.floor((H - 2 * E - 52) / (52 * fs))) / fs) : Column(M.weight(1).fillMaxHeight(), hero(H < 190 || W < 300 ? 20 : 28), meta(M.padding({ top: 4 })), Spacer(M.weight(1)), bar()),
        open ? null : art(M.width(side - 36).fillMaxHeight()), W < 320 ? null : book()), Spacer(M.height(12)), keys()); }
    if (f === "tall") { const both = H >= 500, list1 = open && !both, side = b => (W >= 160 ? b : null), duo = (...kids) => Row(M.fillMaxWidth(), { horizontalArrangement: gap(8), verticalAlignment: middle }, kids);   // high: the plant and the ways together
      return root(list1 ? say("To bloom", 15, FontWeight.SemiBold, K.ink, M.padding({ vertical: 8 })) : Column(hero(W < 160 ? 17 : 20), meta(M.padding({ top: 4 }))),
        list1 ? null : [art(M.weight(1).fillMaxWidth().padding({ vertical: 8 })), bar(M.fillMaxWidth().padding({ bottom: 12 }))],
        list1 ? list(M.weight(1).fillMaxWidth(), 60, true) : both ? list(M.fillMaxWidth().height(Math.min(4, Math.floor((H - 300) / (60 * fs))) * 60 * fs), 60, true) : null, Spacer(M.height(8)),
        duo(water(M.weight(1)), side(light())), Spacer(M.height(8)), duo(trim(M.weight(1)), both ? null : side(book()))); }
    // Large: the plant beside its state, the 4 ways to bloom, and with more room the week.
    const week = H >= 480, k = Math.max(1, Math.min(4, Math.floor((H - 2 * E - 52 - 110 * fs - (week ? 76 : 0)) / (52 * fs)))), first = v.today - (new Date(v.today * DAY).getUTCDay() + 7) % 7;
    return root(Row(M.weight(1).fillMaxWidth(), { horizontalArrangement: gap(12) }, Column(M.weight(1).fillMaxHeight(), hero(W < 320 ? 20 : 28), meta(M.padding({ top: 4 })), Spacer(M.weight(1)), bar(), Spacer(M.height(8))), art(M.width(Math.round(W * 0.42)).fillMaxHeight())),
      Spacer(M.height(8)), list(M.fillMaxWidth().height(k * 52 * fs)),
      week ? Row(M.fillMaxWidth().padding({ top: 12 }), Array.from({ length: 7 }, (_, i) => { const day = first + i, done = s.log.includes(day), now = day === v.today;
        return Column(M.weight(1), { horizontalAlignment: Alignment.CenterHorizontally, verticalArrangement: gap(4) }, say(sayDay(day, ctx.locale, { weekday: "narrow" }), 13, now ? FontWeight.Bold : FontWeight.Normal, now ? K.ink : K.soft),
          Box((done ? M.size(22).background(K.accent, CircleShape) : now ? M.size(22).border(2, K.accent, CircleShape) : M.size(22).background(K.track, CircleShape)).semantics({ contentDescription: sayDay(day, ctx.locale, { weekday: "long" }) + (done ? ", watered" : ", not watered") }), { contentAlignment: Alignment.Center }, done ? Icon("check", M.size(14), { tint: K.onAccent, bold: true }) : null)); })) : null,
      Spacer(M.height(12)), keys());
  },
};
