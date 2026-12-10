/* ========== إعدادات إشعار الضغط ========== */
const PRESSURE_CONFIG = {
    threshold: 6,
    alwaysShow: false,
    marketingCount: 1500
};

/* ========== مفتاح ImgBB لرفع سكرين التحويل ========== */
const IMGBB_API_KEY = '4282f4b5d3667539aefde3c4b0d82b70';

/* ========== البيانات ========== */
const baccalaureateData = {
    first: {
        name: "أولى بكالوريا",
        subjects: [
            "اللغة العربية",
            "التربية الدينية",
            "اللغة الأجنبية الأولى",
            "الرياضيات",
            "العلوم المتكاملة",
            "الفلسفة والمنطق",
            "التاريخ"
        ]
    },
    second: {
        name: "ثانية بكالوريا",
        paths: {
            "مسار الطب وعلوم الحياة": {
                mandatory: ["اللغة العربية", "اللغة الأجنبية الأولى", "التاريخ"],
                elective: ["الفيزياء", "الرياضيات"]
            },
            "مسار الهندسة وعلوم الحاسب": {
                mandatory: ["اللغة العربية", "اللغة الأجنبية الأولى", "التاريخ"],
                elective: ["الكيمياء", "البرمجة والذكاء الاصطناعي"]
            },
            "مسار الأعمال": {
                mandatory: ["اللغة العربية", "اللغة الأجنبية الأولى", "التاريخ"],
                elective: ["المحاسبة", "إدارة الأعمال"]
            },
            "مسار الآداب والفنون": {
                mandatory: ["اللغة العربية", "اللغة الأجنبية الأولى", "التاريخ"],
                elective: ["علم النفس", "اللغة الأجنبية الثانية"]
            }
        }
    }
};

let selectedYear = null;
let selectedSubject = null;

/* ========== العناصر ========== */
const steps = {
    year: document.getElementById('step-year'),
    subject: document.getElementById('step-subject'),
    payment: document.getElementById('step-payment'),
    result: document.getElementById('step-result')
};

const subjectContent = document.getElementById('subject-content');
const selectedYearSpan = document.getElementById('selected-year');
const selectedSubjectSpan = document.getElementById('selected-subject');

/* ========== التنقل بين الخطوات ========== */
function showStep(stepName) {
    Object.values(steps).forEach(s => s.classList.remove('active'));
    steps[stepName].classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goBack(target) {
    if (target === 'year') {
        selectedYear = null;
        selectedSubject = null;
        document.querySelectorAll('.year-card').forEach(c => c.classList.remove('selected'));
        showStep('year');
    } else if (target === 'subject') {
        showStep('subject');
    }
}

/* ========== اختيار السنة ========== */
document.querySelectorAll('.year-card').forEach(card => {
    card.addEventListener('click', () => {
        document.querySelectorAll('.year-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        selectedYear = card.dataset.year;
        renderSubjects();
        showStep('subject');
    });
});

/* ========== عرض المواد ========== */
function renderSubjects() {
    subjectContent.innerHTML = '';

    if (selectedYear === 'first') {
        const container = document.createElement('div');
        container.className = 'subjects-container';

        const title = document.createElement('h3');
        title.className = 'path-title';
        title.textContent = 'المواد الأساسية (7 مواد)';
        container.appendChild(title);

        const list = document.createElement('div');
        list.className = 'subject-list';
        baccalaureateData.first.subjects.forEach(sub => {
            const btn = document.createElement('button');
            btn.className = 'subject-btn';
            btn.textContent = sub;
            btn.addEventListener('click', () => selectSubject(sub));
            list.appendChild(btn);
        });

        container.appendChild(list);
        subjectContent.appendChild(container);
    } else {
        const container = document.createElement('div');
        container.className = 'subjects-container';

        Object.keys(baccalaureateData.second.paths).forEach(pathName => {
            const pathDiv = document.createElement('div');
            pathDiv.className = 'path-section';

            const title = document.createElement('h3');
            title.className = 'path-title';
            title.textContent = pathName;
            pathDiv.appendChild(title);

            const mandatoryDiv = document.createElement('div');
            mandatoryDiv.className = 'subject-list';
            mandatoryDiv.innerHTML = '<span class="subject-label">إجباري:</span>';
            baccalaureateData.second.paths[pathName].mandatory.forEach(sub => {
                const btn = document.createElement('button');
                btn.className = 'subject-btn';
                btn.textContent = sub;
                btn.addEventListener('click', () => selectSubject(sub));
                mandatoryDiv.appendChild(btn);
            });
            pathDiv.appendChild(mandatoryDiv);

            const electiveDiv = document.createElement('div');
            electiveDiv.className = 'subject-list';
            electiveDiv.innerHTML = '<span class="subject-label">اختياري:</span>';
            baccalaureateData.second.paths[pathName].elective.forEach(sub => {
                const btn = document.createElement('button');
                btn.className = 'subject-btn';
                btn.textContent = sub;
                btn.addEventListener('click', () => selectSubject(sub));
                electiveDiv.appendChild(btn);
            });
            pathDiv.appendChild(electiveDiv);

            container.appendChild(pathDiv);
        });

        subjectContent.appendChild(container);
    }
}

/* ========== اختيار المادة ========== */
function selectSubject(subject) {
    selectedSubject = subject;
    selectedYearSpan.textContent = baccalaureateData[selectedYear].name;
    selectedSubjectSpan.textContent = subject;
    showStep('payment');
}

/* ========== تأكيد الطلب + رفع السكرين على ImgBB ========== */
document.getElementById('confirm-order').addEventListener('click', async () => {
    const phoneInput = document.getElementById('phone-number');
    const screenshotInput = document.getElementById('transfer-screenshot');
    const confirmBtn = document.getElementById('confirm-order');

    const phone = phoneInput.value.trim();
    const hasScreenshot = screenshotInput.files.length > 0;

    if (!phone || !/^01[0-9]{9}$/.test(phone)) {
        alert('يرجى إدخال رقم هاتف صحيح مكون من 11 رقمًا يبدأ بـ 01.');
        phoneInput.focus();
        return;
    }

    if (!hasScreenshot) {
        alert('يرجى رفع صورة سكرين التحويل أولاً.');
        return;
    }

    // تعطيل الزر أثناء الرفع
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري رفع السكرين...';

    try {
        // رفع السكرين على ImgBB
        const screenshotFile = screenshotInput.files[0];
        const formData = new FormData();
        formData.append('image', screenshotFile);

        const imgbbResponse = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
            method: 'POST',
            body: formData
        });

        const imgbbData = await imgbbResponse.json();
        if (!imgbbData.success) throw new Error('فشل رفع الصورة');

        const screenshotUrl = imgbbData.data.url;

        // توليد رقم طلب عشوائي
        const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
        document.getElementById('order-id-display').textContent = orderId;

        // حفظ الطلب في المتصفح (مع لينك السكرين)
        saveOrderToStorage({
            id: orderId,
            phone: phone,
            subject: selectedSubject,
            year: selectedYear,
            screenshotUrl: screenshotUrl,
            date: new Date().toISOString()
        });

        // حفظ لينك السكرين عشان يتبعت في واتساب
        window.currentScreenshotUrl = screenshotUrl;

        showStep('result');

    } catch (err) {
        alert('حدث خطأ أثناء رفع السكرين. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.');
        console.error(err);
    } finally {
        confirmBtn.disabled = false;
        confirmBtn.innerHTML = '<i class="fas fa-check-circle"></i> تأكيد الطلب وبدء البحث';
    }
});

/* ========== إرسال واتساب (مع لينك السكرين) ========== */
document.getElementById('send-whatsapp').addEventListener('click', () => {
    const orderId = document.getElementById('order-id-display').textContent;
    const phone = document.getElementById('phone-number').value.trim();
    const screenshotUrl = window.currentScreenshotUrl || '';

    const message = 
`🔔 *طلب بحث جديد*

📋 *رقم الطلب:* ${orderId}
🎓 *السنة:* ${baccalaureateData[selectedYear].name}
📚 *المادة:* ${selectedSubject}
📱 *هاتف التحويل:* ${phone}

🖼️ *سكرين التحويل:*
${screenshotUrl}

✅ يرجى متابعة البحث.`;

    const whatsappNumber = '201035936160';
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank');
});

/* ========== دوال إشعار الضغط ========== */
function getSavedOrdersCount() {
    try {
        const orders = JSON.parse(localStorage.getItem('bahthak_orders') || '[]');
        return orders.length;
    } catch {
        return 0;
    }
}

function saveOrderToStorage(order) {
    try {
        const orders = JSON.parse(localStorage.getItem('bahthak_orders') || '[]');
        orders.push(order);
        localStorage.setItem('bahthak_orders', JSON.stringify(orders));
    } catch (err) {
        console.error('خطأ في حفظ الطلب:', err);
    }
}

function checkPressure() {
    const alertBox = document.getElementById('pressure-alert');
    const countSpan = document.getElementById('orders-count');
    if (!alertBox || !countSpan) return;

    if (PRESSURE_CONFIG.alwaysShow) {
        countSpan.textContent = PRESSURE_CONFIG.marketingCount;
        alertBox.classList.remove('hidden');
        return;
    }

    const count = getSavedOrdersCount();
    if (count >= PRESSURE_CONFIG.threshold) {
        countSpan.textContent = count;
        alertBox.classList.remove('hidden');
    } else {
        alertBox.classList.add('hidden');
    }
}

// شغّل الفحص أول ما الصفحة تفتح
checkPressure();