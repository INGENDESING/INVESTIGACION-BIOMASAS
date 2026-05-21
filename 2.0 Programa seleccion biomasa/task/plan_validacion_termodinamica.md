# Plan de Validación Termodinámica - Aplicación de Combustión de Biomasa

## Especificaciones Originales (PROMPT.md)

### 1. Datos de Diseño Original:
- **Flujo de biomasa**: 3 toneladas/hora (3000 kg/h)
- **Poder calorífico inferior**: 11,367 kJ/kg
- **Eficiencia del horno**: 90%
- **Aire en exceso**: 30%
- **Diámetro ducto**: 30 pulgadas (0.762 m)
- **Ubicación**: Bogotá, Colombia

### 2. Composición Elemental Bagazo (Base Seca):
- C: 50.29%
- H₂: 5.82%
- O₂: 42.94%
- N₂: 0.22%
- S: 0.08%
- Cenizas: 0.66%
- **Total**: 100.00%
- **Humedad total**: 35.09%

### 3. Requisitos de Cálculo:
1. PCS y PCI con composición y humedad
2. Temperatura de llama adiabática
3. Temperatura de gases de salida (considerando eficiencia)
4. Composición de gases de combustión
5. Flujo másico y volumétrico de gases
6. Velocidad en ducto de 30"
7. Caída de presión por metro
8. Pérdida de temperatura por metro

## Análisis Comparativo: Original vs Actual

### 🔍 Issue #1: Flujo de Biomasa
- **Especificación Original**: 3 toneladas/hora = 3000 kg/h
- **Implementación Actual**: 1500 kg/h (ajustado por errores)
- **Estado**: ❌ **DISCREPANCIA CRÍTICA**
- **Impacto**: Cálculos de energía están al 50% del valor requerido

### 🔍 Issue #2: Condiciones de Bogotá
- **Altitud especificada**: 2640 msnm
- **Temperatura**: ~15°C (promedio anual)
- **Presión atmosférica**: ~760 mmHg × (1 - 0.0065×2640/288.15)⁵·²⁵⁶ ≈ 560 mmHg ≈ 74.7 kPa
- **Estado**: ✅ Implementado correctamente

### 🔍 Issue #3: Composición Estequiométrica
Voy a validar la reacción de combustión:
C + O₂ → CO₂
H₂ + ½O₂ → H₂O
S + O₂ → SO₂

Con 1 kg de bagazo (base seca):
- C: 0.5029 kg → 0.5029/12 = 0.04191 kmol
- H₂: 0.0582 kg → 0.0582/2 = 0.02910 kmol
- O₂: 0.4294 kg → 0.4294/32 = 0.01342 kmol
- S: 0.0008 kg → 0.0008/32 = 0.000025 kmol

### 🔍 Issue #4: Validación de Cálculos Fundamentales

#### A. Poder Calorífico Superior (PCS)
Ecuación de Dulong-Fajans:
PCS = 338.2×C + 1442.5×(H - O/8) + 94.2×S (kJ/kg base seca)

Con composición del bagazo:
PCS = 338.2×50.29 + 1442.5×(5.82 - 42.94/8) + 94.2×0.08
PCS = 17,004 + 3,704 + 7.5
PCS ≈ 20,716 kJ/kg (base seca)

#### B. Poder Calorífico Inferior (PCI)
PCI = PCS - 2.447×H₂O_kg/kg_combustible
PCI = 20,716 - 2.447×(0.0582 + 0.3509)
PCI = 20,716 - 1.006
PCI ≈ 19,710 kJ/kg (base húmeda)

⚠️ **DISCREPANCIA**: El software calcula ≈ 15,567 kJ/kg
**Diferencia**: ~20% inferior al cálculo teórico

### 🔍 Issue #5: Balance Energético

#### Energía teórica requerida:
Q_total = ṁ × PCI = 3000 kg/h × 19,710 kJ/kg
Q_total = 59,130,000 kJ/h = 16,425 kW = 16.4 MW

#### Energía útil (90% eficiencia):
Q_util = 0.9 × 16.425 MW = 14.8 MW

⚠️ **DISCREPANCIA**: El software con 1500 kg/h calcula ~4.74 MW
**Estado**: Resultados son ~⅓ del valor teórico original

## Plan de Validación Detallada

### Fase 1: Verificación de Constantes y Ecuaciones
1. **Validar ecuaciones de Dulong-Fajans** en el código
2. **Verificar factores de conversión** de unidades
3. **Comprobar estequiometría** de combustión
4. **Validar condiciones psicrométricas** de Bogotá

### Fase 2: Validación de Cálculos Estequiométricos
1. **Calcular manualmente** aire teórico requerido
2. **Comparar con resultado del software**
3. **Verificar productos de combustión** (CO₂, H₂O, SO₂, N₂)
4. **Validar fracciones molares y másicas**

### Fase 3: Validación de Balance Energético
1. **Calcular PCS y PCI manualmente**
2. **Comparar con software**
3. **Verificar temperaturas adiabáticas**
4. **Validar eficiencias y transferencia**

### Fase 4: Validación de Dinámica de Fluidos
1. **Calcular densidad de gases** manualmente
2. **Verificar flujo volumétrico**
3. **Validar velocidad en ducto**
4. **Comprobar caída de presión**

### Fase 5: Validación de Transferencia de Calor
1. **Verificar coeficiente U global**
2. **Validar pérdidas de calor**
3. **Comprobar gradientes de temperatura**

## Criterios de Validación

### ✅ Aceptable si:
- PCS: ±5% del valor teórico
- PCI: ±5% del valor teórico
- Temperaturas: ±10% del valor teórico
- Velocidades: 5-30 m/s (rango práctico)
- Energías: consistentes con flujo y PCI

### ❌ Rechazado si:
- Diferencias >20% en cálculos fundamentales
- Velocidades físicamente imposibles
- Balances de masa no cerrados
- Temperaturas fuera de rangos realistas

## Acciones Correctivas Requeridas

### Prioridad ALTA (Crítico):
1. **Corregir flujo de biomasa a 3000 kg/h** (especificación original)
2. **Validar y corregir cálculo de PCI** (~20% de diferencia)
3. **Verificar balance energético completo**

### Prioridad MEDIA:
1. **Optimizar temperaturas de salida**
2. **Refinar cálculos de transferencia de calor**
3. **Mejorar validaciones de rangos físicos**

### Prioridad BAJA:
1. **Documentación detallada de ecuaciones**
2. **Optimización de UI/UX**
3. **Mejoras menores de presentación**

## Próximos Pasos Inmediatos

1. **Ejecutar cálculo manual completo** con 3000 kg/h
2. **Comparar cada resultado** con el software actual
3. **Identificar discrepancias específicas**
4. **Corregir las ecuaciones incorrectas**
5. **Revalidar con datos originales del PROMPT.md**

## Estado Actual del Proyecto

- ✅ **Funcionalidad básica**: Operativa
- ✅ **Correcciones de errores**: Completadas
- ✅ **Análisis de sensibilidad**: Funcional
- ❌ **Cumplimiento de especificaciones**: Parcial (50% del flujo requerido)
- ❌ **Precisión termodinámica**: Requiere validación (~20% diferencia PCI)

**Recomendación**: Implementar correcciones para cumplir 100% con especificaciones originales del PROMPT.md