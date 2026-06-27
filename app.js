"use strict";

const App = {
    init: function() {
        this.initTheme();
        this.initNavigation();
        this.initDashboardClock();
        
        // Initialize dashboard counters
        if (typeof HistoryMgr !== 'undefined') {
            HistoryMgr.updateDashboardCount();
        }
        
        // Handle dropdown clicks to close navbar on mobile
        document.querySelectorAll('.dropdown-item').forEach(item => {
            item.addEventListener('click', () => {
                const navbarCollapse = document.getElementById('navbarNav');
                if (navbarCollapse.classList.contains('show')) {
                    const bsCollapse = new bootstrap.Collapse(navbarCollapse);
                    bsCollapse.hide();
                }
            });
        });
    },

    initTheme: function() {
        const toggleBtn = document.getElementById('theme-toggle');
        const htmlElement = document.documentElement;
        
        // Check local storage for theme
        const savedTheme = localStorage.getItem('calcSuiteTheme') || 'light';
        htmlElement.setAttribute('data-theme', savedTheme);
        this.updateThemeIcon(savedTheme);

        toggleBtn.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            
            htmlElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('calcSuiteTheme', newTheme);
            this.updateThemeIcon(newTheme);
        });
    },

    updateThemeIcon: function(theme) {
        const icon = document.querySelector('#theme-toggle i');
        if (theme === 'dark') {
            icon.className = 'fa-solid fa-sun text-warning';
        } else {
            icon.className = 'fa-solid fa-moon text-dark';
        }
    },

    initNavigation: function() {
        const triggers = document.querySelectorAll('[data-target]');
        const sections = document.querySelectorAll('.calc-section');
        const navLinks = document.querySelectorAll('.nav-link');

        triggers.forEach(trigger => {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = trigger.getAttribute('data-target');
                
                // Hide all sections
                sections.forEach(sec => {
                    sec.classList.remove('active-section');
                    sec.classList.add('d-none');
                });
                
                // Show target section
                const targetSection = document.getElementById(targetId);
                if (targetSection) {
                    targetSection.classList.remove('d-none');
                    targetSection.classList.add('active-section');
                    
                    // Add animation class
                    targetSection.querySelector('.container').classList.add('slide-up');
                    
                    // Special handlers
                    if (targetId === 'history' && typeof HistoryMgr !== 'undefined') {
                        HistoryMgr.renderList();
                    }
                }

                // Update active state on nav links
                navLinks.forEach(link => link.classList.remove('active'));
                
                // If it's a navbar link, make it active
                if (trigger.classList.contains('nav-link')) {
                    trigger.classList.add('active');
                } else if (trigger.classList.contains('dropdown-item')) {
                    // Make parent dropdown active
                    trigger.closest('.dropdown').querySelector('.nav-link').classList.add('active');
                }

                // Close mobile menu if open
                const navbarCollapse = document.getElementById('navbarNav');
                if (navbarCollapse && navbarCollapse.classList.contains('show') && !trigger.classList.contains('dropdown-toggle')) {
                    const bsCollapse = new bootstrap.Collapse(navbarCollapse);
                    bsCollapse.hide();
                }
                
                // Scroll to top
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        });
    },

    initDashboardClock: function() {
        const timeEl = document.getElementById('dashboard-time');
        const dateEl = document.getElementById('dashboard-date');
        
        if (!timeEl || !dateEl) return;

        const updateClock = () => {
            const now = new Date();
            timeEl.innerText = now.toLocaleTimeString();
            dateEl.innerText = now.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        };

        updateClock();
        setInterval(updateClock, 1000);
    },

    showToast: function(message, type = 'success') {
        const toastContainer = document.getElementById('toast-container');
        if (!toastContainer) return;

        const toastId = 'toast-' + Date.now();
        const icon = type === 'success' ? '<i class="fa-solid fa-circle-check text-success me-2"></i>' : 
                     type === 'error' ? '<i class="fa-solid fa-circle-xmark text-danger me-2"></i>' :
                     '<i class="fa-solid fa-circle-info text-info me-2"></i>';

        const toastHTML = `
            <div id="${toastId}" class="toast glass-card" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="toast-header bg-transparent border-bottom-0 pb-0">
                    <strong class="me-auto">${icon} calcSuite</strong>
                    <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
                <div class="toast-body pt-1 pb-3 px-3">
                    ${message}
                </div>
            </div>
        `;

        toastContainer.insertAdjacentHTML('beforeend', toastHTML);
        const toastElement = document.getElementById(toastId);
        const bsToast = new bootstrap.Toast(toastElement, { delay: 3000 });
        bsToast.show();

        // Remove from DOM after it's hidden
        toastElement.addEventListener('hidden.bs.toast', () => {
            toastElement.remove();
        });
    }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

// ==============================
// Global Ripple Effect
// ==============================
document.addEventListener('click', function(e) {
    const target = e.target.closest('.btn-calc-num, .btn-calc-action, .btn-calc-operator, .btn-calc-equal, .quick-link-card');
    if (!target) return;

    const ripple = document.createElement('span');
    const rect   = target.getBoundingClientRect();
    const size   = Math.max(rect.width, rect.height);

    ripple.className = 'ripple-wave';
    ripple.style.width  = size + 'px';
    ripple.style.height = size + 'px';
    ripple.style.left   = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top    = (e.clientY - rect.top  - size / 2) + 'px';

    target.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
});

