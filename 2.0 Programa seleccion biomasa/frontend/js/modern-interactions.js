/**
 * Modern Interactions v1.0
 * DML Ingenieros - Micro-interacciones y Animaciones Dinámicas
 *
 * Funcionalidades:
 * - Animaciones suaves al scroll
 * - Micro-interacciones en hover
 * - Efectos de carga dinámica
 * - Transiciones fluidas entre estados
 */

// Inicialización cuando el DOM está listo
document.addEventListener('DOMContentLoaded', function() {
    initializeModernInteractions();
});

function initializeModernInteractions() {
    // Animaciones de entrada
    animateOnScroll();

    // Efectos hover en tarjetas
    setupCardHoverEffects();

    // Animaciones en inputs
    setupInputAnimations();

    // Efectos en botones
    setupButtonEffects();

    // Animación de tabs
    setupTabAnimations();

    // Loading states modernos
    setupLoadingStates();

    // Partículas de fondo interactivas
    setupInteractiveBackground();
}

// ====== ANIMACIONES AL SCROLL ======
function animateOnScroll() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('animate-in');
                }, index * 100);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    // Observar elementos con clases de animación
    document.querySelectorAll('.fade-in-up, .slide-in-left, .scale-in').forEach(el => {
        observer.observe(el);
    });
}

// ====== EFECTOS HOVER EN TARJETAS ======
function setupCardHoverEffects() {
    document.querySelectorAll('.modern-card, .result-card-modern').forEach(card => {
        card.addEventListener('mouseenter', function(e) {
            // Crear efecto de onda
            const ripple = document.createElement('div');
            ripple.className = 'ripple-effect';

            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';

            this.appendChild(ripple);

            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
}

// ====== ANIMACIONES EN INPUTS ======
function setupInputAnimations() {
    document.querySelectorAll('.modern-input').forEach(input => {
        // Efecto focus con línea móvil
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('input-focused');

            // Crear línea de focus animada
            const line = document.createElement('div');
            line.className = 'focus-line';
            this.parentElement.appendChild(line);

            setTimeout(() => {
                line.style.transform = 'scaleX(1)';
            }, 10);
        });

        input.addEventListener('blur', function() {
            this.parentElement.classList.remove('input-focused');

            const line = this.parentElement.querySelector('.focus-line');
            if (line) {
                line.style.transform = 'scaleX(0)';
                setTimeout(() => line.remove(), 300);
            }
        });

        // Efecto al escribir
        input.addEventListener('input', function() {
            if (this.value.length > 0) {
                this.parentElement.classList.add('has-value');
            } else {
                this.parentElement.classList.remove('has-value');
            }
        });
    });
}

// ====== EFECTOS EN BOTONES ======
function setupButtonEffects() {
    document.querySelectorAll('.modern-button').forEach(button => {
        button.addEventListener('click', function(e) {
            // Efecto de onda en botón
            const ripple = document.createElement('span');
            ripple.className = 'button-ripple';

            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';

            this.appendChild(ripple);

            setTimeout(() => {
                ripple.remove();
            }, 600);
        });

        // Efecto magnético en hover
        button.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            this.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px) scale(1.02)`;
        });

        button.addEventListener('mouseleave', function() {
            this.style.transform = '';
        });
    });
}

// ====== ANIMACIÓN DE TABS ======
function setupTabAnimations() {
    const tabButtons = document.querySelectorAll('.tab-button-modern');

    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Animación de cambio de tab
            const activeTab = document.querySelector('.tab-content.active');
            const targetTab = document.querySelector(`#${this.dataset.tab}-tab`);

            if (activeTab && targetTab && activeTab !== targetTab) {
                // Salida animada
                activeTab.style.opacity = '0';
                activeTab.style.transform = 'translateY(20px)';

                setTimeout(() => {
                    activeTab.classList.remove('active');
                    targetTab.classList.add('active');

                    // Entrada animada
                    targetTab.style.opacity = '1';
                    targetTab.style.transform = 'translateY(0)';
                }, 300);
            }
        });
    });
}

// ====== LOADING STATES MODERNOS ======
function setupLoadingStates() {
    // Crear skeleton loaders
    window.createSkeletonLoader = function(container, count = 3) {
        const skeleton = document.createElement('div');
        skeleton.className = 'skeleton-loader';

        for (let i = 0; i < count; i++) {
            const item = document.createElement('div');
            item.className = 'skeleton-item';
            skeleton.appendChild(item);
        }

        container.appendChild(skeleton);

        return setTimeout(() => {
            skeleton.remove();
        }, 2000);
    };

    // Loading spinner moderno
    window.showModernLoader = function(message = 'Procesando...') {
        const loader = document.createElement('div');
        loader.className = 'modern-loader';
        loader.innerHTML = `
            <div class="loader-content">
                <div class="loader-spinner"></div>
                <p class="loader-message">${message}</p>
            </div>
        `;
        document.body.appendChild(loader);

        return () => {
            loader.remove();
        };
    };
}

// ====== FONDO INTERACTIVO ======
function setupInteractiveBackground() {
    const canvas = document.createElement('canvas');
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '-1';
    canvas.style.opacity = '0.3';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const particleCount = 30;

    // Crear partículas
    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            radius: Math.random() * 2 + 1
        });
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;

            if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
            if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;

            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(16, 185, 129, 0.1)';
            ctx.fill();
        });

        // Dibujar conexiones
        particles.forEach((p1, i) => {
            particles.slice(i + 1).forEach(p2 => {
                const distance = Math.sqrt(
                    Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2)
                );

                if (distance < 100) {
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = `rgba(16, 185, 129, ${0.1 * (1 - distance / 100)})`;
                    ctx.stroke();
                }
            });
        });

        requestAnimationFrame(animate);
    }

    animate();

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// ====== UTILIDADES DE ANIMACIÓN ======
window.animateValue = function(element, start, end, duration) {
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            element.textContent = end.toLocaleString();
            clearInterval(timer);
        } else {
            element.textContent = Math.round(current).toLocaleString();
        }
    }, 16);
};

// Efecto de typing animation
window.typewriterEffect = function(element, text, speed = 50) {
    let i = 0;
    element.textContent = '';

    function type() {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }

    type();
};

// ====== ESTILOS DINÁMICOS ======
const style = document.createElement('style');
style.textContent = `
    /* Animación de entrada */
    .fade-in-up.animate-in {
        opacity: 1;
        transform: translateY(0);
    }

    .slide-in-left.animate-in {
        opacity: 1;
        transform: translateX(0);
    }

    .scale-in.animate-in {
        opacity: 1;
        transform: scale(1);
    }

    /* Efecto ripple */
    .ripple-effect {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: ripple 0.6s ease-out;
        pointer-events: none;
    }

    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }

    /* Efecto en botón */
    .button-ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.4);
        transform: scale(0);
        animation: buttonRipple 0.6s ease-out;
        pointer-events: none;
    }

    @keyframes buttonRipple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }

    /* Línea de focus */
    .focus-line {
        position: absolute;
        bottom: 0;
        left: 0;
        width: 100%;
        height: 2px;
        background: linear-gradient(90deg, #10b981, #059669);
        transform: scaleX(0);
        transform-origin: left;
        transition: transform 0.3s ease;
    }

    /* Skeleton loader */
    .skeleton-loader {
        padding: 1rem;
    }

    .skeleton-item {
        height: 20px;
        background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
        background-size: 200% 100%;
        animation: loading 1.5s infinite;
        border-radius: 4px;
        margin-bottom: 0.5rem;
    }

    /* Loader moderno */
    .modern-loader {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(5px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
    }

    .loader-content {
        background: white;
        padding: 2rem 3rem;
        border-radius: 20px;
        text-align: center;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    }

    .loader-spinner {
        width: 50px;
        height: 50px;
        border: 4px solid #e5e7eb;
        border-top-color: #10b981;
        border-radius: 50%;
        margin: 0 auto 1rem;
        animation: spin 1s linear infinite;
    }

    .loader-message {
        color: #6b7280;
        font-weight: 500;
    }

    @keyframes spin {
        to { transform: rotate(360deg); }
    }

    /* Transiciones suaves */
    .tab-content {
        transition: opacity 0.3s ease, transform 0.3s ease;
    }
`;

document.head.appendChild(style);