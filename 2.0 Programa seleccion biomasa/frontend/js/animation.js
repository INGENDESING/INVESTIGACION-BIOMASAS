
/**
 * Sistema de Animación Premium v3.0 para Horno de Biomasa
 * Animación suave, realista y optimizada con Canvas API
 * Visualización profesional de alta fidelidad
 */

class PremiumFurnaceAnimation {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.width = 800;
        this.height = 700;

        // Optimizar canvas para mejor rendimiento
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.ctx.imageSmoothingEnabled = true;
        this.ctx.imageSmoothingQuality = 'high';

        // Sistema de partículas optimizado
        this.particles = {
            flames: [],
            smoke: [],
            air: []
        };

        // Estado de animación
        this.fanAngle = 0;
        this.time = 0;
        this.isAnimating = false;
        this.lastFrameTime = 0;
        this.targetFPS = 60;
        this.frameInterval = 1000 / this.targetFPS;

        // Datos del sistema
        this.data = {
            tempInlet: 1200,
            tempOutlet: 800,
            velocity: 15,
            pressureDrop: 0,
            airFlow: 0,
            gasFlow: 0,
            efficiency: 85
        };

        // Colores térmicos realistas
        this.thermalColors = {
            1600: 'rgba(255, 255, 255, 0.95)',   // Blanco brillante
            1400: 'rgba(255, 250, 205, 0.9)',   // Amarillo blanco
            1200: 'rgba(255, 235, 59, 0.85)',   // Amarillo oro
            1000: 'rgba(255, 152, 0, 0.8)',     // Naranja brillante
            800:  'rgba(255, 87, 34, 0.75)',    // Naranja rojo
            600:  'rgba(244, 67, 54, 0.7)',     // Rojo
            400:  'rgba(183, 28, 28, 0.65)'     // Rojo oscuro
        };

        // Inicializar partículas
        this.initParticles();

        // Manejo de resize
        this.handleResize();
        window.addEventListener('resize', () => this.handleResize());
    }

    handleResize() {
        const rect = this.canvas.getBoundingClientRect();
        const container = this.canvas.parentElement;

        if (container) {
            // Usar todo el ancho del contenedor
            const containerWidth = container.clientWidth;
            const aspectRatio = 800 / 700;  // Proporción actualizada

            this.canvas.style.width = '100%';
            this.canvas.style.height = (containerWidth / aspectRatio) + 'px';
        }
    }

    initParticles() {
        // Inicializar llamas (30 partículas para mejor rendimiento)
        for (let i = 0; i < 30; i++) {
            this.particles.flames.push(this.createFlameParticle());
        }

        // Inicializar humo (20 partículas)
        for (let i = 0; i < 20; i++) {
            this.particles.smoke.push(this.createSmokeParticle());
        }

        // Inicializar flujo de aire (15 partículas)
        for (let i = 0; i < 15; i++) {
            this.particles.air.push(this.createAirParticle());
        }
    }

    createFlameParticle() {
        return {
            x: (Math.random() - 0.5) * 60,
            y: Math.random() * 20,
            vx: (Math.random() - 0.5) * 0.5,
            vy: -1 - Math.random() * 2,
            size: 8 + Math.random() * 12,
            life: 1,
            maxLife: 1,
            hue: Math.random() * 60, // 0-60 para rojo-naranja
            brightness: 50 + Math.random() * 50
        };
    }

    createSmokeParticle() {
        return {
            x: 0,
            y: 0,
            vx: 2 + Math.random(),
            vy: -0.5 + (Math.random() - 0.5),
            size: 3 + Math.random() * 5,
            life: 1,
            opacity: 0.3 + Math.random() * 0.3
        };
    }

    createAirParticle() {
        return {
            x: -50,
            y: -20 + Math.random() * 40,
            vx: 3 + Math.random() * 2,
            size: 2 + Math.random() * 3,
            life: 1
        };
    }

    updateData(results) {
        if (!results) return;

        this.data.tempInlet = (results.furnace_exit_temp || 1473) - 273.15;
        this.data.tempOutlet = (results.outlet_gas_temp || 1073) - 273.15;
        this.data.velocity = results.gas_velocity || 15;
        this.data.pressureDrop = results.pressure_drop || 0;
        this.data.efficiency = results.real_efficiency || 85;
        this.data.airFlow = results.air_flow_m3_h || 0;
        this.data.gasFlow = results.gas_flow_m3_h || 0;
    }

    getThermalGradient(startTemp, endTemp, x, width) {
        const temp = startTemp + (endTemp - startTemp) * (x / width);

        if (temp > 1400) return 'rgba(255, 255, 255, 0.9)';
        if (temp > 1200) return 'rgba(255, 235, 59, 0.8)';
        if (temp > 1000) return 'rgba(255, 152, 0, 0.7)';
        if (temp > 800) return 'rgba(255, 87, 34, 0.6)';
        return 'rgba(244, 67, 54, 0.5)';
    }

    drawBackground() {
        // Fondo degradado industrial
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#1a1a1a');
        gradient.addColorStop(1, '#2d2d2d');

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Grid sutil
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        this.ctx.lineWidth = 1;

        for (let x = 0; x < this.width; x += 40) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.height);
            this.ctx.stroke();
        }

        for (let y = 0; y < this.height; y += 40) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
            this.ctx.stroke();
        }
    }

    drawFurnace(x, y, width, height) {
        const wallThickness = 20;
        const innerX = x + wallThickness;
        const innerY = y + wallThickness;
        const innerWidth = width - 2 * wallThickness;
        const innerHeight = height - 2 * wallThickness;

        // Sombras
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        this.ctx.shadowBlur = 20;
        this.ctx.shadowOffsetX = 5;
        this.ctx.shadowOffsetY = 5;

        // Paredes refractarias con patrón de ladrillos
        this.ctx.fillStyle = '#4a3426';
        this.ctx.fillRect(x, y, width, height);

        // Reset sombras
        this.ctx.shadowColor = 'transparent';
        this.ctx.shadowBlur = 0;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;

        // Patrón de ladrillos
        this.ctx.strokeStyle = '#3a2416';
        this.ctx.lineWidth = 1;

        const brickHeight = 10;
        for (let row = 0; row < Math.ceil(height / brickHeight); row++) {
            const offset = row % 2 === 0 ? 0 : 15;
            for (let col = 0; col < Math.ceil(width / 30) + 1; col++) {
                const brickX = x + col * 30 + offset;
                const brickY = y + row * brickHeight;

                if (brickX < x + width && brickY < y + height) {
                    this.ctx.strokeRect(brickX, brickY, 30, brickHeight);
                }
            }
        }

        // Interior del horno con gradiente térmico
        const heatGradient = this.ctx.createRadialGradient(
            innerX + innerWidth / 2, innerY + innerHeight,
            20,
            innerX + innerWidth / 2, innerY + innerHeight / 2,
            innerHeight
        );

        heatGradient.addColorStop(0, this.thermalColors[1600]);
        heatGradient.addColorStop(0.3, this.thermalColors[1200]);
        heatGradient.addColorStop(0.7, this.thermalColors[1000]);
        heatGradient.addColorStop(1, this.thermalColors[800]);

        this.ctx.fillStyle = heatGradient;
        this.ctx.fillRect(innerX, innerY, innerWidth, innerHeight);

        return { innerX, innerY, innerWidth, innerHeight };
    }

    drawDuct(x, y, width, height) {
        const wallThickness = 15;

        // Paredes del ducto
        this.ctx.fillStyle = '#5a4a3a';
        this.ctx.fillRect(x, y - wallThickness, width, wallThickness);
        this.ctx.fillRect(x, y + height, width, wallThickness);

        // Interior con gradiente de temperatura
        const gradient = this.ctx.createLinearGradient(x, 0, x + width, 0);
        gradient.addColorStop(0, this.getThermalGradient(this.data.tempInlet, this.data.tempOutlet, 0, width));
        gradient.addColorStop(0.5, this.getThermalGradient(this.data.tempInlet, this.data.tempOutlet, width/2, width));
        gradient.addColorStop(1, this.getThermalGradient(this.data.tempInlet, this.data.tempOutlet, width, width));

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x, y, width, height);

        return { x, y, width, height };
    }

    drawFan(x, y, radius) {
        // Carcasa del ventilador
        this.ctx.fillStyle = '#37474f';
        this.ctx.strokeStyle = '#263238';
        this.ctx.lineWidth = 3;

        this.ctx.beginPath();
        this.ctx.arc(x, y, radius + 10, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();

        // Aspas con rotación suave
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.rotate(this.fanAngle);

        for (let i = 0; i < 6; i++) {
            this.ctx.rotate(Math.PI / 3);

            this.ctx.fillStyle = '#78909c';
            this.ctx.beginPath();
            this.ctx.ellipse(0, -radius/2, radius/4, radius, 0, 0, Math.PI * 2);
            this.ctx.fill();
        }

        // Centro del ventilador
        this.ctx.fillStyle = '#263238';
        this.ctx.beginPath();
        this.ctx.arc(0, 0, radius/4, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.restore();

        // Rotación basada en flujo de aire
        this.fanAngle += 0.05 + (this.data.airFlow / 10000);
    }

    drawFlames(bounds) {
        this.ctx.save();
        this.ctx.translate(bounds.innerX + bounds.innerWidth / 2, bounds.innerY + bounds.innerHeight - 30);
        this.ctx.globalCompositeOperation = 'screen';

        this.particles.flames.forEach(particle => {
            // Actualizar física
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy *= 0.98; // Gravedad
            particle.life -= 0.015;

            // Regenerar si muere
            if (particle.life <= 0) {
                Object.assign(particle, this.createFlameParticle());
            }

            // Dibujar con gradiente
            const alpha = particle.life * 0.8;
            const gradient = this.ctx.createRadialGradient(
                particle.x, particle.y, 0,
                particle.x, particle.y, particle.size
            );

            const hue = particle.hue + (1 - particle.life) * 30;
            const lightness = particle.brightness * particle.life;

            gradient.addColorStop(0, `hsla(${hue}, 100%, ${lightness}%, ${alpha})`);
            gradient.addColorStop(0.5, `hsla(${hue + 20}, 100%, ${lightness * 0.8}%, ${alpha * 0.6})`);
            gradient.addColorStop(1, `hsla(${hue + 40}, 100%, ${lightness * 0.5}%, 0)`);

            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size * particle.life, 0, Math.PI * 2);
            this.ctx.fill();
        });

        this.ctx.restore();
    }

    drawParticles(bounds) {
        // Partículas de humo en el ducto
        this.ctx.save();

        this.particles.smoke.forEach((particle, index) => {
            particle.x += particle.vx * (this.data.velocity / 15);
            particle.y += particle.vy;
            particle.life -= 0.008;

            if (particle.x > bounds.x + bounds.width || particle.life <= 0) {
                particle.x = bounds.x;
                particle.y = bounds.y + Math.random() * bounds.height;
                particle.life = 1;
            }

            this.ctx.fillStyle = `rgba(150, 150, 150, ${particle.opacity * particle.life})`;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
        });

        this.ctx.restore();
    }

    drawDataPanel(x, y, title, data, color) {
        const width = 200;
        const height = data.length * 20 + 40;

        // Panel semi-transparente
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 2;

        this.ctx.beginPath();
        this.ctx.roundRect(x, y, width, height, 8);
        this.ctx.fill();
        this.ctx.stroke();

        // Título
        this.ctx.fillStyle = color;
        this.ctx.font = 'bold 14px Inter';
        this.ctx.fillText(title, x + 15, y + 25);

        // Datos
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '12px Inter';

        data.forEach((item, index) => {
            const yPos = y + 45 + index * 20;
            this.ctx.fillText(item.label, x + 15, yPos);

            // Alinear valores a la derecha
            const valueWidth = this.ctx.measureText(item.value).width;
            this.ctx.fillText(item.value, x + width - 15 - valueWidth, yPos);
        });
    }

    animate(currentTime) {
        if (!this.isAnimating) return;

        // Control de FPS para mejor rendimiento
        if (currentTime - this.lastFrameTime < this.frameInterval) {
            requestAnimationFrame((time) => this.animate(time));
            return;
        }

        this.lastFrameTime = currentTime;
        this.time += 0.016;

        // Limpiar canvas
        this.ctx.clearRect(0, 0, this.width, this.height);

        // Dibujar fondo
        this.drawBackground();

        // Layout del sistema
        const furnaceX = 200;
        const furnaceY = 150;
        const furnaceWidth = 200;
        const furnaceHeight = 200;

        const ductX = furnaceX + furnaceWidth;
        const ductY = furnaceY + 100;
        const ductWidth = 400;
        const ductHeight = 80;

        const fanX = 100;
        const fanY = furnaceY + furnaceHeight - 50;

        // Dibujar componentes
        const furnaceBounds = this.drawFurnace(furnaceX, furnaceY, furnaceWidth, furnaceHeight);
        const ductBounds = this.drawDuct(ductX, ductY, ductWidth, ductHeight);
        this.drawFan(fanX, fanY, 40);

        // Dibujar efectos
        this.drawFlames(furnaceBounds);
        this.drawParticles(ductBounds);

        // Conexión ventilador-horno
        this.ctx.strokeStyle = '#78909c';
        this.ctx.lineWidth = 8;
        this.ctx.beginPath();
        this.ctx.moveTo(fanX + 40, fanY);
        this.ctx.lineTo(furnaceX, furnaceY + furnaceHeight - 30);
        this.ctx.stroke();

        // Paneles de datos
        const furnaceData = [
            { label: 'Temperatura:', value: `${this.data.tempInlet.toFixed(0)}°C` },
            { label: 'Eficiencia:', value: `${this.data.efficiency.toFixed(1)}%` }
        ];

        const ductData = [
            { label: 'Velocidad:', value: `${this.data.velocity.toFixed(1)} m/s` },
            { label: 'Salida:', value: `${this.data.tempOutlet.toFixed(0)}°C` },
            { label: 'Caída Presión:', value: `${this.data.pressureDrop.toFixed(0)} Pa` }
        ];

        this.drawDataPanel(50, 50, 'HORNO', furnaceData, '#ff5722');
        this.drawDataPanel(550, 50, 'DUCTO', ductData, '#2196f3');

        requestAnimationFrame((time) => this.animate(time));
    }

    start() {
        if (!this.isAnimating) {
            this.isAnimating = true;
            requestAnimationFrame((time) => this.animate(time));
        }
    }

    stop() {
        this.isAnimating = false;
    }
}

// Función de inicialización global
function initAnimation() {
    const canvas = document.getElementById('processCanvas');
    if (!canvas) return;

    window.furnaceAnimation = new PremiumFurnaceAnimation('processCanvas');

    // Iniciar si hay datos
    if (window.appState && window.appState.results) {
        window.furnaceAnimation.updateData(window.appState.results);
        window.furnaceAnimation.start();
    }
}

// Actualizar animación con nuevos datos
function updateAnimationData(results) {
    if (window.furnaceAnimation) {
        window.furnaceAnimation.updateData(results);
        window.furnaceAnimation.start();
    }
}

// Exportar funciones globales
window.initAnimation = initAnimation;
window.updateAnimationData = updateAnimationData;

console.log('✅ Sistema de animación v3.0 cargado');
