/**
 * Sistema de Diagnóstico Completo para la Aplicación
 * Identifica errores en tiempo real
 */

// Diagnóstico silencioso del sistema - solo mostrar errores

// Estado del diagnóstico
const diagnosticState = {
    startTime: Date.now(),
    errors: [],
    warnings: [],
    checks: [],
    scriptsLoaded: {},
    functionsAvailable: {},
    domElements: {}
};

// Función para registrar errores
function logError(category, message, error = null) {
    const errorObj = {
        timestamp: new Date().toISOString(),
        category,
        message,
        error: error ? error.stack || error.message : null,
        url: window.location.href
    };
    diagnosticState.errors.push(errorObj);
    if (error) console.error(`[${category}] ${message}`, error);
}

// Función para registrar advertencias
function logWarning(category, message) {
    const warningObj = {
        timestamp: new Date().toISOString(),
        category,
        message,
        url: window.location.href
    };
    diagnosticState.warnings.push(warningObj);
  }

// Función para registrar chequeos exitosos
function logCheck(category, message) {
    const checkObj = {
        timestamp: new Date().toISOString(),
        category,
        message,
        status: 'OK'
    };
    diagnosticState.checks.push(checkObj);
    }

// 1. Verificar scripts cargados
function checkScripts() {
    const scriptsToCheck = [
        'Plotly',
        'safeFormat',
        'createChartsV2',
        'updateSensitivityAnalysisV2',
        'initAnimation',
        'updateAnimationData',
        'calculate',
        'displayResults'
    ];

    scriptsToCheck.forEach(scriptName => {
        if (typeof window[scriptName] !== 'undefined') {
            diagnosticState.scriptsLoaded[scriptName] = true;
            diagnosticState.functionsAvailable[scriptName] = typeof window[scriptName];
            logCheck('SCRIPTS', `${scriptName} disponible`);
        } else {
            diagnosticState.scriptsLoaded[scriptName] = false;
            logError('SCRIPTS', `${scriptName} NO disponible`);
        }
    });
}

// 2. Verificar elementos DOM críticos
function checkDOMElements() {
    const elementsToCheck = [
        'calculationForm',
        'btnCalculate',
        'resultsSection',
        'temperatureChart',
        'efficiencyChart',
        'gasCompositionChart',
        'velocityChart',
        'pressureChart',
        'sensitivityChartsContainer',
        'sensitivityParam',
        'processCanvas'
    ];

    elementsToCheck.forEach(elementId => {
        const element = document.getElementById(elementId);
        if (element) {
            diagnosticState.domElements[elementId] = {
                exists: true,
                visible: element.offsetParent !== null,
                tagName: element.tagName
            };
            logCheck('DOM', `${elementId} encontrado`);
        } else {
            diagnosticState.domElements[elementId] = {
                exists: false,
                visible: false,
                tagName: null
            };
            logError('DOM', `${elementId} NO encontrado`);
        }
    });
}

// 3. Verificar CSS y estilos
function checkStyles() {
    // Verificar que Tailwind CSS está cargado
    const testElement = document.createElement('div');
    testElement.className = 'bg-red-500';
    document.body.appendChild(testElement);

    const styles = window.getComputedStyle(testElement);
    const backgroundColor = styles.backgroundColor;

    document.body.removeChild(testElement);

    if (backgroundColor && backgroundColor !== 'rgba(0, 0, 0, 0)') {
        logCheck('STYLES', 'Tailwind CSS funcionando');
    } else {
        logWarning('STYLES', 'Tailwind CSS podría no estar funcionando');
    }
}

// 4. Verificar API endpoints
async function checkAPIEndpoints() {
    const endpoints = [
        '/api/health',
        '/api/constants',
        '/api/cities'
    ];

    for (const endpoint of endpoints) {
        try {
            const response = await fetch(endpoint);
            if (response.ok) {
                logCheck('API', `${endpoint} respondiendo correctamente`);
            } else {
                logWarning('API', `${endpoint} responde con ${response.status}`);
            }
        } catch (error) {
            logError('API', `Error en ${endpoint}`, error);
        }
    }
}

// 5. Verificar animación Canvas
function checkCanvas() {
    const canvas = document.getElementById('processCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
            logCheck('CANVAS', 'Contexto 2D disponible');

            // Verificar dimensiones
            if (canvas.width > 0 && canvas.height > 0) {
                logCheck('CANVAS', `Dimensiones: ${canvas.width}x${canvas.height}`);
            } else {
                logWarning('CANVAS', `Dimensiones inválidas: ${canvas.width}x${canvas.height}`);
            }
        } else {
            logError('CANVAS', 'Contexto 2D NO disponible');
        }
    }
}

// 6. Verificar estado de la aplicación
function checkAppState() {
    if (typeof window.appState !== 'undefined') {
        logCheck('APP_STATE', 'appState disponible');

        if (window.appState.results) {
            logCheck('APP_STATE', 'Resultados disponibles en appState');
        } else {
            logWarning('APP_STATE', 'No hay resultados en appState');
        }

        if (window.appState.currentData) {
            logCheck('APP_STATE', 'Datos actuales disponibles en appState');
        } else {
            logWarning('APP_STATE', 'No hay datos actuales en appState');
        }
    } else {
        logError('APP_STATE', 'appState NO disponible');
    }
}

// Función principal de diagnóstico
async function runCompleteDiagnostic() {
    console.log('🔍 Ejecutando diagnóstico completo...');

    try {
        // Esperar a que el DOM esté completamente cargado
        if (document.readyState === 'loading') {
            await new Promise(resolve => {
                document.addEventListener('DOMContentLoaded', resolve);
            });
        }

        // Ejecutar todos los chequeos
        checkScripts();
        checkDOMElements();
        checkStyles();
        checkCanvas();
        checkAppState();
        await checkAPIEndpoints();

        // Generar reporte
        generateDiagnosticReport();

    } catch (error) {
        logError('DIAGNOSTIC', 'Error ejecutando diagnóstico', error);
    }
}

// Generar reporte de diagnóstico
function generateDiagnosticReport() {
    const report = {
        timestamp: new Date().toISOString(),
        duration: Date.now() - diagnosticState.startTime,
        summary: {
            totalErrors: diagnosticState.errors.length,
            totalWarnings: diagnosticState.warnings.length,
            totalChecks: diagnosticState.checks.length,
            scriptsLoaded: Object.keys(diagnosticState.scriptsLoaded).filter(k => diagnosticState.scriptsLoaded[k]).length,
            elementsFound: Object.keys(diagnosticState.domElements).filter(k => diagnosticState.domElements[k].exists).length
        },
        details: {
            errors: diagnosticState.errors,
            warnings: diagnosticState.warnings,
            scripts: diagnosticState.scriptsLoaded,
            elements: diagnosticState.domElements
        }
    };

    // Solo mostrar resumen si hay errores
    if (report.summary.totalErrors > 0) {
        console.log('\n🚨 ERRORES DEL SISTEMA:');
        report.details.errors.forEach(error => {
            console.log(`   ❌ [${error.category}] ${error.message}`);
        });
    }

    // Guardar reporte en window para acceso global
    window.diagnosticReport = report;

    // Mostrar resumen en página si existe el panel
    updateDiagnosticPanel(report);

    return report;
}

// Actualizar panel de diagnóstico en la página
function updateDiagnosticPanel(report) {
    const panel = document.getElementById('diagnosticPanel');
    if (!panel) return;

    const statusClass = report.summary.totalErrors === 0 ? 'text-green-400' :
                       report.summary.totalErrors > 5 ? 'text-red-600' : 'text-yellow-500';

    const errorCount = report.summary.totalErrors;
    const statusText = errorCount === 0 ? 'Sistema OK' :
                      errorCount === 1 ? '1 Error' :
                      `${errorCount} Errores`;

    // Actualizar mensaje de diagnóstico si existe
    const diagnosticMessage = document.getElementById('diagnosticMessage');
    if (diagnosticMessage) {
        diagnosticMessage.textContent = statusText;
        diagnosticMessage.className = statusClass;
    }
}

// Iniciar diagnóstico automáticamente
setTimeout(runCompleteDiagnostic, 1000);

// Función para refrescar diagnóstico
window.refreshDiagnostic = runCompleteDiagnostic;

// Función para limpiar cache forzado
window.forceClearCache = function() {
    console.log('🔄 Forzando limpieza de cache...');

    // Recargar scripts con timestamp único
    const scripts = document.querySelectorAll('script[src]');
    scripts.forEach(script => {
        const src = script.getAttribute('src');
        if (src && src.includes('.js')) {
            const newSrc = src.replace(/\?v=.*$/, '') + `?v=${Date.now()}`;
            console.log(`Recargando: ${src} → ${newSrc}`);

            // Crear nuevo script
            const newScript = document.createElement('script');
            newScript.src = newSrc;

            // Copiar atributos importantes
            Array.from(script.attributes).forEach(attr => {
                if (attr.name !== 'src') {
                    newScript.setAttribute(attr.name, attr.value);
                }
            });

            // Reemplazar script
            script.parentNode.replaceChild(newScript, script);
        }
    });

    console.log('✅ Cache limpiado. Recarga la página manualmente.');
};

