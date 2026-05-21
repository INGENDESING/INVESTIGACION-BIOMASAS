/**
 * Fix JavaScript para forzar colores de inputs
 * Se ejecuta después de que todo cargue para asegurar visibilidad
 */

// Función para forzar estilos de inputs - ANULAR COLORES VERDES
function forceInputColors() {
    const inputs = document.querySelectorAll('input, select, textarea, .form-input, .modern-input');

    inputs.forEach(input => {
        // Forzar color de texto negro y ANULAR TAILWIND
        input.style.setProperty('color', '#000000', 'important');
        input.style.setProperty('background', 'rgba(255, 255, 255, 0.95)', 'important');
        input.style.setProperty('opacity', '1', 'important');

        // ANULAR CSS VARIABLES DE TAILWIND
        input.style.setProperty('--tw-ring-color', 'transparent', 'important');
        input.style.setProperty('--tw-ring-offset-color', 'transparent', 'important');
        input.style.setProperty('--tw-ring-offset-width', '0px', 'important');
        input.style.setProperty('--tw-ring-offset-shadow', '0 0 transparent', 'important');
        input.style.setProperty('--tw-ring-shadow', '0 0 transparent', 'important');

        // Event listeners para mantener colores - ESPECIALMENTE FOCUS Y ACTIVE
        input.addEventListener('focus', function() {
            this.style.setProperty('color', '#000000', 'important');
            this.style.setProperty('background', 'rgba(255, 255, 255, 1.0)', 'important');
            this.style.setProperty('opacity', '1', 'important');
            this.style.setProperty('outline', 'none', 'important');
            this.style.setProperty('--tw-ring-color', 'transparent', 'important');
            this.style.setProperty('--tw-ring-offset-color', 'transparent', 'important');
            this.style.setProperty('--tw-ring-offset-width', '0px', 'important');

            console.log('✅ Focus - Texto forzado a negro:', this.id || this.name || 'input sin nombre');
        });

        input.addEventListener('mousedown', function() {
            this.style.setProperty('color', '#000000', 'important');
            this.style.setProperty('background', 'rgba(255, 255, 255, 1.0)', 'important');
            this.style.setProperty('--tw-ring-color', 'transparent', 'important');
            this.style.setProperty('--tw-ring-offset-color', 'transparent', 'important');
        });

        input.addEventListener('mouseup', function() {
            this.style.setProperty('color', '#000000', 'important');
            this.style.setProperty('background', 'rgba(255, 255, 255, 0.95)', 'important');
        });

        input.addEventListener('input', function() {
            this.style.setProperty('color', '#000000', 'important');
            this.style.setProperty('opacity', '1', 'important');
            this.style.setProperty('--tw-ring-color', 'transparent', 'important');
        });

        // Forzar placeholder
        if (input.placeholder) {
            input.style.setProperty('color', '#666666', 'important');
        }
    });

    // Also force options in selects
    const options = document.querySelectorAll('option');
    options.forEach(option => {
        option.style.setProperty('color', '#000000', 'important');
        option.style.setProperty('background', '#ffffff', 'important');
    });

    // ANULAR CLASES DE TAILWIND EN TIEMPO REAL
    setTimeout(() => {
        const elementsWithRings = document.querySelectorAll('[class*="ring"], [class*="focus:ring"], [class*="ring-"]');
        elementsWithRings.forEach(element => {
            element.style.setProperty('--tw-ring-color', 'transparent', 'important');
            element.style.setProperty('--tw-ring-offset-color', 'transparent', 'important');
        });
    }, 100);
}

// Ejecutar inmediatamente
forceInputColors();

// Ejecutar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', forceInputColors);

// Ejecutar periódicamente para asegurar que se mantenga (solo por seguridad)
setInterval(forceInputColors, 2000);

// También ejecutar cuando haya cambios en la página
if (window.MutationObserver) {
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.addedNodes.length) {
                forceInputColors();
            }
        });
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

console.log('✅ Input color fix activado - Texto forzado a negro');