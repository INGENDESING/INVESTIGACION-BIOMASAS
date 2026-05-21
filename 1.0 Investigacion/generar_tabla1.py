#!/usr/bin/env python3
"""
Script para generar la Tabla 1 de Biomasa como un PDF independiente
usando matplotlib y pandas para mejor organización y formato.
"""

import pandas as pd
import matplotlib.pyplot as plt
from matplotlib.backends.backend_pdf import PdfPages
import matplotlib.patches as patches
from datetime import datetime

# Configuración de fuentes y estilo
plt.rcParams['font.family'] = 'Times New Roman'
plt.rcParams['font.size'] = 9
plt.rcParams['axes.linewidth'] = 0.5

# Datos de la Tabla 1 - Datos Tecno-Economicos Consolidados para Biomasas Seleccionadas en Colombia
data = {
    'Ítem': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    'Biomasa': [
        'Pino',
        'Eucalipto',
        'Acacia',
        'Bagazo de caña',
        'Pasto Gigante',
        'Rastrojo de maíz',
        'Rastrojo de soya',
        'Cáñamo',
        'Yarumo',
        'Balso',
        'Caña Brava',
        'Cascarilla de arroz'
    ],
    '% Hum.': [
        '43.8%', '37.1%', '27.0%', '50.0%', '75.0%', '15.0%', '15.0%', '15.0%', '55.0%', '65.0%', '30.0%', '12.0%'
    ],
    'PC húm. [BTU/kg]': [
        9_952, 11_245, 12_969, 6_663, 2_578, 14_150, 13_753, 14_554, 7_800, 6_150, 10_896, 11_845
    ],
    'PC seco [BTU/kg]': [
        19_525, 19_251, 18_616, 15_639, 17_250, 17_061, 16_587, 17_535, 17_801, 17_623, 17_550, 13_460
    ],
    'Precio COP/t': [
        421_150, 421_150, 421_150, 128_000, 50_000, 150_000, 150_000, 187_000, 60_000, 50_000, 45_000, 80_000
    ],
    'Precio COP/kg': [
        601.64, 601.64, 601.64, 256.00, 200.00, 176.47, 176.47, 220.00, 133.33, 142.86, 64.29, 90.91
    ],
    't/ha/año': [
        8.0, 20.0, 17.0, 13.5, 30.0, 11.0, 1.2, 14.0, 5.75, 4.00, 25.0, 1.8
    ],
    'Dens. [kg/m³]': [
        480, 535, 610, 150, 85, 145, 135, 320, 380, 150, 165, 122
    ],
    'Referencias': [
        'García-Pérez et al. (2024), Fedemaderas (2025), Restrepo et al. (2009)',
        'García-Pérez et al. (2024), Fedemaderas (2025), Kearney et al. (2007)',
        'García-Pérez et al. (2024), Fedemaderas (2025), Swain et al. (2022)',
        'Tauro et al. (2024), Catálogo de Biomasa (2021), ONU (1987)',
        'Lozada Bernal (2015), López-Guerrero et al. (2022)',
        'García-Tejero et al. (2017), DANE (2005)',
        'Idowu et al. (2017), Lang (2014)',
        'Cavalaglio et al. (2020), Amaducci et al. (2024)',
        'Benítez et al. (2013), SINCHI, Álvarez et al. (2012)',
        'USDA Forest Service, ITTO, Francis (1991)',
        'Jaramillo et al. (2021), Tenorio et al. (2015), García-López et al. (2022)',
        'Rodríguez et al. (2020), MinAgricultura (2023), UNAL (2019)'
    ]
}

# Crear DataFrame
df = pd.DataFrame(data)

def create_table_pdf():
    """Genera un PDF con la tabla completa en formato horizontal"""

    # Crear el PDF en formato horizontal (landscape)
    with PdfPages('tabla_1_biomasa.pdf') as pdf:

        # Figura en formato horizontal
        fig, ax = plt.subplots(figsize=(14, 8.5))  # Tamaño carta horizontal
        ax.axis('tight')
        ax.axis('off')

        # Título de la tabla
        table_title = "Tabla 1: Datos Tecno-Economicos Consolidados para Biomasas Seleccionadas en Colombia"

        # Crear la tabla
        table = ax.table(
            cellText=df.values,
            colLabels=[
                'Ítem', 'Biomasa', '% Hum.', 'PC húm.\\n[BTU/kg]', 'PC seco\\n[BTU/kg]',
                'Precio\\nCOP/t', 'Precio\\nCOP/kg', 't/ha/año', 'Dens.\\n[kg/m³]', 'Referencias'
            ],
            cellLoc='center',
            loc='center',
            colWidths=[0.04, 0.12, 0.06, 0.08, 0.08, 0.08, 0.08, 0.06, 0.08, 0.32]  # Ancho de columnas ajustado
        )

        # Estilo de la tabla
        table.auto_set_font_size(False)
        table.set_fontsize(8)  # Fuente de 8pt para tabla
        table.scale(1, 2)  # Ajustar altura de filas

        # Formato del encabezado
        for i in range(len(df.columns)):
            cell = table[0, i]
            cell.set_facecolor('#E6E6FA')  # Color de fondo lavanda
            cell.set_text_props(weight='bold', fontsize=8, ha='center')
            cell.set_edgecolor('black')
            cell.set_linewidth(0.5)

        # Formato de las filas de datos
        for i in range(1, len(df) + 1):
            for j in range(len(df.columns)):
                cell = table[i, j]

                # Columna de ítems - centrada y en negrita
                if j == 0:
                    cell.set_text_props(weight='bold', ha='center')

                # Columna de referencias - alineada a la izquierda
                elif j == 9:  # Columna de referencias
                    cell.set_text_props(ha='left', wrap=True)

                # Otras columnas numéricas - alineadas a la derecha
                elif j in [3, 4, 5, 6, 7, 8]:  # Columnas numéricas
                    cell.set_text_props(ha='right')

                # Columnas de texto - centradas
                else:
                    cell.set_text_props(ha='center')

                # Bordes
                cell.set_edgecolor('black')
                cell.set_linewidth(0.3)

                # Color de fondo alterno para filas
                if i % 2 == 0:
                    cell.set_facecolor('#F8F8F8')  # Gris muy claro
                else:
                    cell.set_facecolor('white')

        # Ajustar el espaciado de celdas para mejor legibilidad
        # Nota: set_pad no está disponible en esta versión, se usa ajuste manual en scale

        # Título del documento
        fig.suptitle(table_title, fontsize=12, fontweight='bold', y=0.95, ha='center')

        # Footer con fecha de generación
        footer_text = f"Generado mediante script Python - {datetime.now().strftime('%d/%m/%Y %H:%M')}"
        fig.text(0.5, 0.02, footer_text, ha='center', fontsize=7, style='italic')

        # Ajustar layout
        plt.tight_layout()
        plt.subplots_adjust(top=0.9, bottom=0.05)  # Ajustar márgenes

        # Guardar en el PDF
        pdf.savefig(fig, dpi=300, bbox_inches='tight')
        plt.close()

    print(f"PDF generado exitosamente: tabla_1_biomasa.pdf")
    print(f"Dimensiones: 14 x 8.5 pulgadas (formato carta horizontal)")
    print(f"Total de biomasas: {len(df)}")

def main():
    """Función principal"""
    print("Generando Tabla 1 de Biomasa como PDF...")
    print(f"Fecha: {datetime.now().strftime('%d/%m/%Y %H:%M:%S')}")
    print("-" * 50)

    try:
        create_table_pdf()
        print("-" * 50)
        print("Proceso completado exitosamente")
        print("\nSiguiente paso:")
        print("1. El archivo 'tabla_1_biomasa.pdf' se incluirá en el documento LaTeX")
        print("2. Se reemplazará la tabla actual en el entorno landscape")

    except Exception as e:
        print(f"Error al generar el PDF: {e}")
        return 1

    return 0

if __name__ == "__main__":
    exit(main())