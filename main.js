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

// چک لاگین امن — فقط با localStorage
const nationalCode = localStorage.getItem('nationalCode');
const userLoggedIn = localStorage.getItem('userLoggedIn') === 'true';

if (!nationalCode || !userLoggedIn) {
    window.location.replace('./index.html');
}

// ===== FUNCTIONS =====
function showPersianDate() {
    const today = new Date();
    const persianDate = today.toLocaleDateString('fa-IR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const dateEl = document.getElementById('today-date');
    if (dateEl) dateEl.textContent = persianDate;
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast-message');
    if (!toast) return;
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ===== THEME =====
const themeToggleBtn = document.getElementById('theme-toggle-btn');

function loadSavedTheme() {
    db.collection('users').doc(nationalCode).get()
        .then(doc => {
            const savedTheme = doc.exists ? doc.data().theme : localStorage.getItem('theme') || 'light';
            if (savedTheme === 'dark') document.body.classList.add('dark-mode');
            if (themeToggleBtn) themeToggleBtn.textContent = savedTheme === 'dark' ? '🌞' : '🌙';
        })
        .catch(() => {
            const localTheme = localStorage.getItem('theme') || 'light';
            if (localTheme === 'dark') document.body.classList.add('dark-mode');
        });
}

if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        db.collection('users').doc(nationalCode).update({ theme: isDark ? 'dark' : 'light' }).catch(() => {});
        themeToggleBtn.textContent = isDark ? '🌞' : '🌙';
    });
}

loadSavedTheme();

// ===== DOMContentLoaded =====
document.addEventListener('DOMContentLoaded', () => {
    // نمایش لودینگ
    function showLoading() {
        document.getElementById('loading-overlay').style.display = 'flex';
    }
    
    // مخفی کردن لودینگ
    function hideLoading() {
        const overlay = document.getElementById('loading-overlay');
        overlay.style.opacity = '0';
        setTimeout(() => {
            overlay.style.display = 'none';
            overlay.style.opacity = '1';
        }, 400);
    }
    
    // مثال استفاده:
    // موقع لود صفحه
    showLoading();
    
    // بعد از لود کامل اطلاعات کاربر
    db.collection('users').doc(nationalCode).get().then(() => {
        hideLoading();
    });
    
    // یا موقع ثبت دانش‌آموزی
    showLoading();
    // بعد از موفقیت
    hideLoading();
    // باز کردن چت با کلیک روی آیکن
    document.getElementById('support-icon').addEventListener('click', () => {
        document.getElementById('support-modal').classList.add('show');
        loadSupportChat();
    });

    // بستن با ×
    document.querySelector('#support-modal .close').addEventListener('click', () => {
        document.getElementById('support-modal').classList.remove('show');
    });

    // بستن با کلیک خارج از کادر
    document.getElementById('support-modal').addEventListener('click', e => {
        if (e.target.id === 'support-modal') {
            document.getElementById('support-modal').classList.remove('show');
        }
    });
    // نمایش تاریخ
    showPersianDate();

    // ===== GLOBAL MENU ELEMENTS =====
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const sidebarMenu  = document.getElementById('sidebar-menu');
    const closeMenu    = document.getElementById('close-menu');
    const userNameDisplay = document.getElementById('user-name-display');

    // تابع بروزرسانی نام کاربر — هر بار که منو باز می‌شه
    function updateUserName() {
        if (!userNameDisplay) return;
        db.collection('users').doc(nationalCode).get()
            .then(doc => {
                if (doc.exists) {
                    const data = doc.data();
                    userNameDisplay.textContent = data.fullName || 'کاربر';
                } else {
                    userNameDisplay.textContent = 'کاربر';
                }
            })
            .catch(() => {
                userNameDisplay.textContent = 'کاربر';
            });
    }

    // ===== HAMBURGER MENU =====
    if (hamburgerBtn && sidebarMenu && closeMenu) {
        hamburgerBtn.addEventListener('click', e => {
            e.stopPropagation();
            sidebarMenu.classList.add('show');
            hamburgerBtn.style.display = 'none';
            updateUserName(); // <--- اینجا نام واقعی لود می‌شه!
        });

        closeMenu.addEventListener('click', () => {
            sidebarMenu.classList.remove('show');
            hamburgerBtn.style.display = 'block';
        });

        document.addEventListener('click', e => {
            if (!sidebarMenu.contains(e.target) && e.target !== hamburgerBtn) {
                sidebarMenu.classList.remove('show');
                hamburgerBtn.style.display = 'block';
            }
        });

        sidebarMenu.addEventListener('click', e => e.stopPropagation());

        // لینک‌های منو که مدال باز می‌کنند
        sidebarMenu.querySelectorAll('a[data-target]').forEach(link => {
            link.addEventListener('click', e => {
                e.preventDefault();
                const targetId = link.getAttribute('data-target');
                const modal = document.getElementById(targetId);
                if (modal) {
                    modal.classList.add('show');

                    if (targetId !== 'support-modal') {
                        sidebarMenu.classList.remove('show');
                        hamburgerBtn.style.display = 'block';
                    }
                }
            });
        });
    }

    // ===== CLOSE MODALS =====
    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', () => {
            const modal = btn.closest('.modal');
            if (modal) modal.classList.remove('show');
        });
    });

    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', e => {
            if (e.target === modal) modal.classList.remove('show');
        });
    });

    // ===== LOGOUT =====
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', e => {
            e.preventDefault();
            e.stopPropagation();
            if (confirm('آیا می‌خواهید خارج شوید؟')) {
                localStorage.clear();
                window.location.replace('./index.html');
            }
        });
    }

    // ===== اطلاعات من — اصلاح‌شده با پایه و رشته =====
    document.querySelector('[data-target="my-info-modal"]').addEventListener('click', () => {
        document.getElementById('my-info-modal').classList.add('show');
        loadUserInfo();
    });

    function loadUserInfo() {
        db.collection('users').doc(nationalCode).get().then(doc => {
            if (doc.exists) {
                const data = doc.data();
                document.getElementById('info-nationalCode').value = nationalCode;
                document.getElementById('info-phone').value = data.phone || '-';
                document.getElementById('info-grade').value = data.grade || 'ثبت نشده';
                document.getElementById('info-field').value = data.field || 'ثبت نشده';
                document.getElementById('info-favoriteTeam').value = data.favoriteTeam || '';
                document.getElementById('info-favoriteColor').value = data.favoriteColor || '';
            }
        });
    }

    document.getElementById('save-info-btn').addEventListener('click', () => {
        const favoriteTeam = document.getElementById('info-favoriteTeam').value.trim();
        const favoriteColor = document.getElementById('info-favoriteColor').value.trim();

        db.collection('users').doc(nationalCode).update({
            favoriteTeam: favoriteTeam,
            favoriteColor: favoriteColor
        }).then(() => {
            showToast('تغییرات با موفقیت ذخیره شد!', 'success');
            document.getElementById('my-info-modal').classList.remove('show');
            updateUserName(); // بروزرسانی نام در منو بعد از ذخیره
        }).catch(error => {
            console.error("خطا در ذخیره:", error);
            showToast('خطا در ذخیره تغییرات', 'error');
        });
    });
});

// ===== STUDENT REGISTER =====
// ===== STUDENT REGISTER (FINAL FIX) =====
document.getElementById('submit-student-register')?.addEventListener('click', async () => {
    const grade = document.getElementById('grade-select').value.trim();
    const field = document.getElementById('field-select').value.trim();
    const address = document.getElementById('address').value.trim();
    const postalCode = document.getElementById('postal-code').value.trim();

    if (!grade || !field || !address || !postalCode) {
        showToast('همه فیلدها الزامی هستند!', 'error');
        return;
    }

    if (!/^\d{10}$/.test(postalCode)) {
        showToast('کد پستی باید ۱۰ رقم باشد', 'error');
        return;
    }

    try {
        await db.collection('users').doc(nationalCode).set({
            grade,
            field,
            address,
            postalCode,
            studentRegistered: true,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });   // ⭐⭐⭐⭐⭐ این خط معجزه می‌کند

        document.getElementById('student-register-modal').classList.remove('show');
        showToast('✅ ثبت دانش‌آموزی با موفقیت انجام شد', 'success');
        loadUserInfo();

    } catch (error) {
        console.error(error);
        showToast('خطا در ذخیره اطلاعات', 'error');
    }
});



// ===== SUPPORT CHAT FIXED =====
document.addEventListener('DOMContentLoaded', () => {
    const supportLinks = document.querySelectorAll('[data-target="support-modal"]');
    const supportModal = document.getElementById('support-modal');
    const messagesDiv = document.getElementById('support-messages');
    const sendBtn = document.getElementById('send-support-btn');
    const supportInput = document.getElementById('support-input');
    

    if (!supportModal || !messagesDiv || !sendBtn || !supportInput) return;

    function loadSupportChat() {
        const messagesDiv = document.getElementById('support-messages');
        if (!messagesDiv) return;
        
        db.collection('chats')
          .doc(nationalCode)
          .collection('messages')
          .orderBy('clientTime', 'asc') // 👈 کلید حل باگ
          .onSnapshot(snapshot => {
              messagesDiv.innerHTML = '';
        
              if (snapshot.empty) {
                  messagesDiv.innerHTML =
                    '<p style="text-align:center;color:#999;">هنوز پیامی ارسال نشده</p>';
                  return;
              }
          
              snapshot.forEach(doc => {
                  const msg = doc.data();
                  const div = document.createElement('div');
            
                  div.style.marginBottom = '15px';
                  div.style.padding = '12px 18px';
                  div.style.borderRadius = '18px';
                  div.style.maxWidth = '70%';
                  div.style.wordWrap = 'break-word';
            
                  if (msg.from === 'user') {
                      div.style.background = '#00D084';
                      div.style.color = '#fff';
                      div.style.marginLeft = 'auto';
                  } else {
                      div.style.background = '#e0e0e0';
                      div.style.color = '#333';
                      div.style.marginRight = 'auto';
                  }
              
                  div.textContent = msg.text;
                  messagesDiv.appendChild(div);
              });
          
              messagesDiv.scrollTop = messagesDiv.scrollHeight;
          });
    }

    function sendSupportMessage() {
        const text = supportInput.value.trim();
        if (!text) return;

        db.collection('chats')
          .doc(nationalCode)
          .collection('messages')
          .add({
              from: 'user',
              text,
              clientTime: Date.now(), // 👈 مهم‌ترین خط
              timestamp: firebase.firestore.FieldValue.serverTimestamp()
          });

        supportInput.value = '';
    }

    supportLinks.forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            supportModal.classList.add('show');
            loadSupportChat();
        });
    });

    sendBtn.addEventListener('click', sendSupportMessage);

    supportInput.addEventListener('keypress', e => {
        if (e.key === 'Enter') {
            sendSupportMessage();
        }
    });

    supportModal.addEventListener('click', e => {
        if (e.target === supportModal) supportModal.classList.remove('show');
    });

    supportModal.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', () => supportModal.classList.remove('show'));
    });
});
const modals = document.querySelectorAll('.modal');

menuItems.forEach(item => {
    item.addEventListener('click', e => {
        e.preventDefault();

        const targetId = item.getAttribute('data-target');
        const targetModal = document.getElementById(targetId);

        if (!targetModal) return;

        // همه منوها را غیرفعال کن
        menuItems.forEach(i => i.style.pointerEvents = 'none');

        // نمایش مدال
        targetModal.classList.add('show');

        // بستن مدال
        const closeBtn = targetModal.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                targetModal.classList.remove('show');
                // بعد از بستن مدال دوباره منوها فعال شوند
                menuItems.forEach(i => i.style.pointerEvents = 'auto');
            });
        }

        // بستن با کلیک روی بک‌گراند مدال
        targetModal.addEventListener('click', e => {
            if (e.target === targetModal) {
                targetModal.classList.remove('show');
                menuItems.forEach(i => i.style.pointerEvents = 'auto');
            }
        });
    });
});

const hamburgerBtn = document.getElementById('hamburger-btn');
const sidebarMenu = document.getElementById('sidebar-menu');
const closeMenuBtn = document.getElementById('close-menu');

hamburgerBtn.addEventListener('click', () => {
    sidebarMenu.classList.add('open');
});

closeMenuBtn.addEventListener('click', () => {
    sidebarMenu.classList.remove('open');
});


// وقتی همبرگری زده می‌شه
document.getElementById('hamburger-btn').addEventListener('click', () => {
    document.getElementById('sidebar-menu').classList.add('open');
    document.body.classList.add('menu-open'); // قفل اسکرول
});

// بستن منو
document.getElementById('close-menu').addEventListener('click', () => {
    document.getElementById('sidebar-menu').classList.remove('open');
    document.body.classList.remove('menu-open'); // باز کردن اسکرول
});
// باز کردن منو + قفل اسکرول صفحه
document.getElementById('hamburger-btn').addEventListener('click', () => {
    document.getElementById('sidebar-menu').classList.add('open');
    document.body.classList.add('menu-open');
});

// بستن منو + باز کردن اسکرول
document.getElementById('close-menu').addEventListener('click', () => {
    document.getElementById('sidebar-menu').classList.remove('open');
    document.body.classList.remove('menu-open');
});

// ===== CLEAN MODAL MANAGER =====
document.querySelectorAll('[data-target]').forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        const modalId = link.getAttribute('data-target');
        const modal = document.getElementById(modalId);
        if (!modal) return;

        modal.classList.add('show');
    });
});

// بستن مودال‌ها
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', e => {
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });

    const closeBtn = modal.querySelector('.close');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('show');
        });
    }
});

