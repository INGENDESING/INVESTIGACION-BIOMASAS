
import sys
import os
import math

# Add backend to path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from app.models.biomass import BiomassInput
from app.services.combustion import CombustionCalculator

def test_calculations():
    print("Running verification against calculations.tex...")

    # Input data from document
    input_data = BiomassInput(
        project_code="VER-001",
        document_code="DOC-001",
        analyst="Tester",
        
        city="Bogotá",
        altitude=2640,
        dry_bulb_temp=15,
        relative_humidity=80,
        
        biomass_type="Bagazo",
        flow_rate=3000, # kg/h
        moisture=35.090,
        carbon=50.29,
        hydrogen=5.82,
        oxygen=42.94,
        nitrogen=0.22,
        sulfur=0.08,
        ash=0.66,
        
        reported_PCI=11367, # kJ/kg (Model expects kJ/kg, not MJ/kg)
        excess_air=30,
        furnace_efficiency=90,
        
        duct_diameter=30, # inches
        duct_equivalent_length=20 # m (assumed)
    )

    calculator = CombustionCalculator(input_data)
    results = calculator.calculate_all()

    # Verification Values from Document
    expected = {
        'PCS': 17674, # kJ/kg dry
        'PCI_calc': 9780, # kJ/kg wet
        'W': 0.0115, # kg/kg
        'Air_Real': 7.66, # kg/kg dry
        'Gas_Mass_Dry': 9.29, # kg/kg dry
        'AFT': 1744, # K
        'T_exit': 1614, # K
        'Gas_Flow': 5.02, # kg/s
        'Velocity': 69.5, # m/s
        'Pressure_Drop': 8.3 # Pa/m
    }

    print("\n--- Results Comparison ---")
    
    # PCS
    print(f"PCS (Dry): Expected ~{expected['PCS']}, Got {results.pcs:.1f}")
    
    # PCI
    print(f"PCI (Calc): Expected ~{expected['PCI_calc']}, Got {results.pci_calculated:.1f}")
    
    # Humidity
    print(f"Abs Humidity: Expected ~{expected['W']:.4f}, Got {results.absolute_humidity:.4f}")
    
    # Air Real
    print(f"Real Air Ratio: Expected ~{expected['Air_Real']:.2f}, Got {results.real_air:.2f}")
    
    # AFT
    print(f"Adiabatic Temp: Expected ~{expected['AFT']} K, Got {results.adiabatic_flame_temp:.1f} K")
    
    # T Exit
    print(f"Furnace Exit Temp: Expected ~{expected['T_exit']} K, Got {results.furnace_exit_temp:.1f} K")
    
    # Gas Flow
    print(f"Gas Mass Flow: Expected ~{expected['Gas_Flow']:.2f} kg/s, Got {results.flow_rate_kg_s * (1 + results.real_air):.2f} kg/s")
    
    # Velocity
    print(f"Gas Velocity: Expected ~{expected['Velocity']:.1f} m/s, Got {results.gas_velocity:.1f} m/s")
    
    # Pressure Drop
    print(f"Pressure Drop: Expected ~{expected['Pressure_Drop']:.1f} Pa/m, Got {results.pressure_drop:.1f} Pa/m")

    # Assertions with tolerance
    assert abs(results.pcs - expected['PCS']) < 100, "PCS mismatch"
    assert abs(results.pci_calculated - expected['PCI_calc']) < 200, "PCI mismatch"
    assert abs(results.absolute_humidity - expected['W']) < 0.001, "Humidity mismatch"
    assert abs(results.adiabatic_flame_temp - expected['AFT']) < 50, "AFT mismatch"
    assert abs(results.furnace_exit_temp - expected['T_exit']) < 50, "Exit Temp mismatch"
    
    print("\n✅ Verification Passed!")

if __name__ == "__main__":
    try:
        test_calculations()
    except AssertionError as e:
        print(f"\n❌ Verification Failed: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ Error: {e}")
        sys.exit(1)
