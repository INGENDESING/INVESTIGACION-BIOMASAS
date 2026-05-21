# Sistema de Cálculo Energético de Combustión de Biomasa

![DML Logo](frontend/assets/logo.png)

Software desarrollado por **DML Ingenieros Consultores** para análisis termodinámico completo de hornos de combustión de biomasa (bagazo, madera). Incluye motor de 38 cálculos, análisis de sensibilidad, visualizaciones y exportación de reportes.

## Descripción

Aplicación web (FastAPI + HTML/JS) que calcula propiedades de combustible, estequiometría, balance de energía, dinámica de fluidos y emisiones, considerando condiciones atmosféricas locales (Bogotá por defecto).

## Características Principales

- Motor de cálculos termodinámicos validado con datos experimentales.
- Análisis de sensibilidad y optimización de parámetros.
- Visualizaciones interactivas con Plotly.js.
- Exportación de resultados a PDF y Excel.
- Condiciones atmosféricas de ciudades colombianas incorporadas.

## Arquitectura

```
biomasa-calculator/
├── backend/           # FastAPI (Python)
│   └── app/
│       ├── main.py            # API principal
│       ├── models/            # Modelos Pydantic
│       ├── services/          # Motor de cálculos
│       └── utils/             # Constantes y ecuaciones
├── frontend/          # HTML + JavaScript
│   ├── index.html     # Aplicación principal
│   ├── css/           # Estilos
│   └── js/            # Lógica y gráficos
├── docs/              # Documentación LaTeX
└── tests/             # Tests unitarios
```

## Tecnologías

- **Backend**: FastAPI, Python 3.11
- **Frontend**: HTML5, JavaScript, Tailwind CSS
- **Gráficos**: Plotly.js
- **Documentación**: LaTeX
- **Deployment**: Render (free tier)

## Instalación Rápida

```bash
git clone https://github.com/JAGDESING/software-combustion-biomasa.git
cd software-combustion-biomasa/backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Frontend: abrir `frontend/index.html` en el navegador (o servirlo como estático).

## Ejemplo de Uso (Python)

```python
from backend.app.models.biomass import BiomassInput
from backend.app.services.combustion import CombustionCalculator

input_data = BiomassInput(
    project_code="BIO-2024-001",
    document_code="DML-TECH-001",
    analyst="Ing. Juan Pérez",
    city="Bogotá",
    altitude=2640,
    relative_humidity=75,
    dry_bulb_temp=15,
    biomass_type="Bagazo de caña",
    flow_rate=3000,
    reported_PCI=11367,
    furnace_efficiency=90,
    excess_air=30,
    duct_diameter=30
)

calculator = CombustionCalculator(input_data)
results = calculator.calculate_all()

print(f"Temperatura salida: {results.outlet_gas_temp - 273.15:.1f} °C")
print(f"Velocidad gases: {results.gas_velocity:.1f} m/s")
print(f"Eficiencia: {results.real_efficiency:.1f}%")
```

## Endpoints Clave

- `POST /api/calculate` — cálculos completos (38 parámetros).
- `POST /api/sensitivity` — análisis de sensibilidad para un parámetro.
- `GET /api/constants` — constantes físicas y valores típicos.
- `GET /api/cities` / `GET /api/city/{name}` — condiciones atmosféricas.
- `POST /api/export/pdf` y `/api/export/excel` — exportación de reportes.

## Contacto

- **Ingeniero Especialista**: Jonathan Arboleda Genes  
- **Email**: proyectos2@dmlsas.com  
- **Website**: https://www.dmlsas.com/  
- **Dirección**: Bogotá, Colombia

---

**Desarrollado por DML Ingenieros Consultores**
