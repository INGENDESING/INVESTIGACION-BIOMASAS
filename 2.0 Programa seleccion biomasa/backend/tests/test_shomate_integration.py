import pytest
from app.utils.shomate_equations import shomate_enthalpy, shomate_cp
from app.utils.equations import theoretical_air_fuel_ratio
from app.services.combustion import CombustionCalculator
from app.models.biomass import BiomassInput

def test_shomate_values():
    """Verify Shomate calculations against expected values (approximate)"""
    # CO2 at 1000K
    # NIST Webbook: Cp ~ 54.3 J/mol*K, H-H298 ~ 33.4 kJ/mol
    T = 1000.0
    cp_co2 = shomate_cp(T, 'CO2')
    h_co2 = shomate_enthalpy(T, 'CO2') - shomate_enthalpy(298.15, 'CO2')
    
    print(f"CO2 at 1000K: Cp={cp_co2}, H_sensible={h_co2}")
    assert 50 < cp_co2 < 60
    assert 30000 < h_co2 < 36000

def test_stoichiometry_update():
    """Verify corrected stoichiometry"""
    # Pure Carbon: 1 kg C -> 2.667 kg O2 -> 2.667/0.232 = 11.49 kg Air
    air_c = theoretical_air_fuel_ratio(100, 0, 0, 0)
    assert abs(air_c - 11.49) < 0.1
    
    # Pure Hydrogen: 1 kg H -> 8 kg O2 -> 8/0.232 = 34.48 kg Air
    air_h = theoretical_air_fuel_ratio(0, 100, 0, 0)
    assert abs(air_h - 34.48) < 0.1
    
    # Pure Sulfur: 1 kg S -> 1 kg O2 -> 1/0.232 = 4.31 kg Air
    air_s = theoretical_air_fuel_ratio(0, 0, 0, 100)
    assert abs(air_s - 4.31) < 0.1

def test_full_combustion_flow():
    """Test the full combustion calculation with new equations"""
    input_data = BiomassInput(
        project_code="TEST-001",
        document_code="DOC-001",
        analyst="Tester",
        flow_rate=3000,
        moisture=35.09,
        carbon=50.29,
        hydrogen=5.82,
        oxygen=42.94,
        nitrogen=0.22,
        sulfur=0.08,
        ash=0.66,
        reported_PCI=11367, # kJ/kg
        excess_air=30.0,
        furnace_efficiency=90.0,
        dry_bulb_temp=15.0,
        relative_humidity=80.0,
        altitude=2640.0,
        duct_diameter=30.0,
        duct_equivalent_length=20.0
    )
    
    calculator = CombustionCalculator(input_data)
    results = calculator.calculate_all()
    
    print(f"Adiabatic Temp: {results.adiabatic_flame_temp} K")
    print(f"Furnace Exit Temp: {results.furnace_exit_temp} K")
    
    # Check if results are reasonable (around 1744 K for AFT as per tex)
    assert 1700 < results.adiabatic_flame_temp < 1800
    assert 1500 < results.furnace_exit_temp < 1700

if __name__ == "__main__":
    test_shomate_values()
    test_stoichiometry_update()
    test_full_combustion_flow()
