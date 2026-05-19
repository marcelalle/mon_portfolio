// ============================================
// INITIALISATION
// ============================================
console.log('🚀 Portfolio ASM - Chargement...');

// ============================================
// DARK MODE AUTOMATIQUE
// ============================================
class ThemeManager {
    constructor() {
        this.themeToggle = document.querySelector('.theme-toggle');
        this.html = document.documentElement;
        this.init();
    }

    init() {
        this.loadTheme();
        this.setupEventListeners();
    }

    loadTheme() {
        // Priorité: 1. Stockage local 2. Préférence système 3. Thème par défaut
        const savedTheme = localStorage.getItem('portfolio-theme');
        
        if (savedTheme) {
            this.setTheme(savedTheme);
        } else {
            // Détection automatique de la préférence système
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            this.setTheme(prefersDark ? 'dark' : 'light');
            localStorage.setItem('portfolio-theme', prefersDark ? 'dark' : 'light');
        }
    }

    setTheme(theme) {
        this.html.setAttribute('data-theme', theme);
        localStorage.setItem('portfolio-theme', theme);
        console.log(`🌓 Thème ${theme} activé`);
    }

    toggleTheme() {
        const currentTheme = this.html.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
        
        // Animation du bouton
        this.themeToggle.style.transform = 'scale(1.2)';
        setTimeout(() => {
            this.themeToggle.style.transform = 'scale(1)';
        }, 200);
    }

    setupEventListeners() {
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        
        // Écouter les changements de préférence système
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem('portfolio-theme')) {
                this.setTheme(e.matches ? 'dark' : 'light');
            }
        });
    }
}

// ============================================
// ANIMATIONS AU SCROLL
// ============================================
class ScrollAnimator {
    constructor() {
        this.elements = document.querySelectorAll('[data-scroll]');
        this.threshold = 0.1;
        this.init();
    }

    init() {
        if (this.elements.length > 0) {
            this.observer = new IntersectionObserver(
                this.handleIntersection.bind(this),
                { threshold: this.threshold, rootMargin: '0px 0px -100px 0px' }
            );
            
            this.elements.forEach(element => this.observer.observe(element));
            console.log(`🎯 ${this.elements.length} éléments à animer au scroll`);
        }
    }

    handleIntersection(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const element = entry.target;
                const delay = element.getAttribute('data-scroll-delay') || 0;
                
                setTimeout(() => {
                    element.classList.add('visible');
                }, parseInt(delay));
                
                this.observer.unobserve(element);
            }
        });
    }
}

// ============================================
// SYSTÈME DE PROTECTION
// ============================================
const PROJECT_PASSWORDS = {
    word: "portfolio2025",
    powerpoint: "presentation2025",
    educatif: "somar2025",
    portfolio: "asm2025"
};

let authState = {
    word: false,
    powerpoint: false,
    educatif: false,
    portfolio: false
};

const PROJECT_URLS = {
    portfolio: "https://exemple-portfolio.netlify.app",
    educatif: "projets/site-educatif/index.html"
};

function loadAuthState() {
    try {
        const saved = sessionStorage.getItem('portfolio_auth');
        if (saved) {
            authState = JSON.parse(saved);
            updateProtectedCards();
        }
    } catch (e) {
        console.log("Session storage non disponible");
    }
}

function saveAuthState() {
    try {
        sessionStorage.setItem('portfolio_auth', JSON.stringify(authState));
    } catch (e) {
        console.log("Session storage non disponible");
    }
}

function updateProtectedCards() {
    document.querySelectorAll('.projet-card.protected').forEach(card => {
        const projectType = card.dataset.project;
        if (authState[projectType]) {
            card.classList.add('unlocked');
            const lockIcon = card.querySelector('.projet-protected i');
            if (lockIcon) {
                lockIcon.className = 'fas fa-unlock';
                card.querySelector('.projet-protected span').textContent = 'Déverrouillé';
            }
        }
    });
}

window.openProtectedProject = function(projectType, projectName) {
    if (authState[projectType]) {
        openProject(projectType);
    } else {
        showPasswordModal(projectType, projectName);
    }
};

function openProject(projectType) {
    switch(projectType) {
        case 'word':
            openFilesModal('word');
            break;
        case 'powerpoint':
            openFilesModal('powerpoint');
            break;
        case 'portfolio':
            window.open(PROJECT_URLS.portfolio, '_blank');
            break;
        case 'educatif':
            window.open(PROJECT_URLS.educatif, '_blank');
            break;
    }
}

function showPasswordModal(projectType, projectName) {
    const modal = document.getElementById('passwordModal');
    if (!modal) return;
    
    const title = document.getElementById('passwordModalTitle');
    const input = document.getElementById('passwordInput');
    const error = document.getElementById('passwordError');
    const submitBtn = document.getElementById('passwordSubmit');
    const cancelBtn = document.getElementById('passwordCancel');
    
    title.textContent = `Accès à: ${projectName}`;
    input.value = '';
    error.classList.remove('show');
    input.focus();
    
    const submitHandler = () => {
        const password = input.value.trim();
        if (password === PROJECT_PASSWORDS[projectType]) {
            authState[projectType] = true;
            saveAuthState();
            updateProtectedCards();
            closeModal('passwordModal');
            openProject(projectType);
            showNotification(`${projectName} déverrouillé !`, 'success');
        } else {
            error.classList.add('show');
            input.value = '';
            input.focus();
        }
    };
    
    const cancelHandler = () => closeModal('passwordModal');
    const keyHandler = (e) => {
        if (e.key === 'Enter') submitHandler();
        if (e.key === 'Escape') cancelHandler();
    };
    
    submitBtn.onclick = submitHandler;
    cancelBtn.onclick = cancelHandler;
    input.onkeyup = keyHandler;
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${type === 'success' ? 'var(--success)' : 'var(--primary)'};
        color: white;
        border-radius: 8px;
        z-index: 9999;
        animation: slideIn 0.3s ease;
        box-shadow: var(--shadow);
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ============================================
// FONCTIONS MODALES
// ============================================
window.openFilesModal = function(type) {
    const modal = document.getElementById('filesModal');
    if (!modal) return;
    
    const title = document.getElementById('filesModalTitle');
    const wordFiles = document.getElementById('wordFiles');
    const powerpointFiles = document.getElementById('powerpointFiles');
    
    if (type === 'word') {
        if (title) title.textContent = 'Mes Documents Word';
        if (wordFiles) wordFiles.style.display = 'block';
        if (powerpointFiles) powerpointFiles.style.display = 'none';
    } else if (type === 'powerpoint') {
        if (title) title.textContent = 'Mes Présentations PowerPoint';
        if (wordFiles) wordFiles.style.display = 'none';
        if (powerpointFiles) powerpointFiles.style.display = 'block';
    }
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
};

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
    document.body.style.overflow = 'auto';
}

window.closeAllModals = function() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
    document.body.style.overflow = 'auto';
};

// ============================================
// MENU MOBILE
// ============================================
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', function() {
        navLinks.classList.toggle('active');
        const icon = this.querySelector('i');
        if (navLinks.classList.contains('active')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });
    
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', function() {
            navLinks.classList.remove('active');
            const icon = menuToggle.querySelector('i');
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        });
    });
}

// ============================================
// SMOOTH SCROLL
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            const headerOffset = 80;
            const elementPosition = targetElement.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
            
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// ============================================
// ANIMATION DES BARRES DE PROGRESSION
// ============================================
const progressItems = document.querySelectorAll('.progress-item');
if (progressItems.length > 0) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                progressItems.forEach((item, index) => {
                    const progressFill = item.querySelector('.progress-fill');
                    if (progressFill) {
                        const width = progressFill.style.width;
                        progressFill.style.width = '0';
                        setTimeout(() => {
                            progressFill.style.width = width;
                        }, 300 + (index * 100));
                    }
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });
    
    const competencesSection = document.getElementById('competences');
    if (competencesSection) {
        observer.observe(competencesSection);
    }
}

// ============================================
// FORMULAIRE DE CONTACT
// ============================================
const contactForm = document.getElementById('form-contact');
if (contactForm) {
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const submitBtn = this.querySelector('button[type="submit"]');
        if (!submitBtn) return;
        
        const originalText = submitBtn.innerHTML;
        
        // Validation
        const nom = this.querySelector('input[name="nom"]').value;
        const email = this.querySelector('input[name="email"]').value;
        const sujet = this.querySelector('input[name="sujet"]').value;
        const message = this.querySelector('textarea[name="message"]').value;
        
        if (!nom || !email || !sujet || !message) {
            showFormMessage('Veuillez remplir tous les champs.', 'error');
            return;
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showFormMessage('Veuillez entrer une adresse email valide.', 'error');
            return;
        }
        
        // Feedback visuel
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Envoi...';
        submitBtn.disabled = true;
        
        try {
            const formData = new FormData(this);
            const response = await fetch(this.action, {
                method: 'POST',
                body: formData,
                headers: { 'Accept': 'application/json' }
            });
            
            if (response.ok) {
                showFormMessage('✅ Message envoyé ! Je vous répondrai rapidement.', 'success');
                this.reset();
                submitBtn.innerHTML = '<i class="fas fa-check"></i> Envoyé !';
                
                setTimeout(() => {
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                }, 3000);
            } else {
                throw new Error('Erreur lors de l\'envoi');
            }
        } catch (error) {
            showFormMessage('❌ Erreur: ' + error.message, 'error');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });
    
    function showFormMessage(text, type) {
        let messageDiv = document.getElementById('form-message');
        if (!messageDiv) {
            messageDiv = document.createElement('div');
            messageDiv.id = 'form-message';
            messageDiv.className = 'form-message';
            contactForm.appendChild(messageDiv);
        }
        
        messageDiv.textContent = text;
        messageDiv.className = 'form-message ' + type;
        messageDiv.style.display = 'block';
        
        setTimeout(() => {
            messageDiv.style.display = 'none';
        }, 5000);
    }
}

// ============================================
// ANIMATIONS SUPPLÉMENTAIRES
// ============================================
document.querySelectorAll('.floating-element').forEach(el => {
    el.style.animationDuration = `${5 + Math.random() * 5}s`;
    el.style.animationDelay = `${Math.random() * 2}s`;
});

// ============================================
// GESTION DES ÉVÉNEMENTS
// ============================================
document.querySelectorAll('.close-modal').forEach(button => {
    button.addEventListener('click', function() {
        const modal = this.closest('.modal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
});

window.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

// Newsletter
const newsletterBtn = document.getElementById('newsletter-btn');
if (newsletterBtn) {
    newsletterBtn.addEventListener('click', function() {
        const emailInput = document.getElementById('newsletter-email');
        if (!emailInput) return;
        
        const email = emailInput.value.trim();
        if (!email) {
            showNotification('Veuillez entrer votre email', 'error');
            return;
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showNotification('Email invalide', 'error');
            return;
        }
        
        // Simuler l'envoi
        emailInput.value = '';
        showNotification('🎉 Merci pour votre inscription !', 'success');
    });
}

// ============================================
// INITIALISATION FINALE
// ============================================

// Initialiser le gestionnaire de thème
const themeManager = new ThemeManager();

// Initialiser les animations au scroll
const scrollAnimator = new ScrollAnimator();

// Charger l'état d'authentification
loadAuthState();

// Ajouter les animations CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .projet-card.unlocked .projet-protected {
        background: rgba(54, 211, 153, 0.1);
        color: var(--success);
    }
`;
document.head.appendChild(style);

// Afficher l'état du thème
setTimeout(() => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    console.log(`🌓 Thème actuel: ${currentTheme}`);
    console.log(`🎯 ${document.querySelectorAll('[data-scroll]').length} éléments à animer`);
}, 500);

console.log('✅ Portfolio ASM entièrement chargé avec Dark Mode & Animations !');