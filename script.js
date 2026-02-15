document.addEventListener('DOMContentLoaded', function() {
    "use strict";

    // ========== 1. МОДАЛЬНОЕ ОКНО (ЗАПИСЬ) ==========
    const appointmentBtn = document.getElementById('appointmentBtn');
    const modalOverlay = document.getElementById('modalOverlay');
    const closeModal = document.getElementById('closeModal');
    const appointmentForm = document.getElementById('appointmentForm');

    if (appointmentBtn && modalOverlay && closeModal) {
        appointmentBtn.addEventListener('click', function() {
            modalOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });

        closeModal.addEventListener('click', function() {
            modalOverlay.classList.remove('active');
            document.body.style.overflow = 'auto';
        });

        modalOverlay.addEventListener('click', function(e) {
            if (e.target === modalOverlay) {
                modalOverlay.classList.remove('active');
                document.body.style.overflow = 'auto';
            }
        });
    }

    // ========== 2. ОТПРАВКА ФОРМЫ В TELEGRAM ==========
    if (appointmentForm) {
        appointmentForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const formData = {
                name: document.getElementById('name')?.value.trim() || '',
                phone: document.getElementById('phone')?.value.trim() || '',
                email: document.getElementById('email')?.value.trim() || '',
                service: document.getElementById('service')?.value || '',
                message: document.getElementById('message')?.value.trim() || '',
                date: new Date().toLocaleString('ru-RU')
            };

            const botToken = '8160715153:AAHuMwJCCKuqiiyUhfJY93CPHWtq9NlWZlM';
            const chatId = '-1003316496578';

            const message = `
🎯 *НОВАЯ ЗАЯВКА С САЙТА АКАЛАН*
📅 ${formData.date}

👤 *Имя:* ${formData.name}
📞 *Телефон:* ${formData.phone}
📧 *Email:* ${formData.email}
💼 *Услуга:* ${formData.service || 'Не указана'}
📝 *Сообщение:* ${formData.message || 'Не указано'}

📍 *Источник:* сайт akalan.ru
⏰ *Время:* ${new Date().toLocaleTimeString('ru-RU')}
            `.trim();

            const encodedMessage = encodeURIComponent(message);
            const url = `https://api.telegram.org/bot${botToken}/sendMessage?chat_id=${chatId}&text=${encodedMessage}&parse_mode=Markdown`;

            const submitBtn = document.querySelector('.submit-btn');
            const originalText = submitBtn?.innerHTML || 'Отправить';
            if (submitBtn) {
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Отправка...';
                submitBtn.disabled = true;
            }

            fetch(url)
                .then(response => response.json())
                .then(data => {
                    if (data.ok) {
                        alert('✅ Заявка успешно отправлена! Мы свяжемся с вами в течение 24 часов.');
                        modalOverlay?.classList.remove('active');
                        appointmentForm.reset();
                        document.body.style.overflow = 'auto';
                    } else {
                        throw new Error(data.description || 'неизвестная ошибка');
                    }
                })
                .catch(error => {
                    console.error(error);
                    alert(`⚠️ Ошибка отправки:\n${error.message}\n\nПожалуйста, отправьте заявку вручную на почту: akalan.HQ@yandex.ru`);
                    modalOverlay?.classList.remove('active');
                    appointmentForm.reset();
                    document.body.style.overflow = 'auto';
                })
                .finally(() => {
                    if (submitBtn) {
                        submitBtn.innerHTML = originalText;
                        submitBtn.disabled = false;
                    }
                });
        });
    }

    // ========== 3. ПЛАВНАЯ ПРОКРУТКА ДЛЯ ЯКОРЕЙ ==========
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 100,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ========== 4. МОБИЛЬНОЕ МЕНЮ С ОВЕРЛЕЕМ ==========
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const nav = document.querySelector('.nav-links');

    if (mobileBtn && nav) {
        const overlay = document.createElement('div');
        overlay.className = 'menu-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            z-index: 999;
            display: none;
            opacity: 0;
            transition: opacity 0.3s;
        `;
        document.body.appendChild(overlay);

        function openMenu() {
            nav.style.display = 'flex';
            nav.style.flexDirection = 'column';
            nav.style.position = 'absolute';
            nav.style.top = '100%';
            nav.style.left = '0';
            nav.style.width = '100%';
            nav.style.backgroundColor = 'white';
            nav.style.padding = '20px';
            nav.style.boxShadow = '0 10px 30px rgba(0,0,0,0.1)';
            nav.style.gap = '15px';
            nav.style.zIndex = '1000';
            overlay.style.display = 'block';
            setTimeout(() => overlay.style.opacity = '1', 10);
            document.body.style.overflow = 'hidden';
        }

        function closeMenu() {
            nav.style.display = 'none';
            overlay.style.display = 'none';
            overlay.style.opacity = '0';
            document.body.style.overflow = 'auto';
        }

        mobileBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            if (nav.style.display === 'flex') {
                closeMenu();
            } else {
                openMenu();
            }
        });

        overlay.addEventListener('click', closeMenu);

        nav.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', function() {
                if (window.innerWidth <= 768) {
                    closeMenu();
                }
            });
        });

        window.addEventListener('resize', function() {
            if (window.innerWidth > 768) {
                nav.style.display = '';
                nav.style.flexDirection = '';
                nav.style.position = '';
                nav.style.top = '';
                nav.style.left = '';
                nav.style.width = '';
                nav.style.backgroundColor = '';
                nav.style.padding = '';
                nav.style.boxShadow = '';
                nav.style.gap = '';
                nav.style.zIndex = '';
                overlay.style.display = 'none';
                overlay.style.opacity = '0';
                document.body.style.overflow = 'auto';
            }
        });
    }

    // ========== 5. АНИМАЦИЯ ПРИ ПРОКРУТКЕ ==========
    const animatedElements = document.querySelectorAll('.service-card, .feature, .stat-item, .benefit, .team-card, .blog-card, .case-card');
    animatedElements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    });

    function animateOnScroll() {
        const screenPosition = window.innerHeight / 1.2;
        animatedElements.forEach(element => {
            const elementPosition = element.getBoundingClientRect().top;
            if (elementPosition < screenPosition) {
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }
        });
    }

    window.addEventListener('scroll', animateOnScroll);
    animateOnScroll();

    // ========== 6. ОБНОВЛЕНИЕ ГОДА В ФУТЕРЕ ==========
    const yearElement = document.querySelector('.footer-legal span:first-child');
    if (yearElement) {
        yearElement.textContent = '© 2023–2026 ООО «АКАЛАН». Все права защищены.';
    }

    // ========== 7. ИНТЕРАКТИВНЫЕ КАРТОЧКИ УСЛУГ ==========
    document.querySelectorAll('.service-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });

    // ========== 8. ПОИСК ПО САЙТУ ==========
    const searchToggle = document.getElementById('searchToggle');
    if (searchToggle) {
        const searchPanel = document.createElement('div');
        searchPanel.className = 'search-panel';
        searchPanel.innerHTML = `
            <div class="search-container">
                <input type="text" id="searchInput" placeholder="Поиск по услугам, вакансиям, информации..." autocomplete="off">
                <button id="searchSubmit"><i class="fas fa-search"></i></button>
            </div>
            <div id="searchResults" class="search-results"></div>
        `;
        document.querySelector('.header').appendChild(searchPanel);

        const searchInput = document.getElementById('searchInput');
        const searchResults = document.getElementById('searchResults');
        const searchSubmit = document.getElementById('searchSubmit');

        searchToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            searchPanel.classList.toggle('active');
            if (searchPanel.classList.contains('active')) {
                searchInput.focus();
            } else {
                searchResults.classList.remove('active');
            }
        });

        document.addEventListener('click', function(e) {
            if (!searchPanel.contains(e.target) && !searchToggle.contains(e.target)) {
                searchPanel.classList.remove('active');
                searchResults.classList.remove('active');
            }
        });

        function performSearch(query) {
            if (!query.trim()) {
                searchResults.classList.remove('active');
                return;
            }

            const searchableItems = [];

            document.querySelectorAll('.service-card').forEach(card => {
                const title = card.querySelector('.service-title')?.innerText || '';
                const desc = card.querySelector('.service-description')?.innerText || '';
                const price = card.querySelector('.service-price')?.innerText || '';
                searchableItems.push({
                    type: 'Услуга',
                    title: title,
                    description: `${desc} ${price}`,
                    link: '#services',
                    element: card
                });
            });

            document.querySelectorAll('.vacancy').forEach(vac => {
                const title = vac.querySelector('h4')?.innerText || '';
                const desc = vac.querySelector('p')?.innerText || '';
                searchableItems.push({
                    type: 'Вакансия',
                    title: title,
                    description: desc,
                    link: '#career',
                    element: vac
                });
            });

            document.querySelectorAll('.feature').forEach(feat => {
                const title = feat.querySelector('h3')?.innerText || '';
                const desc = feat.querySelector('p')?.innerText || '';
                searchableItems.push({
                    type: 'Преимущество',
                    title: title,
                    description: desc,
                    link: '#business',
                    element: feat
                });
            });

            const aboutText = document.querySelector('.about-description')?.innerText || '';
            searchableItems.push({
                type: 'О компании',
                title: 'О компании',
                description: aboutText.substring(0, 200) + '...',
                link: '#about',
                element: null
            });

            const lowerQuery = query.toLowerCase();
            const results = searchableItems.filter(item =>
                item.title.toLowerCase().includes(lowerQuery) ||
                item.description.toLowerCase().includes(lowerQuery)
            );

            if (results.length > 0) {
                let html = '';
                results.slice(0, 8).forEach(res => {
                    html += `
                        <div class="search-result-item" data-link="${res.link}">
                            <h4>${res.type}: ${highlightText(res.title, query)}</h4>
                            <p>${highlightText(res.description.substring(0, 150), query)}</p>
                        </div>
                    `;
                });
                searchResults.innerHTML = html;
                searchResults.classList.add('active');

                searchResults.querySelectorAll('.search-result-item').forEach(item => {
                    item.addEventListener('click', function() {
                        const link = this.dataset.link;
                        window.location.hash = link;
                        searchPanel.classList.remove('active');
                        searchResults.classList.remove('active');
                        setTimeout(() => {
                            const target = document.querySelector(link);
                            if (target) {
                                window.scrollTo({
                                    top: target.offsetTop - 100,
                                    behavior: 'smooth'
                                });
                            }
                        }, 100);
                    });
                });
            } else {
                searchResults.innerHTML = '<div style="padding: 20px; text-align: center;">Ничего не найдено</div>';
                searchResults.classList.add('active');
            }
        }

        function highlightText(text, query) {
            if (!query) return text;
            const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
            return text.replace(regex, '<span class="highlight">$1</span>');
        }

        searchInput.addEventListener('input', function() {
            performSearch(this.value);
        });

        searchSubmit.addEventListener('click', function() {
            performSearch(searchInput.value);
        });

        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                performSearch(this.value);
            }
        });
    }

    // ========== 9. КНОПКА «НАВЕРХ» ==========
    const scrollTopBtn = document.createElement('button');
    scrollTopBtn.className = 'scroll-top';
    scrollTopBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    document.body.appendChild(scrollTopBtn);

    window.addEventListener('scroll', function() {
        if (window.scrollY > 500) {
            scrollTopBtn.classList.add('active');
        } else {
            scrollTopBtn.classList.remove('active');
        }
    });

    scrollTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // ========== 10. COOKIE CONSENT ==========
    const cookieConsent = document.getElementById('cookieConsent');
    const acceptBtn = document.getElementById('acceptCookies');

    if (cookieConsent && acceptBtn) {
        if (!localStorage.getItem('cookiesAccepted')) {
            cookieConsent.classList.remove('hidden');
        }

        acceptBtn.addEventListener('click', function() {
            localStorage.setItem('cookiesAccepted', 'true');
            cookieConsent.classList.add('hidden');
        });
    }

    // ========== 11. ХЛЕБНЫЕ КРОШКИ (исправлено) ==========
    function initBreadcrumbs() {
        const breadcrumbList = document.getElementById('breadcrumbList');
        if (!breadcrumbList) return;

        const sectionNames = {
            'services': 'Услуги',
            'about': 'О компании',
            'business': 'О бизнесе',
            'career': 'Карьера',
            'team': 'Команда',
            'cases': 'Кейсы',
            'blog': 'Новости',
            'faq': 'Вопросы',
            'footer': 'Контакты'
        };

        function updateBreadcrumbs() {
            let hash = window.location.hash.substring(1);
            let path = window.location.pathname;
            let isHomePage = path === '/' || path === '/index.html' || path.endsWith('index.html');

            let html = '';
            let homeLink = 'index.html'; // Исправлено с './' на 'index.html'
            html += `<li><a href="${homeLink}">Главная</a></li>`;

            if (hash && sectionNames[hash]) {
                html += `<li><span class="current">${sectionNames[hash]}</span></li>`;
            } else if (!isHomePage) {
                let pageName = document.title.split('|')[0].trim() || 'Страница';
                html += `<li><span class="current">${pageName}</span></li>`;
            }

            breadcrumbList.innerHTML = html;
        }

        updateBreadcrumbs();
        window.addEventListener('hashchange', updateBreadcrumbs);
    }
    initBreadcrumbs();

    // ========== 12. КНОПКИ «ЗАКАЗАТЬ» НА КАРТОЧКАХ УСЛУГ ==========
    const orderButtons = document.querySelectorAll('.service-order-btn');
    if (orderButtons.length && modalOverlay) {
        orderButtons.forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                modalOverlay.classList.add('active');
                document.body.style.overflow = 'hidden';

                const card = this.closest('.service-card');
                if (card) {
                    const serviceSelect = document.getElementById('service');
                    const category = card.dataset.category; // 'start', 'business', 'support'
                    if (serviceSelect && category) {
                        const optionMap = {
                            'start': 'start',
                            'business': 'business',
                            'support': 'support'
                        };
                        serviceSelect.value = optionMap[category] || '';
                    }
                }
            });
        });
    }

    // ========== 13. ПРОГРЕСС-БАР ЧТЕНИЯ ==========
    function initProgressBar() {
        const progressBar = document.getElementById('progressBar');
        if (!progressBar) return;
        function updateProgress() {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrolled = (scrollTop / docHeight) * 100 || 0;
            progressBar.style.width = scrolled + '%';
        }
        window.addEventListener('scroll', updateProgress);
        window.addEventListener('resize', updateProgress);
        updateProgress();
    }
    initProgressBar();

    // ========== 14. FAQ АККОРДЕОН ==========
    function initFaq() {
        const faqItems = document.querySelectorAll('.faq-item');
        if (!faqItems.length) return;
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            question.addEventListener('click', () => {
                item.classList.toggle('active');
            });
        });
    }
    initFaq();
// ========== 15. КОПИРОВАНИЕ EMAIL ==========
const toast = document.getElementById('toast');
function showToast(text, duration = 2000) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), duration);
}
window.showToast = showToast;

document.querySelectorAll('.copy-email-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        navigator.clipboard.writeText(this.dataset.email).then(() => showToast('Email скопирован'));
    });
});

// ========== 16. ОБРАБОТКА ОШИБОК ЗАГРУЗКИ ИЗОБРАЖЕНИЙ ==========
document.querySelectorAll('img').forEach(img => {
    if (!img.hasAttribute('onerror')) {
        img.addEventListener('error', function() {
            this.onerror = null;
            this.alt = 'Изображение не загружено';
            this.style.display = 'none';
            const parent = this.parentNode;
            if (parent && !parent.querySelector('.image-fallback')) {
                const fb = document.createElement('div');
                fb.className = 'image-fallback';
                fb.textContent = 'Фото не загружено';
                parent.appendChild(fb);
            }
        });
    }
});
// Подсветка активного пункта меню
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-link').forEach(link => {
    const linkPage = link.getAttribute('href');
    if (linkPage === currentPage) {
        link.classList.add('active');
    }
});
});