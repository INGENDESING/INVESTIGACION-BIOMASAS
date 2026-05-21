// Utilidades para mostrar resultados de forma segura

/**
 * Formatea un valor numérico de forma segura
 * @param {any} value - El valor a formatear
 * @param {number} decimals - Número de decimales (default: 2)
 * @param {string} fallback - Valor por defecto si es undefined/null (default: 'N/A')
 * @returns {string} - Valor formateado o fallback
 */
function safeFormat(value, decimals = 2, fallback = 'N/A') {
    if (value === null || value === undefined || isNaN(value)) {
        return fallback;
    }
    return Number(value).toFixed(decimals);
}

/**
 * Formatea un valor con unidades de forma segura
 * @param {any} value - El valor a formatear
 * @param {string} unit - Unidades a mostrar
 * @param {number} decimals - Número de decimales
 * @returns {string} - Valor con unidades
 */
function safeFormatWithUnit(value, unit, decimals = 2) {
    const formatted = safeFormat(value, decimals);
    return formatted === 'N/A' ? 'N/A' : `${formatted} ${unit}`;
}

/**
 * Obtiene una propiedad de un objeto de forma segura
 * @param {object} obj - Objeto
 * @param {string} path - Ruta de la propiedad (ej: 'results.temperature')
 * @param {any} fallback - Valor por defecto
 * @returns {any} - Valor de la propiedad o fallback
 */
function safeGet(obj, path, fallback = null) {
    try {
        const keys = path.split('.');
        let current = obj;

        for (const key of keys) {
            if (current === null || current === undefined) {
                return fallback;
            }
            current = current[key];
        }

        return current !== undefined ? current : fallback;
    } catch (error) {
        console.warn(`Error accessing property ${path}:`, error);
        return fallback;
    }
}

// Exportar funciones para uso global
window.safeFormat = safeFormat;
window.safeFormatWithUnit = safeFormatWithUnit;
window.safeGet = safeGet;

console.log('✅ Utilidades de visualización segura cargadas');