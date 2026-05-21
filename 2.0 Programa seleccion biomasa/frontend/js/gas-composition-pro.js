/**
 * Sistema Profesional de Visualización de Composición de Gases
 * DML Ingenieros - Versión Professional v3.0
 *
 * Características:
 * - Múltiples tipos de gráficos (Barras, Circular, Treemap, Sunburst)
 * - Animaciones dinámicas y transiciones suaves
 * - Información detallada de cada gas
 * - Modo comparativo entre escenarios
 * - Totalmente responsive y accesible
 */

class GasCompositionVisualizer {
    constructor() {
        this.currentData = null;
        this.previousData = null;
        this.chartType = 'bars'; // bars, pie, treemap, sunburst
        this.animationDuration = 1000;
        this.colorScheme = this.generateColorScheme();
        this.init();
    }

    init() {
        console.log('🔥 Inicializando visualizador profesional de composición de gases...');
    }

    /**
     * Esquema de colores profesional para cada gas
     */
    generateColorScheme() {
        return {
            'CO2': { primary: '#4a5568', secondary: '#718096', gradient: ['#2d3748', '#4a5568', '#718096'] },
            'H2O': { primary: '#3182ce', secondary: '#63b3ed', gradient: ['#2c5282', '#3182ce', '#63b3ed'] },
            'O2': { primary: '#e53e3e', secondary: '#fc8181', gradient: ['#c53030', '#e53e3e', '#fc8181'] },
            'N2': { primary: '#a0aec0', secondary: '#cbd5e0', gradient: ['#718096', '#a0aec0', '#cbd5e0'] },
            'SO2': { primary: '#d69e2e', secondary: '#f6e05e', gradient: ['#b7791f', '#d69e2e', '#f6e05e'] },
            'SO3': { primary: '#dd6b20', secondary: '#f6ad55', gradient: ['#c05621', '#dd6b20', '#f6ad55'] },
            'CO': { primary: '#e53e3e', secondary: '#feb2b2', gradient: ['#c53030', '#e53e3e', '#feb2b2'] },
            'NOx': { primary: '#805ad5', secondary: '#b794f4', gradient: ['#6b46c1', '#805ad5', '#b794f4'] }
        };
    }

    /**
     * Obtener datos enriquecidos de gases
     */
    getEnrichedGasData(results) {
        const gases = [
            {
                name: 'CO₂',
                formula: 'CO₂',
                value: (results.co2_fraction_vol || 0),
                properties: {
                    molarMass: 44.01,
                    greenhouseEffect: 'Alto',
                    toxicity: 'Bajo',
                    odor: 'Incoloro e inodoro',
                    role: 'Producto principal de combustión',
                    healthImpact: 'Asfixiante en altas concentraciones'
                }
            },
            {
                name: 'H₂O',
                formula: 'H₂O',
                value: (results.h2o_fraction_vol || 0),
                properties: {
                    molarMass: 18.02,
                    greenhouseEffect: 'Alto',
                    toxicity: 'Nulo',
                    odor: 'Incoloro',
                    role: 'Producto de la combustión del hidrógeno',
                    healthImpact: 'No tóxico, esencial para la vida'
                }
            },
            {
                name: 'O₂',
                formula: 'O₂',
                value: (results.o2_fraction_vol || 0),
                properties: {
                    molarMass: 32.00,
                    greenhouseEffect: 'Nulo',
                    toxicity: 'Nulo',
                    odor: 'Incoloro e inodoro',
                    role: 'Exceso de aire en la combustión',
                    healthImpact: 'Esencial para la respiración'
                }
            },
            {
                name: 'N₂',
                formula: 'N₂',
                value: (results.n2_fraction_vol || 0),
                properties: {
                    molarMass: 28.02,
                    greenhouseEffect: 'Nulo',
                    toxicity: 'Bajo',
                    odor: 'Incoloro e inodoro',
                    role: 'Diluyente del aire de combustión',
                    healthImpact: 'Inerte en condiciones normales'
                }
            },
            {
                name: 'SO₂',
                formula: 'SO₂',
                value: (results.so2_fraction_vol || 0),
                properties: {
                    molarMass: 64.07,
                    greenhouseEffect: 'Moderado',
                    toxicity: 'Alto',
                    odor: 'Olor picante característico',
                    role: 'Contaminante del azufre',
                    healthImpact: 'Irritante respiratorio, forma lluvia ácida'
                }
            },
            {
                name: 'SO₃',
                formula: 'SO₃',
                value: (results.so3_fraction_vol || 0),
                properties: {
                    molarMass: 80.06,
                    greenhouseEffect: 'Moderado',
                    toxicity: 'Muy alto',
                    odor: 'Olor fuerte y penetrante',
                    role: 'Óxido de azufre secundario',
                    healthImpact: 'Corrosivo, forma ácido sulfúrico'
                }
            },
            {
                name: 'CO',
                formula: 'CO',
                value: (results.co_fraction_vol || 0),
                properties: {
                    molarMass: 28.01,
                    greenhouseEffect: 'Moderado',
                    toxicity: 'Muy alto',
                    odor: 'Incoloro e inodoro',
                    role: 'Producto de combustión incompleta',
                    healthImpact: 'Veneno, se une a la hemoglobina'
                }
            },
            {
                name: 'NOₓ',
                formula: 'NOₓ',
                value: (results.nox_fraction_vol || 0),
                properties: {
                    molarMass: 30.01,
                    greenhouseEffect: 'Alto',
                    toxicity: 'Alto',
                    odor: 'Ojos irritantes',
                    role: 'Óxidos de nitrógeno a alta temperatura',
                    healthImpact: 'Irritante, forma smog y lluvia ácida'
                }
            }
        ];

        return gases.map(gas => {
            const colorData = this.colorScheme[gas.name.replace(/[²³ₓ]/g, (match) => {
                const map = { '²': '2', '³': '3', 'ₓ': 'x' };
                return map[match] || match;
            })] || { primary: '#718096', secondary: '#a0aec0', gradient: ['#718096', '#a0aec0'] };

            return {
                ...gas,
                color: colorData.primary,
                secondaryColor: colorData.secondary,
                gradient: colorData.gradient,
                displayValue: this.formatGasValue(gas.value),
                category: this.getGasCategory(gas),
                impact: this.getEnvironmentalImpact(gas)
            };
        }).filter(gas => gas.value > 0);
    }

    /**
     * Formatear valores de gas con unidades apropiadas
     */
    formatGasValue(value) {
        if (value >= 1) {
            return { value: value.toFixed(2), unit: '%', scale: 'Porcentaje' };
        } else if (value >= 0.001) {
            const ppm = value * 10000;
            return { value: ppm.toFixed(1), unit: 'ppm', scale: 'Partes por millón' };
        } else {
            const ppb = value * 1000000;
            return { value: ppb.toFixed(1), unit: 'ppb', scale: 'Partes por billón' };
        }
    }

    /**
     * Categorizar gases por su concentración
     */
    getGasCategory(gas) {
        if (gas.value > 5) return 'principal';
        if (gas.value > 0.1) return 'secundario';
        if (gas.value > 0.001) return 'traza';
        return 'ultratraza';
    }

    /**
     * Determinar impacto ambiental
     */
    getEnvironmentalImpact(gas) {
        const impacts = {
            'CO₂': { level: 'high', color: '#ef4444', icon: '🌡️', description: 'Efecto invernadero' },
            'H₂O': { level: 'medium', color: '#3b82f6', icon: '💧', description: 'Vapor de agua' },
            'O₂': { level: 'low', color: '#10b981', icon: '💨', description: 'Oxígeno residual' },
            'N₂': { level: 'low', color: '#6b7280', icon: '🌫️', description: 'Inerte' },
            'SO₂': { level: 'high', color: '#f59e0b', icon: '⚠️', description: 'Contaminante ácido' },
            'SO₃': { level: 'high', color: '#dc2626', icon: '☣️', description: 'Altamente corrosivo' },
            'CO': { level: 'high', color: '#dc2626', icon: '☠️', description: 'Tóxico' },
            'NOₓ': { level: 'high', color: '#7c3aed', icon: '🏭', description: 'Smog fotoquímico' }
        };
        return impacts[gas.name.replace(/[²³ₓ]/g, (match) => {
            const map = { '²': '2', '³': '3', 'ₓ': 'x' };
            return map[match] || match;
        })] || { level: 'low', color: '#9ca3af', icon: '📊', description: 'Otro' };
    }

    /**
     * Crear panel de control de visualización
     */
    createControlPanel() {
        return `
            <div class="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 mb-6">
                <div class="flex flex-wrap items-center justify-between gap-4">
                    <div class="flex items-center space-x-2">
                        <span class="text-sm font-medium text-gray-700">Tipo de visualización:</span>
                        <div class="flex space-x-1">
                            ${['bars', 'pie', 'treemap', 'sunburst'].map(type => `
                                <button onclick="gasVisualizer.setChartType('${type}')"
                                        class="chart-type-btn px-3 py-1 text-sm rounded-lg transition-all duration-200 ${
                                            type === this.chartType
                                            ? 'bg-blue-500 text-white shadow-md'
                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        }"
                                        data-type="${type}">
                                    ${this.getChartTypeIcon(type)} ${this.getChartTypeName(type)}
                                </button>
                            `).join('')}
                        </div>
                    </div>

                    <div class="flex items-center space-x-3">
                        <button onclick="gasVisualizer.toggleComparison()"
                                class="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors">
                            <i class="fas fa-chart-line mr-1"></i> Comparar
                        </button>
                        <button onclick="gasVisualizer.exportChart()"
                                class="px-3 py-1 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors">
                            <i class="fas fa-download mr-1"></i> Exportar
                        </button>
                        <button onclick="gasVisualizer.toggleDetails()"
                                class="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                            <i class="fas fa-info-circle mr-1"></i> Detalles
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    getChartTypeIcon(type) {
        const icons = {
            'bars': '📊',
            'pie': '🥧',
            'treemap': '🗂️',
            'sunburst': '☀️'
        };
        return icons[type] || '📊';
    }

    getChartTypeName(type) {
        const names = {
            'bars': 'Barras',
            'pie': 'Circular',
            'treemap': 'Árbol',
            'sunburst': 'Sol'
        };
        return names[type] || 'Gráfico';
    }

    /**
     * Crear gráfica de barras profesional mejorada
     */
    createBarsChart(gases) {
        const sortedGases = [...gases].sort((a, b) => b.value - a.value);

        const trace = {
            x: sortedGases.map(g => g.value),
            y: sortedGases.map(g => g.name),
            type: 'bar',
            orientation: 'h',
            name: 'Composición Volumétrica',

            // Colores gradientes personalizados
            marker: {
                color: sortedGases.map((g, i) => ({
                    type: 'linear',
                    colorscale: [
                        [0, g.gradient[0]],
                        [0.5, g.gradient[1]],
                        [1, g.gradient[2]]
                    ],
                    cmin: 0,
                    cmax: 1,
                    color: 0.5
                })),
                line: {
                    color: sortedGases.map(g => g.secondaryColor),
                    width: 2
                },
                opacity: 0.8
            },

            // Texto personalizado en las barras
            text: sortedGases.map(g => {
                const display = g.displayValue;
                return `${g.name}: ${display.value} ${display.unit}`;
            }),
            textposition: 'outside',
            textfont: {
                size: 11,
                color: '#374151',
                family: 'Inter, sans-serif'
            },

            // Hover personalizado con información enriquecida
            hovertemplate: `<b>%{y}</b><br>` +
                          `Composición: %{x:.6f}%<br>` +
                          `<b>%{text}</b><br>` +
                          `<i style="color: ${sortedGases[0].impact.color}">${sortedGases[0].impact.icon} ${sortedGases[0].impact.description}</i><br>` +
                          `<extra></extra>`,

            // Animaciones
            animation: {
                duration: this.animationDuration,
                easing: 'ease-in-out'
            }
        };

        const layout = {
            title: {
                text: '🔥 Composición Detallada de Gases de Combustión',
                font: {
                    size: 18,
                    color: '#1f2937',
                    family: 'Inter, sans-serif',
                    weight: 'bold'
                },
                pad: { t: 20, b: 20 }
            },

            xaxis: {
                title: {
                    text: 'Composición Volumétrica (%)',
                    font: { size: 14, weight: '600' }
                },
                type: 'log',
                range: [-6, 2],
                tickformat: '.2e',
                gridcolor: '#e5e7eb',
                gridwidth: 1,
                zeroline: false
            },

            yaxis: {
                tickfont: { size: 12 },
                autorange: 'reversed',
                gridcolor: '#f3f4f6',
                gridwidth: 0.5,
                categoryorder: 'array',
                categoryarray: sortedGases.map(g => g.name)
            },

            // Diseño responsivo y moderno
            height: 500,
            margin: { t: 80, r: 100, b: 60, l: 120 },
            paper_bgcolor: 'rgba(255, 255, 255, 0.8)',
            plot_bgcolor: 'rgba(249, 250, 251, 0.5)',

            // Leyenda personalizada
            showlegend: false,

            // Anotaciones informativas
            annotations: sortedGases.map((g, i) => ({
                x: g.value,
                y: g.name,
                xref: 'x',
                yref: 'y',
                text: `${g.impact.icon}`,
                showarrow: false,
                xanchor: 'left',
                yanchor: 'middle',
                font: { size: 14 },
                xshift: 10
            })).filter(a => a.text),

            // Configuración de interacción
            hoverlabel: {
                bgcolor: 'rgba(255, 255, 255, 0.95)',
                bordercolor: '#e5e7eb',
                borderwidth: 1,
                font: { size: 11 }
            }
        };

        const config = {
            responsive: true,
            displayModeBar: true,
            displaylogo: false,
            modeBarButtonsToRemove: ['pan2d', 'select2d', 'lasso2d', 'autoScale2d'],
            toImageButtonOptions: {
                format: 'png',
                filename: 'composicion_gases_combustion',
                height: 600,
                width: 1200,
                scale: 2
            },
            locale: 'es'
        };

        return { data: [trace], layout, config };
    }

    /**
     * Crear gráfica circular profesional
     */
    createPieChart(gases) {
        const mainGases = gases.filter(g => g.value > 0.01);
        const traceGases = gases.filter(g => g.value <= 0.01);

        const data = [
            {
                values: mainGases.map(g => g.value),
                labels: mainGases.map(g => g.name),
                type: 'pie',
                name: 'Gases Principales',
                marker: {
                    colors: mainGases.map(g => g.color),
                    line: {
                        color: '#ffffff',
                        width: 2
                    }
                },
                textinfo: 'label+percent',
                texttemplate: `<b>%{label}</b><br>%{percent}`,
                textposition: 'auto',
                textfont: { size: 11 },
                hovertemplate: `<b>%{label}</b><br>` +
                              `Composición: %{value:.4f}%<br>` +
                              `Porcentaje: %{percent}<br>` +
                              `<extra></extra>`,
                pull: mainGases.map(g => g.category === 'principal' ? 0.05 : 0),
                animation: {
                    duration: this.animationDuration,
                    easing: 'ease-out'
                }
            }
        ];

        if (traceGases.length > 0) {
            data.push({
                values: traceGases.map(g => g.value),
                labels: traceGases.map(g => g.name),
                type: 'pie',
                name: 'Gases Traza',
                marker: {
                    colors: traceGases.map(g => g.secondaryColor),
                    line: {
                        color: '#ffffff',
                        width: 1
                    }
                },
                textinfo: 'none',
                hovertemplate: `<b>%{label}</b><br>Composición: %{value:.6f}%<extra></extra>`,
                domain: { x: [0.55, 1], y: [0, 0.45] },
                hole: 0.3,
                animation: {
                    duration: this.animationDuration,
                    easing: 'ease-out'
                }
            });
        }

        const layout = {
            title: {
                text: '🎯 Distribución Porcentual de Gases',
                font: {
                    size: 18,
                    color: '#1f2937',
                    family: 'Inter, sans-serif',
                    weight: 'bold'
                }
            },
            height: 500,
            paper_bgcolor: 'rgba(255, 255, 255, 0.8)',
            plot_bgcolor: 'rgba(249, 250, 251, 0.5)',
            margin: { t: 80, r: 40, b: 40, l: 40 },
            showlegend: traceGases.length > 0,
            legend: {
                x: 0.1,
                y: 0.5,
                font: { size: 10 }
            },
            annotations: [
                {
                    text: traceGases.length > 0 ? 'Gases Traza' : '',
                    x: 0.775,
                    y: 0.225,
                    font: { size: 12, color: '#6b7280' },
                    showarrow: false
                }
            ]
        };

        const config = {
            responsive: true,
            displayModeBar: true,
            displaylogo: false,
            toImageButtonOptions: {
                format: 'png',
                filename: 'distribucion_gases_circular',
                height: 600,
                width: 1200,
                scale: 2
            }
        };

        return { data, layout, config };
    }

    /**
     * Crear Treemap para visualización jerárquica
     */
    createTreemapChart(gases) {
        const hierarchicalData = this.createHierarchicalStructure(gases);

        const data = [{
            type: 'treemap',
            labels: hierarchicalData.labels,
            parents: hierarchicalData.parents,
            values: hierarchicalData.values,
            branchvalues: 'total',
            textinfo: 'label+value+percent parent',
            texttemplate: `<b>%{label}</b><br>%{percentParent:.1%}`,
            hovertemplate: `<b>%{label}</b><br>` +
                          `Valor: %{value:.4f}%<br>` +
                          `Del total: %{percentRoot:.1%}<br>` +
                          `De la categoría: %{percentParent:.1%}<extra></extra>`,
            marker: {
                colorscale: 'RdYlBu_r',
                cmin: Math.min(...hierarchicalData.values),
                cmax: Math.max(...hierarchicalData.values),
                showscale: true,
                colorbar: {
                    title: 'Concentración (%)',
                    thickness: 20,
                    len: 0.7
                }
            },
            animation: {
                duration: this.animationDuration,
                easing: 'ease-in-out'
            }
        }];

        const layout = {
            title: {
                text: '📊 Análisis Jerárquico de Composición de Gases',
                font: {
                    size: 18,
                    color: '#1f2937',
                    family: 'Inter, sans-serif',
                    weight: 'bold'
                }
            },
            height: 500,
            margin: { t: 80, r: 20, b: 20, l: 20 },
            paper_bgcolor: 'rgba(255, 255, 255, 0.8)'
        };

        const config = {
            responsive: true,
            displayModeBar: true,
            displaylogo: false
        };

        return { data, layout, config };
    }

    /**
     * Crear estructura jerárquica para Treemap
     */
    createHierarchicalStructure(gases) {
        const categories = {
            'Principales': gases.filter(g => g.category === 'principal'),
            'Secundarios': gases.filter(g => g.category === 'secundario'),
            'Traza': gases.filter(g => g.category === 'traza' || g.category === 'ultratraza')
        };

        const labels = ['Todos los Gases'];
        const parents = [''];
        const values = [gases.reduce((sum, g) => sum + g.value, 0)];

        Object.entries(categories).forEach(([category, categoryGases]) => {
            if (categoryGases.length > 0) {
                labels.push(category);
                parents.push('Todos los Gases');
                values.push(categoryGases.reduce((sum, g) => sum + g.value, 0));

                categoryGases.forEach(gas => {
                    labels.push(gas.name);
                    parents.push(category);
                    values.push(gas.value);
                });
            }
        });

        return { labels, parents, values };
    }

    /**
     * Crear gráfico Sunburst para análisis detallado
     */
    createSunburstChart(gases) {
        const hierarchicalData = this.createHierarchicalStructure(gases);

        const data = [{
            type: 'sunburst',
            labels: hierarchicalData.labels,
            parents: hierarchicalData.parents,
            values: hierarchicalData.values,
            branchvalues: 'total',
            textinfo: 'label+percent parent',
            texttemplate: `<b>%{label}</b><br>%{percentParent:.1%}`,
            hovertemplate: `<b>%{label}</b><br>` +
                          `Valor: %{value:.4f}%<br>` +
                          `Del total: %{percentRoot:.1%}<br>` +
                          `De la categoría: %{percentParent:.1%}<extra></extra>`,
            maxdepth: 3,
            outsidetextfont: { size: 12, color: '#374151' },
            insidetextfont: { size: 10, color: '#ffffff' },
            marker: {
                colorscale: 'Viridis',
                cmin: Math.min(...hierarchicalData.values),
                cmax: Math.max(...hierarchicalData.values)
            },
            animation: {
                duration: this.animationDuration,
                easing: 'ease-in-out'
            }
        }];

        const layout = {
            title: {
                text: '☀️ Análisis Radial de Composición de Gases',
                font: {
                    size: 18,
                    color: '#1f2937',
                    family: 'Inter, sans-serif',
                    weight: 'bold'
                }
            },
            height: 500,
            margin: { t: 80, r: 20, b: 20, l: 20 },
            paper_bgcolor: 'rgba(255, 255, 255, 0.8)'
        };

        const config = {
            responsive: true,
            displayModeBar: true,
            displaylogo: false
        };

        return { data, layout, config };
    }

    /**
     * Renderizar gráfica principal
     */
    renderChart(results) {
        const gases = this.getEnrichedGasData(results);
        this.currentData = { gases, results };

        // Crear contenedor si no existe
        let container = document.getElementById('gasCompositionProChart');
        if (!container) {
            const originalContainer = document.getElementById('gasCompositionChart');
            if (originalContainer) {
                originalContainer.id = 'gasCompositionProChart';
                originalContainer.innerHTML = '';
                container = originalContainer;
            }
        }

        if (!container) {
            console.error('❌ Contenedor de gráfica no encontrado');
            return;
        }

        // Agregar panel de control
        container.innerHTML = this.createControlPanel() +
                             `<div id="gasChartContainer" style="height: 500px;"></div>`;

        // Renderizar gráfica según el tipo seleccionado
        const chartContainer = document.getElementById('gasChartContainer');
        let chartConfig;

        switch (this.chartType) {
            case 'pie':
                chartConfig = this.createPieChart(gases);
                break;
            case 'treemap':
                chartConfig = this.createTreemapChart(gases);
                break;
            case 'sunburst':
                chartConfig = this.createSunburstChart(gases);
                break;
            default:
                chartConfig = this.createBarsChart(gases);
        }

        Plotly.newPlot('gasChartContainer', chartConfig.data, chartConfig.layout, chartConfig.config);

        // Actualizar botones de control
        this.updateControlButtons();

        console.log(`✅ Gráfica de composición renderizada (${this.chartType})`);
    }

    /**
     * Cambiar tipo de gráfico
     */
    setChartType(type) {
        this.chartType = type;
        if (this.currentData) {
            this.renderChart(this.currentData.results);
        }
    }

    /**
     * Actualizar botones de control
     */
    updateControlButtons() {
        document.querySelectorAll('.chart-type-btn').forEach(btn => {
            if (btn.dataset.type === this.chartType) {
                btn.className = 'chart-type-btn px-3 py-1 text-sm rounded-lg transition-all duration-200 bg-blue-500 text-white shadow-md';
            } else {
                btn.className = 'chart-type-btn px-3 py-1 text-sm rounded-lg transition-all duration-200 bg-gray-100 text-gray-600 hover:bg-gray-200';
            }
        });
    }

    /**
     * Toggle comparación con datos anteriores
     */
    toggleComparison() {
        if (!this.previousData) {
            this.previousData = this.currentData;
            console.log('📊 Datos guardados para comparación');
        } else {
            this.showComparison();
        }
    }

    /**
     * Mostrar vista comparativa
     */
    showComparison() {
        if (!this.currentData || !this.previousData) {
            console.warn('⚠️ No hay datos suficientes para comparar');
            return;
        }

        const currentGases = this.currentData.gases;
        const previousGases = this.previousData.gases;

        // Crear gráfica comparativa
        const trace1 = {
            x: currentGases.map(g => g.value),
            y: currentGases.map(g => g.name),
            type: 'bar',
            orientation: 'h',
            name: 'Actual',
            marker: { color: 'rgba(59, 130, 246, 0.8)' }
        };

        const trace2 = {
            x: previousGases.map(g => g.value),
            y: previousGases.map(g => g.name),
            type: 'bar',
            orientation: 'h',
            name: 'Anterior',
            marker: { color: 'rgba(156, 163, 175, 0.8)' }
        };

        const layout = {
            title: '📈 Comparación de Composición de Gases',
            barmode: 'group',
            height: 500,
            xaxis: { type: 'log', title: 'Composición (%)' },
            yaxis: { title: 'Gas' }
        };

        Plotly.newPlot('gasChartContainer', [trace1, trace2], layout);
    }

    /**
     * Exportar gráfica
     */
    exportChart() {
        Plotly.downloadImage('gasChartContainer', {
            format: 'png',
            filename: `composicion_gases_${new Date().toISOString().slice(0, 10)}`,
            width: 1200,
            height: 800,
            scale: 2
        });
    }

    /**
     * Toggle vista de detalles
     */
    toggleDetails() {
        // Implementar modal o panel lateral con detalles
        console.log('ℹ️ Mostrando detalles extendidos de gases');
    }
}

// Instancia global del visualizador
const gasVisualizer = new GasCompositionVisualizer();

// Exportar para uso global
window.GasCompositionVisualizer = GasCompositionVisualizer;
window.gasVisualizer = gasVisualizer;
window.createGasCompositionProChart = (results) => gasVisualizer.renderChart(results);

console.log('🎨 Sistema de visualización profesional de gases cargado');