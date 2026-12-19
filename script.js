/* ============ الإعدادات ============ */
var CONFIG = {
  imgbbKey: 'b5e894aa997ed15c3c3f48cd5bed35d5',
  whatsappNumber: '201035936160',
  price: '50 جنيه',
  pricePerSubject: 50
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

var state = { year: null, yearLabel: '', subjects: [], order: null, students: 0 };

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
  b.addEventListener('click', function () { toggleSubject(text, b); });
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

function totalPrice() {
  return CONFIG.pricePerSubject * state.subjects.length;
}

function priceText() {
  var n = state.subjects.length;
  var t = totalPrice();
  return n > 1 ? (t + ' جنيه (' + CONFIG.pricePerSubject + ' × ' + n + ')') : (t + ' جنيه');
}

function toggleSubject(name, el) {
  var i = state.subjects.indexOf(name);
  if (i === -1) { state.subjects.push(name); } else { state.subjects.splice(i, 1); }
  el.classList.toggle('is-on', i === -1);
  updatePickBar();
}

function updatePickBar() {
  var n = state.subjects.length;
  var box = $('pick-count');
  var btn = $('go-pay');
  if (!n) {
    box.textContent = 'مفيش مواد مختارة';
  } else {
    box.innerHTML = '<b>' + n + '</b> ' + (n === 1 ? 'مادة' : 'مواد') +
      ' — <b>' + totalPrice() + ' جنيه</b>';
  }
  btn.disabled = n === 0;
}

function fillSummary() {
  var txt = state.subjects.join('، ');
  $('sum-year').textContent = state.yearLabel;
  $('sum-subject').textContent = txt;
  $('sum-price').textContent = priceText();
}

$('go-pay').addEventListener('click', function () {
  if (!state.subjects.length) { return; }
  fillSummary();
  goStep(3);
});

/* ============ رجوع ============ */
document.querySelectorAll('[data-back]').forEach(function (b) {
  b.addEventListener('click', function () { goStep(Number(b.dataset.back)); });
});

/* ============ عدد الطلاب ============ */
var NAME_ORD = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'];

function isQuadName(v) {
  var t = (v || '').trim().replace(/\s+/g, ' ');
  if (!t || /[0-9٠-٩]/.test(t)) return false;
  return t.split(' ').length >= 4;
}

function renderNames(count) {
  var box = $('names');
  var old = {};
  box.querySelectorAll('.st-name').forEach(function (inp) { old[inp.dataset.i] = inp.value; });
  box.innerHTML = '';
  for (var i = 0; i < count; i++) {
    var lab = document.createElement('label');
    lab.className = 'field';
    lab.innerHTML =
      '<span class="field-label"><i class="fas fa-user"></i> اسم الطالب ' + NAME_ORD[i] + '</span>' +
      '<input type="text" class="st-name" data-i="' + i + '" placeholder="الاسم رباعي (4 أجزاء)" autocomplete="off">' +
      '<span class="name-err">اكتب الاسم رباعي (4 أجزاء)</span>';
    box.appendChild(lab);
    var inp = lab.querySelector('.st-name');
    if (old[i]) inp.value = old[i];
    inp.addEventListener('input', function () { checkName(this, false); });
    inp.addEventListener('blur', function () { checkName(this, false); });
  }
}

function checkName(inp, force) {
  var ok = isQuadName(inp.value);
  var show = !ok && (force || inp.value.trim() !== '');
  inp.closest('.field').classList.toggle('bad', show);
  return ok;
}

function validateNames() {
  var inputs = document.querySelectorAll('.st-name');
  var firstBad = null;
  var all = inputs.length > 0;
  inputs.forEach(function (inp) {
    var ok = checkName(inp, true);
    if (!ok) { all = false; if (!firstBad) firstBad = inp; }
  });
  if (firstBad) {
    firstBad.scrollIntoView({ behavior: 'smooth', block: 'center' });
    try { firstBad.focus({ preventScroll: true }); } catch (e) { firstBad.focus(); }
  }
  return all;
}

function studentNames() {
  var out = [];
  document.querySelectorAll('.st-name').forEach(function (inp) {
    out.push(inp.value.trim().replace(/\s+/g, ' '));
  });
  return out;
}

document.querySelectorAll('.count-opt').forEach(function (b) {
  b.addEventListener('click', function () {
    state.students = Number(b.dataset.count);
    document.querySelectorAll('.count-opt').forEach(function (o) { o.classList.toggle('is-on', o === b); });
    $('count-err').classList.remove('show');
    renderNames(state.students);
  });
});

/* ============ رفع الصورة ============ */
function setBad(id, bad) {
  var el = $(id);
  var field = el ? el.closest('.field') : null;
  if (field) field.classList.toggle('bad', bad);
}

function shortName(n) {
  if (!n || n.length <= 34) return n;
  return n.slice(0, 33) + '…';
}

function showFileName(name) {
  var box = $('file-hint');
  box.textContent = '';
  box.appendChild(document.createTextNode('تم اختيار: '));
  var nm = document.createElement('span');
  nm.dir = 'ltr';
  nm.textContent = shortName(name);
  box.appendChild(nm);
}

$('shot').addEventListener('change', function () {
  var f = this.files[0];
  if (!f) {
    $('file-hint').textContent = 'لسه مختارتش صورة';
    $('file-btn').innerHTML = '<i class="fas fa-image"></i> اختار صورة التحويل';
    return;
  }
  setBad('shot', false);
  showFileName(f.name);
  $('file-btn').innerHTML = '<i class="fas fa-arrows-rotate"></i> تغيير الصورة';
});

/* ============ رقم الموبايل ============ */
function toLatinDigits(v) {
  return (v || '')
    .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
    .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
}

$('phone').addEventListener('input', function () {
  var v = toLatinDigits(this.value).replace(/[^0-9]/g, '');
  if (v !== this.value) this.value = v;
  if (/^01[0-9]{9}$/.test(v)) setBad('phone', false);
});

/* ============ تأكيد الطلب ============ */
$('confirm').addEventListener('click', async function () {
  var btn = this;
  var phone = toLatinDigits($('phone').value).replace(/[^0-9]/g, '');
  var file = $('shot').files[0];

  if (!state.students) {
    $('count-err').classList.add('show');
    $('count-opts').scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  var phoneOk = /^01[0-9]{9}$/.test(phone);
  var fileOk = !!file;
  setBad('phone', !phoneOk);
  setBad('shot', !fileOk);

  if (!validateNames()) return;

  if (!phoneOk) {
    $('phone').scrollIntoView({ behavior: 'smooth', block: 'center' });
    try { $('phone').focus({ preventScroll: true }); } catch (e) { $('phone').focus(); }
    return;
  }
  if (!fileOk) {
    $('file-btn').scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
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
    subject: state.subjects.join('، '),
    subjects: state.subjects.slice(),
    total: totalPrice(),
    students: studentNames(),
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
  startCountdown();
});

/* ============ العد التنازلي قبل فتح واتساب ============ */
var countTimer = null;

function startCountdown() {
  var box = $('count');
  var num = $('count-n');
  var unit = $('count-u');
  var left = 3;

  clearInterval(countTimer);
  box.hidden = false;
  num.textContent = left;
  unit.textContent = 'ثواني';

  countTimer = setInterval(function () {
    left -= 1;
    if (left <= 0) {
      clearInterval(countTimer);
      box.hidden = true;
      openWhatsApp();
      return;
    }
    num.textContent = left;
    unit.textContent = left === 1 ? 'ثانية' : (left === 2 ? 'ثانيتين' : 'ثواني');
  }, 1000);
}

function stopCountdown() {
  clearInterval(countTimer);
  $('count').hidden = true;
}

function openWhatsApp() {
  if (!state.order) return;
  var url = waUrl(state.order);
  var win = null;
  try { win = window.open(url, '_blank'); } catch (e) { win = null; }
  if (win && !win.closed) {
    $('wa-hint').textContent = 'واتساب فتح في تاب جديد. دوس إرسال جوه واتساب عشان الطلب يوصلنا.';
    return;
  }
  window.location.href = url;
}

$('count-stop').addEventListener('click', function () {
  stopCountdown();
  $('wa-hint').textContent = 'الطلب محفوظ. دوس الزرار عشان يتبعت. مش بيوصلنا غير لما تبعته.';
});

/* ============ ملء صفحة التأكيد ============ */
function fillDone(o) {
  $('order-id').textContent = o.id;
  $('out-year').textContent = o.year;
  $('out-subject').textContent = o.subject;
  $('out-price').textContent = (o.subjects && o.subjects.length > 1)
    ? (o.total + ' جنيه (' + CONFIG.pricePerSubject + ' × ' + o.subjects.length + ')')
    : (o.total + ' جنيه');
  $('out-count').textContent = o.students.length + ' طلاب';
  var box = $('out-names');
  box.innerHTML = '';
  o.students.forEach(function (n, i) {
    var row = document.createElement('span');
    row.className = 'out-name';
    var num = document.createElement('b');
    num.className = 'out-name-n';
    num.textContent = i + 1;
    var txt = document.createElement('span');
    txt.textContent = n;
    row.appendChild(num);
    row.appendChild(txt);
    box.appendChild(row);
  });
  $('out-phone').textContent = o.phone;
  $('out-shot').textContent = o.failed ? 'مش اترفع، ابعته في الواتساب' : 'تم الرفع';
  $('send-wa').href = waUrl(o);
}

/* ============ رسالة الواتساب ============ */
function waUrl(o) {
  var shot = o.shotUrl ? ('🖼️ *سكرين التحويل:*\n' + o.shotUrl) : '🖼️ *سكرين التحويل:* (هبعته في الشات)';
  var names = o.students.map(function (n, i) { return (i + 1) + '. ' + n; }).join('\n');
  var msg =
'🔔 *طلب مشروع جديد*\n\n' +
'📋 *رقم الطلب:* ' + o.id + '\n' +
'🎓 *السنة:* ' + o.year + '\n' +
'📚 *المواد:*\n' + o.subjects.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') + '\n' +
'👥 *الطلاب:*\n' + names + '\n\n' +
'💰 *السعر:* ' + o.total + ' جنيه (' + CONFIG.pricePerSubject + ' × ' + o.subjects.length + ')\n' +
'📱 *هاتف التحويل:* ' + o.phone + '\n\n' +
shot + '\n\n' +
'✅ يرجى متابعة المشروع.';
  return 'https://wa.me/' + CONFIG.whatsappNumber + '?text=' + encodeURIComponent(msg);
}

$('send-wa').addEventListener('click', function (e) {
  if (!state.order) { e.preventDefault(); return; }
  stopCountdown();
  this.href = waUrl(state.order);
  this.target = '_blank';
});

/* ============ طلب جديد ============ */
$('again').addEventListener('click', function () {
  stopCountdown();
  state = { year: null, yearLabel: '', subjects: [], order: null, students: 0 };
  $('phone').value = '';
  $('shot').value = '';
  $('file-hint').textContent = 'لسه مختارتش صورة';
  $('file-btn').innerHTML = '<i class="fas fa-image"></i> اختار صورة التحويل';
  setBad('phone', false);
  setBad('shot', false);
  $('count-err').classList.remove('show');
  document.querySelectorAll('.count-opt').forEach(function (o) { o.classList.remove('is-on'); });
  document.querySelectorAll('.chip.is-on').forEach(function (c) { c.classList.remove('is-on'); });
  updatePickBar();
  renderNames(0);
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
