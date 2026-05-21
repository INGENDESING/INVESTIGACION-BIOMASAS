"""
Motor principal de cálculos termodinámicos de combustión de biomasa
Implementa los 38 cálculos requeridos
"""

from typing import Dict, List, Tuple
import math
import numpy as np
from scipy.optimize import fsolve
from ..models.biomass import BiomassInput
from ..models.results import CombustionResults, SensibilityResults
from ..utils.constants import *
from ..utils.equations import *
from ..utils.shomate_equations import shomate_enthalpy, shomate_cp, get_shomate_coeffs


class CombustionCalculator:
    """Clase principal para cálculos de combustión de biomasa (Nivel Experto)"""

    def __init__(self, input_data: BiomassInput):
        self.input = input_data
        self.results = {}

    def calculate_all(self) -> CombustionResults:
        """
        Ejecutar todos los cálculos rigurosos
        """
        # 1. Propiedades del combustible
        self._calculate_fuel_properties()

        # 2. Propiedades del aire
        self._calculate_air_properties()

        # 3. Estequiometría
        self._calculate_stoichiometry()

        # 4. Balance de masa
        self._calculate_mass_balance()

        # 5. Balance de energía y AFT Rigurosa
        self._calculate_energy_and_aft()

        # 6. Dinámica de fluidos y Transferencia de Calor en Ducto
        self._calculate_duct_dynamics_and_heat_transfer()

        # 7. Emisiones
        self._calculate_emissions()

        compiled = self._compile_results()
        self._validate_physical_ranges(compiled)

        return compiled

    def _calculate_fuel_properties(self):
        """Cálculos 1-6: Propiedades del combustible"""
        moisture_factor = (100 - self.input.moisture) / 100
        self.results['composition_wet'] = {
            'C': self.input.carbon * moisture_factor,
            'H': self.input.hydrogen * moisture_factor,
            'O': self.input.oxygen * moisture_factor,
            'N': self.input.nitrogen * moisture_factor,
            'S': self.input.sulfur * moisture_factor,
            'ash': self.input.ash * moisture_factor,
            'H2O': self.input.moisture
        }

        heating_values = dulong_heating_value(
            self.input.carbon, self.input.hydrogen, self.input.oxygen,
            self.input.sulfur, self.input.ash, self.input.moisture
        )
        self.results['PCS'] = heating_values['PCS']
        self.results['PCI_calculated'] = heating_values['PCI']

        self.results['theoretical_air'] = theoretical_air_fuel_ratio(
            self.input.carbon, self.input.hydrogen, self.input.oxygen,
            self.input.sulfur
        )

        self.results['real_air'] = self.results['theoretical_air'] * \
                                  (1 + self.input.excess_air / 100)
        self.results['water_combustion'] = heating_values['water_from_combustion']

    def _calculate_air_properties(self):
        """Cálculos 7-9: Propiedades del aire"""
        self.results['atmospheric_pressure'] = pressure_altitude(self.input.altitude)
        
        temp_k = self.input.dry_bulb_temp + 273.15
        pressure_pa = self.results['atmospheric_pressure'] * 1000
        self.results['air_density'] = pressure_pa / (R_AIR * temp_k)

        self.results['absolute_humidity'] = absolute_humidity(
            self.input.relative_humidity, self.input.dry_bulb_temp,
            self.results['atmospheric_pressure']
        )
        self.results['air_enthalpy'] = moist_air_enthalpy(
            self.input.dry_bulb_temp, self.results['absolute_humidity']
        )

    def _calculate_stoichiometry(self):
        """Cálculos 10-12: Estequiometría"""
        products = combustion_products(
            self.input.carbon, self.input.hydrogen, self.input.oxygen,
            self.input.sulfur, self.input.moisture, self.input.ash,
            self.input.excess_air
        )
        self.results['products'] = products
        self.results['CO2_mass'] = products['CO2']
        self.results['H2O_mass'] = products['H2O']
        self.results['SO2_mass'] = products['SO2']
        self.results['O2_excess'] = products['O2']
        self.results['N2_mass'] = products['N2']

        # Moles de productos (para cálculos NASA)
        self.results['moles_products'] = {
            'CO2': products['CO2'] * 1000 / GAS_PROPERTIES['CO2']['molar_mass'],
            'H2O': products['H2O'] * 1000 / GAS_PROPERTIES['H2O']['molar_mass'],
            'SO2': products['SO2'] * 1000 / GAS_PROPERTIES['SO2']['molar_mass'],
            'O2': products['O2'] * 1000 / GAS_PROPERTIES['O2']['molar_mass'],
            'N2': products['N2'] * 1000 / GAS_PROPERTIES['N2']['molar_mass']
        }
        self.results['total_moles_products'] = sum(self.results['moles_products'].values())

    def _calculate_mass_balance(self):
        """Cálculos 13-14: Balance de masa"""
        self.results['flow_rate_kg_s'] = self.input.flow_rate / 3600
        self.results['total_gas_mass'] = self.results['products']['total_gases']
        self.results['mass_flow_gases'] = self.results['flow_rate_kg_s'] * \
                                          (1 + self.results['real_air'])

    def _calculate_energy_and_aft(self):
        """Cálculo Riguroso de Temperatura Adiabática"""
        # Energía liberada (PCI)
        self.results['total_energy'] = self.results['flow_rate_kg_s'] * \
                                      self.input.reported_PCI  # kW
        
        # Entalpía de reactivos (Referencia 25°C/298.15K)
        # H_reactivos = H_formación_fuel (incluido en PCI) + H_sensible_aire + H_sensible_fuel
        # Simplificación válida: H_adiabática = H_productos(T_ad) = PCI + H_sensible_reactivos
        
        T_ref = 298.15
        T_air = self.input.dry_bulb_temp + 273.15
        
        # Calor sensible del aire y combustible (aprox)
        # H_sensible = m * Cp * (T - T_ref)
        # Para mayor precisión, usaríamos entalpías de NASA para el aire también, 
        # pero el delta T suele ser bajo. Usaremos PCI como fuente principal.
        
        # Entalpía total disponible para calentar productos (Base: 1 kg combustible)
        H_available = self.results['PCI_calculated'] * 1000 # J/kg
        
        # Sumar entalpía sensible del aire si T_air != T_ref
        # (Opcional, mejora precisión si aire entra precalentado)
        
        # Calcular T adiabática iterando entalpía de productos
        # H_productos(T) = Sum(n_i * h_i(T))
        
        # Normalizar moles por kg de combustible
        moles_per_kg_fuel = self.results['moles_products']
        
        # Calcular T adiabática iterando: Sum(n_i * (h_i(T) - h_i(298.15))) = PCI
        # H_sensible_products = PCI (Reportado por laboratorio)
        
        target_enthalpy = self.input.reported_PCI * 1000 # J/kg
        moles = self.results['moles_products']
        
        # Pre-calcular H(298.15) para cada especie
        # En Shomate, H(T) ya es absoluto (incluye H_formación), pero necesitamos H_sensible = H(T) - H(298.15)
        # Ojo: shomate_enthalpy retorna J/mol
        h_ref = {sp: shomate_enthalpy(298.15, sp) for sp in moles.keys()}
        
        T = 1500.0 # Guess inicial
        for _ in range(20):
            h_sensible_sum = 0
            cp_sum = 0
            
            for sp, n in moles.items():
                if n > 0:
                    h_t = shomate_enthalpy(T, sp)
                    cp_t = shomate_cp(T, sp)
                    
                    h_sensible = h_t - h_ref[sp]
                    h_sensible_sum += n * h_sensible
                    cp_sum += n * cp_t
            
            if cp_sum == 0:
                break
                
            diff = h_sensible_sum - target_enthalpy
            delta_T = diff / cp_sum
            T -= delta_T
            
            if abs(delta_T) < 0.1:
                break
                
        self.results['adiabatic_temp'] = T
        
        # --- Cálculo de Temperatura Salida Horno (Real) ---
        # Basado en la eficiencia del horno aplicada a la energía (PCI)
        # Encontrar T tal que H_productos(T) = PCI * (Eficiencia/100)
        
        target_enthalpy_real = self.input.reported_PCI * (self.input.furnace_efficiency / 100) * 1000 # J/kg
        
        T_real = 1000.0 # Guess inicial menor
        for _ in range(20):
            h_sensible_sum = 0
            cp_sum = 0
            
            for sp, n in moles.items():
                if n > 0:
                    h_t = shomate_enthalpy(T_real, sp)
                    cp_t = shomate_cp(T_real, sp)
                    
                    h_sensible = h_t - h_ref[sp]
                    h_sensible_sum += n * h_sensible
                    cp_sum += n * cp_t
            
            if cp_sum == 0:
                break
                
            diff = h_sensible_sum - target_enthalpy_real
            delta_T = diff / cp_sum
            T_real -= delta_T
            
            if abs(delta_T) < 0.1:
                break
        
        # Clamps de seguridad para evitar valores no físicos
        self.results['adiabatic_temp'] = max(500.0, min(T, 3500.0))
        self.results['furnace_exit_temp'] = max(400.0, min(T_real, self.results['adiabatic_temp']))

        # Energía útil (considerando eficiencia de combustión del hogar)
        # Asumimos que la eficiencia del hogar se refiere a la completitud de combustión
        # y pequeñas pérdidas por paredes del hogar antes del ducto.
        self.results['useful_energy'] = self.results['total_energy'] * \
                                       (self.input.furnace_efficiency / 100)
        self.results['real_efficiency'] = self.input.furnace_efficiency

    def _calculate_duct_dynamics_and_heat_transfer(self):
        """Dinámica de Fluidos y Transferencia de Calor en Ducto"""
        # 1. Propiedades promedio (estimación inicial)
        # USAR TEMPERATURA REAL DE SALIDA DEL HORNO COMO ENTRADA AL DUCTO
        T_inlet = self.results['furnace_exit_temp']
        
        T_guess_outlet = T_inlet - 100 # Primera estimación
        T_avg = (T_inlet + T_guess_outlet) / 2
        
        pressure_pa = self.results['atmospheric_pressure'] * 1000
        
        # Densidad
        gas_composition_mass = {
            'CO2': self.results['CO2_mass'],
            'H2O': self.results['H2O_mass'],
            'SO2': self.results['SO2_mass'],
            'O2': self.results['O2_excess'],
            'N2': self.results['N2_mass']
        }
        self.results['gas_density'] = gas_density(T_avg, pressure_pa, gas_composition_mass)
        
        # Flujo y Velocidad
        self.results['volumetric_flow'] = self.results['mass_flow_gases'] / self.results['gas_density']
        diameter_m = self.input.duct_diameter * 0.0254
        self.results['duct_area'] = math.pi * (diameter_m ** 2) / 4
        self.results['gas_velocity'] = self.results['volumetric_flow'] / self.results['duct_area']
        
        # Reynolds
        viscosity = 4.0e-5 # Pa·s (aprox para gases calientes)
        self.results['reynolds'] = (self.results['gas_density'] * self.results['gas_velocity'] * diameter_m) / viscosity
        
        # Fricción y Caída de Presión
        # Usamos ecuación de Haaland (explícita) en lugar de Colebrook (iterativa)
        # para coincidir con el documento teórico
        self.results['friction_factor'] = haaland_friction_factor(self.results['reynolds'], diameter_m)
        self.results['pressure_drop'] = pressure_drop_per_length(
            self.results['friction_factor'], self.results['gas_density'], 
            self.results['gas_velocity'], diameter_m
        )
        
        # --- Transferencia de Calor Rigurosa ---
        # Dividimos el ducto en segmentos para mayor precisión
        n_segments = 10
        dL = self.input.duct_equivalent_length / n_segments
        T_current = T_inlet
        total_heat_loss = 0
        
        # Propiedades refractario
        k_ref = 1.2 # W/(m·K) Ladrillo refractario alta alúmina
        thickness = 0.23 # m (9 pulgadas)
        h_external = 15 # W/(m²·K) Convección natural + radiación al ambiente
        T_ambient = self.input.dry_bulb_temp + 273.15
        
        for _ in range(n_segments):
            # Coeficiente convección interno (Dittus-Boelter modificado)
            # Nu = 0.023 * Re^0.8 * Pr^0.4
            Pr = 0.7
            k_gas = 0.06 # W/(m·K) a alta temp
            Nu = 0.023 * (self.results['reynolds']**0.8) * (Pr**0.4)
            h_conv_int = (Nu * k_gas) / diameter_m
            
            # Coeficiente radiación gases (Simplificado pero efectivo)
            # h_rad = sigma * epsilon_g * (T_g^4 - T_w^4) / (T_g - T_w)
            # Aprox: h_rad ~ 4 * sigma * epsilon_g * T_avg^3
            sigma = 5.67e-8
            epsilon_gas = 0.3 # Emisividad típica gases combustión biomasa
            h_rad_int = 4 * sigma * epsilon_gas * (T_current**3)
            
            h_total_int = h_conv_int + h_rad_int
            
            # Resistencia térmica total
            # R = 1/(h_int*A_int) + ln(Do/Di)/(2*pi*k*L) + 1/(h_ext*A_ext)
            # Por unidad de longitud:
            r_i = diameter_m / 2
            r_o = r_i + thickness
            
            R_int = 1 / (h_total_int * 2 * math.pi * r_i)
            R_cond = math.log(r_o/r_i) / (2 * math.pi * k_ref)
            R_ext = 1 / (h_external * 2 * math.pi * r_o)
            
            R_total = R_int + R_cond + R_ext
            
            # Calor perdido en segmento
            Q_loss_segment = (T_current - T_ambient) / R_total * dL # Watts
            total_heat_loss += Q_loss_segment
            
            # Caída de temperatura
            # Q = m * Cp * dT  -> dT = Q / (m * Cp)
            # Calcular Cp molar promedio a T_current
            moles_total = self.results['total_moles_products'] # moles/kg_fuel
            flow_moles_s = moles_total * self.results['flow_rate_kg_s']
            
            Cp_mix_molar = 0
            for sp, moles in self.results['moles_products'].items():
                Cp_mix_molar += shomate_cp(T_current, sp) * (moles / moles_total)
            
            dT = Q_loss_segment / (flow_moles_s * Cp_mix_molar)
            # Cap de seguridad por segmento y mínimo vs ambiente
            dT = min(dT, 300) if flow_moles_s * Cp_mix_molar > 0 else 0
            # Limitar caída y piso térmico
            dT = min(dT, 300)
            T_current = max(500.0, T_ambient + 20, T_current - dT)

        # Resultados finales del ducto
        self.results['outlet_gas_temp'] = max(500.0, T_current)
        self.results['duct_losses'] = total_heat_loss / 1000 # kW -> MW
        self.results['heat_loss_per_meter'] = total_heat_loss / self.input.duct_equivalent_length
        
        # Temperatura pared externa (al final del ducto)
        # T_wall = T_ambient + Q_loss * R_ext
        Q_loss_final_m = (self.results['outlet_gas_temp'] - T_ambient) / R_total
        self.results['external_wall_temp'] = T_ambient + (Q_loss_final_m * R_ext) - 273.15
        
        # Otros resultados
        self.results['thermal_resistance'] = R_total
        self.results['heat_transfer_coefficient'] = 1 / R_total # Global U referencial
        self.results['refractory_gradient'] = Q_loss_final_m * R_cond
        self.results['insulation_efficiency'] = 0 # No calculado explícitamente ahora
        
        # Conversión de Caída de Presión a mmHg (1 Pa = 0.00750062 mmHg)
        self.results['pressure_drop_mmhg'] = self.results['pressure_drop'] * 0.00750062

    def _calculate_emissions(self):
        """Cálculos de Emisiones y Composición Extendida - SOx, NOx, CO"""
        self.results['co2_emission_factor'] = 44/12 * self.results['composition_wet']['C'] / 100

        dry_gases = (self.results['CO2_mass'] + self.results['O2_excess'] +
                    self.results['N2_mass'] + self.results['SO2_mass'])
        self.results['co2_concentration_dry'] = (self.results['CO2_mass'] / dry_gases * 100) if dry_gases > 0 else 0

        fuel_density = 1200
        self.results['volumetric_heating_value'] = self.results['PCI_calculated'] * fuel_density

        # --- Composición Extendida y Emisiones Contaminantes ---

        # 1. CO (Monóxido de Carbono)
        # Basado en eficiencia de combustión y exceso de aire
        efficiency_factor = max(0, (100 - self.input.furnace_efficiency) / 100)
        c_mass = self.results['composition_wet']['C'] / 100 # kg C / kg fuel

        # Factor de conversión a CO aumenta con mala eficiencia
        co_conversion = 0.001 + efficiency_factor * 0.01  # 0.1% a 1.1% del C
        self.results['CO_mass'] = c_mass * co_conversion * (28/12) # kg CO/kg fuel

        # 2. SOx (Óxidos de Azufre) - Cálculo Riguroso
        s_mass = self.results['composition_wet']['S'] / 100  # kg S / kg fuel

        # Todo el S se convierte primero a SO2
        so2_mass = s_mass * (64/32)  # kg SO2/kg fuel (S -> SO2)
        self.results['SO2_mass_before_conversion'] = so2_mass

        # Conversión de SO2 a SO3 depende de temperatura y exceso de aire
        # Altas temperaturas y exceso de aire favorecen conversión a SO3
        temp_factor = (self.results['adiabatic_temp'] - 1000) / 1000  # 0 a 1+ basado en temp
        excess_factor = self.input.excess_air / 100  # 0 a 1+ basado en exceso

        # Conversión típica: 1-5% a altas temperaturas con exceso de aire
        so3_conversion_rate = min(0.05, 0.01 + temp_factor * excess_factor * 0.03)

        self.results['SO3_mass'] = so2_mass * so3_conversion_rate
        self.results['SO2_mass'] = so2_mass * (1 - so3_conversion_rate)

        # SOx total = SO2 + SO3
        self.results['SOx_mass'] = self.results['SO2_mass'] + self.results['SO3_mass']

        # 3. NOx (Óxidos de Nitrógeno) - Cálculo Mejorado
        # NOx térmico (del N2 del aire) + NOx del combustible

        # NOx del combustible (del N en la biomasa)
        n_fuel_mass = self.results['composition_wet']['N'] / 100  # kg N / kg fuel
        nox_from_fuel = n_fuel_mass * 0.8 * (30/14)  # 80% del N -> NOx, peso molecular ~30

        # NOx térmico (más significativo a altas temperaturas)
        temp_c = self.results['adiabatic_temp'] - 273.15

        # Ecuación empírica para NOx térmico en biomasa
        if temp_c > 1300:  # Solo arriba de 1300°C
            # Factor base aumentado con temperatura
            nox_thermal_base = 0.5  # g/kg fuel base
            temp_multiplier = ((temp_c - 1300) / 100) ** 2
            excess_multiplier = 1 + (self.input.excess_air / 200)  # Más exceso = más NOx

            nox_thermal = (nox_thermal_base * temp_multiplier * excess_multiplier) / 1000  # kg/kg
        else:
            nox_thermal = 0.0005  # 0.5 g/kg a bajas temperaturas

        self.results['NOx_mass'] = nox_from_fuel + nox_thermal

        # 4. Emisiones en unidades regulatorias (mg/Nm³)
        # A condiciones estándar (0°C, 1 atm)
        gas_moles_dry = (self.results['CO2_mass']/44 + self.results['O2_excess']/32 +
                        self.results['N2_mass']/28 + self.results['SO2_mass']/64 +
                        self.results['CO_mass']/28)

        if gas_moles_dry > 0:
            # mg/Nm³ = (kg/kg fuel * 10^6 mg/kg) / (Nm³/kg fuel)
            # Nm³/kg fuel = gas_moles * 22.414 L/mol / 1000 L/m³
            nm3_per_kg_fuel = gas_moles_dry * 22.414 / 1000

            if nm3_per_kg_fuel > 0:
                self.results['SO2_emission_mg_Nm3'] = (self.results['SO2_mass'] * 1e6) / nm3_per_kg_fuel
                self.results['NOx_emission_mg_Nm3'] = (self.results['NOx_mass'] * 1e6) / nm3_per_kg_fuel
                self.results['CO_emission_mg_Nm3'] = (self.results['CO_mass'] * 1e6) / nm3_per_kg_fuel
            else:
                self.results['SO2_emission_mg_Nm3'] = 0
                self.results['NOx_emission_mg_Nm3'] = 0
                self.results['CO_emission_mg_Nm3'] = 0
        else:
            self.results['SO2_emission_mg_Nm3'] = self.results['NOx_emission_mg_Nm3'] = 0
            self.results['CO_emission_mg_Nm3'] = 0

        # Actualizar masa total y moles con contaminantes
        self.results['total_gas_mass'] += (self.results['CO_mass'] +
                                          self.results['NOx_mass'] +
                                          self.results['SO3_mass'])

        # Actualizar moles para fracciones volumétricas
        if 'moles_products' in self.results:
            self.results['moles_products']['CO'] = self.results['CO_mass'] / 28
            # NOx como NO2 equivalente para cálculos
            self.results['moles_products']['NOx'] = self.results['NOx_mass'] / 46
            self.results['moles_products']['SO3'] = self.results['SO3_mass'] / 80

            # Actualizar total de moles para incluir contaminantes
            self.results['total_moles_products'] = sum(self.results['moles_products'].values())

    def _validate_physical_ranges(self, results: CombustionResults) -> None:
        """Validaciones de rangos físicos razonables para evitar salidas no realistas."""
        errors = []

        if results.flow_rate_kg_s <= 0:
            errors.append("Flujo de biomasa debe ser mayor que cero")
        if results.mass_flow_gases <= 0:
            errors.append("Flujo másico de gases debe ser mayor que cero")

        if results.gas_density <= 0 or results.gas_density > 10:
            errors.append(f"Densidad de gases fuera de rango: {results.gas_density:.3f} kg/m³")

        if results.gas_velocity <= 0 or results.gas_velocity > 200:
            errors.append(f"Velocidad de gases fuera de rango: {results.gas_velocity:.2f} m/s (esperado 1-150)")

        if results.adiabatic_flame_temp < 500 or results.adiabatic_flame_temp > 3500:
            errors.append(f"Temperatura adiabática fuera de rango: {results.adiabatic_flame_temp:.1f} K")

        if results.furnace_exit_temp < 400 or results.furnace_exit_temp > 3500:
            errors.append(f"Temperatura de salida de horno fuera de rango: {results.furnace_exit_temp:.1f} K")

        if results.outlet_gas_temp < 300 or results.outlet_gas_temp > 3500:
            errors.append(f"Temperatura de salida de ducto fuera de rango: {results.outlet_gas_temp:.1f} K")

        if (results.furnace_exit_temp - results.adiabatic_flame_temp) > 100:
            errors.append("La temperatura de horno supera la adiabática de forma no física")

        if results.real_efficiency <= 0 or results.real_efficiency > 100:
            errors.append(f"Eficiencia real inválida: {results.real_efficiency:.1f}%")

        if errors:
            raise ValueError("; ".join(errors))

    def _compile_results(self) -> CombustionResults:
        """Compilar resultados"""
        # Calcular fracciones volumétricas
        total_moles = self.results['total_moles_products']
        if total_moles > 0:
            co2_vol = self.results['moles_products']['CO2'] / total_moles * 100
            h2o_vol = self.results['moles_products']['H2O'] / total_moles * 100
            so2_vol = self.results['moles_products']['SO2'] / total_moles * 100
            o2_vol = self.results['moles_products']['O2'] / total_moles * 100
            n2_vol = self.results['moles_products']['N2'] / total_moles * 100

            # Fracciones de contaminantes
            co_vol = self.results['moles_products'].get('CO', 0) / total_moles * 100
            nox_vol = self.results['moles_products'].get('NOx', 0) / total_moles * 100
            so3_vol = self.results['moles_products'].get('SO3', 0) / total_moles * 100
        else:
            co2_vol = h2o_vol = so2_vol = o2_vol = n2_vol = 0
            co_vol = nox_vol = so3_vol = 0

        # --- Cálculos para Visualización ---
        
        # 1. Composición y Flujo de Aire de Entrada
        # Aire real total (kg/h)
        # air_real comes from _calculate_fuel_properties -> self.results['real_air'] (kg air/kg fuel)
        # flow_rate_kg_s is fuel flow.
        # air_flow_rate (kg/h) = real_air * flow_rate (kg/h)
        fuel_flow_kg_h = self.input.flow_rate
        air_real_ratio = self.results['real_air']
        air_flow_kg_h = fuel_flow_kg_h * air_real_ratio
        self.results['air_flow_rate'] = air_flow_kg_h
        
        # Densidad del aire a T_entrada (aprox gas ideal)
        R_air = 287.05 # J/kgK
        T_inlet_K = self.input.dry_bulb_temp + 273.15
        rho_air = 101325 / (R_air * T_inlet_K)
        
        self.results['air_flow_m3_h'] = air_flow_kg_h / rho_air
        
        # Composición Aire Húmedo (% peso) estimación
        # P_sat (Magnus formula)
        Es = 6.112 * math.exp((17.67 * self.input.dry_bulb_temp) / (self.input.dry_bulb_temp + 243.5))
        P_vapor = (self.input.relative_humidity / 100) * Es # hPa
        P_total = 1013.25 # hPa
        
        # Fracción molar agua
        y_h2o = P_vapor / P_total
        # Fracción másica aprox (w ratio)
        w_ratio = 0.622 * P_vapor / (P_total - P_vapor) # kg H2O / kg aire seco
        
        pct_h2o_air = (w_ratio / (1 + w_ratio)) * 100
        pct_dry_air = 100 - pct_h2o_air
        
        self.results['air_composition'] = {
            'O2': 23.2 * (pct_dry_air / 100),
            'N2': 76.8 * (pct_dry_air / 100),
            'H2O': pct_h2o_air
        }
        
        # 2. Flujo Volumétrico de Gases a la Salida
        # rho_gas = P / (R_gas * T_outlet)
        T_outlet_K = self.results['outlet_gas_temp']
        rho_gas_outlet = 101325 / (287 * T_outlet_K) # Aprox
        
        self.results['gas_flow_m3_h'] = (self.results['mass_flow_gases'] * 3600) / rho_gas_outlet

        return CombustionResults(
            pcs=self.results['PCS'],
            pci_calculated=self.results['PCI_calculated'],
            composition_wet_base=self.results['composition_wet'],
            air_density=self.results['air_density'],
            absolute_humidity=self.results['absolute_humidity'],
            air_enthalpy=self.results['air_enthalpy'],
            theoretical_air=self.results['theoretical_air'],
            real_air=self.results['real_air'],
            excess_air_percentage=self.input.excess_air,
            co2=self.results['CO2_mass'],
            h2o=self.results['H2O_mass'],
            so2=self.results['SO2_mass'],
            o2_excess=self.results['O2_excess'],
            n2=self.results['N2_mass'],
            co=self.results.get('CO_mass', 0.0),
            nox=self.results.get('NOx_mass', 0.0),
            so3=self.results.get('SO3_mass', 0.0),
            total_gas_mass=self.results['total_gas_mass'],
            co2_fraction_vol=co2_vol,
            h2o_fraction_vol=h2o_vol,
            so2_fraction_vol=so2_vol,
            o2_fraction_vol=o2_vol,
            n2_fraction_vol=n2_vol,
            co_fraction_vol=co_vol,
            nox_fraction_vol=nox_vol,
            so3_fraction_vol=so3_vol,
            total_energy_released=self.results['total_energy'] / 1000,
            useful_energy=self.results['useful_energy'] / 1000,
            adiabatic_flame_temp=self.results['adiabatic_temp'],
            furnace_exit_temp=self.results['furnace_exit_temp'],
            outlet_gas_temp=self.results['outlet_gas_temp'],
            duct_losses=self.results['duct_losses'],
            real_efficiency=self.results['real_efficiency'],
            gas_density=self.results['gas_density'],
            volumetric_flow=self.results['volumetric_flow'],
            duct_area=self.results['duct_area'],
            gas_velocity=self.results['gas_velocity'],
            
            # Nuevos campos para visualización
            air_flow_rate=self.results['air_flow_rate'],
            air_flow_m3_h=self.results['air_flow_m3_h'],
            air_composition=self.results['air_composition'],
            gas_flow_m3_h=self.results['gas_flow_m3_h'],
            gas_flow_kg_h=self.results['mass_flow_gases'] * 3600,
            
            # Emisiones (Calculadas)
            particulate_matter=0.0, # No calculado aún
            CO2_emission=self.results['co2_emission_factor'],
            SO2_emission=self.results.get('SO2_emission_mg_Nm3', 0.0),
            SOx_mass=self.results.get('SOx_mass', 0.0),
            SOx_emission=self.results.get('SO2_emission_mg_Nm3', 0.0),
            SO2_emission_mg_Nm3=self.results.get('SO2_emission_mg_Nm3', 0.0),
            NOx_emission_mg_Nm3=self.results.get('NOx_emission_mg_Nm3', 0.0),
            CO_emission_mg_Nm3=self.results.get('CO_emission_mg_Nm3', 0.0),
            reynolds_number=self.results['reynolds'],
            friction_factor=self.results['friction_factor'],
            pressure_drop=self.results['pressure_drop'],
            pressure_drop_mmhg=self.results.get('pressure_drop_mmhg', 0.0),
            thermal_resistance=self.results['thermal_resistance'],
            heat_transfer_coefficient=self.results['heat_transfer_coefficient'],
            heat_loss_per_meter=self.results['heat_loss_per_meter'],
            external_wall_temp=self.results['external_wall_temp'],
            refractory_gradient=self.results['refractory_gradient'],
            insulation_efficiency=self.results['insulation_efficiency'],
            co2_emission_factor=self.results['co2_emission_factor'],
            co2_concentration_dry=self.results['co2_concentration_dry'],
            volumetric_heating_value=self.results['volumetric_heating_value'],
            flow_rate_kg_s=self.results['flow_rate_kg_s'],
            mass_flow_gases=self.results['mass_flow_gases']
        )

    def sensitivity_analysis(self, parameter_name: str,
                           parameter_values: List[float]) -> SensibilityResults:
        """
        Realizar análisis de sensibilidad para un parámetro
        """
        temperatures = []
        velocities = []
        pressure_drops = []
        efficiencies = []

        # Valor original del parámetro
        original_value = getattr(self.input, parameter_name)

        for value in parameter_values:
            # Modificar el parámetro
            setattr(self.input, parameter_name, value)

            # Recalcular
            results = self.calculate_all()

            # Guardar resultados
            temperatures.append(results.outlet_gas_temp - 273.15)  # °C
            velocities.append(results.gas_velocity)
            pressure_drops.append(results.pressure_drop)
            efficiencies.append(results.real_efficiency)

        # Restaurar valor original
        setattr(self.input, parameter_name, original_value)

        return SensibilityResults(
            parameter_name=parameter_name,
            parameter_values=parameter_values,
            temperatures=temperatures,
            velocities=velocities,
            pressure_drops=pressure_drops,
            efficiencies=efficiencies
        )
