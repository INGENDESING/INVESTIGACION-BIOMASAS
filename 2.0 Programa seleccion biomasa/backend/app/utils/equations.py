"""
Biblioteca de ecuaciones para cálculos termodinámicos de combustión
"""

import math
from .constants import *
from .nasa_polynomials import *


def pressure_altitude(altitude_meters: float) -> float:
    """
    Calcular presión atmosférica basada en altitud
    Ecuación barométrica estándar
    """
    P0 = 101.325  # kPa (nivel del mar)
    L = 0.0065  # K/m (tasa de lapse)
    T0 = 288.15  # K (temperatura estándar)
    g = 9.81  # m/s²
    M = 0.02896  # kg/mol (masa molar aire)
    R = 8.314  # J/(mol·K)

    if altitude_meters < 11000:  # Troposfera
        exponent = -(g * M) / (R * L)
        temp_ratio = 1 - (L * altitude_meters) / T0
        P = P0 * math.pow(temp_ratio, exponent)
        return P
    else:
        # Simplificación para altitudes mayores
        return P0 * math.exp(-altitude_meters / 8500)


def saturated_vapor_pressure(temp_celsius: float) -> float:
    """
    Calcular presión de vapor saturado usando fórmula exponencial (Tetens/Magnus modificado)
    P_ws = 0.61078 * exp(17.27*T / (T+237.3))
    Retorna presión en kPa (según documento) -> Convertimos a mmHg para compatibilidad interna si es necesario,
    pero el documento usa kPa.
    NOTA: El código original retornaba mmHg. Ajustaremos para retornar mmHg para no romper otras funciones,
    o actualizaremos las dependencias.
    El documento dice: P_ws(T) approx 0.61078 * exp(...) [kPa]
    """
    # Fórmula del documento (resultado en kPa)
    P_kPa = 0.61078 * math.exp((17.27 * temp_celsius) / (temp_celsius + 237.3))
    
    # Convertir a mmHg para mantener compatibilidad con el resto del sistema actual
    # 1 kPa = 7.50062 mmHg
    P_mmHg = P_kPa * 7.50062
    return P_mmHg


def absolute_humidity(relative_humidity: float, dry_bulb_temp: float,
                     atmospheric_pressure: float) -> float:
    """
    Calcular humedad absoluta del aire
    Retorna kg agua / kg aire seco
    W = 0.62198 * P_w / (P - P_w)
    """
    # Presión de vapor saturado (mmHg)
    P_sat_mmHg = saturated_vapor_pressure(dry_bulb_temp)

    # Presión parcial de vapor (mmHg)
    P_v_mmHg = (relative_humidity / 100) * P_sat_mmHg

    # Presión atmosférica viene en kPa, convertir a mmHg para la fórmula o viceversa
    # Vamos a trabajar todo en kPa para seguir el documento
    P_v_kPa = P_v_mmHg / 7.50062
    P_atm_kPa = atmospheric_pressure # Asumimos entrada en kPa

    # Fórmula del documento
    # W = 0.62198 * P_w / (P - P_w)
    if (P_atm_kPa - P_v_kPa) <= 0:
        return 0.0 # Evitar división por cero o negativos extremos

    w = 0.62198 * P_v_kPa / (P_atm_kPa - P_v_kPa)
    return w


def moist_air_enthalpy(dry_bulb_temp: float, humidity_ratio: float) -> float:
    """
    Calcular entalpía del aire húmedo
    h = ha + W * hg
    h ~ 1.006*T + W*(2501 + 1.86*T)  (kJ/kg aire seco)
    T en °C
    """
    # Cp aire seco ~ 1.006 kJ/kg·K
    # Calor latente vapor ~ 2501 kJ/kg a 0°C
    # Cp vapor ~ 1.86 kJ/kg·K
    
    h = 1.006 * dry_bulb_temp + humidity_ratio * (2501 + 1.86 * dry_bulb_temp)
    return h


def dulong_heating_value(carbon: float, hydrogen: float, oxygen: float,
                        sulfur: float, ash: float, moisture: float = 0) -> dict:
    """
    Calcular PCS y PCI usando correlación de Dulong (Coeficientes actualizados)
    PCS_seca = 338.3*C + 1443*(H - O/8) + 94.2*S
    """
    # Ajustar a 100% base seca
    total = carbon + hydrogen + oxygen + sulfur + ash
    if abs(total - 100) > 0.01: # Tolerancia pequeña
        carbon = carbon * 100 / total
        hydrogen = hydrogen * 100 / total
        oxygen = oxygen * 100 / total
        sulfur = sulfur * 100 / total
        ash = ash * 100 / total

    # Poder Calorífico Superior (kJ/kg base seca) - Coeficientes del documento
    PCS_dry = 338.3 * carbon + 1443 * (hydrogen - oxygen/8) + 94.2 * sulfur

    # Poder Calorífico Inferior (kJ/kg base húmeda)
    # PCI_húmedo = PCS_seca(1-M) - 2443[M + 9H(1-M)]
    # Nota: En la fórmula del documento H es fracción másica (no %), pero aquí entran %
    # Ajustamos: H_frac = hydrogen / 100
    
    M = moisture / 100
    H_frac = hydrogen / 100
    
    # Ecuación 150 del documento:
    # PCI_h = PCS_s * (1-M) - 2.443 * [M + 9*H_frac*(1-M)] * 1000 (para kJ/kg si 2.443 es MJ/kg?)
    # El documento dice: 2,443 [M + ...] -> Parece ser MJ/kg o kJ/g. 
    # Revisando ecuación 150: "2,443[...]" y resultado en kJ/kg. 
    # Si M y H son adimensionales, el término entre corchetes es adimensional.
    # 2.443 debe ser MJ/kg, por tanto 2443 kJ/kg.
    
    term2 = 2443 * (M + 9 * H_frac * (1 - M))
    
    PCI_wet = PCS_dry * (1 - M) - term2

    # Calcular agua de combustión para referencia (% peso en gases húmedos aprox o respecto al combustible)
    # Water from combustion = 9 * H * (1-M) + M
    water_total_frac = 9 * H_frac * (1 - M) + M

    return {
        'PCS': PCS_dry,
        'PCI': PCI_wet,
        'water_from_combustion': water_total_frac * 100
    }


def theoretical_air_fuel_ratio(carbon: float, hydrogen: float,
                               oxygen: float, sulfur: float) -> float:
    """
    Calcular relación teórica aire/combustible
    Retorna kg aire / kg combustible
    """
    # Oxígeno estequiométrico requerido (kg O₂/kg combustible)
    # C + O2 -> CO2 (12 + 32 -> 44) => 32/12 = 2.667
    # H2 + 0.5 O2 -> H2O (2 + 16 -> 18) => 16/2 = 8
    # S + O2 -> SO2 (32 + 32 -> 64) => 32/32 = 1
    # O (ya presente en combustible) => -1
    
    O2_required = (2.667 * carbon + 8 * hydrogen +
                   1.0 * sulfur - 1.0 * oxygen) / 100

    # Aire teórico (considerando 23.2% O₂ en masa)
    air_theoretical = O2_required / 0.232

    return air_theoretical


def combustion_products(carbon: float, hydrogen: float, oxygen: float, sulfur: float,
                       moisture: float, ash: float,
                       excess_air_percent: float) -> dict:
    """
    Calcular productos de combustión en kg/kg combustible
    """
    # Base seca a base húmeda
    moisture_factor = (100 - moisture) / 100

    # Productos estequiométricos
    CO2 = 3.67 * carbon * moisture_factor / 100  # 44/12 = 3.67
    H2O_from_combustion = 9 * hydrogen * moisture_factor / 100
    H2O_from_fuel = moisture / 100
    H2O_total = H2O_from_combustion + H2O_from_fuel
    SO2 = 2 * sulfur * moisture_factor / 100  # 64/32 = 2

    # Aire y nitrógeno
    air_theoretical = theoretical_air_fuel_ratio(
        carbon * moisture_factor,
        hydrogen * moisture_factor,
        oxygen * moisture_factor,
        sulfur * moisture_factor
    )

    air_real = air_theoretical * (1 + excess_air_percent / 100)

    O2_excess = 0.232 * air_theoretical * (excess_air_percent / 100)
    N2_from_air = 0.768 * air_real

    # Cenizas
    ash_mass = ash * moisture_factor / 100

    return {
        'CO2': CO2,
        'H2O': H2O_total,
        'SO2': SO2,
        'O2': O2_excess,
        'N2': N2_from_air,
        'ash': ash_mass,
        'air_real': air_real,
        'total_gases': CO2 + H2O_total + SO2 + O2_excess + N2_from_air
    }


def gas_density(temperature_k: float, pressure_pa: float,
                composition: dict) -> float:
    """
    Calcular densidad de mezcla de gases usando ley de gases ideales
    Retorna kg/m³
    """
    # Calcular masa molar promedio
    total_moles = 0
    total_mass = 0

    for gas, mass_kg in composition.items():
        if gas in GAS_PROPERTIES:
            moles = mass_kg / (GAS_PROPERTIES[gas]['molar_mass'] / 1000)
            total_moles += moles
            total_mass += mass_kg

    # Masa molar promedio
    avg_molar_mass = total_mass / total_moles if total_moles > 0 else 0

    # Densidad usando ley de gases ideales
    density = (pressure_pa * avg_molar_mass) / (R_UNIVERSAL * temperature_k)
    return density


def reynolds_number(velocity: float, diameter: float, density: float,
                   viscosity: float = 1.8e-5) -> float:
    """
    Calcular número de Reynolds
    Viscosidad dinámica del aire ~1.8e-5 Pa·s a 20°C
    """
    Re = (density * velocity * diameter) / viscosity
    return Re


def pressure_drop_per_length(friction_factor: float, density: float,
                           velocity: float, diameter: float) -> float:
    """
    Calcular caída de presión por unidad de longitud
    Ecuación de Darcy-Weisbach
    Retorna Pa/m
    """
    delta_P = friction_factor * (1 / diameter) * (density * velocity**2 / 2)
    return delta_P

def haaland_friction_factor(Re: float, diameter: float, roughness: float = 0.00015) -> float:
    """
    Calcular factor de fricción usando ecuación de Haaland (Explícita)
    1/sqrt(f) = -1.8 * log10((epsilon/D/3.7)^1.11 + 6.9/Re)
    """
    if Re < 2300:
        return 64 / Re
    
    rel_roughness = roughness / diameter
    term = (rel_roughness / 3.7)**1.11 + (6.9 / Re)
    
    inv_sqrt_f = -1.8 * math.log10(term)
    f = (1 / inv_sqrt_f)**2
    return f


def adiabatic_flame_temperature(fuel_properties: dict,
                              air_fuel_ratio: float) -> float:
    """
    Calcular temperatura adiabática de llama
    Simplificación - requiere iteración
    """
    # Temperatura inicial
    T_ad = 2000  # K (estimación inicial)
    T_ambient = 298  # K

    # Iteración simple (método de Newton-Raphson)
    for _ in range(20):
        # Calor liberado por combustión (simplificado)
        Q_comb = fuel_properties['PCI']  # kJ/kg

        # Cp promedio de productos (valor típico)
        Cp_products = 1.2  # kJ/(kg·K)

        # Balance de energía
        T_ad_new = T_ambient + Q_comb / (air_fuel_ratio * Cp_products)

        if abs(T_ad_new - T_ad) < 1:
            break
        T_ad = T_ad_new

    return T_ad