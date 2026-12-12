/* ============ الإعدادات ============ */
var CONFIG = {
  imgbbKey: 'b5e894aa997ed15c3c3f48cd5bed35d5',
  whatsappNumber: '201035936160',
  price: '50 جنيه'
};

/* ============ البيانات ============ */
var DATA = {
  first: {
    name: 'أولى بكالوريا',
    subjects: ['اللغة العربية','التربية الدينية','اللغة الأجنبية الأولى','الرياضيات','العلوم المتكاملة','الفلسفة والمنطق','التاريخ']
  },
  second: {
    name: 'ثانية بكالوريا',
    paths: {
      'مسار الطب وعلوم الحياة': { mandatory: ['اللغة العربية','اللغة الأجنبية الأولى','التاريخ'], elective: ['الفيزياء','الرياضيات'] },
      'مسار الهندسة وعلوم الحاسب': { mandatory: ['اللغة العربية','اللغة الأجنبية الأولى','التاريخ'], elective: ['الكيمياء','البرمجة والذكاء الاصطناعي'] },
      'مسار الأعمال': { mandatory: ['اللغة العربية','اللغة الأجنبية الأولى','التاريخ'], elective: ['المحاسبة','إدارة الأعمال'] },
      'مسار الآداب والفنون': { mandatory: ['اللغة العربية','اللغة الأجنبية الأولى','التاريخ'], elective: ['علم النفس','اللغة الأجنبية الثانية'] }
    }
  }
};

var state = { year: null, yearLabel: '', subject: null, order: null };

var $ = function (id) { return document.getElementById(id); };

/* ============ الخطوات ============ */
function goStep(n) {
  document.querySelectorAll('.panel').forEach(function (p) { p.classList.remove('is-active'); });
  var panel = $('step-' + n);
  if (panel) panel.classList.add('is-active');

  document.querySelectorAll('.step-item').forEach(function (s) {
    var i = Number(s.dataset.step);
    s.classList.toggle('is-active', i === n);
    s.classList.toggle('is-done', i < n);
  });

  // ننزّل للبانل بس لو هو مش ظاهر في الشاشة، مش كل مرة
  if (panel) {
    var box = panel.getBoundingClientRect();
    var outOfView = box.top < 70 || box.top > window.innerHeight * 0.55;
    if (outOfView) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/* ============ اختيار السنة ============ */
document.querySelectorAll('.choice').forEach(function (btn) {
  btn.addEventListener('click', function () {
    state.year = btn.dataset.year;
    state.yearLabel = DATA[state.year].name;
    renderSubjects();
    goStep(2);
  });
});

/* ============ عرض المواد ============ */
function makeChip(text) {
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'chip';
  b.textContent = text;
  b.addEventListener('click', function () { pickSubject(text); });
  return b;
}

function renderSubjects() {
  var box = $('subjects');
  box.innerHTML = '';

  if (state.year === 'first') {
    var wrap = document.createElement('div');
    wrap.className = 'path';
    var t = document.createElement('div');
    t.className = 'path-title';
    t.textContent = 'المواد الأساسية (7 مواد)';
    var chips = document.createElement('div');
    chips.className = 'chips';
    DATA.first.subjects.forEach(function (s) { chips.appendChild(makeChip(s)); });
    wrap.appendChild(t); wrap.appendChild(chips); box.appendChild(wrap);
  } else {
    Object.keys(DATA.second.paths).forEach(function (pathName) {
      var p = DATA.second.paths[pathName];
      var wrap = document.createElement('div');
      wrap.className = 'path';

      var t = document.createElement('div');
      t.className = 'path-title';
      t.textContent = pathName;
      wrap.appendChild(t);

      var tagM = document.createElement('p');
      tagM.className = 'chip-tag';
      tagM.textContent = 'إجباري';
      var chipsM = document.createElement('div');
      chipsM.className = 'chips';
      p.mandatory.forEach(function (s) { chipsM.appendChild(makeChip(s)); });

      var tagE = document.createElement('p');
      tagE.className = 'chip-tag';
      tagE.textContent = 'اختياري';
      tagE.style.marginTop = '12px';
      var chipsE = document.createElement('div');
      chipsE.className = 'chips';
      p.elective.forEach(function (s) { chipsE.appendChild(makeChip(s)); });

      wrap.appendChild(tagM); wrap.appendChild(chipsM);
      wrap.appendChild(tagE); wrap.appendChild(chipsE);
      box.appendChild(wrap);
    });
  }
}

function pickSubject(name) {
  state.subject = name;
  $('sum-year').textContent = state.yearLabel;
  $('sum-subject').textContent = name;
  goStep(3);
}

/* ============ رجوع ============ */
document.querySelectorAll('[data-back]').forEach(function (b) {
  b.addEventListener('click', function () { goStep(Number(b.dataset.back)); });
});

/* ============ رفع الصورة ============ */
$('shot').addEventListener('change', function () {
  var f = this.files[0];
  $('file-hint').textContent = f ? 'تم اختيار: ' + f.name : 'دوس لاختيار الصورة';
});

/* ============ تأكيد الطلب ============ */
var countTimer = null;
var pendingWin = null;

$('confirm').addEventListener('click', async function () {
  var btn = this;
  var phone = $('phone').value.trim();
  var file = $('shot').files[0];

  if (!/^01[0-9]{9}$/.test(phone)) {
    alert('اكتب رقم موبايل صحيح، 11 رقم ويبدأ بـ 01.');
    $('phone').focus();
    return;
  }
  if (!file) {
    alert('ارفع صورة سكرين التحويل الأول.');
    return;
  }

  var waWin = null;
  try { waWin = window.open('', '_blank'); } catch (e) { waWin = null; }
  pendingWin = waWin;
  if (waWin && waWin.document) {
    waWin.document.open();
    waWin.document.write(loadingPage());
    waWin.document.close();
  }

  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> بنجهّز طلبك...';
  $('bar').hidden = false;
  $('load-hint').hidden = false;
  $('bar-fill').style.width = '35%';

  var shotUrl = '';
  var failed = false;
  try {
    var fd = new FormData();
    fd.append('image', file);
    var res = await fetch('https://api.imgbb.com/1/upload?key=' + CONFIG.imgbbKey, { method: 'POST', body: fd });
    var json = await res.json();
    if (!json.success) throw new Error('upload failed');
    shotUrl = json.data.url;
    $('bar-fill').style.width = '100%';
  } catch (e) {
    console.error(e);
    failed = true;
    $('bar-fill').style.width = '100%';
  }

  state.order = {
    id: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
    phone: phone,
    year: state.yearLabel,
    subject: state.subject,
    shotUrl: shotUrl,
    failed: failed,
    date: new Date().toISOString()
  };
  saveOrder(state.order);
  fillDone(state.order);

  btn.disabled = false;
  btn.innerHTML = '<i class="fas fa-check-circle"></i> تأكيد الطلب';
  $('bar').hidden = true;
  $('load-hint').hidden = true;

  goStep(4);
  startCountdown(waWin);
});

/* ============ العد التنازلي قبل فتح واتساب ============ */
function startCountdown(waWin) {
  var box = $('count');
  var num = $('count-n');
  var unit = $('count-u');
  var left = 3;
  box.hidden = false;
  num.textContent = left;
  unit.textContent = 'ثواني';
  $('wa-hint').textContent = 'لو حبيت تبعته بنفسك، دوس الزرار تحت.';

  clearInterval(countTimer);
  countTimer = setInterval(function () {
    left -= 1;
    if (left <= 0) {
      clearInterval(countTimer);
      box.hidden = true;
      if (!state.order) return;
      var url = waUrl(state.order);
      if (waWin && !waWin.closed) {
        waWin.location.href = url;
        $('wa-hint').textContent = 'واتساب فتح في تاب تاني. الصفحة دي زي ما هي لو احتجت ترجع.';
      } else {
        window.location.href = url;
      }
      return;
    }
    num.textContent = left;
    unit.textContent = left === 1 ? 'ثانية' : (left === 2 ? 'ثانيتين' : 'ثواني');
  }, 1000);
}

$('count-stop').addEventListener('click', function () {
  clearInterval(countTimer);
  $('count').hidden = true;
  if (pendingWin && !pendingWin.closed) { try { pendingWin.close(); } catch (e) {} }
  pendingWin = null;
  $('wa-hint').textContent = 'الطلب محفوظ. دوس الزرار عشان يتبعت. مش بيوصلنا غير لما تبعته.';
});

/* ============ شاشة التحميل في التاب الجديد ============ */
function loadingPage() {
  return '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>بنجهّز طلبك…</title>' +
    '<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">' +
    '<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;' +
    'background:linear-gradient(165deg,#0b1b3a,#142a56);color:#fff;font-family:Cairo,sans-serif;text-align:center;padding:24px}' +
    '.b{max-width:320px}.m{width:64px;height:64px;border-radius:20px;margin:0 auto 18px;display:flex;align-items:center;' +
    'justify-content:center;background:linear-gradient(140deg,#ffd166,#f2b01e);color:#3a2600;font-size:28px;font-weight:900}' +
    'h1{font-size:20px;margin:0 0 8px}p{color:#b9c6dd;font-size:14px;line-height:1.8;margin:0}' +
    '.s{width:44px;height:44px;margin:22px auto 0;border:4px solid rgba(255,255,255,.16);' +
    'border-top-color:#f2b01e;border-radius:50%;animation:sp 1s linear infinite}' +
    '@keyframes sp{to{transform:rotate(360deg)}}</style></head><body><div class="b">' +
    '<div class="m">ب</div><h1>بنجهّز طلبك…</h1>' +
    '<p>بترفع صورة التحويل. ثواني وهيتفتح واتساب بالطلب جاهز.</p><div class="s"></div>' +
    '</div></body></html>';
}

/* ============ ملء صفحة التأكيد ============ */
function fillDone(o) {
  $('order-id').textContent = o.id;
  $('out-year').textContent = o.year;
  $('out-subject').textContent = o.subject;
  $('out-phone').textContent = o.phone;
  $('out-shot').textContent = o.failed ? 'مش اترفع، ابعته في الواتساب' : 'تم الرفع';
}

/* ============ رسالة الواتساب ============ */
function waUrl(o) {
  var shot = o.shotUrl ? ('🖼️ *سكرين التحويل:*\n' + o.shotUrl) : '🖼️ *سكرين التحويل:* (هبعته في الشات)';
  var msg =
'🔔 *طلب مشروع جديد*\n\n' +
'📋 *رقم الطلب:* ' + o.id + '\n' +
'🎓 *السنة:* ' + o.year + '\n' +
'📚 *المادة:* ' + o.subject + '\n' +
'💰 *السعر:* ' + CONFIG.price + '\n' +
'📱 *هاتف التحويل:* ' + o.phone + '\n\n' +
shot + '\n\n' +
'✅ يرجى متابعة المشروع.';
  return 'https://wa.me/' + CONFIG.whatsappNumber + '?text=' + encodeURIComponent(msg);
}

$('send-wa').addEventListener('click', function (e) {
  if (!state.order) { e.preventDefault(); return; }
  this.href = waUrl(state.order);
  this.target = '_blank';
  clearInterval(countTimer);
  $('count').hidden = true;
  if (pendingWin && !pendingWin.closed) { try { pendingWin.close(); } catch (e) {} }
  pendingWin = null;
});

/* ============ طلب جديد ============ */
$('again').addEventListener('click', function () {
  clearInterval(countTimer);
  $('count').hidden = true;
  if (pendingWin && !pendingWin.closed) { try { pendingWin.close(); } catch (e) {} }
  pendingWin = null;
  state = { year: null, yearLabel: '', subject: null, order: null };
  $('phone').value = '';
  $('shot').value = '';
  $('file-hint').textContent = 'دوس لاختيار الصورة';
  goStep(1);
});

/* ============ حفظ الطلبات ============ */
function saveOrder(o) {
  try {
    var list = JSON.parse(localStorage.getItem('bahthak_orders') || '[]');
    list.push(o);
    localStorage.setItem('bahthak_orders', JSON.stringify(list));
  } catch (e) { console.error(e); }
}

/* ============ الهيدر عند التمرير ============ */
(function () {
  var nav = $('nav');
  var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 10); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ============ الأسئلة ============ */
(function () {
  var qs = document.querySelectorAll('.faq-q');
  qs.forEach(function (q) {
    q.addEventListener('click', function () {
      var a = q.nextElementSibling;
      var open = q.classList.contains('open');
      qs.forEach(function (other) {
        if (other !== q) { other.classList.remove('open'); other.nextElementSibling.style.maxHeight = null; }
      });
      if (open) { q.classList.remove('open'); a.style.maxHeight = null; }
      else { q.classList.add('open'); a.style.maxHeight = a.scrollHeight + 'px'; }
    });
  });
})();

/* ============ السنة في الفوتر ============ */
$('year').textContent = new Date().getFullYear();
