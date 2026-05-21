# Plan: Migración a Repositorio GitHub Consolidado

## Objetivo
Subir la totalidad del proyecto "P10-01 INVESTIGACION BIOMASA G.M" al nuevo repositorio: `https://github.com/INGENDESING/INVESTIGACION-BIOMASAS.git`

## Situación Actual
- La raíz del proyecto no tiene un repositorio Git.
- La carpeta `2.0 Programa seleccion biomasa` tiene un repositorio Git activo con cambios pendientes y archivos eliminados (producto de una limpieza previa).

## Tareas

### 1. 🛠️ Preparación del Entorno
- [x] Crear archivo `.gitignore` en la raíz para excluir archivos innecesarios (`.venv`, `__pycache__`, carpetas de IDE, archivos temporales).
- [x] Eliminar el repositorio Git anidado en `2.0 Programa seleccion biomasa/` (carpeta `.git`) para consolidar todo en un único repositorio raíz.

### 2. 📁 Inicialización de Git
- [x] Inicializar Git en la carpeta raíz.
- [x] Agregar el nuevo origen remoto: `https://github.com/INGENDESING/INVESTIGACION-BIOMASAS.git`

### 3. 🚀 Subida de Archivos
- [ ] Agregar todos los archivos al área de preparación (stage).
- [ ] Realizar el primer commit descriptivo: "Initial commit: Consolidación de investigación, software y documentación".
- [ ] Renombrar la rama principal a `main` (si es necesario).
- [ ] Subir los archivos al repositorio remoto (`push origin main`).

### 4. ✅ Verificación
- [ ] Confirmar que el repositorio en GitHub refleja la estructura completa del proyecto.

---
## Revisión de Cambios
(Se completará al finalizar las tareas)
