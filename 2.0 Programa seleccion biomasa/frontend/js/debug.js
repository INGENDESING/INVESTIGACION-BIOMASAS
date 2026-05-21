// Script de depuración para el botón calcular

// Esperar a que el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
  
    // Buscar el botón
    const btnCalculate = document.getElementById('btnCalculate');

    if (btnCalculate) {
  
        // Agregar event listener adicional como respaldo
        btnCalculate.addEventListener('click', function() {
            console.log('🎯 Botón calcular presionado (respaldo)');

            // Forzar la ejecución
            if (typeof window.calculate === 'function') {
                console.log('🚀 Ejecutando función calculate()');
                window.calculate();
            } else {
                console.error('❌ La función calculate() no existe');
                alert('Error: La función calculate() no está disponible. Recarga la página.');
            }
        });

        // Verificar onclick original
        if (btnCalculate.onclick) {
            console.log('✅ Evento onclick original encontrado');
        } else {
            console.warn('⚠️ No hay evento onclick original');
        }

        // Simular un clic para probar
        console.log('🧪 Puedes hacer clic en el botón para probar');

    } else {
        console.error('❌ No se encontró el botón btnCalculate');

        // Buscar botones similares
        const allButtons = document.querySelectorAll('button');
        console.log('🔍 Botones encontrados:', allButtons.length);
        allButtons.forEach((btn, index) => {
            console.log(`  ${index}: ID="${btn.id}" Text="${btn.textContent}"`);
        });
    }

    // Verificar función calculate
    if (typeof window.calculate === 'function') {
        console.log('✅ Función calculate() disponible');
    } else {
        console.error('❌ Función calculate() NO disponible');
    }

    // Verificar appState
    if (window.appState) {
        console.log('✅ appState disponible:', window.appState);
    } else {
        console.error('❌ appState NO disponible');
    }
});

// Función de prueba global
window.testCalculate = function() {
    console.log('🧪 Ejecutando prueba de cálculo...');

    // Datos de prueba mínimos
    const testData = {
        project_code: "TEST-001",
        document_code: "DML-TEST",
        analyst: "Test",
        city: "Bogotá",
        altitude: 2640,
        relative_humidity: 75,
        dry_bulb_temp: 15,
        biomass_type: "Bagazo de caña",
        flow_rate: 1500,
        carbon: 50.29,
        hydrogen: 5.82,
        oxygen: 42.94,
        nitrogen: 0.22,
        sulfur: 0.08,
        ash: 0.66,
        moisture: 35.09,
        reported_PCI: 11367,
        furnace_efficiency: 90,
        excess_air: 30,
        duct_diameter: 30,
        duct_equivalent_length: 10
    };

    console.log('📦 Enviando datos de prueba:', testData);

    fetch('/api/calculate', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(testData)
    })
    .then(response => response.json())
    .then(data => {
        console.log('✅ Prueba exitosa:', data);
        alert('¡Prueba exitosa! Revisa la consola para ver los resultados.');
    })
    .catch(error => {
        console.error('❌ Error en prueba:', error);
        alert('Error en prueba: ' + error.message);
    });
};

