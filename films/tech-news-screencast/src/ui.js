// «موجز» (Mojaz): an original Arabic news-briefing app. State → HTML. Every element is always laid out (states only change
// opacity / transform / colour), so anchor offsets never jump. data-a = anchor for the mascot and camera; data-r = text to be read.
import { clamp } from '../../../core/lib.js';

export const WIN = { x: 50, y: 96, w: 980, h: 1764, bar: 60, head: 104 };
WIN.feedTop = WIN.y + WIN.bar + WIN.head;          // world y of the scroller's top edge
const o = (v, extra = '') => `opacity:${clamp(v).toFixed(3)};${extra}`;
const pop = v => { v = clamp(v); return `opacity:${Math.min(1, v * 2).toFixed(3)};transform:scale(${(.7 + .3 * v).toFixed(3)})`; };
const R = (id, on = 1) => `data-r="${id}" data-on="${on > .9 ? 1 : 0}"`;

export function desk(S) {
  return `<div class="desk">
    <div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>
    <div class="menubar"><span class="mb-l">الثلاثاء 15 ديسمبر · 9:41 ص</span><span class="mb-r"><i></i>موجز</span></div>
  </div>`;
}

export function toast(S) {
  if (!(S.toast > 0)) return '';
  return `<div class="toast" data-a="toast" style="${o(S.toast, `transform:translateY(${((1 - S.toastIn) * -60).toFixed(1)}px) scale(${S.toastPress ? .97 : 1})`)}">
    <div class="t-ic"><b></b></div>
    <div class="t-tx"><div class="t-app">موجز <span>· الآن</span></div><div class="t-h" ${R('toast', S.toast)}>أبرز الأخبار التقنية</div><div class="t-s">ملخص سريع | 15 ديسمبر 2026</div></div>
  </div>`;
}

export function app(S) {
  if (!(S.win > 0)) return '';
  const sc = .92 + .08 * S.win;
  return `<div class="win" style="${o(Math.min(1, S.win * 1.6), `transform:scale(${sc.toFixed(4)})`)}" dir="rtl">
    <div class="titlebar"><span class="dots"><i></i><i></i><i></i></span><span class="wt">موجز — أخبار التقنية</span></div>
    <div class="apphead">
      <div class="brand"><b class="logo"><i></i><i></i><i></i></b><span>موجز</span></div>
      <div class="hdate">${S.ix >= 0 ? `<b class="hix"><tt>0${S.ix + 1}</tt> / 03</b> · ${['غوغل', 'آبل', 'مطار تشانغي'][S.ix]}` : 'الثلاثاء · 15 ديسمبر 2026'}</div>
      <div class="follow ${S.follow ? 'on' : ''} ${S.hover ? 'hv' : ''}" data-a="follow" ${R('follow', S.win)}>${S.follow ? 'تتابع ✓' : '+ متابعة'}</div>
    </div>
    <div class="feed"><div class="fin" style="transform:translateY(${(-S.scroll).toFixed(2)}px)">
      ${hero(S)}${card1(S)}${card2(S)}${card3(S)}
      <section class="cta" data-a="cta">
        <div class="ck">نهاية موجز اليوم</div>
        <div class="ct" ${R('cta1', S.win)}>لا تفوّت موجز الغد</div>
        <div class="cp" ${R('cta2', S.win)}>تابع الحساب ليصلك جديد التقنية يومياً</div>
        <div class="cbtn ${S.follow ? 'on' : ''} ${S.hover ? 'hv' : ''}" data-a="ctab" ${R('ctab', S.win)}>${S.follow ? 'تتابع ✓' : '+ متابعة'}</div>
      </section>
    </div></div>
    <div class="dim" style="opacity:${(S.dim || 0).toFixed(3)}"></div>
  </div>`;
}

function hero(S) {
  return `<section class="hero" data-a="hero">
    <div class="kicker">النشرة اليومية · ثلاثة أخبار</div>
    <h1 data-a="h1"><span data-a="h1w0">أبرز</span> <span data-a="h1w1">الأخبار</span> <span data-a="h1w2">التقنية</span></h1>
    <div class="sub" data-a="sub" ${R('sub', S.win)}>ملخص سريع | <span data-a="date">15 ديسمبر 2026</span></div>
    <div class="index">${['غوغل', 'آبل', 'تشانغي'].map((s, i) => `<span class="ix ${S.ix === i ? 'act' : ''}"><b>0${i + 1}</b>${s}</span>`).join('')}</div>
  </section>`;
}

const head = (no, who, when, S, k) => `<div class="chead"><span class="tag" data-a="tag${k}">${no} · ${who}</span><span class="when">${when}</span></div>`;

function card1(S) {
  const c = S.c1, rowOn = i => clamp(c.rows[i]);
  const chips = ['أمريكا', 'كندا', 'أستراليا', 'كوريا الجنوبية'];
  const call = c.call >= 2 ? `<span class="st ok" ${R('booked', 1)}>تم الحجز · <tt>10:30</tt> ✓</span>` : c.call >= 1 ? `<span class="st wait">جارٍ الاتصال…</span>` : `<span class="st idle">بانتظار</span>`;
  return `<article class="card" data-a="card1">
    ${head('01', 'غوغل', '14 ديسمبر', S, 1)}
    <h2 data-a="h2a" ${R('h2a', S.win)}>غوغل تطلق وكيل <bdi dir="ltr">Gemini Agent</bdi> مجاناً</h2>
    <div class="free" data-a="free" style="${pop(c.free)}" ${R('free', c.free)}>مجاناً</div>
    <div class="lbl">متاح في</div>
    <div class="chips">${chips.map((s, i) => `<span class="chip" data-a="chip${i}" style="${pop(c.chips - i)}" ${R('chip' + i, c.chips - i)}>${s}</span>`).join('')}</div>
    <div class="panel" data-a="panel1">
      <div class="ptitle">ماذا يفعل الوكيل؟</div>
      <div class="row" data-a="r1a" style="${o(rowOn(0))}" ${R('r1a', rowOn(0))}><span class="ri sun"></span><div><b>يلخّص يومك</b><small>موجز صباحي: 3 مواعيد · 12 رسالة</small></div></div>
      <div class="row ${c.flag ? 'urgent' : ''}" data-a="r1b" style="${o(rowOn(1))}" ${R('r1b', rowOn(1))}><span class="ri mail"></span><div><b>ينبّهك إلى الرسائل العاجلة</b><small>«تأكيد العقد قبل الظهر»</small></div><span class="pill red" style="${pop(c.flag)}">عاجل</span></div>
      <div class="row" data-a="r1c" style="${o(rowOn(2))}" ${R('r1c', rowOn(2))}><span class="ri call"></span><div><b>يتصل بالشركات ليحجز</b><small>عيادة الأسنان · موعد الأربعاء</small></div>${call}</div>
    </div>
  </article>`;
}

function card2(S) {
  const c = S.c2, p = clamp(c.prog);
  const feats = ['الترجمة الفورية', 'أدوات الكتابة', 'ملخصات الإشعارات'];
  return `<article class="card" data-a="card2">
    ${head('02', 'آبل', '15 ديسمبر', S, 2)}
    <h2 data-a="h2b" ${R('h2b', S.win)}><bdi dir="ltr">Apple Intelligence</bdi> تصل إلى الصين</h2>
    <div class="upd" data-a="upd">
      <div class="uhead"><span class="ulbl">تحديث النظام</span><tt data-a="ios" ${R('ios', S.win)}>iOS 27.3</tt></div>
      <div class="bar" data-a="bar"><div class="fill" data-a="fill" style="width:${(p * 100).toFixed(2)}%"></div></div>
      <div class="ustate">${p >= 1 ? '<span class="ok">اكتمل التثبيت ✓</span>' : p > 0 ? `جارٍ التثبيت… <tt>${Math.floor(p * 100)}%</tt>` : 'جاهز للتثبيت'}</div>
    </div>
    <div class="lbl">ميزات وصلت</div>
    <div class="chips">${feats.map((s, i) => `<span class="chip soft" data-a="feat${i}" style="${pop(c.feats - i)}" ${R('feat' + i, c.feats - i)}>${s}</span>`).join('')}</div>
    <div class="model" data-a="qwen" style="${pop(c.qwen)}" ${R('qwen', c.qwen)}><span class="mk"></span>بالاعتماد على نموذج <bdi dir="ltr">Qwen</bdi> · علي بابا</div>
    <div class="row later ${c.siri ? 'show' : ''}" data-a="siri" style="${o(.25 + .75 * clamp(c.siri))}" ${R('siri', c.siri)}><span class="ri clock"></span><div><b>نسخة <bdi dir="ltr">Siri</bdi> الجديدة</b><small>ليست ضمن هذا الإطلاق</small></div><span class="pill grey">لاحقاً</span></div>
  </article>`;
}

function card3(S) {
  const c = S.c3, n = clamp(c.count) * 1.7;
  const big = c.count > 0 ? (n >= 1.7 ? '1.7' : n.toFixed(1)) : '0.0';
  return `<article class="card alert" data-a="card3">
    ${head('03', 'مطار تشانغي', 'سنغافورة · 15 ديسمبر', S, 3)}
    <h2 data-a="h2c" ${R('h2c', S.win)}>اختراق بيانات في مطار تشانغي</h2>
    <div class="leak">
      <div class="lrow ${c.rows[0] ? 'bad' : ''}" data-a="l1" ${R('l1', c.rows[0])}><span>بيانات الجوازات</span><b>${c.rows[0] ? 'مكشوفة' : '—'}</b></div>
      <div class="lrow ${c.rows[1] ? 'bad' : ''}" data-a="l2" ${R('l2', c.rows[1])}><span>بيانات الحجوزات</span><b>${c.rows[1] ? 'مكشوفة' : '—'}</b></div>
    </div>
    <div class="counter" data-a="counter" style="${o(c.show)}"><tt data-a="num">${big}</tt><span ${R('count', c.count >= 1 ? 1 : 0)}>مليون مسافر تقريباً</span></div>
    <div class="row safe" data-a="safe" style="${o(clamp(c.safe))}" ${R('safe', c.safe)}><span class="ri lock"></span><div><b>لا بطاقات ولا حسابات بنكية</b><small>بحسب المطار</small></div></div>
    <div class="sms" data-a="sms" style="${o(clamp(c.sms), `transform:translateY(${((1 - clamp(c.sms)) * 30).toFixed(1)}px)`)}">
      <div class="from">رسالة نصية · مجهول</div>
      <div class="body" ${R('sms', c.sms)}>تم تعليق حجزك. اضغط الرابط لتأكيد بياناتك</div>
      <div class="link">bit.ly/…</div>
      <div class="stamp" style="${o(clamp(c.stamp) > 0 ? 1 : 0, `transform:rotate(-12deg) scale(${(1.6 - .6 * clamp(c.stamp)).toFixed(3)})`)}" ${R('stamp', c.stamp)}>احتيال</div>
    </div>
    <div class="tip" data-a="tip" style="${o(clamp(c.tip))}" ${R('tip', c.tip)}>لا تضغط الروابط في رسائل تنتحل صفة المطار أو شركات الطيران</div>
  </article>`;
}
