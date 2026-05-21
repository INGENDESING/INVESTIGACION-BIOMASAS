
import pandas as pd
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from io import BytesIO
from datetime import datetime
from ..models.biomass import BiomassInput
from ..models.results import CombustionResults

class ExportService:
    @staticmethod
    def generate_excel(input_data: BiomassInput, results: CombustionResults) -> str:
        """
        Generates an Excel file with the results.
        Returns the path to the generated file.
        """
        # Create a dictionary with the data
        data = {
            "Parámetro": [
                "Código Proyecto", "Analista", "Ciudad", "Biomasa", 
                "PCS (kJ/kg)", "PCI (kJ/kg)", "Eficiencia (%)", 
                "Temp. Salida (°C)", "Velocidad Gases (m/s)", 
                "Emisiones CO2 (kg/kg)", "Flujo Másico Gases (kg/h)"
            ],
            "Valor": [
                input_data.project_code, input_data.analyst, input_data.city, input_data.biomass_type,
                results.pcs, results.pci_calculated, results.real_efficiency,
                results.outlet_gas_temp - 273.15, results.gas_velocity,
                results.co2_emission_factor, results.mass_flow_gases * 3600
            ]
        }
        
        # Create detailed dataframes for different sections
        
        # Composition
        comp_data = {
            "Componente": ["Carbono", "Hidrógeno", "Oxígeno", "Nitrógeno", "Azufre", "Cenizas", "Humedad"],
            "Base Seca (%)": [
                input_data.carbon, input_data.hydrogen, input_data.oxygen, 
                input_data.nitrogen, input_data.sulfur, input_data.ash, 0
            ],
            "Base Húmeda (%)": [
                results.composition_wet_base.get('C', 0),
                results.composition_wet_base.get('H', 0),
                results.composition_wet_base.get('O', 0),
                results.composition_wet_base.get('N', 0),
                results.composition_wet_base.get('S', 0),
                results.composition_wet_base.get('ash', 0),
                results.composition_wet_base.get('H2O', 0)
            ]
        }
        
        # Gas Composition
        gas_data = {
            "Gas": ["CO2", "H2O", "O2", "N2", "SO2"],
            "Fracción Volumétrica (%)": [
                results.co2_fraction_vol,
                results.h2o_fraction_vol,
                results.o2_fraction_vol,
                results.n2_fraction_vol,
                results.so2_fraction_vol
            ],
            "Masa (kg/kg comb)": [
                results.co2, results.h2o, results.o2_excess, results.n2, results.so2
            ]
        }

        # Create filename
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"combustion_results_{input_data.project_code}_{timestamp}.xlsx"
        
        # Write to Excel
        with pd.ExcelWriter(filename, engine='openpyxl') as writer:
            pd.DataFrame(data).to_excel(writer, sheet_name='Resumen', index=False)
            pd.DataFrame(comp_data).to_excel(writer, sheet_name='Composición', index=False)
            pd.DataFrame(gas_data).to_excel(writer, sheet_name='Gases', index=False)
            
        return filename

    @staticmethod
    def generate_pdf(input_data: BiomassInput, results: CombustionResults) -> str:
        """
        Generates a PDF report.
        Returns the path to the generated file.
        """
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"combustion_report_{input_data.project_code}_{timestamp}.pdf"
        
        doc = SimpleDocTemplate(filename, pagesize=letter)
        styles = getSampleStyleSheet()
        story = []

        # Title
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=24,
            spaceAfter=30,
            textColor=colors.HexColor('#16a34a')  # DML Green
        )
        story.append(Paragraph("Reporte de Análisis de Combustión", title_style))
        story.append(Spacer(1, 12))

        # Project Info
        story.append(Paragraph("Información del Proyecto", styles['Heading2']))
        project_data = [
            ["Código Proyecto:", input_data.project_code],
            ["Analista:", input_data.analyst],
            ["Fecha:", datetime.now().strftime("%Y-%m-%d %H:%M")],
            ["Ciudad:", input_data.city],
            ["Biomasa:", input_data.biomass_type]
        ]
        t = Table(project_data, colWidths=[2*inch, 4*inch])
        t.setStyle(TableStyle([
            ('TEXTCOLOR', (0,0), (0,-1), colors.gray),
            ('TEXTCOLOR', (1,0), (1,-1), colors.black),
            ('FONTNAME', (0,0), (-1,-1), 'Helvetica'),
            ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ]))
        story.append(t)
        story.append(Spacer(1, 20))

        # Main Results
        story.append(Paragraph("Resultados Principales", styles['Heading2']))
        
        results_data = [
            ["Parámetro", "Valor", "Unidad"],
            ["Eficiencia Real", f"{results.real_efficiency:.2f}", "%"],
            ["Temp. Gases Salida", f"{results.outlet_gas_temp - 273.15:.2f}", "°C"],
            ["Velocidad Gases", f"{results.gas_velocity:.2f}", "m/s"],
            ["Caída de Presión", f"{results.pressure_drop:.2f}", "Pa/m"],
            ["Energía Útil", f"{results.useful_energy:.2f}", "MW"],
            ["Emisiones CO2", f"{results.co2_emission_factor:.3f}", "kg/kg"]
        ]
        
        t_results = Table(results_data, colWidths=[2.5*inch, 1.5*inch, 1.5*inch])
        t_results.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#16a34a')),
            ('TEXTCOLOR', (0,0), (-1,0), colors.whitesmoke),
            ('ALIGN', (0,0), (-1,-1), 'CENTER'),
            ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
            ('FONTSIZE', (0,0), (-1,0), 12),
            ('BOTTOMPADDING', (0,0), (-1,0), 12),
            ('BACKGROUND', (0,1), (-1,-1), colors.beige),
            ('GRID', (0,0), (-1,-1), 1, colors.black),
        ]))
        story.append(t_results)
        
        doc.build(story)
        return filename
