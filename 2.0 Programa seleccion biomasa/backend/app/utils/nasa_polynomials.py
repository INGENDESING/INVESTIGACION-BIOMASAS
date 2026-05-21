
# Coeficientes NASA (7 términos) para especies comunes
# Formato: [a1, a2, a3, a4, a5, a6, a7]
# Rango de temperatura típico: 200K - 1000K (Low), 1000K - 6000K (High)
# Fuente: NASA Glenn Research Center / NIST

from .constants import R_UNIVERSAL

NASA_COEFFS = {
    'CO2': {
        'low': [2.35677352E+00, 8.98459677E-03, -7.12356269E-06, 2.45919022E-09, -1.43699548E-13, -4.83719697E+04, 9.90105222E+00],
        'high': [4.63659113E+00, 2.74131548E-03, -9.95829259E-07, 1.60373005E-10, -9.16103260E-15, -4.90249040E+04, -1.93534508E+00],
        'T_mid': 1000.0
    },
    'H2O': {
        'low': [4.19864056E+00, -2.03643410E-03, 6.52040211E-06, -5.48797062E-09, 1.77197817E-12, -3.02937267E+04, -8.49032208E-01],
        'high': [2.67214563E+00, 3.05629303E-03, -8.73026011E-07, 1.20099649E-10, -6.39161821E-15, -2.98992100E+04, 6.86281700E+00],
        'T_mid': 1000.0
    },
    'N2': {
        'low': [3.53100528E+00, -1.23660988E-04, -5.02999433E-07, 2.43530612E-09, -1.40881235E-12, -1.04697628E+03, 2.96747138E+00],
        'high': [2.95257637E+00, 1.39690040E-03, -4.92631603E-07, 7.86010195E-11, -4.60755204E-15, -9.23948688E+02, 5.87188762E+00],
        'T_mid': 1000.0
    },
    'O2': {
        'low': [3.78245636E+00, -2.99673416E-03, 9.84730201E-06, -9.68129509E-09, 3.24372837E-12, -1.06394356E+03, 3.65767573E+00],
        'high': [3.66096083E+00, 6.56365523E-04, -1.41149485E-07, 2.05797658E-11, -1.29913248E-15, -1.21597725E+03, 3.41536184E+00],
        'T_mid': 1000.0
    },
    'SO2': {
        'low': [2.26054873E+00, 9.57042468E-03, -8.08056266E-06, 2.90967398E-09, -1.53676881E-13, -3.61757656E+04, 1.05888004E+01],
        'high': [4.89329958E+00, 2.74889450E-03, -1.10708602E-06, 1.91665680E-10, -1.19663214E-14, -3.69322000E+04, -2.71307000E+00],
        'T_mid': 1000.0
    },
    'Ar': { # Argon (aproximación para aire)
        'low': [2.50000000E+00, 0.00000000E+00, 0.00000000E+00, 0.00000000E+00, 0.00000000E+00, -7.45375000E+02, 4.36600000E+00],
        'high': [2.50000000E+00, 0.00000000E+00, 0.00000000E+00, 0.00000000E+00, 0.00000000E+00, -7.45375000E+02, 4.36600000E+00],
        'T_mid': 1000.0
    }
}

def get_nasa_coeffs(species: str, T: float):
    """Obtener coeficientes adecuados según temperatura"""
    data = NASA_COEFFS.get(species)
    if not data:
        return None
    
    if T < data['T_mid']:
        return data['low']
    else:
        return data['high']

def gas_enthalpy(T: float, species: str) -> float:
    """
    Calcular entalpía molar usando polinomios NASA
    Retorna J/mol
    """
    coeffs = get_nasa_coeffs(species, T)
    if not coeffs:
        return 0.0
        
    a1, a2, a3, a4, a5, a6, a7 = coeffs
    
    # H/RT = a1 + a2*T/2 + a3*T^2/3 + a4*T^3/4 + a5*T^4/5 + a6/T
    # H = R * T * (a1 + a2*T/2 + a3*T^2/3 + a4*T^3/4 + a5*T^4/5 + a6/T)
    
    H_RT = a1 + (a2*T)/2 + (a3*T**2)/3 + (a4*T**3)/4 + (a5*T**4)/5 + a6/T
    H = H_RT * R_UNIVERSAL * T
    
    return H

def gas_cp(T: float, species: str) -> float:
    """
    Calcular Cp molar usando polinomios NASA
    Retorna J/(mol·K)
    """
    coeffs = get_nasa_coeffs(species, T)
    if not coeffs:
        return 29.1 # Valor default (N2 aprox)
        
    a1, a2, a3, a4, a5, a6, a7 = coeffs
    
    # Cp/R = a1 + a2*T + a3*T^2 + a4*T^3 + a5*T^4
    Cp_R = a1 + a2*T + a3*T**2 + a4*T**3 + a5*T**4
    Cp = Cp_R * R_UNIVERSAL
    
    return Cp

def mixture_enthalpy(T: float, composition_moles: dict) -> float:
    """
    Calcular entalpía total de una mezcla
    composition_moles: dict {species: moles}
    Retorna J
    """
    total_H = 0
    for species, moles in composition_moles.items():
        if moles > 0:
            h_molar = gas_enthalpy(T, species)
            total_H += h_molar * moles
    return total_H

def calculate_temp_from_enthalpy(target_enthalpy: float, composition_moles: dict, 
                               T_guess: float = 1000) -> float:
    """
    Calcular temperatura dada una entalpía (Newton-Raphson)
    """
    T = T_guess
    for _ in range(20):
        H = mixture_enthalpy(T, composition_moles)
        
        # Calcular Cp de mezcla para la derivada (dH/dT = Cp)
        Cp_mix = 0
        for species, moles in composition_moles.items():
            if moles > 0:
                Cp_mix += gas_cp(T, species) * moles
                
        if Cp_mix == 0:
            return T
            
        delta_T = (target_enthalpy - H) / Cp_mix
        T += delta_T
        
        if abs(delta_T) < 0.1:
            break
            
    return T
