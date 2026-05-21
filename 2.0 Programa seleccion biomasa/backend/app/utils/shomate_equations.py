"""
Implementación de ecuaciones de Shomate para propiedades termodinámicas (NIST)
Referencia: https://webbook.nist.gov/
"""

from .constants import R_UNIVERSAL

# Coeficientes Shomate (NIST)
# Formato: A, B, C, D, E, F, G, H
# t = T / 1000
# Cp = A + B*t + C*t^2 + D*t^3 + E/t^2  (J/mol*K)
# H - H298 = A*t + B*t^2/2 + C*t^3/3 + D*t^4/4 - E/t + F - H  (kJ/mol)

SHOMATE_COEFFS = {
    'CO2': {
        'low': { # 298 - 1200 K
            'coeffs': [24.99735, 55.18696, -33.69137, 7.948387, -0.136638, -403.6075, 228.2431, -393.5224],
            'range': (298, 1200)
        },
        'high': { # 1200 - 6000 K
            'coeffs': [58.16639, 2.720074, -0.492289, 0.038844, -6.447293, -425.9186, 635.9195, -393.5224],
            'range': (1200, 6000)
        }
    },
    'H2O': { # Vapor
        'low': { # 500 - 1700 K
            'coeffs': [30.09200, 6.832514, 6.793435, -2.534480, 0.082139, -250.8810, 223.3967, -241.8264],
            'range': (500, 1700)
        },
        'high': { # 1700 - 6000 K
            'coeffs': [41.96426, 8.622053, -1.499780, 0.098119, -11.15764, -272.1797, 219.7809, -241.8264],
            'range': (1700, 6000)
        },
        # Fallback para bajas temperaturas (< 500 K) usando coeficientes de gas ideal o rango bajo extendido
        # NIST tiene otro set para 0-500K pero usaremos el de 500-1700 con cuidado o el de 0-500 si es crítico.
        # Para combustión T > 298, usaremos el rango 500-1700 extrapolado levemente hacia abajo si es necesario.

    },
    'N2': {
        'low': { # 100 - 500 K
             'coeffs': [28.98641, 1.853978, -9.647459, 16.63537, 0.000117, -8.671914, 226.4168, 0.0],
             'range': (100, 500)
        },
        'mid': { # 500 - 2000 K
            'coeffs': [19.50583, 19.88705, -8.598535, 1.369784, 0.527601, -4.935202, 212.3900, 0.0],
            'range': (500, 2000)
        },
        'high': { # 2000 - 6000 K
            'coeffs': [35.51872, 1.128728, -0.196103, 0.014662, -4.553760, -18.97091, 224.9810, 0.0],
            'range': (2000, 6000)
        }
    },
    'O2': {
        'low': { # 100 - 700 K
            'coeffs': [31.32234, -20.23531, 57.86644, -36.50624, -0.007374, -8.903471, 246.7945, 0.0],
            'range': (100, 700)
        },
        'mid': { # 700 - 2000 K
            'coeffs': [30.03235, 8.772972, -3.988133, 0.788313, -0.741599, -11.32468, 236.1663, 0.0],
            'range': (700, 2000)
        },
        'high': { # 2000 - 6000 K
            'coeffs': [20.91111, 10.72071, -2.020498, 0.146449, 9.245722, 5.337651, 237.6185, 0.0],
            'range': (2000, 6000)
        }
    },
    'SO2': {
        'low': { # 298 - 1200 K
            'coeffs': [24.00548, 71.77246, -48.62343, 11.35454, 0.076576, -300.2525, 252.1673, -296.8300],
            'range': (298, 1200)
        },
        'high': { # 1200 - 6000 K
            'coeffs': [58.93271, 1.454297, -0.162754, 0.006473, -9.287110, -315.7687, 647.3867, -296.8300],
            'range': (1200, 6000)
        }
    },
    'CO': {
        'low': { # 298 - 1300 K
             'coeffs': [25.56759, 6.096130, 4.054656, -2.671301, 0.131021, -118.0089, 227.3665, -110.5271],
             'range': (298, 1300)
        },
        'high': { # 1300 - 6000 K
             'coeffs': [35.15070, 1.300095, -0.205921, 0.013550, -3.282780, -127.8375, 231.7120, -110.5271],
             'range': (1300, 6000)
        }
    }
}

def get_shomate_coeffs(species: str, T: float):
    """Obtener coeficientes Shomate adecuados para la temperatura"""
    data = SHOMATE_COEFFS.get(species)
    if not data:
        return None
    
    # Buscar rango adecuado
    for key, range_data in data.items():
        min_t, max_t = range_data['range']
        if min_t <= T <= max_t:
            return range_data['coeffs']
            
    # Si está fuera de rango, usar el más cercano (extrapolación segura para ingeniería)
    # Preferir el rango 'high' si T > max, o 'low' si T < min
    sorted_ranges = sorted(data.items(), key=lambda x: x[1]['range'][0])
    
    if T < sorted_ranges[0][1]['range'][0]:
        return sorted_ranges[0][1]['coeffs'] # Usar el rango más bajo disponible
        
    if T > sorted_ranges[-1][1]['range'][1]:
        return sorted_ranges[-1][1]['coeffs'] # Usar el rango más alto disponible
        
    return sorted_ranges[0][1]['coeffs'] # Fallback

def shomate_cp(T: float, species: str) -> float:
    """
    Calcular Cp molar usando ecuación de Shomate
    Cp = A + B*t + C*t^2 + D*t^3 + E/t^2
    Retorna J/(mol·K)
    """
    coeffs = get_shomate_coeffs(species, T)
    if not coeffs:
        # Fallback a valores constantes si no hay datos (ej. Ar)
        if species == 'Ar': return 20.786
        return 29.1 # Valor default N2 aprox
        
    A, B, C, D, E, F, G, H = coeffs
    t = T / 1000.0
    
    Cp = A + B*t + C*(t**2) + D*(t**3) + E/(t**2)
    return Cp

def shomate_enthalpy(T: float, species: str) -> float:
    """
    Calcular Entalpía molar H(T) usando ecuación de Shomate
    H - H298 = A*t + B*t^2/2 + C*t^3/3 + D*t^4/4 - E/t + F - H
    Retorna J/mol (OJO: Shomate da kJ/mol para H, pero J/mol*K para Cp)
    La ecuación de NIST da H - H298 en kJ/mol.
    Pero el término H en los coeficientes es la entalpía de formación a 298.15K.
    
    La ecuación completa de NIST es:
    H(T) [kJ/mol] = A*t + B*t^2/2 + C*t^3/3 + D*t^4/4 - E/t + F
    
    Donde F incluye la constante de integración para que H(298.15) sea correcto.
    """
    coeffs = get_shomate_coeffs(species, T)
    if not coeffs:
        return 0.0
        
    A, B, C, D, E, F, G, H_form = coeffs
    t = T / 1000.0
    
    # H en kJ/mol
    H_kj = A*t + B*(t**2)/2 + C*(t**3)/3 + D*(t**4)/4 - E/t + F
    
    return H_kj * 1000.0 # Retornar en J/mol

def mixture_enthalpy_shomate(T: float, composition_moles: dict) -> float:
    """
    Calcular entalpía total de una mezcla usando Shomate
    composition_moles: dict {species: moles}
    Retorna J
    """
    total_H = 0
    for species, moles in composition_moles.items():
        if moles > 0:
            h_molar = shomate_enthalpy(T, species)
            total_H += h_molar * moles
    return total_H

def mixture_cp_shomate(T: float, composition_moles: dict) -> float:
    """
    Calcular Cp total de una mezcla usando Shomate
    Retorna J/K
    """
    total_Cp = 0
    for species, moles in composition_moles.items():
        if moles > 0:
            cp_molar = shomate_cp(T, species)
            total_Cp += cp_molar * moles
    return total_Cp
