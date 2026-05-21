from typing import Dict, List

from pydantic import BaseModel


class CombustionResults(BaseModel):
    """Modelo para resultados consolidados de combustión."""

    # Propiedades del combustible
    pcs: float
    pci_calculated: float
    composition_wet_base: Dict[str, float]

    # Propiedades del aire
    air_density: float
    absolute_humidity: float
    air_enthalpy: float

    # Estequiometría
    theoretical_air: float
    real_air: float
    excess_air_percentage: float

    # Productos de combustión (kg/kg combustible)
    co2: float
    h2o: float
    so2: float
    o2_excess: float
    n2: float
    co: float = 0.0
    nox: float = 0.0
    so3: float = 0.0
    total_gas_mass: float

    # Datos para visualización
    air_flow_rate: float = 0.0
    air_flow_m3_h: float = 0.0
    air_composition: Dict[str, float] = {}
    gas_flow_m3_h: float = 0.0
    gas_flow_kg_h: float = 0.0

    # Fracciones volumétricas (%)
    co2_fraction_vol: float
    h2o_fraction_vol: float
    so2_fraction_vol: float
    o2_fraction_vol: float
    n2_fraction_vol: float
    co_fraction_vol: float = 0.0
    nox_fraction_vol: float = 0.0
    so3_fraction_vol: float = 0.0

    # Balance de energía
    total_energy_released: float
    useful_energy: float
    adiabatic_flame_temp: float
    furnace_exit_temp: float
    outlet_gas_temp: float
    duct_losses: float
    real_efficiency: float

    # Dinámica de fluidos
    gas_density: float
    volumetric_flow: float
    duct_area: float
    gas_velocity: float
    reynolds_number: float
    friction_factor: float
    pressure_drop: float
    pressure_drop_mmhg: float = 0.0
    thermal_resistance: float
    heat_transfer_coefficient: float
    heat_loss_per_meter: float
    external_wall_temp: float
    refractory_gradient: float
    insulation_efficiency: float = 0.0

    # Emisiones y contaminantes
    particulate_matter: float = 0.0
    CO2_emission: float = 0.0
    co2_emission_factor: float = 0.0
    co2_concentration_dry: float = 0.0
    volumetric_heating_value: float = 0.0
    SO2_emission: float = 0.0
    SOx_mass: float = 0.0
    SOx_emission: float = 0.0
    SO2_emission_mg_Nm3: float = 0.0
    NOx_emission_mg_Nm3: float = 0.0
    CO_emission_mg_Nm3: float = 0.0

    # Flujos
    flow_rate_kg_s: float
    mass_flow_gases: float


class SensibilityResults(BaseModel):
    """Modelo para resultados de análisis de sensibilidad."""

    parameter_name: str
    parameter_values: List[float]
    temperatures: List[float]
    velocities: List[float]
    pressure_drops: List[float]
    efficiencies: List[float]


class ConstantsResponse(BaseModel):
    """Modelo para constantes y valores por defecto."""

    bogot_conditions: dict
    physical_constants: dict
    typical_values: dict
