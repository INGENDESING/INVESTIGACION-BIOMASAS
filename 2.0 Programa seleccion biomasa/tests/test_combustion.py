"""
Tests para validar los cálculos de combustión.
"""

import os
import sys

import pytest

# Agregar el path del backend al sys.path
sys.path.append(os.path.join(os.path.dirname(__file__), "..", "backend"))

from app.models.biomass import BiomassInput
from app.services.combustion import CombustionCalculator


class TestCombustionCalculator:
    """Suite de tests para el calculador de combustión."""

    def test_basic_input_validation(self):
        input_data = BiomassInput(
            project_code="TEST-001",
            document_code="DOC-001",
            analyst="Test Analyst",
            carbon=50.29,
            hydrogen=5.82,
            oxygen=42.94,
            nitrogen=0.22,
            sulfur=0.08,
            ash=0.66,
            moisture=35.09,
        )
        assert input_data is not None

    def test_combustion_calculator_initialization(self):
        input_data = BiomassInput(
            project_code="TEST-001",
            document_code="DOC-001",
            analyst="Test Analyst",
            carbon=50.29,
            hydrogen=5.82,
            oxygen=42.94,
            nitrogen=0.22,
            sulfur=0.08,
            ash=0.66,
            moisture=35.09,
            flow_rate=3,
            reported_PCI=11367,
            furnace_efficiency=90,
            excess_air=30,
            duct_diameter=30,
        )

        calculator = CombustionCalculator(input_data)
        assert calculator is not None
        assert calculator.input == input_data

    def test_fuel_properties_calculation(self):
        input_data = BiomassInput(
            project_code="TEST-001",
            document_code="DOC-001",
            analyst="Test Analyst",
            carbon=50.29,
            hydrogen=5.82,
            oxygen=42.94,
            nitrogen=0.22,
            sulfur=0.08,
            ash=0.66,
            moisture=35.09,
        )

        calculator = CombustionCalculator(input_data)
        calculator._calculate_fuel_properties()

        assert "PCS" in calculator.results
        assert "PCI_calculated" in calculator.results
        assert calculator.results["PCS"] > 0
        assert calculator.results["PCI_calculated"] > 0
        assert calculator.results["PCS"] > calculator.results["PCI_calculated"]

    def test_stoichiometry_calculation(self):
        input_data = BiomassInput(
            project_code="TEST-001",
            document_code="DOC-001",
            analyst="Test Analyst",
            carbon=50.29,
            hydrogen=5.82,
            oxygen=42.94,
            nitrogen=0.22,
            sulfur=0.08,
            ash=0.66,
            moisture=35.09,
            excess_air=30,
        )

        calculator = CombustionCalculator(input_data)
        calculator._calculate_fuel_properties()
        calculator._calculate_stoichiometry()

        products = calculator.results["products"]
        assert products["CO2"] > 0
        assert products["H2O"] > 0
        assert products["SO2"] >= 0
        assert products["O2"] > 0
        assert products["N2"] > 0

    def test_energy_balance(self):
        input_data = BiomassInput(
            project_code="TEST-001",
            document_code="DOC-001",
            analyst="Test Analyst",
            carbon=50.29,
            hydrogen=5.82,
            oxygen=42.94,
            nitrogen=0.22,
            sulfur=0.08,
            ash=0.66,
            moisture=35.09,
            flow_rate=3,
            reported_PCI=11367,
            furnace_efficiency=90,
            excess_air=30,
        )

        calculator = CombustionCalculator(input_data)
        results = calculator.calculate_all()

        assert results.total_energy_released > 0
        assert results.useful_energy > 0
        assert results.useful_energy < results.total_energy_released
        assert abs(results.real_efficiency - 90) < 0.1

    def test_fluid_dynamics(self):
        input_data = BiomassInput(
            project_code="TEST-001",
            document_code="DOC-001",
            analyst="Test Analyst",
            carbon=50.29,
            hydrogen=5.82,
            oxygen=42.94,
            nitrogen=0.22,
            sulfur=0.08,
            ash=0.66,
            moisture=35.09,
            flow_rate=3,
            reported_PCI=11367,
            furnace_efficiency=90,
            excess_air=30,
            duct_diameter=30,
        )

        calculator = CombustionCalculator(input_data)
        results = calculator.calculate_all()

        assert results.gas_density > 0
        assert results.volumetric_flow > 0
        assert results.gas_velocity > 0
        assert results.reynolds_number > 0
        assert results.pressure_drop > 0

        assert 0.2 < results.gas_density < 2.0
        assert results.gas_velocity > 0
        assert results.reynolds_number > 0

    def test_complete_calculation(self):
        input_data = BiomassInput(
            project_code="TEST-BAGAZO",
            document_code="DML-TEST",
            analyst="Engineer Test",
            city="Bogotá",
            altitude=2640,
            relative_humidity=75,
            dry_bulb_temp=15,
            biomass_type="Bagazo de caña",
            flow_rate=3,
            carbon=50.29,
            hydrogen=5.82,
            oxygen=42.94,
            nitrogen=0.22,
            sulfur=0.08,
            ash=0.66,
            moisture=35.09,
            reported_PCI=11367,
            furnace_efficiency=90,
            excess_air=30,
            duct_diameter=30,
        )

        calculator = CombustionCalculator(input_data)
        results = calculator.calculate_all()

        assert results.pcs > 0
        assert results.pci_calculated > 0
        assert results.adiabatic_flame_temp > 1000
        assert results.outlet_gas_temp >= 500
        assert 0 < results.real_efficiency <= 100

        total_vol_fraction = (
            results.co2_fraction_vol
            + results.h2o_fraction_vol
            + results.o2_fraction_vol
            + results.n2_fraction_vol
            + results.so2_fraction_vol
        )
        assert abs(total_vol_fraction - 100) < 1

    def test_extreme_values(self):
        input_data = BiomassInput(
            project_code="EXTREME-TEST",
            document_code="DOC-001",
            analyst="Test",
            carbon=50.29,
            hydrogen=5.82,
            oxygen=42.94,
            nitrogen=0.22,
            sulfur=0.08,
            ash=0.66,
            moisture=35.09,
            excess_air=100,
        )

        calculator = CombustionCalculator(input_data)
        results = calculator.calculate_all()

        assert results is not None
        assert results.gas_velocity > 0
        assert results.o2_fraction_vol > 8

    def test_biomass_types(self):
        biomass_configs = [
            {"name": "Madera", "carbon": 49.5, "hydrogen": 6.1, "oxygen": 43.8, "nitrogen": 0.2, "sulfur": 0.0, "ash": 0.4},
            {"name": "Cascarilla", "carbon": 33.6, "hydrogen": 5.1, "oxygen": 38.8, "nitrogen": 0.5, "sulfur": 0.1, "ash": 21.9},
        ]

        for config in biomass_configs:
            input_data = BiomassInput(
                project_code=f"TEST-{config['name']}",
                document_code="DOC-001",
                analyst="Test",
                **config,
                moisture=15.0,
                flow_rate=1000,
            )

            calculator = CombustionCalculator(input_data)
            results = calculator.calculate_all()

            assert results is not None
            assert results.pcs > 0

    def test_sensitivity_analysis(self):
        input_data = BiomassInput(
            project_code="SENSITIVITY-TEST",
            document_code="DOC-001",
            analyst="Test",
            carbon=50.29,
            hydrogen=5.82,
            oxygen=42.94,
            nitrogen=0.22,
            sulfur=0.08,
            ash=0.66,
            moisture=35.09,
            flow_rate=3,
        )

        calculator = CombustionCalculator(input_data)

        param_values = [10, 20, 30, 40, 50]
        results = calculator.sensitivity_analysis("excess_air", param_values)

        assert results.parameter_name == "excess_air"
        assert len(results.parameter_values) == 5
        assert len(results.temperatures) == 5
        assert len(results.velocities) == 5
        assert results.temperatures[-1] <= results.temperatures[0]

    def test_edge_cases(self):
        input_data_min = BiomassInput(
            project_code="MIN-TEST",
            document_code="DOC-001",
            analyst="Test",
            carbon=1.0,
            hydrogen=0.1,
            oxygen=0.1,
            nitrogen=0.0,
            sulfur=0.0,
            ash=98.8,
            moisture=5.0,
            flow_rate=1,
        )

        calculator = CombustionCalculator(input_data_min)
        results_min = calculator.calculate_all()
        assert results_min is not None

        input_data_max = BiomassInput(
            project_code="MAX-TEST",
            document_code="DOC-001",
            analyst="Test",
            carbon=95.0,
            hydrogen=5.0,
            oxygen=0.0,
            nitrogen=0.0,
            sulfur=0.0,
            ash=0.0,
            moisture=0.0,
            flow_rate=10000,
        )

        calculator = CombustionCalculator(input_data_max)
        results_max = calculator.calculate_all()
        assert results_max is not None


if __name__ == "__main__":
    pytest.main([__file__])
