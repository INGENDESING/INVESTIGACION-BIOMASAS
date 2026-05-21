/**
 * Sistema de Gráficas Premium v2.0 - DML Ingenieros
 * Diseño profesional separado y optimizado
 * Usa DML_COLORS del archivo de constantes globales
 */

// Layout template para gráficas
const CHART_LAYOUT = {
    font: {
        family: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        size: 12,
        color: DML_COLORS.dark
    },
    paper_bgcolor: 'rgba(255, 255, 255, 0.95)',
    plot_bgcolor: '#ffffff',
    margin: { t: 60, r: 40, b: 60, l: 80 },
    showlegend: true,
    legend: {
        x: 0.5,
        y: -0.15,
        orientation: 'h',
        xanchor: 'center',
        bgcolor: 'rgba(255, 255, 255, 0.9)',
        bordercolor: DML_COLORS.primary,
        borderwidth: 1,
        font: { size: 11 }
    }
};

// Configuración común
const CHART_CONFIG = {
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d', 'autoScale2d'],
    toImageButtonOptions: {
        format: 'png',
        filename: 'dml_combustion_chart',
        height: 600,
        width: 1000,
        scale: 2
    }
};

/**
 * 1. Gráfico de Temperaturas - Diseño limpio
 */
function createTemperatureChartV2(results) {
    const ambientTemp = parseFloat(document.getElementById('dryBulbTemp').value);

    const data = [{
        x: ['Temperatura\nAmbiente', 'Temperatura\nAdiabática', 'Temperatura\nHorno', 'Temperatura\nSalida'],
        y: [
            ambientTemp,
            (results.adiabatic_flame_temp || 0) - 273.15,
            (results.furnace_exit_temp || 0) - 273.15,
            (results.outlet_gas_temp || 0) - 273.15
        ],
        type: 'bar',
        name: 'Temperatura (°C)',
        marker: {
            color: [
                DML_COLORS.blue,
                DML_COLORS.red,
                DML_COLORS.orange,
                DML_COLORS.accent
            ],
            line: {
                color: [
                    DML_COLORS.dark,
                    DML_COLORS.dark,
                    DML_COLORS.dark,
                    DML_COLORS.dark
                ],
                width: 2
            },
            pattern: {
                shape: [null, null, '/', '.']
            }
        },
        texttemplate: '%{y:.0f}°C',
        textposition: 'outside',
        textfont: {
            size: 14,
            color: DML_COLORS.dark
        },
        hovertemplate: '<b>%{x}</b><br>Temperatura: %{y:.1f}°C<extra></extra>'
    }];

    const layout = {
        ...CHART_LAYOUT,
        title: {
            text: '🌡️ Perfil de Temperaturas del Sistema',
            font: {
                size: 20,
                color: DML_COLORS.primary,
                weight: 'bold'
            }
        },
        yaxis: {
            title: {
                text: 'Temperatura (°C)',
                font: {
                    size: 14,
                    color: DML_COLORS.dark
                }
            },
            gridcolor: DML_COLORS.light,
            zeroline: false
        },
        xaxis: {
            tickfont: { size: 11 },
            gridcolor: 'transparent'
        },
        height: 500
    };

    Plotly.newPlot('temperatureChart', data, layout, CHART_CONFIG);
}

/**
 * 2. Gráficos de Flujo y Presión - Side by side
 */
function createFlowPressureChartsV2(results) {
    // Gráfico de Velocidad
    const velocityData = [{
        x: ['Velocidad\nde Gases'],
        y: [results.gas_velocity || 0],
        type: 'bar',
        name: 'Velocidad (m/s)',
        marker: {
            color: DML_COLORS.blue,
            line: {
                color: DML_COLORS.dark,
                width: 2
            }
        },
        texttemplate: '%{y:.2f} m/s',
        textposition: 'outside',
        textfont: { size: 16, color: DML_COLORS.dark },
        hovertemplate: 'Velocidad: %{y:.2f} m/s<extra></extra>'
    }];

    const velocityLayout = {
        ...CHART_LAYOUT,
        title: {
            text: '💨 Velocidad de Gases',
            font: { size: 16, color: DML_COLORS.blue }
        },
        yaxis: {
            title: 'Velocidad (m/s)',
            range: [0, Math.max((results.gas_velocity || 0) * 1.2, 10)]
        },
        height: 300,
        margin: { t: 50, r: 20, b: 50, l: 60 }
    };

    // Gráfico de Caída de Presión
    const pressureData = [{
        x: ['Caída de\nPresión'],
        y: [results.pressure_drop || 0],
        type: 'bar',
        name: 'Caída de Presión (Pa)',
        marker: {
            color: DML_COLORS.purple,
            line: {
                color: DML_COLORS.dark,
                width: 2
            }
        },
        texttemplate: '%{y:.1f} Pa',
        textposition: 'outside',
        textfont: { size: 16, color: DML_COLORS.dark },
        hovertemplate: 'Caída de Presión: %{y:.1f} Pa<extra></extra>'
    }];

    const pressureLayout = {
        ...CHART_LAYOUT,
        title: {
            text: '📊 Caída de Presión',
            font: { size: 16, color: DML_COLORS.purple }
        },
        yaxis: {
            title: 'Caída de Presión (Pa)',
            range: [0, Math.max((results.pressure_drop || 0) * 1.5, 5)]
        },
        height: 300,
        margin: { t: 50, r: 20, b: 50, l: 60 }
    };

    Plotly.newPlot('velocityChart', velocityData, velocityLayout, CHART_CONFIG);
    Plotly.newPlot('pressureChart', pressureData, pressureLayout, CHART_CONFIG);
}

/**
 * 3. Gráfico de Eficiencia Energética - Gauge Chart
 */
function createEfficiencyChartV2(results) {
    const efficiency = results.real_efficiency || 0;

    // Datos para gauge semi-circular
    const data = [{
        type: "indicator",
        mode: "gauge+number+delta",
        value: efficiency,
        title: {
            text: "<span style='font-size:16px;color:" + DML_COLORS.dark + "'>Eficiencia del Horno</span>",
            font: { size: 16 }
        },
        domain: { x: [0, 1], y: [0, 1] },
        gauge: {
            axis: {
                range: [null, 100],
                tickwidth: 1,
                tickcolor: DML_COLORS.gray,
                tickfont: { size: 10 }
            },
            bar: {
                color: efficiency >= 80 ? DML_COLORS.accent :
                    efficiency >= 60 ? DML_COLORS.yellow : DML_COLORS.red
            },
            bgcolor: "white",
            borderwidth: 2,
            bordercolor: DML_COLORS.gray,
            steps: [
                { range: [0, 40], color: "#fee2e2" },
                { range: [40, 60], color: "#fef3c7" },
                { range: [60, 80], color: "#d1fae5" },
                { range: [80, 100], color: "#dcfce7" }
            ],
            threshold: {
                line: { color: DML_COLORS.red, width: 4 },
                thickness: 0.75,
                value: 90
            }
        },
        number: {
            font: { size: 28, color: DML_COLORS.dark },
            suffix: "%"
        },
        delta: {
            reference: 85,
            position: "bottom",
            increasing: { color: DML_COLORS.accent },
            decreasing: { color: DML_COLORS.red }
        }
    }];

    const layout = {
        ...CHART_LAYOUT,
        height: 400,
        margin: { t: 40, r: 40, b: 20, l: 40 },
        showlegend: false
    };

    Plotly.newPlot('efficiencyChart', data, layout, CHART_CONFIG);
}

/**
 * 4. Composición de Gases - Horizontal Bar Chart
 */
function createGasCompositionChartV2(results) {
    const gases = [
        { name: 'CO₂', value: (results.co2_fraction_vol || 0), color: '#6b7280' },
        { name: 'H₂O (Vapor)', value: (results.h2o_fraction_vol || 0), color: '#3b82f6' },
        { name: 'O₂', value: (results.o2_fraction_vol || 0), color: '#ef4444' },
        { name: 'N₂', value: (results.n2_fraction_vol || 0), color: '#a3a3a3' },
        { name: 'SO₂', value: (results.so2_fraction_vol || 0), color: '#fbbf24' },
        { name: 'SO₃', value: (results.so3_fraction_vol || 0), color: '#f59e0b' },
        { name: 'CO', value: (results.co_fraction_vol || 0), color: '#ef4444' },
        { name: 'NOₓ', value: (results.nox_fraction_vol || 0), color: '#8b5cf6' }
    ].filter(gas => gas.value > 0); // Mostrar todos los gases, incluyendo los de baja concentración

    const data = [{
        y: gases.map(g => g.name),
        x: gases.map(g => g.value),
        type: 'bar',
        orientation: 'h',
        name: 'Composición Volumétrica (%)',
        marker: {
            color: gases.map(g => g.color),
            line: {
                color: DML_COLORS.dark,
                width: 1
            }
        },
        texttemplate: function (data) {
            const value = data.x;
            if (value >= 1) {
                return value.toFixed(2) + '%';
            } else if (value >= 0.01) {
                return value.toFixed(3) + '%';
            } else if (value >= 0.0001) {
                const ppm = value * 10000;
                return ppm.toFixed(1) + ' ppm';
            } else {
                const ppb = value * 1000000;
                return ppb.toFixed(1) + ' ppb';
            }
        },
        textposition: 'outside',
        textfont: { size: 10, color: '#374151' },
        hovertemplate: '<b>%{y}</b><br>Fracción: %{x:.6f}%<br>Valor: %{text}<extra></extra>'
    }];

    const layout = {
        ...CHART_LAYOUT,
        title: {
            text: '🔥 Composición de Gases de Combustión',
            font: { size: 20, color: DML_COLORS.primary, weight: 'bold' }
        },
        xaxis: {
            title: {
                text: 'Composición Volumétrica (%)',
                font: { size: 16, weight: 'bold' }
            },
            type: 'log',  // Escala logarítmica para mejor visualización de valores pequeños
            range: [0.00001, gases.length > 0 ? Math.max(...gases.map(g => g.value)) * 1.5 : 1],
            tickformat: '.2e'  // Notación científica para el eje X
        },
        yaxis: {
            tickfont: { size: 14 },
            autorange: 'reversed'  // Orden descendente para mejor visualización
        },
        height: 450,
        margin: { t: 60, r: 120, b: 80, l: 100 },
        showlegend: true,
        legend: {
            orientation: 'h',
            x: 0.5,
            xanchor: 'center',
            y: -0.15,
            font: { size: 12 }
        }
    };

    Plotly.newPlot('gasCompositionChart', data, layout, CHART_CONFIG);
}

// Función principal para crear todas las gráficas
function createChartsV2(results) {
    createTemperatureChartV2(results);
    createFlowPressureChartsV2(results);
    createEfficiencyChartV2(results);
    createGasCompositionChartV2(results);
}

// Override layout para composición de gases (mejor separación)
function createGasCompositionChartV2(results) {
    const gases = [
        { name: 'CO₂', value: (results.co2_fraction_vol || 0), color: '#6b7280' },
        { name: 'H₂O (Vapor)', value: (results.h2o_fraction_vol || 0), color: '#3b82f6' },
        { name: 'O₂', value: (results.o2_fraction_vol || 0), color: '#ef4444' },
        { name: 'N₂', value: (results.n2_fraction_vol || 0), color: '#a3a3a3' },
        { name: 'SO₂', value: (results.so2_fraction_vol || 0), color: '#fbbf24' },
        { name: 'CO', value: (results.co_fraction_vol || 0), color: '#6366f1' },
        { name: 'NOx', value: (results.nox_fraction_vol || 0), color: '#8b5cf6' },
        { name: 'SO₃', value: (results.so3_fraction_vol || 0), color: '#f97316' }
    ];

    const data = [{
        y: gases.map(g => g.name),
        x: gases.map(g => g.value),
        type: 'bar',
        orientation: 'h',
        name: 'Composición Volumétrica (%)',
        marker: {
            color: gases.map(g => g.color),
            line: { color: DML_COLORS.dark, width: 1 }
        },
        texttemplate: '%{x:.2f} %',
        textposition: 'outside',
        textfont: { size: 12, color: DML_COLORS.dark },
        hovertemplate: '%{y}: %{x:.3f} %<extra></extra>'
    }];

    const layout = {
        ...CHART_LAYOUT,
        title: {
            text: '🧪 Composición de Gases de Combustión',
            font: { size: 20, color: DML_COLORS.primary, weight: 'bold' }
        },
        xaxis: {
            title: { text: 'Composición Volumétrica (%)', font: { size: 16, weight: 'bold' } },
            type: 'linear',
            range: [0, gases.length > 0 ? Math.max(...gases.map(g => g.value)) * 1.3 : 1],
            tickformat: '.2f',
            gridcolor: DML_COLORS.light
        },
        yaxis: {
            tickfont: { size: 13 },
            autorange: 'reversed'
        },
        height: 480,
        margin: { t: 70, r: 130, b: 60, l: 150 },
        showlegend: true,
        legend: {
            orientation: 'v',
            x: 1.02,
            y: 0.5,
            xanchor: 'left',
            bgcolor: 'rgba(255,255,255,0.85)',
            bordercolor: DML_COLORS.primary,
            borderwidth: 1,
            font: { size: 12 }
        }
    };

    Plotly.newPlot('gasCompositionChart', data, layout, CHART_CONFIG);
}

// Override: versión en torta/dona para perfil de temperaturas
function createTemperatureChartV2(results) {
    const ambientTemp = parseFloat(document.getElementById('dryBulbTemp').value);
    const adiabatic = (results.adiabatic_flame_temp || 0) - 273.15;
    const furnace = (results.furnace_exit_temp || 0) - 273.15;
    const outlet = (results.outlet_gas_temp || 0) - 273.15;

    const data = [{
        values: [ambientTemp, adiabatic, furnace, outlet],
        labels: ['Ambiente', 'Adiabática', 'Salida Horno', 'Salida Ducto'],
        type: 'pie',
        hole: 0.35,
        sort: false,
        marker: {
            colors: [DML_COLORS.blue, DML_COLORS.red, DML_COLORS.orange, DML_COLORS.accent],
            line: { color: DML_COLORS.dark, width: 2 }
        },
        textinfo: 'label+percent+value',
        texttemplate: '%{label}<br>%{value:.1f}°C',
        hovertemplate: '%{label}: %{value:.1f}°C<extra></extra>'
    }];

    const layout = {
        ...CHART_LAYOUT,
        title: {
            text: '🔥 Perfil de Temperaturas (torta)',
            font: { size: 20, color: DML_COLORS.primary, weight: 'bold' }
        },
        showlegend: true,
        legend: { ...CHART_LAYOUT.legend, y: -0.05 },
        height: 480,
        margin: { t: 70, r: 40, b: 40, l: 40 }
    };

    Plotly.newPlot('temperatureChart', data, layout, CHART_CONFIG);
}

// Exportar funciones
window.createChartsV2 = createChartsV2;
window.createTemperatureChartV2 = createTemperatureChartV2;
window.createEfficiencyChartV2 = createEfficiencyChartV2;
window.createGasCompositionChartV2 = createGasCompositionChartV2;

console.log('✅ Sistema de gráficas v2.0 cargado');
