/**
 * CYBERPUNK SYSTEMS v1.0
 * Efectos Visuales y Animaciones Vanguardistas
 */

// Inicialización del Sistema Cyberpunk
function initCyberpunkSystem() {
    console.log('[SYSTEM] Initializing Cyberpunk Interface...');
    setupMatrixRain();
    setupGlitchEffects();
    setupHolographicEffects();
    setupNeonFlicker();
    setupSystemConsole();
}

// Matrix Rain Effect
function setupMatrixRain() {
    const canvas = document.createElement('canvas');
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '-3';
    canvas.style.opacity = '0.1';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const matrix = "ABCDEFGHIJKLMNOPQRSTUVWXYZ123456789@#$%^&*()*&^%+-/~{[|`]}";
    const matrixArray = matrix.split("");

    const fontSize = 10;
    const columns = canvas.width / fontSize;

    const drops = [];
    for(let x = 0; x < columns; x++) {
        drops[x] = 1;
    }

    function drawMatrix() {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#0F0';
        ctx.font = fontSize + 'px monospace';

        for(let i = 0; i < drops.length; i++) {
            const text = matrixArray[Math.floor(Math.random() * matrixArray.length)];
            ctx.fillText(text, i * fontSize, drops[i] * fontSize);

            if(drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i]++;
        }
    }

    setInterval(drawMatrix, 35);

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// Glitch Effects
function setupGlitchEffects() {
    const glitchElements = document.querySelectorAll('.glitch-text');

    glitchElements.forEach(element => {
        setInterval(() => {
            if(Math.random() > 0.95) {
                element.style.animation = 'none';
                element.style.transform = `translate(${Math.random() * 10 - 5}px, ${Math.random() * 10 - 5}px)`;
                element.style.filter = `hue-rotate(${Math.random() * 360}deg)`;

                setTimeout(() => {
                    element.style.animation = '';
                    element.style.transform = '';
                    element.style.filter = '';
                }, 200);
            }
        }, 3000);
    });
}

// Holographic Effects
function setupHolographicEffects() {
    const holographicElements = document.querySelectorAll('.holographic');

    holographicElements.forEach(element => {
        element.addEventListener('mousemove', (e) => {
            const rect = element.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const deltaX = (x - centerX) / centerX;
            const deltaY = (y - centerY) / centerY;

            element.style.transform = `
                perspective(1000px)
                rotateX(${deltaY * 10}deg)
                rotateY(${deltaX * 10}deg)
                translateZ(20px)
            `;
        });

        element.addEventListener('mouseleave', () => {
            element.style.transform = '';
        });
    });
}

// Neon Flicker Effect
function setupNeonFlicker() {
    const neonElements = document.querySelectorAll('[class*="neon-glow"]');

    neonElements.forEach(element => {
        setInterval(() => {
            if(Math.random() > 0.98) {
                element.style.opacity = '0.8';
                setTimeout(() => {
                    element.style.opacity = '1';
                }, 50);
            }
        }, 2000);
    });
}

// System Console
function setupSystemConsole() {
    const console = document.createElement('div');
    console.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 20px;
        width: 300px;
        height: 150px;
        background: rgba(0, 0, 0, 0.9);
        border: 1px solid var(--neon-cyan);
        border-radius: 5px;
        padding: 10px;
        font-family: 'Courier New', monospace;
        font-size: 12px;
        color: var(--neon-green);
        overflow-y: auto;
        z-index: 1000;
    `;
    console.innerHTML = '<div style="color: var(--neon-cyan);">SYSTEM CONSOLE v2.0.24</div><hr>';
    document.body.appendChild(console);

    // System messages
    const messages = [
        '[INFO] Neural network initialized',
        '[INFO] Matrix calculations ready',
        '[INFO] Sensors online',
        '[WARN] High temperature detected',
        '[INFO] Efficiency optimized',
        '[INFO] System stable'
    ];

    let messageIndex = 0;
    setInterval(() => {
        const message = messages[messageIndex % messages.length];
        const time = new Date().toLocaleTimeString();
        console.innerHTML += `<div>[${time}] ${message}</div>`;
        console.scrollTop = console.scrollHeight;
        messageIndex++;
    }, 5000);
}

// 3D Process Visualization
function init3DProcess() {
    const canvas = document.getElementById('processCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    // 3D cube vertices
    const vertices = [
        [-100, -100, -100],
        [100, -100, -100],
        [100, 100, -100],
        [-100, 100, -100],
        [-100, -100, 100],
        [100, -100, 100],
        [100, 100, 100],
        [-100, 100, 100]
    ];

    // Project 3D to 2D
    function project(vertex) {
        const distance = 400;
        const z = vertex[2] + distance;
        return [
            (vertex[0] * distance) / z + canvas.width / 2,
            (vertex[1] * distance) / z + canvas.height / 2
        ];
    }

    // Animation loop
    let rotation = 0;
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Rotate vertices
        const rotated = vertices.map(v => {
            const x = v[0] * Math.cos(rotation) - v[2] * Math.sin(rotation);
            const z = v[0] * Math.sin(rotation) + v[2] * Math.cos(rotation);
            return [x, v[1], z];
        });

        // Draw edges
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#00ffff';

        const edges = [
            [0, 1], [1, 2], [2, 3], [3, 0],
            [4, 5], [5, 6], [6, 7], [7, 4],
            [0, 4], [1, 5], [2, 6], [3, 7]
        ];

        edges.forEach(edge => {
            const p1 = project(rotated[edge[0]]);
            const p2 = project(rotated[edge[1]]);

            ctx.beginPath();
            ctx.moveTo(p1[0], p1[1]);
            ctx.lineTo(p2[0], p2[1]);
            ctx.stroke();
        });

        // Draw vertices
        ctx.fillStyle = '#ff006e';
        rotated.forEach(v => {
            const p = project(v);
            ctx.beginPath();
            ctx.arc(p[0], p[1], 5, 0, Math.PI * 2);
            ctx.fill();
        });

        rotation += 0.01;
        requestAnimationFrame(animate);
    }

    animate();
}

// Data Stream Effect
function createDataStream(container) {
    const stream = document.createElement('div');
    stream.style.cssText = `
        position: absolute;
        top: -20px;
        left: 50%;
        transform: translateX(-50%);
        width: 2px;
        height: 20px;
        background: linear-gradient(to bottom, transparent, var(--neon-cyan), transparent);
        animation: dataStream 1s linear infinite;
    `;
    container.appendChild(stream);

    const style = document.createElement('style');
    style.textContent = `
        @keyframes dataStream {
            to {
                transform: translateX(-50%) translateY(${container.offsetHeight + 20}px);
            }
        }
    `;
    document.head.appendChild(style);
}

// Loading Progress Animation
function animateLoadingProgress() {
    const progressBars = document.querySelectorAll('.loading-progress');

    progressBars.forEach(bar => {
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 30;
            if (progress > 100) progress = 100;

            bar.style.width = progress + '%';

            if (progress >= 100) {
                clearInterval(interval);
                setTimeout(() => {
                    bar.style.width = '0%';
                    if (bar.parentElement.parentElement.id !== 'loadingScreen') {
                        animateLoadingProgress();
                    }
                }, 500);
            }
        }, 200);
    });
}

// Performance Monitor
function initPerformanceMonitor() {
    const monitor = {
        cpu: Math.random() * 100,
        memory: Math.random() * 1024,
        uptime: 0
    };

    setInterval(() => {
        monitor.cpu = Math.random() * 100;
        monitor.memory = Math.random() * 1024;
        monitor.uptime++;

        // Update display if exists
        const cpuEl = document.querySelector('[data-cpu]');
        const memEl = document.querySelector('[data-memory]');
        const uptimeEl = document.querySelector('[data-uptime]');

        if (cpuEl) cpuEl.textContent = monitor.cpu.toFixed(1) + '%';
        if (memEl) memEl.textContent = monitor.memory.toFixed(0) + ' MB';
        if (uptimeEl) uptimeEl.textContent = formatUptime(monitor.uptime);
    }, 1000);
}

function formatUptime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// Error Glitch Effect
function triggerErrorGlitch() {
    document.body.style.animation = 'glitchError 0.5s';
    setTimeout(() => {
        document.body.style.animation = '';
    }, 500);

    // Add style
    const style = document.createElement('style');
    style.textContent = `
        @keyframes glitchError {
            0%, 100% { filter: none; }
            20% { filter: hue-rotate(90deg) saturate(10); }
            40% { filter: hue-rotate(180deg) saturate(20); }
            60% { filter: hue-rotate(270deg) saturate(10); }
            80% { filter: hue-rotate(360deg) saturate(20); }
        }
    `;
    document.head.appendChild(style);
}

// Sound Effects (Web Audio API)
function initSoundEffects() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();

    function playBeep(frequency = 440, duration = 100) {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = 'square';

        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration / 1000);
    }

    // Make available globally
    window.playBeep = playBeep;
}

// Initialize on load
window.addEventListener('load', () => {
    setTimeout(() => {
        init3DProcess();
        initPerformanceMonitor();
        initSoundEffects();
        animateLoadingProgress();
    }, 2500);
});

// Cyberpunk Alert System
function showCyberAlert(message, type = 'info') {
    const alert = document.createElement('div');
    alert.className = 'cyber-alert';
    alert.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: rgba(0, 0, 0, 0.9);
        border: 2px solid ${type === 'error' ? 'var(--neon-pink)' : 'var(--neon-cyan)'};
        color: ${type === 'error' ? 'var(--neon-pink)' : 'var(--neon-cyan)'};
        font-family: 'Courier New', monospace;
        font-weight: bold;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        z-index: 10000;
        animation: slideInRight 0.5s ease;
    `;
    alert.innerHTML = `> ${message}`;
    document.body.appendChild(alert);

    if (window.playBeep) {
        window.playBeep(type === 'error' ? 200 : 440, 50);
    }

    setTimeout(() => {
        alert.style.animation = 'slideOutRight 0.5s ease';
        setTimeout(() => alert.remove(), 500);
    }, 3000);

    // Add animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    if (!document.querySelector('#cyberAlertStyles')) {
        style.id = 'cyberAlertStyles';
        document.head.appendChild(style);
    }
}

// Export functions
window.showCyberAlert = showCyberAlert;
window.triggerErrorGlitch = triggerErrorGlitch;