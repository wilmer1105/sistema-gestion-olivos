# Informe de Pruebas de Rendimiento con Apache JMeter
**Sistema:** Sistema de Gestión Olivos (`https://sistema-gestion-olivos.vercel.app`)  
**Endpoints evaluados:** `/consulta` y `/login`  
**Herramienta:** Apache JMeter 5.6.3 (Modo CLI)  
**Concurrencia objetivo:** 1,000 usuarios simultáneos  
**Fecha:** 03 de diciembre de 2026  

---

## 1. Resumen Ejecutivo

Se ejecutaron cuatro escenarios de pruebas de rendimiento (Carga, Estrés, Picos y Resistencia) sobre las rutas públicas `/consulta` y `/login` desplegadas en Vercel, alcanzando **179,367 peticiones totales** registradas.

| Prueba | Usuarios | Muestras | Éxitos (HTTP 200) | Errores | Tasa de Error | Duración | Throughput (RPS) | Promedio | p95 | Máximo |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1. Carga (Load)** | 1,000 | 6,000 | 6,000 | 0 | **0.00%** | 79.5 s | 75.46 req/s | 1,624.5 ms | 6,059.3 ms | 12,012 ms |
| **2. Estrés (Stress)** | 1,000 | 10,000 | 8,389 | 1,611 | **16.11%** | 154.2 s | 64.86 req/s | 10,685.6 ms | 60,095.1 ms | 124,082 ms |
| **3. Picos (Spike)** | 1,000 | 4,000 | 4,000 | 0 | **0.00%** | 7.0 s | 571.35 req/s | 1,229.8 ms | 3,567.0 ms | 3,932 ms |
| **4. Resistencia (Soak)** | 1,000 | 159,367 | 159,367 | 0 | **0.00%** | 299.9 s | 531.37 req/s | 192.2 ms | 316.0 ms | 27,110 ms |

---

## 2. Detalle por Escenario

### 2.1. Prueba de Carga (`01_carga_load_test.jmx`)
- **Objetivo:** Evaluar el comportamiento del sistema bajo una carga esperada de 1,000 usuarios con *ramp-up* gradual de 60 segundos, 3 iteraciones y *think time* aleatorio (500–1,500 ms).
- **Resultados:**
  - **Total de peticiones:** 6,000 (100% HTTP 200, 0% error).
  - **Latencia global:** Mín 144 ms | Promedio 1,624.5 ms | Mediana (p50) 1,040.0 ms | p90 3,440.9 ms | p95 6,059.3 ms | p99 7,372.1 ms | Máx 12,012 ms.
  - **Desglose por endpoint:**
    - `GET /consulta` (n=3,000): 0% error, promedio **1,997.8 ms**, p95 **6,770.4 ms**, máx 12,012 ms.
    - `GET /login` (n=3,000): 0% error, promedio **1,251.2 ms**, p95 **3,073.6 ms**, máx 9,745 ms.
- **Interpretación:** El sistema soporta 1,000 usuarios con *ramp-up* gradual sin errores, aunque `/consulta` presenta mayor latencia que `/login` en el percentil 95.

### 2.2. Prueba de Estrés (`02_estres_stress_test.jmx`)
- **Objetivo:** Llevar el sistema al límite mediante un *ramp-up* agresivo de 15 segundos, 5 iteraciones continuas y sin *think time* para identificar el punto de saturación.
- **Resultados:**
  - **Total de peticiones:** 10,000 | **Éxitos:** 8,389 | **Errores:** 1,611 (**16.11%**).
  - **Latencia global:** Promedio 10,685.6 ms | p50 1,669.0 ms | p90 46,318.1 ms | p95 60,095.1 ms | p99 76,685.0 ms | Máx 124,082 ms.
  - **Tipos de error registrados:**
    - `SocketTimeoutException`: 790
    - `UnknownHostException`: 609
    - `ConnectTimeoutException`: 120
    - `SocketException`: 92
  - **Desglose por endpoint:**
    - `GET /consulta` (n=5,000): 811 errores (16.22%), promedio 12,857.0 ms, p95 63,281.8 ms.
    - `GET /login` (n=5,000): 800 errores (16.00%), promedio 8,514.1 ms, p95 60,060.0 ms.
- **Interpretación:** Bajo ráfaga continua sin pausas, se produce saturación de red/conexiones (timeouts de socket, conexión y resolución DNS local), degradando el p95 por encima de los 60 segundos.

### 2.3. Prueba de Picos (`03_picos_spike_test.jmx`)
- **Objetivo:** Simular un pico repentino de tráfico (*Spike*) liberando 1,000 usuarios simultáneamente mediante `Synchronizing Timer` (*ramp-up* 5s, 2 iteraciones).
- **Resultados:**
  - **Total de peticiones:** 4,000 (100% HTTP 200, 0% error).
  - **Duración total:** 7.0 s | **Throughput:** **571.35 req/s**.
  - **Latencia global:** Mín 150 ms | Promedio 1,229.8 ms | p50 657.0 ms | p90 3,341.1 ms | p95 3,567.0 ms | Máx 3,932 ms.
  - **Desglose por endpoint:**
    - `GET /consulta` (n=2,000): promedio 1,855.0 ms, p95 3,690.1 ms, máx 3,932 ms.
    - `GET /login` (n=2,000): promedio 604.6 ms, p95 888.0 ms, máx 1,040 ms.
- **Interpretación:** La infraestructura serverless/CDN de Vercel absorbió el pico súbito de 1,000 peticiones concurrentes en 7 segundos con 0% de errores.

### 2.4. Prueba de Resistencia (`04_resistencia_soak_test.jmx`)
- **Objetivo:** Verificar la estabilidad del sistema ante carga sostenida de 1,000 usuarios durante 5 minutos (300 segundos) con *think time* de 1,000–2,000 ms.
- **Resultados:**
  - **Total de peticiones:** 159,367 (100% HTTP 200, 0% error).
  - **Duración:** 299.9 s | **Throughput sostenido:** **531.37 req/s**.
  - **Latencia global:** Mín 140 ms | Promedio **192.2 ms** | p50 **155.0 ms** | p90 **178.0 ms** | p95 **316.0 ms** | p99 728.3 ms | Máx 27,110 ms.
  - **Desglose por endpoint:**
    - `GET /consulta` (n=79,929): promedio 194.6 ms, p95 405.0 ms, máx 27,110 ms.
    - `GET /login` (n=79,438): promedio 189.8 ms, p95 251.1 ms, máx 13,706 ms.
- **Interpretación:** Excelente estabilidad en el tiempo; una vez calentada la caché/edge de Vercel, el 95% de las respuestas se mantuvo por debajo de 316 ms durante los 5 minutos sin degradación ni fugas de memoria visibles.

---

## 3. Conclusiones y Recomendaciones

1. **Estabilidad y Elasticidad:** El sistema respondió con **0.00% de errores** en las pruebas de Carga, Picos y Resistencia (169,367 peticiones exitosas combinadas), demostrando buena capacidad de escalado en Vercel.
2. **Punto de Ruptura (Estrés):** Al eliminar los tiempos de espera (*think time*) y forzar 1,000 hilos en 15s durante 5 ciclos, la tasa de error subió al **16.11%** principalmente por `SocketTimeoutException` y `UnknownHostException` al saturar los descriptores/conexiones salientes.
3. **Diferencia entre rutas:** `/login` es consistentemente más rápida que `/consulta` (p95 de 251 ms vs 405 ms en resistencia; 888 ms vs 3,690 ms en picos).
4. **Evidencia gráfica:** Los dashboards HTML generados por JMeter se encuentran en:
   - `reports/html-carga/index.html`
   - `reports/html-estres/index.html`
   - `reports/html-picos/index.html`
   - `reports/html-resistencia/index.html`
