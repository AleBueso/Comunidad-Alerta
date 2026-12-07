# Comunidad Alerta

Plataforma web y móvil orientada al registro, consulta y análisis de incidentes comunitarios.

El sistema permite a los usuarios reportar situaciones como robos, posibles secuestros, accidentes y otros incidentes, incluyendo información geográfica y evidencia fotográfica.

Como parte del proyecto de **Ciencia de Datos II**, se incorporó un módulo denominado **Comunidad Alerta Intelligence**, encargado de analizar los reportes registrados e identificar automáticamente zonas con concentración de incidentes mediante el algoritmo **DBSCAN**.

---

# Descripción del proyecto

Comunidad Alerta permite a los ciudadanos:

- Registrarse e iniciar sesión.
- Crear reportes de incidentes.
- Seleccionar categoría y nivel de gravedad.
- Incluir descripción del incidente.
- Adjuntar evidencia fotográfica.
- Registrar la ubicación mediante coordenadas geográficas.
- Visualizar los reportes en un mapa interactivo.
- Consultar reportes realizados por la comunidad.
- Consultar reportes propios.
- Analizar zonas con concentración de incidentes.

La aplicación dispone de versión web y soporte para aplicación móvil mediante Capacitor.

---

# Módulo de Ciencia de Datos

El proyecto incorpora un módulo de análisis denominado:

**Comunidad Alerta Intelligence**

Su objetivo es transformar los reportes almacenados en información útil para la identificación de zonas con mayor concentración de incidentes.

El flujo implementado es:

```text
SQL Server
    ↓
Obtención de datos
    ↓
Limpieza y validación
    ↓
Análisis Exploratorio de Datos
    ↓
Preparación del dataset
    ↓
DBSCAN
    ↓
API REST
    ↓
Dashboard de Análisis de Riesgo
```

---

# Problema identificado

Originalmente, Comunidad Alerta permitía visualizar incidentes individualmente mediante marcadores en un mapa.

Sin embargo, al aumentar la cantidad de reportes, resulta difícil identificar visualmente cuáles sectores presentan una concentración significativa de incidentes.

Para resolver este problema se implementó un proceso de Ciencia de Datos capaz de analizar las coordenadas geográficas de los reportes e identificar automáticamente grupos o zonas de concentración.

---

# Algoritmo utilizado

Se utiliza el algoritmo de clustering:

**DBSCAN — Density-Based Spatial Clustering of Applications with Noise**

DBSCAN permite identificar agrupaciones de incidentes según su proximidad geográfica sin necesidad de indicar previamente cuántos grupos deben existir.

También permite identificar reportes aislados o ruido.

## Parámetros utilizados

```text
EPS: 2 km
MinPts: 3
```

- **EPS:** distancia máxima considerada para determinar si dos reportes pertenecen a un mismo entorno de proximidad.
- **MinPts:** cantidad mínima de reportes necesaria para formar una zona de concentración.

---

# Distancia geográfica

Para calcular la distancia entre reportes se utiliza la fórmula de:

**Haversine**

Esta fórmula permite calcular la distancia aproximada entre dos puntos de la superficie terrestre utilizando:

```text
Latitud
Longitud
```

Las distancias son calculadas en kilómetros.

---

# Evaluación de parámetros

Durante el desarrollo se probaron diferentes valores de EPS.

```text
EPS 1 km
Clusters: 2
Ruido: 61.11 %

EPS 2 km
Clusters: 3
Ruido: 33.33 %

EPS 3 km
Clusters: 2
Ruido: 16.67 %
```

Se seleccionó **EPS = 2 km** porque ofreció un equilibrio adecuado entre separación de zonas y cantidad de reportes agrupados.

---

# Limpieza de datos

Antes de ejecutar DBSCAN se realizan diferentes validaciones sobre los registros.

Se comprueba:

- Coordenadas nulas.
- Coordenadas fuera del área geográfica esperada.
- Fechas nulas.
- Categorías nulas.
- Gravedad nula.
- Registros duplicados.
- Registros válidos para DBSCAN.

Durante las pruebas se detectó un registro con coordenadas geográficamente incorrectas.

```text
Latitud: 6
Longitud: -4
```

Aunque estas coordenadas son válidas a nivel mundial, no corresponden al área geográfica analizada por Comunidad Alerta.

El registro permanece almacenado en la base de datos, pero es excluido del análisis DBSCAN.

---

# Resultados actuales

Con el conjunto de datos utilizado durante las pruebas:

```text
Registros originales: 18
Coordenadas inválidas: 1
Registros válidos para DBSCAN: 17

Zonas detectadas: 3

Reportes agrupados: 12
Porcentaje agrupado: 70.59 %

Reportes aislados: 5
Porcentaje de ruido: 29.41 %
```

---

# Zonas identificadas

El modelo detectó tres zonas principales.

## Zona 1

```text
Cantidad de reportes: 4
Categoría predominante: Accidente
Gravedad predominante: ALTA
Estado predominante: REPORTADO
Reportes críticos: 0
```

## Zona 2

```text
Cantidad de reportes: 5
Categoría predominante: Posible secuestro
Gravedad predominante: CRÍTICA
Estado predominante: RESUELTO
Reportes críticos: 2
```

Esta zona es clasificada por el dashboard como una zona que requiere atención prioritaria.

## Zona 3

```text
Cantidad de reportes: 3
Categoría predominante: Robo
Gravedad predominante: MEDIA
Estado predominante: REPORTADO
Reportes críticos: 0
```

---

# Dashboard de Análisis de Riesgo

El sistema incluye un dashboard web disponible desde:

```text
/analisis.html
```

El dashboard presenta:

- Total de reportes analizados.
- Cantidad de zonas detectadas.
- Reportes agrupados.
- Reportes aislados.
- Porcentaje agrupado.
- Porcentaje de ruido.
- Mapa de zonas de riesgo.
- Centros geográficos de clusters.
- Reportes individuales.
- Reportes aislados.
- Información de cada cluster.
- Reportes por categoría.
- Reportes por gravedad.
- Reportes por estado.
- Reportes por día.
- Reportes por hora.
- Reportes por mes.
- Calidad y preparación de datos.
- Hallazgos automáticos.
- Recomendaciones.
- Información del modelo.

---

# Hallazgos automáticos

El dashboard genera información utilizando los resultados obtenidos del modelo.

Entre los hallazgos actuales se encuentran:

- 12 de 17 reportes analizados pertenecen a zonas de concentración.
- La Zona 2 requiere atención prioritaria.
- La Zona 2 contiene 5 reportes y 2 incidentes críticos.
- Robo es la categoría con mayor cantidad de reportes registrados en el conjunto actual.
- El nivel de gravedad más frecuente es ALTA.
- Existen reportes geográficamente aislados que DBSCAN clasifica como ruido.

Los resultados se actualizan automáticamente según la información almacenada en la base de datos.

---

# Tecnologías utilizadas

## Frontend

- HTML5
- CSS3
- JavaScript
- Leaflet
- OpenStreetMap
- PWA

## Backend

- Node.js
- Express.js
- JavaScript
- JWT
- bcryptjs
- Multer

## Base de datos

- Microsoft SQL Server
- `mssql`
- `msnodesqlv8`

## Aplicación móvil

- Capacitor
- Android

## Ciencia de Datos

- JavaScript / Node.js
- SQL
- DBSCAN
- Distancia Haversine
- Análisis exploratorio de datos
- Análisis geoespacial

---

# Estructura general del proyecto

```text
Comunidad_Alerta/
│
├── backend/
│   │
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   │
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── categoria.controller.js
│   │   │   ├── reporte.controller.js
│   │   │   └── analisis.controller.js
│   │   │
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js
│   │   │   ├── rol.middleware.js
│   │   │   └── upload.middleware.js
│   │   │
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── categoria.routes.js
│   │   │   ├── reporte.routes.js
│   │   │   └── analisis.routes.js
│   │   │
│   │   ├── services/
│   │   │   ├── auth.service.js
│   │   │   ├── categoria.service.js
│   │   │   ├── reporte.service.js
│   │   │   ├── analisis.service.js
│   │   │   └── dbscan.service.js
│   │   │
│   │   └── app.js
│   │
│   ├── uploads/
│   └── server.js
│
├── frontend/
│   │
│   ├── css/
│   │   ├── styles.css
│   │   └── analisis.css
│   │
│   ├── js/
│   │   ├── app.js
│   │   ├── pwa.js
│   │   └── analisis.js
│   │
│   ├── dashboard.html
│   ├── analisis.html
│   └── manifest.webmanifest
│
├── mobile/
│
├── package.json
│
└── README.md
```

---

# Principales endpoints

## Autenticación

```text
/api/auth
```

## Categorías

```text
/api/categorias
```

## Reportes

```text
/api/reportes
```

## Análisis de datos

### Resumen general

```http
GET /api/analisis/resumen
```

### Reportes por categoría

```http
GET /api/analisis/categorias
```

### Reportes por gravedad

```http
GET /api/analisis/gravedad
```

### Reportes por estado

```http
GET /api/analisis/estados
```

### Reportes por día

```http
GET /api/analisis/dias
```

### Reportes por hora

```http
GET /api/analisis/horas
```

### Reportes por mes

```http
GET /api/analisis/meses
```

### Calidad del dataset

```http
GET /api/analisis/calidad
```

### Dataset limpio para DBSCAN

```http
GET /api/analisis/dataset
```

### Ejecución del modelo DBSCAN

```http
GET /api/analisis/clusters
```

También es posible evaluar parámetros diferentes:

```http
GET /api/analisis/clusters?epsKm=2&minPts=3
```

---

# Requisitos

Antes de ejecutar el proyecto se necesita tener instalado:

- Node.js
- npm
- Microsoft SQL Server
- Navegador web moderno

Para desarrollo móvil también se requiere:

- Android Studio
- Capacitor

---

# Instalación

Clonar o descargar el proyecto.

Entrar al backend:

```bash
cd backend
```

Instalar las dependencias:

```bash
npm install
```

Configurar las variables necesarias en:

```text
backend/.env
```

La configuración debe contener los datos correspondientes a la conexión de SQL Server y la configuración de autenticación utilizada por el proyecto.

---

# Ejecución

Desde la carpeta:

```text
C:\Proyectos\Comunidad_Alerta\backend
```

ejecutar:

```bash
node server.js
```

Si todo funciona correctamente se mostrará:

```text
Servidor ejecutándose en http://localhost:3000
```

Abrir en el navegador:

```text
http://localhost:3000
```

o directamente:

```text
http://localhost:3000/dashboard.html
```

Para acceder al módulo de Ciencia de Datos:

```text
http://localhost:3000/analisis.html
```

---

# Seguridad

El sistema utiliza autenticación mediante JWT.

Las rutas del módulo de análisis requieren un token de autenticación válido.

Ejemplo:

```http
Authorization: Bearer TOKEN
```

También se utiliza control de acceso mediante roles dentro del sistema.

---

# Valor agregado

El proyecto original permitía registrar y visualizar incidentes.

Con la incorporación del componente de Ciencia de Datos, Comunidad Alerta ahora puede:

- Detectar automáticamente zonas de concentración.
- Identificar incidentes geográficamente aislados.
- Detectar anomalías en la calidad de los datos.
- Identificar zonas con incidentes críticos.
- Analizar tendencias por categoría y gravedad.
- Analizar distribución temporal.
- Generar hallazgos automáticamente.
- Facilitar la toma de decisiones.
- Priorizar determinadas zonas para prevención o seguimiento.

Por lo tanto, el sistema evoluciona de una plataforma principalmente orientada al registro y visualización hacia una plataforma con capacidades de análisis para apoyo a la toma de decisiones.

---

# Limitaciones actuales

El conjunto de datos utilizado actualmente es reducido.

DBSCAN depende de la cantidad y distribución de los reportes disponibles.

Los resultados pueden cambiar a medida que se agreguen nuevos incidentes.

Los parámetros actuales fueron seleccionados mediante pruebas realizadas sobre el conjunto disponible:

```text
EPS = 2 km
MinPts = 3
```

Con una cantidad significativamente mayor de información será necesario evaluar nuevamente estos parámetros.

El sistema identifica concentración geográfica, pero actualmente no predice futuros incidentes.

---

# Mejoras futuras

Entre las posibles mejoras se encuentran:

- Aumentar el volumen del dataset.
- Ajustar automáticamente los parámetros de clustering.
- Incorporar filtros por rango de fechas.
- Analizar zonas por período.
- Implementar mapas de calor.
- Incorporar alertas automáticas.
- Realizar análisis temporal más avanzado.
- Incorporar modelos predictivos.
- Clasificar automáticamente reportes mediante procesamiento de texto.
- Implementar notificaciones para zonas de alta prioridad.
- Comparar diferentes algoritmos de clustering.
- Incorporar análisis histórico por comunidades o municipios.

---

# Conclusión

La incorporación de Ciencia de Datos permite aprovechar la información que ya produce Comunidad Alerta.

DBSCAN permite transformar reportes georreferenciados individuales en zonas de concentración que pueden ser interpretadas visualmente y utilizadas para apoyar decisiones.

El módulo desarrollado demuestra cómo un sistema existente puede obtener valor adicional de sus propios datos mediante limpieza, análisis exploratorio, análisis geoespacial, clustering y visualización.

---

# Proyecto académico

**Proyecto:** Comunidad Alerta Intelligence  
**Asignatura:** Ciencia de Datos II  
**Institución:** CEUTEC / UNITEC  
**Año:** 2026