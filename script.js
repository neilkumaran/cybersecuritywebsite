// ============================================
// CYBERGUARD ACADEMY - INTERACTIVE FEATURES
// ============================================

// Dark Mode Toggle
const darkModeToggle = document.getElementById('darkModeToggle');
const html = document.documentElement;

// Check for saved theme preference or default to light mode
const currentTheme = localStorage.getItem('theme') || 'light';
html.setAttribute('data-theme', currentTheme);

// Restore saved position
const savedPosition = JSON.parse(localStorage.getItem('darkModePosition') || '{"top": "20px", "right": "20px"}');
darkModeToggle.style.top = savedPosition.top;
darkModeToggle.style.right = savedPosition.right;
darkModeToggle.style.left = savedPosition.left || 'auto';
darkModeToggle.style.bottom = savedPosition.bottom || 'auto';

// Make the toggle draggable
let isDragging = false;
let hasMoved = false;
let startX, startY;
let holdTimeout;
let isHolding = false;

darkModeToggle.addEventListener('mousedown', dragStart);
darkModeToggle.addEventListener('touchstart', dragStart, { passive: false });

function dragStart(e) {
    // Only start drag if clicking the button itself
    if (e.target !== darkModeToggle && !darkModeToggle.contains(e.target)) return;
    
    hasMoved = false;
    isHolding = false;
    
    const touch = e.type === 'touchstart' ? e.touches[0] : e;
    startX = touch.clientX - darkModeToggle.offsetLeft;
    startY = touch.clientY - darkModeToggle.offsetTop;
    
    // Set a timeout to enable dragging after holding for 200ms
    holdTimeout = setTimeout(() => {
        isHolding = true;
        isDragging = true;
        darkModeToggle.style.cursor = 'grabbing';
        darkModeToggle.style.transition = 'none';
        
        // Add event listeners for dragging
        document.addEventListener('mousemove', drag);
        document.addEventListener('touchmove', drag, { passive: false });
    }, 200);
    
    // Add event listeners for release
    document.addEventListener('mouseup', dragEnd);
    document.addEventListener('touchend', dragEnd);
}

function drag(e) {
    if (!isDragging) return;
    
    e.preventDefault();
    hasMoved = true;
    
    const touch = e.type === 'touchmove' ? e.touches[0] : e;
    const newX = touch.clientX - startX;
    const newY = touch.clientY - startY;
    
    // Keep button within viewport
    const maxX = window.innerWidth - darkModeToggle.offsetWidth;
    const maxY = window.innerHeight - darkModeToggle.offsetHeight;
    
    const clampedX = Math.max(0, Math.min(newX, maxX));
    const clampedY = Math.max(0, Math.min(newY, maxY));
    
    darkModeToggle.style.left = clampedX + 'px';
    darkModeToggle.style.top = clampedY + 'px';
    darkModeToggle.style.right = 'auto';
    darkModeToggle.style.bottom = 'auto';
}

function dragEnd(e) {
    // Clear the hold timeout
    clearTimeout(holdTimeout);
    
    if (!isDragging) {
        // Quick click - toggle theme
        document.removeEventListener('mouseup', dragEnd);
        document.removeEventListener('touchend', dragEnd);
        
        if (!hasMoved) {
            toggleTheme();
        }
        return;
    }
    
    isDragging = false;
    isHolding = false;
    darkModeToggle.style.cursor = 'grab';
    
    // Add smooth elastic transition when releasing
    darkModeToggle.style.transition = 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease';
    
    // Add a slight scale bounce effect
    darkModeToggle.style.transform = 'scale(1.1)';
    setTimeout(() => {
        darkModeToggle.style.transform = 'scale(1)';
    }, 150);
    
    // Save position
    const position = {
        top: darkModeToggle.style.top,
        left: darkModeToggle.style.left,
        right: 'auto',
        bottom: 'auto'
    };
    localStorage.setItem('darkModePosition', JSON.stringify(position));
    
    // Remove event listeners
    document.removeEventListener('mousemove', drag);
    document.removeEventListener('mouseup', dragEnd);
    document.removeEventListener('touchmove', drag);
    document.removeEventListener('touchend', dragEnd);
}

function toggleTheme() {
    const theme = html.getAttribute('data-theme');
    const newTheme = theme === 'light' ? 'dark' : 'light';
    
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    
    // Add a fun rotation effect
    const originalTransition = darkModeToggle.style.transition;
    darkModeToggle.style.transition = 'transform 0.4s ease';
    darkModeToggle.style.transform = 'rotate(360deg) scale(1.2)';
    
    setTimeout(() => {
        darkModeToggle.style.transform = 'scale(1)';
        setTimeout(() => {
            darkModeToggle.style.transition = originalTransition;
        }, 400);
    }, 400);
}

// ============================================
// Smooth Scrolling for Navigation Links
// ============================================

const navLinks = document.querySelectorAll('.nav-links a, .footer-column a');

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        
        if (href.startsWith('#')) {
            e.preventDefault();
            const targetId = href.substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                const navHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = targetElement.offsetTop - navHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Close mobile menu if open
                const navLinksContainer = document.querySelector('.nav-links');
                const menuToggle = document.getElementById('menuToggle');
                if (navLinksContainer.classList.contains('active')) {
                    navLinksContainer.classList.remove('active');
                    menuToggle.classList.remove('active');
                }
            }
        }
    });
});

// ============================================
// Mobile Menu Toggle
// ============================================

const menuToggle = document.getElementById('menuToggle');
const navLinksContainer = document.querySelector('.nav-links');

menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('active');
    navLinksContainer.classList.toggle('active');
});

// Close menu when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.navbar') && navLinksContainer.classList.contains('active')) {
        navLinksContainer.classList.remove('active');
        menuToggle.classList.remove('active');
    }
});

// ============================================
// Scroll-Based Navbar Styling
// ============================================

const navbar = document.getElementById('navbar');
let lastScrollY = window.scrollY;

window.addEventListener('scroll', () => {
    if (window.scrollY > 100) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
    
    lastScrollY = window.scrollY;
});

// ============================================
// Active Navigation Link Highlighting
// ============================================

const sections = document.querySelectorAll('.section, .hero');
const navLinksArray = document.querySelectorAll('.nav-links a');

function highlightNavigation() {
    let current = '';
    const scrollPosition = window.scrollY + 150;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            current = section.getAttribute('id');
        }
    });
    
    navLinksArray.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
}

window.addEventListener('scroll', highlightNavigation);
window.addEventListener('load', highlightNavigation);

// ============================================
// Intersection Observer for Scroll Animations
// ============================================

const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            // Add staggered animation delay
            setTimeout(() => {
                entry.target.classList.add('visible');
            }, index * 100);
            
            // Optional: Unobserve after animation
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe all animated cards
const animatedCards = document.querySelectorAll('.card-animate');
animatedCards.forEach(card => {
    observer.observe(card);
});

// ============================================
// Parallax Effect for Hero Section
// ============================================

const heroSection = document.querySelector('.hero');
const floatingShapes = document.querySelectorAll('.floating-shape');

window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const heroHeight = heroSection.offsetHeight;
    
    if (scrolled < heroHeight) {
        floatingShapes.forEach((shape, index) => {
            const speed = 0.5 + (index * 0.1);
            const yPos = scrolled * speed;
            shape.style.transform = `translateY(${yPos}px)`;
        });
    }
});

// ============================================
// Dynamic Typing Effect for Hero Title (Optional)
// ============================================

function createTypingEffect() {
    const heroTitle = document.querySelector('.hero-title');
    if (!heroTitle) return;
    
    const originalText = heroTitle.textContent;
    heroTitle.textContent = '';
    heroTitle.style.opacity = '1';
    
    let charIndex = 0;
    
    function type() {
        if (charIndex < originalText.length) {
            heroTitle.textContent += originalText.charAt(charIndex);
            charIndex++;
            setTimeout(type, 50);
        }
    }
    
    // Start typing after a short delay
    setTimeout(type, 500);
}

// Uncomment to enable typing effect
// createTypingEffect();

// ============================================
// Interactive Card Tilt Effect
// ============================================

const tiltCards = document.querySelectorAll('.cia-card, .auth-card, .threat-card');

tiltCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
        card.style.transition = 'transform 0.1s ease-out';
    });
    
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        // Reduced rotation for smoother effect
        const rotateX = ((y - centerY) / centerY) * 5; // Max 5 degrees
        const rotateY = ((centerX - x) / centerX) * 5; // Max 5 degrees
        
        // Clamp values to prevent extreme rotations
        const clampedRotateX = Math.max(-10, Math.min(10, rotateX));
        const clampedRotateY = Math.max(-10, Math.min(10, rotateY));
        
        card.style.transform = `perspective(1000px) rotateX(${clampedRotateX}deg) rotateY(${clampedRotateY}deg) translateZ(10px)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transition = 'transform 0.4s ease';
        card.style.transform = '';
    });
});

// ============================================
// Animated Counter for Statistics (if needed)
// ============================================

function animateCounter(element, target, duration = 2000) {
    let start = 0;
    const increment = target / (duration / 16);
    
    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(start);
        }
    }, 16);
}

// ============================================
// Scroll Progress Indicator
// ============================================

function createScrollProgress() {
    const progressBar = document.createElement('div');
    progressBar.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        height: 4px;
        background: linear-gradient(90deg, var(--primary), var(--secondary));
        z-index: 9999;
        transition: width 0.1s ease;
        width: 0%;
    `;
    document.body.appendChild(progressBar);
    
    window.addEventListener('scroll', () => {
        const windowHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrolled = (window.scrollY / windowHeight) * 100;
        progressBar.style.width = scrolled + '%';
    });
}

createScrollProgress();

// ============================================
// Easter Egg: Konami Code
// ============================================

let konamiCode = [];
const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

document.addEventListener('keydown', (e) => {
    konamiCode.push(e.key);
    konamiCode = konamiCode.slice(-10);
    
    if (konamiCode.join(',') === konamiSequence.join(',')) {
        triggerEasterEgg();
    }
});

function triggerEasterEgg() {
    // Create confetti effect
    const colors = ['var(--primary)', 'var(--secondary)', 'var(--accent-1)', 'var(--accent-2)', 'var(--accent-3)'];
    
    for (let i = 0; i < 100; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            left: ${Math.random() * 100}vw;
            top: -10px;
            border-radius: 50%;
            pointer-events: none;
            z-index: 10000;
            animation: confetti-fall ${2 + Math.random() * 3}s linear forwards;
        `;
        document.body.appendChild(confetti);
        
        setTimeout(() => confetti.remove(), 5000);
    }
    
    // Add confetti animation
    if (!document.getElementById('confetti-style')) {
        const style = document.createElement('style');
        style.id = 'confetti-style';
        style.textContent = `
            @keyframes confetti-fall {
                to {
                    transform: translateY(100vh) rotate(360deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Show secret message
    const message = document.createElement('div');
    message.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: var(--white);
        padding: 3rem;
        border-radius: 24px;
        box-shadow: var(--shadow-xl);
        z-index: 10001;
        text-align: center;
        font-family: 'Space Grotesk', sans-serif;
        font-size: 2rem;
        font-weight: 700;
        color: var(--text-primary);
        border: 4px solid var(--primary);
        animation: fadeIn 0.5s ease;
    `;
    message.innerHTML = '🎉 Secret Unlocked! 🎉<br><span style="font-size: 1.2rem; font-weight: 400;">You found the Easter egg!</span>';
    document.body.appendChild(message);
    
    setTimeout(() => {
        message.style.animation = 'fadeOut 0.5s ease';
        setTimeout(() => message.remove(), 500);
    }, 3000);
}

// ============================================
// Copy Code on Click (for password examples)
// ============================================

const codeElements = document.querySelectorAll('.strength-example code');

codeElements.forEach(code => {
    code.style.cursor = 'pointer';
    code.title = 'Click to copy';
    
    code.addEventListener('click', () => {
        const text = code.textContent;
        navigator.clipboard.writeText(text).then(() => {
            const originalText = code.textContent;
            code.textContent = '✓ Copied!';
            code.style.background = 'var(--primary)';
            
            setTimeout(() => {
                code.textContent = originalText;
                code.style.background = '';
            }, 1500);
        });
    });
});

// ============================================
// Lazy Loading for Performance
// ============================================

if ('IntersectionObserver' in window) {
    const lazyImages = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                imageObserver.unobserve(img);
            }
        });
    });
    
    lazyImages.forEach(img => imageObserver.observe(img));
}

// ============================================
// Add Particle Effect on Mouse Move
// ============================================

let particles = [];
const maxParticles = 50;

document.addEventListener('mousemove', (e) => {
    if (particles.length < maxParticles && Math.random() > 0.95) {
        createParticle(e.clientX, e.clientY);
    }
});

function createParticle(x, y) {
    const particle = document.createElement('div');
    const size = Math.random() * 5 + 2;
    
    particle.style.cssText = `
        position: fixed;
        width: ${size}px;
        height: ${size}px;
        background: var(--primary);
        border-radius: 50%;
        left: ${x}px;
        top: ${y}px;
        pointer-events: none;
        z-index: 9998;
        opacity: 0.6;
        animation: particle-fade 1s ease-out forwards;
    `;
    
    document.body.appendChild(particle);
    particles.push(particle);
    
    setTimeout(() => {
        particle.remove();
        particles = particles.filter(p => p !== particle);
    }, 1000);
}

// Add particle animation
if (!document.getElementById('particle-style')) {
    const style = document.createElement('style');
    style.id = 'particle-style';
    style.textContent = `
        @keyframes particle-fade {
            to {
                transform: translateY(-20px);
                opacity: 0;
            }
        }
        @keyframes fadeOut {
            to {
                opacity: 0;
                transform: translate(-50%, -50%) scale(0.8);
            }
        }
    `;
    document.head.appendChild(style);
}

// ============================================
// Performance Optimization
// ============================================

// Debounce function for scroll events
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Apply debouncing to expensive scroll operations
const debouncedHighlightNav = debounce(highlightNavigation, 100);
window.removeEventListener('scroll', highlightNavigation);
window.addEventListener('scroll', debouncedHighlightNav);

// ============================================
// Accessibility: Skip to Content Link
// ============================================

const skipLink = document.createElement('a');
skipLink.href = '#cia-triad';
skipLink.textContent = 'Skip to main content';
skipLink.style.cssText = `
    position: absolute;
    top: -100px;
    left: 0;
    background: var(--primary);
    color: var(--text-primary);
    padding: 1rem 2rem;
    z-index: 10000;
    transition: top 0.3s ease;
    font-weight: 600;
    border-radius: 0 0 8px 0;
`;

skipLink.addEventListener('focus', () => {
    skipLink.style.top = '0';
});

skipLink.addEventListener('blur', () => {
    skipLink.style.top = '-100px';
});

document.body.insertBefore(skipLink, document.body.firstChild);

// ============================================
// Console Message for Curious Developers
// ============================================

console.log('%c�️ Neil\'s Cybersecurity ToolBox', 'font-size: 24px; font-weight: bold; color: #A8E6CF;');
console.log('%c👋 Hey there, curious developer!', 'font-size: 16px; color: #4A5568;');
console.log('%c🎨 This site was built with HTML, CSS, and JavaScript', 'font-size: 14px; color: #718096;');
console.log('%c🤖 Designed with assistance from GitHub Copilot', 'font-size: 14px; color: #718096;');
console.log('%c💡 Try the Konami Code for a surprise! (↑ ↑ ↓ ↓ ← → ← → B A)', 'font-size: 14px; color: #FFD3B6;');

// ============================================
// Initialize on DOM Content Loaded
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Neil\'s Cybersecurity ToolBox initialized successfully!');
    
    // Trigger initial animations
    setTimeout(() => {
        const heroElements = document.querySelectorAll('.hero .fade-in, .hero .fade-in-up');
        heroElements.forEach((el, index) => {
            setTimeout(() => {
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }, 100);
});

// ============================================
// Service Worker Registration (Optional PWA)
// ============================================

if ('serviceWorker' in navigator) {
    // Uncomment to enable PWA features
    // navigator.serviceWorker.register('/sw.js')
    //     .then(reg => console.log('Service Worker registered', reg))
    //     .catch(err => console.log('Service Worker registration failed', err));
}
