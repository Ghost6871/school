
if (localStorage.getItem('phone')) {
    window.location.href = 'main.html';
}

const firebaseConfig = {
    apiKey: "AIzaSyCJqtE0CvpObwNugiYzPM4rrRhAIv2PYoA",
    authDomain: "hashemi-raf.firebaseapp.com",
    projectId: "hashemi-raf",
    storageBucket: "hashemi-raf.firebasestorage.app",
    messagingSenderId: "208086848914",
    appId: "1:208086848914:web:83d09666179d5e02e19d4b",
    measurementId: "G-ZH5GHBTW8M"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// نمایش پیام خطا
function showError(message) {
    const errorEl = document.getElementById('error-message');
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.remove('hidden');
        setTimeout(() => errorEl.classList.add('hidden'), 4000);
    }
}

// علامت چشم برای رمز عبور
const togglePasswordBtn = document.getElementById('toggle-password');
const passwordInput = document.getElementById('password');

if (togglePasswordBtn && passwordInput) {
    togglePasswordBtn.addEventListener('mousedown', () => passwordInput.type = 'text');
    togglePasswordBtn.addEventListener('mouseup', () => passwordInput.type = 'password');
    togglePasswordBtn.addEventListener('mouseleave', () => passwordInput.type = 'password');

    togglePasswordBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        passwordInput.type = 'text';
    });
    togglePasswordBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        passwordInput.type = 'password';
    });
}

// دکمه ثبت نام — همه فیلدها الزامی
const registerBtn = document.getElementById('register-btn');
if (registerBtn) {
    registerBtn.addEventListener('click', () => {
        const fullName = document.getElementById('full-name')?.value.trim();
        const studentCode = document.getElementById('student-code')?.value.trim();
        const phone = document.getElementById('phone')?.value.trim();
        const password = document.getElementById('password')?.value;

        if (!fullName || !studentCode || !phone || !password) {
            showError('همه فیلدها برای ثبت نام الزامی هستند');
            return;
        }

        if (!/^\d+$/.test(studentCode) || !/^\d+$/.test(phone)) {
            showError('کد دانش‌آموزی و شماره تماس باید فقط عدد باشند');
            return;
        }

        // ذخیره موقت
        localStorage.setItem('tempFullName', fullName);
        localStorage.setItem('tempStudentCode', studentCode);
        localStorage.setItem('tempPhone', phone);
        localStorage.setItem('tempPassword', password);
        localStorage.setItem('actionType', 'register');

        window.location.href = './verification.html';
    });
}

const loginBtn = document.getElementById('login-btn');
if (loginBtn) {
    loginBtn.addEventListener('click', () => {
        window.location.href = './login-separate.html';
    });
}
db.collection('users').doc(phone).set({
    loggedIn: true,  // <--- این خط مهمه! کاربر در پنل ادمین دیده می‌شه حتی بدون ثبت دانش‌آموزی
    lastLogin: firebase.firestore.FieldValue.serverTimestamp()
}, { merge: true });  // merge: true → اطلاعات قبلی پاک نمی‌شه