/**
 * Sistema de Sensibilidad v2.0 - Gráficos Separados
 * Diseño limpio con múltiples gráficos individuales
 * Usa DML_COLORS del archivo de constantes globales
 */

// Layout base para gráficos de sensibilidad
const SENSITIVITY_LAYOUT = {
    font: {
        family: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        size: 12,
        color: DML_COLORS.dark
    },
    paper_bgcolor: 'rgba(255, 255, 255, 0.95)',
    plot_bgcolor: '#ffffff',
    margin: { t: 50, r: 30, b: 50, l: 70 },
    showlegend: false,
    hovermode: 'x unified'
};

const SENSITIVITY_CONFIG = {
    responsive: true,
    displayModeBar: false,
    displaylogo: false
};

/**
 * Obtener etiqueta de parámetro
 */
function getParameterLabel(paramName) {
    const labels = {
        'excess_air': 'Aire en Exceso (%)',
        'furnace_efficiency': 'Eficiencia del Horno (%)',
        'moisture': 'Humedad del Combustible (%)',
        'flow_rate': 'Flujo de Biomasa (ton/h)',
        'carbon': 'Carbono (%)',
        'hydrogen': 'Hidrógeno (%)',
        'oxygen': 'Oxígeno (%)',
        'duct_diameter': 'Diámetro del Ducto (pulg)',
        'reported_PCI': 'Poder Calorífico (kJ/kg)'
    };
    return labels[paramName] || paramName;
}

/**
 * Crear gráfico individual para un parámetro
 */
function createSingleSensitivityChart(data, paramName, metric, color, units, title) {
    const chartId = `sensitivity-${metric}`;

    const trace = {
        x: data.parameter_values,
        y: data[metric],
        type: 'scatter',
        mode: 'lines+markers',
        name: title,
        line: {
            color: color,
            width: 3
        },
        marker: {
            size: 8,
            color: color,
            line: {
                color: 'white',
                width: 2
            }
        },
        hovertemplate: `<b>${getParameterLabel(paramName)}</b>: %{x:.2f}<br><b>${title}</b>: %{y:.2f} ${units}<extra></extra>`
    };

    const layout = {
        ...SENSITIVITY_LAYOUT,
        title: {
            text: title,
            font: {
                size: 16,
                color: color,
                weight: 'bold'
            }
        },
        xaxis: {
            title: {
                text: getParameterLabel(paramName),
                font: {
                    size: 14,
                    color: DML_COLORS.dark
                }
            },
            gridcolor: DML_COLORS.light,
            zeroline: false
        },
        yaxis: {
            title: {
                text: `${title} (${units})`,
                font: {
                    size: 14,
                    color: color
                }
            },
            gridcolor: DML_COLORS.light,
            zeroline: false,
            tickcolor: color
        },
        height: 350,
        shapes: [
            // Línea vertical en el valor base
            {
                type: 'line',
                x0: appState.currentData ? appState.currentData[paramName] : data.parameter_values[0],
                y0: 0,
                x1: appState.currentData ? appState.currentData[paramName] : data.parameter_values[0],
                y1: 1,
                yref: 'paper',
                line: {
                    color: DML_COLORS.primary,
                    width: 2,
                    dash: 'dash'
                },
                opacity: 0.7
            }
        ]
    };

    Plotly.newPlot(chartId, [trace], layout, SENSITIVITY_CONFIG);
}

/**
 * Crear todos los gráficos de sensibilidad separados
 */
function createSensitivityChartsV2(data, paramName) {
    // Limpiar gráficos anteriores
    const container = document.getElementById('sensitivityChartsContainer');
    if (!container) return;

    // Crear grid de gráficos
    container.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <!-- Gráfico de Temperatura -->
            <div class="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6">
                <div id="sensitivity-temperatures" class="h-[350px]"></div>
            </div>

            <!-- Gráfico de Velocidad -->
            <div class="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6">
                <div id="sensitivity-velocities" class="h-[350px]"></div>
            </div>

            <!-- Gráfico de Eficiencia -->
            <div class="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6">
                <div id="sensitivity-efficiencies" class="h-[350px]"></div>
            </div>

            <!-- Gráfico de Caída de Presión -->
            <div class="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6">
                <div id="sensitivity-pressure_drops" class="h-[350px]"></div>
            </div>
        </div>

        <!-- Panel de Análisis -->
        <div class="bg-gradient-to-r from-dml-green-50 to-dml-blue-50 rounded-xl shadow-lg p-6">
            <h3 class="text-xl font-bold text-dml-green-800 mb-4">
                📊 Análisis de Sensibilidad: ${getParameterLabel(paramName)}
            </h3>
            <div id="sensitivityMetrics" class="grid grid-cols-1 md:grid-cols-4 gap-4">
                <!-- Métricas se llenarán dinámicamente -->
            </div>
        </div>
    `;

    // Crear gráficos individuales
    createSingleSensitivityChart(
        data,
        paramName,
        'temperatures',
        DML_COLORS.red,
        '°C',
        '🌡️ Temperatura'
    );

    createSingleSensitivityChart(
        data,
        paramName,
        'velocities',
        DML_COLORS.blue,
        'm/s',
        '💨 Velocidad'
    );

    createSingleSensitivityChart(
        data,
        paramName,
        'efficiencies',
        DML_COLORS.accent,
        '%',
        '⚡ Eficiencia'
    );

    createSingleSensitivityChart(
        data,
        paramName,
        'pressure_drops',
        DML_COLORS.purple,
        'Pa',
        '📉 Caída de Presión'
    );

    // Calcular y mostrar métricas
    displaySensitivityMetrics(data);
}

/**
 * Mostrar métricas de sensibilidad
 */
function displaySensitivityMetrics(data) {
    const metricsContainer = document.getElementById('sensitivityMetrics');
    if (!metricsContainer) return;

    // Calcular rangos
    const tempRange = Math.max(...data.temperatures) - Math.min(...data.temperatures);
    const velRange = Math.max(...data.velocities) - Math.min(...data.velocities);
    const effRange = Math.max(...data.efficiencies) - Math.min(...data.efficiencies);
    const pressureRange = Math.max(...data.pressure_drops) - Math.min(...data.pressure_drops);

    // Calcular sensibilidades (cambio porcentual)
    const paramRange = Math.max(...data.parameter_values) - Math.min(...data.parameter_values);
    const tempSensitivity = paramRange > 0 ? (tempRange / paramRange * 100) : 0;
    const effSensitivity = paramRange > 0 ? (effRange / paramRange * 100) : 0;

    metricsContainer.innerHTML = `
        <div class="bg-white/80 rounded-lg p-4 text-center">
            <div class="text-2xl font-bold text-red-600">${tempRange.toFixed(1)}°C</div>
            <div class="text-sm text-gray-600">Rango Temperatura</div>
            <div class="text-xs text-gray-500 mt-1">${tempSensitivity.toFixed(1)}°C/%</div>
        </div>

        <div class="bg-white/80 rounded-lg p-4 text-center">
            <div class="text-2xl font-bold text-blue-600">${velRange.toFixed(2)} m/s</div>
            <div class="text-sm text-gray-600">Rango Velocidad</div>
        </div>

        <div class="bg-white/80 rounded-lg p-4 text-center">
            <div class="text-2xl font-bold text-green-600">${effRange.toFixed(1)}%</div>
            <div class="text-sm text-gray-600">Rango Eficiencia</div>
            <div class="text-xs text-gray-500 mt-1">${effSensitivity.toFixed(2)}%/%</div>
        </div>

        <div class="bg-white/80 rounded-lg p-4 text-center">
            <div class="text-2xl font-bold text-purple-600">${pressureRange.toFixed(1)} Pa</div>
            <div class="text-sm text-gray-600">Rango Caída Presión</div>
        </div>
    `;
}

/**
 * Actualizar análisis de sensibilidad (función principal)
 */
async function updateSensitivityAnalysisV2() {
    if (!appState.currentData) {
        console.log('No hay datos para análisis de sensibilidad');
        return;
    }

    const paramName = document.getElementById('sensitivityParam').value;

    try {
        // Mostrar indicador de carga
        const container = document.getElementById('sensitivityChartsContainer');
        if (container) {
            container.innerHTML = `
                <div class="col-span-full flex items-center justify-center h-64">
                    <div class="text-center">
                        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-dml-green-600 mx-auto mb-4"></div>
                        <p class="text-gray-600">Analizando sensibilidad del parámetro...</p>
                    </div>
                </div>
            `;
        }

        // Realizar análisis en el backend
        // Para aire de exceso, el rango se maneja automáticamente en el backend (0%-300%)
        const params = new URLSearchParams({
            parameter: paramName,
            range_percent: paramName === 'excess_air' ? 300 : 50,  // Mayor rango para aire de exceso
            num_points: 25  // Más puntos para mejor resolución en el rango expandido
        });

        const response = await fetch(`${appState.apiBase}/sensitivity?${params}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(appState.currentData)
        });

        if (!response.ok) {
            throw new Error('Error en análisis de sensibilidad');
        }

        const results = await response.json();

        // Crear gráficos separados
        createSensitivityChartsV2(results, paramName);

    } catch (error) {
        console.error('Error en análisis de sensibilidad:', error);
        const container = document.getElementById('sensitivityChartsContainer');
        if (container) {
            container.innerHTML = `
                <div class="col-span-full flex items-center justify-center h-64">
                    <div class="text-center text-red-600">
                        <i class="fas fa-exclamation-triangle text-4xl mb-4"></i>
                        <p>Error al realizar análisis de sensibilidad</p>
                    </div>
                </div>
            `;
        }
    }
}

// Exportar funciones
window.updateSensitivityAnalysisV2 = updateSensitivityAnalysisV2;
window.createSensitivityChartsV2 = createSensitivityChartsV2;

console.log('✅ Sistema de sensibilidad v2.0 cargado');