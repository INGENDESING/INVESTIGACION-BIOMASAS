// Aplicación principal para Sistema de Cálculo Energético de Biomasa
// DML Ingenieros Consultores

// Estado global de la aplicación
window.appState = {
    currentData: null,
    results: null,
    isLoading: false,
    apiBase: window.location.protocol === 'file:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'http://localhost:8001/api'
        : '/api'
};

// Inicialización cuando el DOM está listo
document.addEventListener('DOMContentLoaded', function () {
    showDiagnosticPanel();
    checkDependencies();
    initializeApp();
});

// --- DIAGNOSTIC TOOLS ---
function showDiagnosticPanel() {
    const panel = document.getElementById('diagnosticPanel');
    if (panel) {
        panel.classList.remove('hidden');
        updateStatus('JS', 'Cargado', 'text-green-400');
    }
}

function updateStatus(id, text, colorClass) {
    const el = document.getElementById(`status${id}`);
    if (el) {
        el.textContent = text;
        el.className = colorClass;
    }
}

function checkDependencies() {
    let depsOk = true;
    let missing = [];

    if (typeof Plotly === 'undefined') {
        depsOk = false;
        missing.push('Plotly');
    }
    // Verificar nuevas funciones v2.0
    if (typeof createChartsV2 !== 'function') {
        depsOk = false;
        missing.push('charts-v2.js');
    }
    // Verificar nueva función de sensibilidad v2.0
    if (typeof updateSensitivityAnalysisV2 !== 'function') {
        depsOk = false;
        missing.push('sensitivity-v2.js');
    }

    if (depsOk) {
        updateStatus('Deps', 'OK', 'text-green-400');
    } else {
        updateStatus('Deps', `Falta: ${missing.join(', ')}`, 'text-red-400');
        console.error('Dependencias faltantes:', missing);
    }
}

window.onerror = function (msg, url, lineNo, columnNo, error) {
    const panel = document.getElementById('diagnosticPanel');
    if (panel) panel.classList.remove('hidden');

    const errorText = `${msg}\nLine: ${lineNo}`;
    const errorEl = document.getElementById('statusError');
    if (errorEl) {
        errorEl.textContent = errorText;
        errorEl.className = 'text-red-400 break-words font-bold';
    }

    updateStatus('Action', 'CRASHED', 'text-red-500 font-bold');
    return false;
};

function initializeApp() {
    updateStatus('Action', 'Inicializando...', 'text-blue-400');
    try {
        // Cargar valores por defecto
        loadDefaults();

        // Configurar event listeners
        setupEventListeners();

        // Cargar condiciones iniciales
        updateCityConditions();

        console.log('✅ Aplicación inicializada');
        updateStatus('Action', 'Listo', 'text-green-400');
    } catch (e) {
        console.error('Error inicializando:', e);
        updateStatus('Action', 'Error Init', 'text-red-400');
    }
}

function setupEventListeners() {
    // Validar composición elemental cuando cambia
    const compositionInputs = ['carbon', 'hydrogen', 'oxygen', 'nitrogen', 'sulfur', 'ash'];
    compositionInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('change', validateComposition);
        }
    });

    // Validar rangos
    document.getElementById('furnaceEfficiency').addEventListener('change', function () {
        const value = parseFloat(this.value);
        if (value < 10 || value > 100) {
            showNotification('La eficiencia debe estar entre 10% y 100%', 'warning');
        }
    });

    document.getElementById('moisture').addEventListener('change', function () {
        const value = parseFloat(this.value);
        if (value > 60) {
            showNotification('La humedad no puede superar el 60%', 'warning');
        }
    });

    // Agregar event listener adicional para el botón calcular
    const calculateBtn = document.getElementById('btnCalculate');
    if (calculateBtn) {
        calculateBtn.addEventListener('click', function (e) {
            console.log('🎯 Botón calcular presionado via event listener');
            e.preventDefault();
            calculate();
        });
        console.log('✅ Event listener del botón calcular agregado');
    } else {
        console.error('❌ No se encontró el botón btnCalculate');
    }
}

function showTab(tabName) {
    // Ocultar todos los tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
        tab.classList.add('hidden');
    });

    // Desactivar todos los botones
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active', 'border-dml-green-500', 'text-dml-green-600');
        btn.classList.add('border-transparent', 'text-gray-500');
    });

    // Mostrar tab seleccionado
    const selectedTab = document.getElementById(`${tabName}-tab`);
    if (selectedTab) {
        selectedTab.classList.remove('hidden');
        setTimeout(() => selectedTab.classList.add('active'), 10);
    }

    // Activar botón seleccionado
    const activeBtn = document.querySelector(`[data-tab="${tabName}"]`);
    if (activeBtn) {
        activeBtn.classList.remove('border-transparent', 'text-gray-500');
        activeBtn.classList.add('active', 'border-dml-green-500', 'text-dml-green-600');
    }
}

async function updateCityConditions() {
    const citySelect = document.getElementById('city');
    if (!citySelect) return;

    const selectedCity = citySelect.value;

    try {
        const response = await fetch(`${appState.apiBase}/city/${selectedCity}`);
        if (response.ok) {
            const conditions = await response.json();

            // Actualizar campos del formulario
            document.getElementById('altitude').value = conditions.altitude;
            document.getElementById('dryBulbTemp').value = conditions.avg_temp;
            document.getElementById('relativeHumidity').value = conditions.avg_humidity;

            showNotification(`Condiciones de ${selectedCity} cargadas`, 'success');
        }
    } catch (error) {
        console.error('Error cargando condiciones de la ciudad:', error);
    }
}

function validateComposition() {
    const carbon = parseFloat(document.getElementById('carbon').value) || 0;
    const hydrogen = parseFloat(document.getElementById('hydrogen').value) || 0;
    const oxygen = parseFloat(document.getElementById('oxygen').value) || 0;
    const nitrogen = parseFloat(document.getElementById('nitrogen').value) || 0;
    const sulfur = parseFloat(document.getElementById('sulfur').value) || 0;
    const ash = parseFloat(document.getElementById('ash').value) || 0;

    const total = carbon + hydrogen + oxygen + nitrogen + sulfur + ash;

    if (Math.abs(total - 100) > 1.0) {  // Aumentado de 0.5 a 1.0 para problemas de redondeo
        showNotification(`La composición debe sumar 100%. Actual: ${total.toFixed(2)}%`, 'error');
        document.getElementById('compositionWarning').textContent =
            `Suma actual: ${total.toFixed(2)}%`;
        document.getElementById('compositionWarning').classList.remove('hidden');
        return false;
    } else {
        document.getElementById('compositionWarning').classList.add('hidden');
        return true;
    }
}

function loadDefaults() {
    // Valores por defecto del proyecto
    const defaults = {
        projectCode: 'BIO-2024-001',
        documentCode: 'DML-TECH-001',
        analyst: '',
        city: 'Bogotá',
        biomassType: 'Bagazo de caña',
        flowRate: 3000,
        reportedPCI: 11367,
        furnaceEfficiency: 90,
        excessAir: 30,
        ductDiameter: 30,
        carbon: 50.29,
        hydrogen: 5.82,
        oxygen: 42.94,
        nitrogen: 0.22,
        sulfur: 0.08,
        ash: 0.66,
        moisture: 35.09
    };

    // Aplicar valores por defecto
    Object.entries(defaults).forEach(([key, value]) => {
        const element = document.getElementById(key);
        if (element && !element.value) {
            element.value = value;
        }
    });

    showNotification('Valores por defecto cargados', 'info');
}

function resetForm() {
    if (confirm('¿Está seguro de resetear todos los valores?')) {
        document.getElementById('calculationForm').reset();
        loadDefaults();
        hideResults();
        showNotification('Formulario reseteado', 'info');
    }
}

async function calculate() {
    console.log('🚀 Iniciando cálculo...');
    updateStatus('Action', 'Calculando', 'text-blue-400');

    if (appState.isLoading) {
        console.warn('⚠️ Cálculo ya en progreso');
        return;
    }

    // Verificar campo analista
    const analystField = document.getElementById('analyst');
    if (!analystField || !analystField.value.trim()) {
        console.warn('⚠️ El campo analista está vacío, usando valor por defecto');
        if (analystField) {
            analystField.value = 'Usuario';
        }
    }

    // Validar composición (permite continuar con advertencia)
    console.log('🔍 Validando composición...');
    const compositionValid = validateComposition();
    if (!compositionValid) {
        console.warn('⚠️ Composición con advertencias, pero continuando...');
        // No detener el cálculo, solo mostrar advertencia
    }

    // Recopilar datos del formulario
    console.log('📝 Recopilando datos...');
    try {
        const inputData = collectFormData();
        console.log('📦 Datos recopilados:', inputData);

        // Mostrar indicador de carga
        showLoading(true);

        // Realizar cálculos
        console.log(`📡 Enviando petición a ${appState.apiBase}/calculate...`);
        const response = await fetch(`${appState.apiBase}/calculate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(inputData)
        });

        console.log('📥 Respuesta recibida, status:', response.status);

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Error en los cálculos');
        }

        const results = await response.json();
        console.log('✅ Resultados recibidos:', results);

        // Guardar resultados
        appState.currentData = inputData;
        appState.results = results;

        // Mostrar resultados
        displayResults(results);

        // Crear gráficos con el nuevo sistema v2.0
        createChartsV2(results);

        // Crear gráfica profesional de composición de gases
        if (typeof createGasCompositionProChart === 'function') {
            createGasCompositionProChart(results);
            console.log('🎨 Gráfica profesional de gases activada');
        } else {
            console.warn('⚠️ Gráfica profesional no disponible');
        }

        // Actualizar análisis de sensibilidad con el nuevo sistema v2.0
        updateSensitivityAnalysisV2();

        // Inicializar y actualizar animación
        initAnimation();
        updateAnimationData(results);

        // Actualizar Tabla de Balance
        updateBalanceTable(results);

        // Actualizar Tabla de Operación (Nueva)
        updateOperationTable(results);

        // Actualizar overlay de animación
        document.getElementById('animFurnace').textContent = (results.furnace_exit_temp - 273.15).toFixed(0);
        document.getElementById('animOutlet').textContent = (results.outlet_gas_temp - 273.15).toFixed(0);

        showNotification('¡Cálculos completados con éxito!', 'success');

    } catch (error) {
        console.error('🔥 Error crítico en cálculos:', error);
        showNotification(`Error: ${error.message}`, 'error');
    } finally {
        showLoading(false);
    }
}

// Expose functions to window for HTML onclick attributes
window.calculate = calculate;
window.resetForm = resetForm;
window.loadDefaults = loadDefaults;
window.showTab = showTab;
window.exportPDF = exportPDF;
window.exportExcel = exportExcel;
window.updateCityConditions = updateCityConditions;
// window.updateSensitivityAnalysis is handled in sensitivity.js

function collectFormData() {
    return {
        // Datos del proyecto
        project_code: document.getElementById('projectCode').value,
        document_code: document.getElementById('documentCode').value,
        analyst: document.getElementById('analyst').value,

        // Datos ambientales
        city: document.getElementById('city').value,
        altitude: parseFloat(document.getElementById('altitude').value),
        relative_humidity: parseFloat(document.getElementById('relativeHumidity').value),
        dry_bulb_temp: parseFloat(document.getElementById('dryBulbTemp').value),

        // Datos de biomasa
        biomass_type: document.getElementById('biomassType').value,
        flow_rate: parseFloat(document.getElementById('flowRate').value),
        carbon: parseFloat(document.getElementById('carbon').value),
        hydrogen: parseFloat(document.getElementById('hydrogen').value),
        oxygen: parseFloat(document.getElementById('oxygen').value),
        nitrogen: parseFloat(document.getElementById('nitrogen').value),
        sulfur: parseFloat(document.getElementById('sulfur').value),
        ash: parseFloat(document.getElementById('ash').value),
        moisture: parseFloat(document.getElementById('moisture').value),

        // Datos operacionales
        reported_PCI: parseFloat(document.getElementById('reportedPCI').value),
        furnace_efficiency: parseFloat(document.getElementById('furnaceEfficiency').value),
        excess_air: parseFloat(document.getElementById('excessAir').value),
        duct_diameter: parseFloat(document.getElementById('ductDiameter').value),
        duct_equivalent_length: parseFloat(document.getElementById('ductLength').value)
    };
}

function showLoading(show) {
    console.log(`⏳ ${show ? 'Mostrando' : 'Ocultando'} indicador de carga`);
    appState.isLoading = show;
    const indicator = document.getElementById('loadingIndicator');

    if (indicator) {
        if (show) {
            indicator.classList.remove('hidden');
            console.log('✅ Indicador de carga visible');
        } else {
            indicator.classList.add('hidden');
            console.log('✅ Indicador de carga oculto');
        }
    } else {
        console.error('❌ No se encontró loadingIndicator');
    }
}

function displayResults(results) {
    console.log('🎨 Mostrando resultados en pantalla...', results);

    // Mostrar sección de resultados
    const resultsSection = document.getElementById('resultsSection');
    if (resultsSection) {
        resultsSection.classList.remove('hidden');
        console.log('✅ Sección de resultados visible');
    } else {
        console.error('❌ No se encontró resultsSection');
        return;
    }

    try {
        // Resultados principales
        console.log('📊 Mostrando resultados principales...');
        displayMainResults(results);

        // Composición de gases
        console.log('🔥 Mostrando composición de gases...');
        displayGasComposition(results);

        // Dinámica de fluidos
        console.log('💨 Mostrando dinámica de fluidos...');
        displayFluidDynamics(results);

        // Emisiones contaminantes
        console.log('🏭 Mostrando emisiones contaminantes...');
        displayEmissions(results);

        // Tabla detallada
        console.log('📋 Mostrando tabla detallada...');
        displayDetailedResults(results);

        // Scroll a resultados
        resultsSection.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });

        console.log('✅ Resultados mostrados exitosamente');

    } catch (error) {
        console.error('❌ Error al mostrar resultados:', error);
        alert('Error al mostrar resultados: ' + error.message);
    }
}

function updateBalanceTable(results) {
    const tbody = document.getElementById('balanceTableBody');
    if (!tbody) return;

    const rowClass = "border-b border-gray-700 hover:bg-gray-700/50 transition-colors";
    const cellClass = "px-4 py-3 font-medium text-gray-300";
    const numClass = "px-4 py-3 text-gray-400";

    // Helper para crear filas
    const createRow = (param, input, output) => `
        <tr class="${rowClass}">
            <th scope="row" class="${cellClass}">${param}</th>
            <td class="${numClass}">${input}</td>
            <td class="${numClass}">${output}</td>
        </tr>
    `;

    // Datos calculados
    // Masa Entrada = Aire + Biomasa.
    // Biomasa = gas_flow_kg_h - air_flow_rate (Balance de masa simple)
    // O mejor: Biomasa = input data (no disponible aqui facil).
    // Pero sabemos que Salida = Entrada en estado estacionario.

    tbody.innerHTML =
        createRow("Flujo Másico (kg/h)",
            `${safeFormat(results.gas_flow_kg_h, 1)}`,
            `${safeFormat(results.gas_flow_kg_h, 1)}`) +
        createRow("Energía (MW)",
            `${safeFormat(results.total_energy_released, 3)} (Liberada)`,
            `${safeFormat(results.useful_energy, 3)} (Útil)`) +
        createRow("Temperatura (°C)",
            `${safeFormat((results.furnace_exit_temp || 273.15) - 273.15, 0)} (Horno)`,
            `${safeFormat((results.outlet_gas_temp || 273.15) - 273.15, 0)} (Salida)`);
}

function displayMainResults(results) {
    const mainResults = document.getElementById('mainResults');

    mainResults.innerHTML = `
        <div class="space-y-4">
            <div class="flex justify-between items-center p-3 bg-white/50 rounded-lg">
                <span class="font-medium text-gray-700">Energía Total</span>
                <span class="result-value">${safeFormat(results.total_energy_released, 2)} MW</span>
            </div>
            <div class="flex justify-between items-center p-3 bg-white/50 rounded-lg">
                <span class="font-medium text-gray-700">Energía Útil</span>
                <span class="result-value">${safeFormat(results.useful_energy, 2)} MW</span>
            </div>
            <div class="flex justify-between items-center p-3 bg-white/50 rounded-lg">
                <span class="font-medium text-gray-700">Eficiencia Real</span>
                <span class="text-2xl font-bold ${(results.real_efficiency || 0) >= 80 ? 'text-green-600' : 'text-yellow-600'}">
                    ${safeFormat(results.real_efficiency, 1)}%
                </span>
            </div>
            <div class="flex justify-between items-center p-3 bg-white/50 rounded-lg">
                <span class="font-medium text-gray-700">Temp. Horno (Est.)</span>
                <span class="text-2xl font-bold text-red-600">
                    ${safeFormat((results.furnace_exit_temp || 273.15) - 273.15, 0)}°C
                </span>
            </div>
            <div class="flex justify-between items-center p-3 bg-white/50 rounded-lg">
                <span class="font-medium text-gray-700">Temp. Salida Ducto</span>
                <span class="text-2xl font-bold text-orange-600">
                    ${safeFormat((results.outlet_gas_temp || 273.15) - 273.15, 0)}°C
                </span>
            </div>
            <div class="flex justify-between items-center p-3 bg-white/50 rounded-lg">
                <span class="font-medium text-gray-700">Pérdida Calor Ducto</span>
                <span class="result-value">${safeFormat(results.duct_losses, 3)} MW</span>
            </div>
        </div>
    `;
}

function updateOperationTable(results) {
    const tbody = document.getElementById('operationTableBody');
    if (!tbody) return;

    const rowClass = "border-b border-gray-700 hover:bg-gray-700/50 transition-colors";
    const cellClass = "px-4 py-3 font-medium text-gray-300";
    const contentClass = "px-4 py-3 text-gray-400";

    // Helper para badges
    const badge = (text, color) => `<span class="px-2 py-1 text-xs font-semibold text-${color}-100 bg-${color}-900/50 border border-${color}-700 rounded-full">${text}</span>`;

    tbody.innerHTML = `
        <tr class="${rowClass}">
            <th scope="row" class="${cellClass}">
                <div class="flex items-center gap-2">
                    <div class="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">1</div>
                    Aire de Entrada
                </div>
            </th>
            <td class="${contentClass}">
                <div class="space-y-1">
                    <div>Flujo Másico: <span class="font-bold text-gray-200">${(results.air_flow_rate || 0).toFixed(0)} kg/h</span></div>
                    <div>Flujo Volumétrico: <span class="font-bold text-gray-200">${(results.air_flow_m3_h || 0).toFixed(0)} m³/h</span></div>
                    <div>Temperatura: <span class="font-bold text-gray-200">${(results.dry_bulb_temp || 25).toFixed(1)} °C</span></div>
                </div>
            </td>
            <td class="${contentClass}">
                <div class="text-xs space-y-1 text-gray-500">
                    <div>O₂: ${(results.air_composition?.O2 || 21).toFixed(2)}%</div>
                    <div>N₂: ${(results.air_composition?.N2 || 79).toFixed(2)}%</div>
                </div>
            </td>
        </tr>
        <tr class="${rowClass}">
            <th scope="row" class="${cellClass}">
                <div class="flex items-center gap-2">
                    <div class="w-6 h-6 rounded-full bg-orange-600 text-white flex items-center justify-center text-xs font-bold">2</div>
                    Cámara de Combustión
                </div>
            </th>
            <td class="${contentClass}">
                <div class="space-y-1">
                    <div>Temp. Horno: <span class="font-bold text-red-400">${(results.furnace_exit_temp - 273.15).toFixed(0)} °C</span></div>
                    <div>Estado: ${badge('Estable', 'green')}</div>
                </div>
            </td>
            <td class="${contentClass}">
                <div class="text-xs text-gray-500">
                    Zona de reacción principal.
                </div>
            </td>
        </tr>
        <tr class="${rowClass}">
            <th scope="row" class="${cellClass}">
                <div class="flex items-center gap-2">
                    <div class="w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center text-xs font-bold">3</div>
                    Gases de Salida
                </div>
            </th>
            <td class="${contentClass}">
                <div class="space-y-1">
                    <div>Flujo Másico: <span class="font-bold text-gray-200">${(results.gas_flow_kg_h || 0).toFixed(0)} kg/h</span></div>
                    <div>Temp. Salida: <span class="font-bold text-orange-400">${(results.outlet_gas_temp - 273.15).toFixed(0)} °C</span></div>
                    <div>Velocidad: <span class="font-bold text-gray-200">${(results.gas_velocity || 0).toFixed(1)} m/s</span></div>
                </div>
            </td>
            <td class="${contentClass}">
                <div class="space-y-1">
                    <div>Caída de Presión: <span class="font-bold text-gray-200">${(results.pressure_drop_mmhg || 0).toFixed(2)} mmHg</span></div>
                </div>
            </td>
        </tr>
    `;
}

function displayGasComposition(results) {
    try {
        console.log('🧪 Creando tabla maestra de composición de gases...');

        // Insertar tabla maestra en el contenedor
        const gasTableContainer = document.getElementById('gasCompositionTableContainer');
        if (gasTableContainer) {
            gasTableContainer.innerHTML = createGasCompositionTable(results);
            console.log('✅ Tabla maestra de composición de gases generada exitosamente');
        } else {
            console.error('❌ No se encontró el contenedor gasCompositionTableContainer');
        }

        // También actualizar el gráfico circular si existe
        const gasComposition = document.getElementById('gasComposition');
        if (gasComposition) {
            // Mantener compatibilidad con el gráfico existente
            gasComposition.innerHTML = `
                <div class="text-center text-gray-600 text-sm">
                    <p>Tabla detallada disponible arriba</p>
                </div>
            `;
        }

    } catch (error) {
        console.error('❌ Error en displayGasComposition:', error);
        // Fallback: mostrar versión simplificada
        const gasTableContainer = document.getElementById('gasCompositionTableContainer');
        if (gasTableContainer) {
            gasTableContainer.innerHTML = `
                <div class="text-center text-red-600 p-4">
                    <p>Error al generar tabla detallada</p>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4 text-xs">
                        <div>CO₂: ${formatSmallValue(results.co2_fraction_vol)}</div>
                        <div>H₂O: ${formatSmallValue(results.h2o_fraction_vol)}</div>
                        <div>O₂: ${formatSmallValue(results.o2_fraction_vol)}</div>
                        <div>N₂: ${formatSmallValue(results.n2_fraction_vol)}</div>
                    </div>
                </div>
            `;
        }
    }
}

function displayFluidDynamics(results) {
    const fluidDynamics = document.getElementById('fluidDynamics');

    // Evaluar estado de la velocidad
    let velocityClass = 'text-green-600';
    let velocityBadge = 'badge-green';
    if (results.gas_velocity > 15) {
        velocityClass = 'text-red-600';
        velocityBadge = 'badge-red';
    } else if (results.gas_velocity > 10) {
        velocityClass = 'text-yellow-600';
        velocityBadge = 'badge-yellow';
    }

    fluidDynamics.innerHTML = `
        <div class="space-y-4">
            <div class="flex justify-between items-center p-3 bg-white/50 rounded-lg">
                <span class="font-medium text-gray-700">Velocidad Gases</span>
                <div class="text-right">
                    <span class="result-value ${velocityClass}">${results.gas_velocity.toFixed(1)}</span>
                    <span class="text-sm text-gray-600">m/s</span>
                    <span class="badge ${velocityBadge} ml-2">
                        ${results.gas_velocity > 15 ? 'Alta' : results.gas_velocity > 10 ? 'Media' : 'Normal'}
                    </span>
                </div>
            </div>
            <div class="flex justify-between items-center p-3 bg-white/50 rounded-lg">
                <span class="font-medium text-gray-700">Caída de Presión</span>
                <span class="text-2xl font-bold text-orange-600">
                    ${results.pressure_drop.toFixed(1)} Pa/m
                </span>
            </div>
            <div class="flex justify-between items-center p-3 bg-white/50 rounded-lg">
                <span class="font-medium text-gray-700">Flujo Volumétrico</span>
                <span class="text-xl font-bold text-purple-600">
                    ${results.volumetric_flow.toFixed(1)} m³/s
                </span>
            </div>
            <div class="flex justify-between items-center p-3 bg-white/50 rounded-lg">
                <span class="font-medium text-gray-700">Reynolds</span>
                <span class="text-xl font-bold text-indigo-600">
                    ${results.reynolds_number.toExponential(2)}
                </span>
            </div>
        </div>
    `;
}

function displayDetailedResults(results) {
    const table = document.getElementById('detailedResultsTable');

    const rows = [
        ['Poder Calorífico Superior', `${results.pcs.toFixed(0)} kJ/kg`],
        ['Poder Calorífico Inferior', `${results.pci_calculated.toFixed(0)} kJ/kg`],
        ['Temperatura Adiabática', `${(results.adiabatic_flame_temp - 273.15).toFixed(0)}°C`],
        ['Aire Teórico Requerido', `${results.theoretical_air.toFixed(2)} kg/kg`],
        ['Aire Real con Exceso', `${results.real_air.toFixed(2)} kg/kg`],
        ['Flujo Másico Gases', `${(results.mass_flow_gases * 3600).toFixed(0)} kg/h`],
        ['Densidad de Gases', `${results.gas_density.toFixed(3)} kg/m³`],
        ['Factor de Fricción', `${results.friction_factor.toFixed(4)}`],
        ['Coeficiente U', `${results.heat_transfer_coefficient.toFixed(2)} W/(m²·K)`],
        ['Pérdida de Calor por Metro', `${(results.heat_loss_per_meter / 1000).toFixed(2)} kW/m`],
        ['Temp. Pared Externa', `${results.external_wall_temp.toFixed(1)}°C`],
        ['Factor Emisión CO₂', `${results.co2_emission_factor.toFixed(3)} kg CO₂/kg`],
        // Composición de gases con formato mejorado
        ['CO₂ (Fracción volumétrica)', formatSmallValue(results.co2_fraction_vol, 3)],
        ['H₂O (Fracción volumétrica)', formatSmallValue(results.h2o_fraction_vol, 3)],
        ['SO₂ (Fracción volumétrica)', formatSmallValue(results.so2_fraction_vol, 3)],
        ['SO₃ (Fracción volumétrica)', formatSmallValue(results.so3_fraction_vol, 3)],
        ['CO (Fracción volumétrica)', formatSmallValue(results.co_fraction_vol, 3)],
        ['NOₓ (Fracción volumétrica)', formatSmallValue(results.nox_fraction_vol, 3)],
        ['O₂ (Fracción volumétrica)', formatSmallValue(results.o2_fraction_vol, 3)],
        ['N₂ (Fracción volumétrica)', formatSmallValue(results.n2_fraction_vol, 3)]
    ];

    let tableHTML = `
        <thead class="bg-gray-50">
            <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Parámetro
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Valor
                </th>
            </tr>
        </thead>
        <tbody class="bg-white/50 divide-y divide-gray-200">
    `;

    rows.forEach(([param, value]) => {
        tableHTML += `
            <tr class="hover:bg-dml-green-50/50 transition-colors">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    ${param}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    ${value}
                </td>
            </tr>
        `;
    });

    tableHTML += '</tbody>';
    table.innerHTML = tableHTML;
}

function hideResults() {
    document.getElementById('resultsSection').classList.add('hidden');
}

function showNotification(message, type = 'info') {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = `fixed top-20 right-4 p-4 rounded-lg shadow-lg z-50
                             alert alert-${type} fade-in max-w-sm`;
    notification.innerHTML = `
        <div class="flex">
            <div class="flex-shrink-0">
                <i class="fas ${getNotificationIcon(type)}"></i>
            </div>
            <div class="ml-3">
                <p class="text-sm">${message}</p>
            </div>
            <button onclick="this.parentElement.parentElement.remove()"
                    class="ml-auto text-gray-400 hover:text-gray-600">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;

    document.body.appendChild(notification);

    // Auto-eliminar después de 5 segundos
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

function getNotificationIcon(type) {
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    return icons[type] || icons.info;
}

// Funciones de exportación (placeholder)
async function exportPDF() {
    if (!appState.currentData || !appState.results) {
        showNotification('Realice cálculos antes de exportar', 'warning');
        return;
    }

    try {
        const response = await fetch(`${appState.apiBase}/export/pdf`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(appState.currentData)
        });

        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `combustion_report_${appState.currentData.project_code}.pdf`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

            showNotification('PDF exportado exitosamente', 'success');
        }
    } catch (error) {
        showNotification('Error exportando PDF', 'error');
    }
}

async function exportExcel() {
    if (!appState.currentData || !appState.results) {
        showNotification('Realice cálculos antes de exportar', 'warning');
        return;
    }

    try {
        const response = await fetch(`${appState.apiBase}/export/excel`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(appState.currentData)
        });

        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `combustion_results_${appState.currentData.project_code}.xlsx`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

            showNotification('Excel exportado exitosamente', 'success');
        }
    } catch (error) {
        showNotification('Error exportando Excel', 'error');
    }
}

function displayEmissions(results) {
    try {
        // Actualizar emisiones en mg/Nm³
        updateElement('SO2_emission', safeFormat(results.SO2_emission_mg_Nm3, 0) + ' mg/Nm³');
        updateElement('NOx_emission', safeFormat(results.NOx_emission_mg_Nm3, 0) + ' mg/Nm³');
        updateElement('CO_emission', safeFormat(results.CO_emission_mg_Nm3, 0) + ' mg/Nm³');

        // Actualizar composición de gases en porcentaje
        updateElement('CO2_comp', safeFormat(results.co2_fraction_vol, 2) + '%');
        updateElement('H2O_comp', safeFormat(results.h2o_fraction_vol, 2) + '%');
        updateElement('O2_comp', safeFormat(results.o2_fraction_vol, 2) + '%');
        updateElement('N2_comp', safeFormat(results.n2_fraction_vol, 2) + '%');
        updateElement('SO2_comp', formatSmallValue(results.so2_fraction_vol, 2));
        updateElement('SO3_comp', formatSmallValue(results.so3_fraction_vol, 2));
        updateElement('CO_comp', formatSmallValue(results.co_fraction_vol, 2));
        updateElement('NOx_comp', formatSmallValue(results.nox_fraction_vol, 2));

        // Mostrar SO3 como porcentaje del SOx total
        const sox_total = (results.so2_fraction_vol || 0) + (results.so3_fraction_vol || 0);
        if (sox_total > 0) {
            const so3_percentage = (results.so3_fraction_vol / sox_total * 100);
            updateElement('SO3_fraction', safeFormat(so3_percentage, 1) + '% del SOx total');
        } else {
            updateElement('SO3_fraction', '0% del SOx total');
        }

        console.log('✅ Emisiones mostradas correctamente');

    } catch (error) {
        console.error('❌ Error al mostrar emisiones:', error);
    }
}

// Función maestra para formatear valores de composición de gases
function formatGasComposition(value, decimals = 3) {
    const threshold = 1e-10; // Umbral para considerar cero absoluto

    if (Math.abs(value) < threshold) {
        return {
            display: '0.000%',
            raw: 0,
            unit: '%',
            classification: 'zero',
            color: '#9CA3AF',
            description: 'No detectable',
            badge: '<span class="px-2 py-1 text-xs font-semibold text-gray-600 bg-gray-100 rounded-full">ND</span>'
        };
    }

    const absValue = Math.abs(value);

    if (absValue >= 0.1) {
        // Valores significativos en porcentaje
        return {
            display: value.toFixed(decimals) + '%',
            raw: value,
            unit: '%',
            classification: 'significant',
            color: '#059669',
            description: 'Significativo',
            badge: `<span class="px-2 py-1 text-xs font-semibold text-green-700 bg-green-100 rounded-full">${value.toFixed(1)}%</span>`
        };
    } else if (absValue >= 0.01) {
        // Valores pequeños en porcentaje
        return {
            display: value.toFixed(decimals) + '%',
            raw: value,
            unit: '%',
            classification: 'minor',
            color: '#D97706',
            description: 'Menor',
            badge: `<span class="px-2 py-1 text-xs font-semibold text-amber-700 bg-amber-100 rounded-full">${value.toFixed(2)}%</span>`
        };
    } else if (absValue >= 0.001) {
        // Convertir a ppm (partes por millón)
        const ppm = value * 10000;
        return {
            display: ppm.toFixed(decimals) + ' ppm',
            raw: value,
            unit: 'ppm',
            classification: 'trace',
            color: '#7C3AED',
            description: 'Traza',
            badge: `<span class="px-2 py-1 text-xs font-semibold text-purple-700 bg-purple-100 rounded-full">${ppm.toFixed(1)} ppm</span>`
        };
    } else if (absValue >= 0.00001) {
        // Convertir a ppb (partes por billón)
        const ppb = value * 1000000;
        return {
            display: ppb.toFixed(decimals) + ' ppb',
            raw: value,
            unit: 'ppb',
            classification: 'ultra-trace',
            color: '#DC2626',
            description: 'Ultra Traza',
            badge: `<span class="px-2 py-1 text-xs font-semibold text-red-700 bg-red-100 rounded-full">${ppb.toFixed(1)} ppb</span>`
        };
    } else {
        // Notación científica para valores extremadamente pequeños
        return {
            display: value.toExponential(2) + '%',
            raw: value,
            unit: '%',
            classification: 'negligible',
            color: '#6B7280',
            description: 'Despreciable',
            badge: `<span class="px-2 py-1 text-xs font-semibold text-gray-700 bg-gray-100 rounded-full">${value.toExponential(1)}</span>`
        };
    }
}

// Función mejorada para formatear valores pequeños (compatibilidad)
function formatSmallValue(value, decimals = 2) {
    return formatGasComposition(value, decimals).display;
}

// Función maestra para crear tabla de composición de gases completa
function createGasCompositionTable(results) {
    const gases = [
        {
            name: 'CO₂',
            formula: 'Dióxido de Carbono',
            value: results.co2_fraction_vol,
            color: '#10B981',
            icon: '🍃',
            regulatory: 'Gas de efecto invernadero principal'
        },
        {
            name: 'H₂O',
            formula: 'Vapor de Agua',
            value: results.h2o_fraction_vol,
            color: '#3B82F6',
            icon: '💧',
            regulatory: 'Producto natural de la combustión'
        },
        {
            name: 'SO₂',
            formula: 'Dióxido de Azufre',
            value: results.so2_fraction_vol,
            color: '#F59E0B',
            icon: '⚠️',
            regulatory: 'Contaminante regulado (límite: 50-200 mg/Nm³)'
        },
        {
            name: 'SO₃',
            formula: 'Trióxido de Azufre',
            value: results.so3_fraction_vol,
            color: '#EF4444',
            icon: '☣️',
            regulatory: 'Altamente corrosivo, precurso de ácido sulfúrico'
        },
        {
            name: 'CO',
            formula: 'Monóxido de Carbono',
            value: results.co_fraction_vol,
            color: '#6B7280',
            icon: '💀',
            regulatory: 'Tóxico, límite: 50-100 mg/Nm³'
        },
        {
            name: 'NOₓ',
            formula: 'Óxidos de Nitrógeno',
            value: results.nox_fraction_vol,
            color: '#8B5CF6',
            icon: '🏭',
            regulatory: 'Precursor de ozono, límite: 100-200 mg/Nm³'
        },
        {
            name: 'O₂',
            formula: 'Oxígeno Residual',
            value: results.o2_fraction_vol,
            color: '#06B6D4',
            icon: '💨',
            regulatory: 'Exceso de aire de combustión'
        },
        {
            name: 'N₂',
            formula: 'Nitrógeno',
            value: results.n2_fraction_vol,
            color: '#94A3B8',
            icon: '🌫️',
            regulatory: 'Gas inerte principal'
        }
    ];

    // Ordenar por concentración (mayor a menor)
    gases.sort((a, b) => Math.abs(b.value) - Math.abs(a.value));

    let tableHTML = `
        <div class="overflow-hidden rounded-xl border border-gray-200 shadow-lg">
            <div class="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
                <h3 class="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <span class="text-2xl">🧪</span>
                    Composición Completa de Gases de Combustión
                    <span class="ml-auto text-sm font-normal text-gray-600">
                        Análisis detallado con ${(gases.filter(g => g.value > 0).length)} componentes detectados
                    </span>
                </h3>
            </div>

            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead class="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Gas
                            </th>
                            <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Fórmula / Nombre
                            </th>
                            <th class="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Concentración
                            </th>
                            <th class="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Clasificación
                            </th>
                            <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Regulatorio
                            </th>
                        </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-100">
    `;

    gases.forEach((gas, index) => {
        const composition = formatGasComposition(gas.value);
        const rowClass = index % 2 === 0 ? 'bg-white hover:bg-gray-50' : 'bg-gray-50 hover:bg-gray-100';

        tableHTML += `
            <tr class="${rowClass} transition-colors duration-150">
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                        <span class="text-2xl mr-3">${gas.icon}</span>
                        <div>
                            <div class="text-sm font-medium text-gray-900" style="color: ${gas.color}">
                                ${gas.name}
                            </div>
                            <div class="text-xs text-gray-500">
                                ${(gas.value * 10000).toFixed(1)} ppm
                            </div>
                        </div>
                    </div>
                </td>
                <td class="px-6 py-4">
                    <div class="text-sm text-gray-900 font-medium">${gas.formula}</div>
                    <div class="text-xs text-gray-500 mt-1">
                        ${gas.regulatory}
                    </div>
                </td>
                <td class="px-6 py-4 text-center">
                    <div class="flex flex-col items-center space-y-2">
                        <span class="text-lg font-bold" style="color: ${composition.color}">
                            ${composition.display}
                        </span>
                        ${composition.badge}
                    </div>
                </td>
                <td class="px-6 py-4 text-center">
                    <div class="flex flex-col items-center">
                        <div class="w-20 bg-gray-200 rounded-full h-2 mb-2">
                            <div class="h-2 rounded-full transition-all duration-500"
                                 style="width: ${Math.min(Math.abs(gas.value) * 100, 100)}%; background-color: ${composition.color}">
                            </div>
                        </div>
                        <span class="text-xs font-medium text-gray-700">
                            ${composition.description}
                        </span>
                    </div>
                </td>
                <td class="px-6 py-4">
                    <div class="text-xs text-gray-600 leading-relaxed">
                        ${gas.regulatory}
                    </div>
                </td>
            </tr>
        `;
    });

    // Resumen total
    const total = gases.reduce((sum, gas) => sum + Math.abs(gas.value), 0);
    const detectedCount = gases.filter(g => g.value > 0).length;

    tableHTML += `
                    </tbody>
                    <tfoot class="bg-gradient-to-r from-gray-100 to-gray-200 border-t-2 border-gray-300">
                        <tr>
                            <td colspan="2" class="px-6 py-4">
                                <div class="flex items-center">
                                    <span class="text-lg font-bold text-gray-800">📊 Resumen</span>
                                </div>
                            </td>
                            <td class="px-6 py-4 text-center">
                                <div class="text-sm font-bold text-gray-800">
                                    Total: ${total.toFixed(3)}%
                                </div>
                            </td>
                            <td class="px-6 py-4 text-center">
                                <span class="px-3 py-1 text-xs font-semibold text-blue-700 bg-blue-100 rounded-full">
                                    ${detectedCount} gases detectados
                                </span>
                            </td>
                            <td class="px-6 py-4">
                                <div class="text-xs text-gray-600">
                                    Análisis completo con detección de trazas
                                </div>
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    `;

    return tableHTML;
}