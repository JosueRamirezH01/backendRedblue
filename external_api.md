# Integración con APIs Externas

## Servicio: Twelve Data (Forex API)

En este proyecto se utiliza la API externa **Twelve Data** para obtener precios de divisas (Forex) en tiempo real y mediante solicitudes REST.

---

## 🔗 Base URL

```
https://api.twelvedata.com
```

---

## Autenticación

El servicio requiere una API Key que se envía como parámetro en cada solicitud.

Ejemplo:

```
https://api.twelvedata.com/price?symbol=EUR/USD&apikey=YOUR_API_KEY
```

La API Key se obtiene desde variables de entorno:

```ts
const API_KEY = process.env.TWELVE_API_KEY || "";
```

---

## 📊 Funcionalidades Implementadas

### 1. Obtención de precios iniciales (REST)

Se realiza una petición HTTP usando `axios` para obtener los precios actuales de múltiples pares de divisas.

```ts
GET /price?symbol=EUR/USD,GBP/USD,USD/JPY,AUD/USD,USD/CAD,USD/CHF,NZD/USD,EUR/JPY&apikey=API_KEY
```

 Librería usada:

* axios

 Frecuencia:

* Se ejecuta una sola vez al iniciar el servidor

---

### 2.  WebSocket (tiempo real)

Se establece una conexión WebSocket para recibir actualizaciones en tiempo real.

```ts
wss://ws.twelvedata.com/v1/quotes/price?apikey=API_KEY
```

 Librería usada:

* ws

 Configuración:

* Se suscribe únicamente al símbolo: `EUR/USD`

 Evento recibido:

```json
{
  "event": "price",
  "symbol": "EUR/USD",
  "price": "1.0850"
}
```

 Frecuencia:

* Tiempo real (streaming)

 Comportamiento:

* Actualiza el precio en memoria
* Emite los cambios a los clientes mediante Socket.io


### 3.  Polling REST

Para los demás símbolos, se usa polling mediante solicitudes periódicas.

 Intervalo:

* Cada 600000 ms (10 minutos)

 Endpoint usado:

GET /price?symbol=...&apikey=API_KEY

 Objetivo:

* Mantener actualizados los pares de divisas que no están en WebSocket


##  Manejo de datos

Los precios se almacenan en memoria en un objeto:

```ts
let prices: Record<string, number> = {};
```

Ejemplo:

```json
{
  "EUR/USD": 1.0850,
  "GBP/USD": 1.2700
}
```


## 🔌 Integración con el Backend

###  Service

Archivo:

forex.service.ts

Responsabilidades:

* Consumir la API externa
* Manejar la conexión WebSocket
* Actualizar precios en memoria
* Emitir eventos mediante Socket.io

###  Controller

Archivo:

forex.controller.ts

Endpoints:

#### GET /prices

Retorna los precios actuales almacenados en memoria.

#### GET /divisas

Retorna las divisas almacenadas en la base de datos.


###  Routes

Archivo:

forex.routes.ts

Endpoints registrados:

GET /prices
GET /divisas

##  Tiempos de ejecución

| Proceso      | Tiempo/Frecuencia   |
| ------------ | ------------------- |
| REST inicial | Al iniciar servidor |
| WebSocket    | Tiempo real         |
| Polling REST | Cada 10 minutos     |


##  Manejo de errores

* Se utilizan bloques `try/catch` para capturar errores en llamadas REST
* El WebSocket se reconecta automáticamente en caso de desconexión

```ts
ws.on("close", () => {
  console.log("⚠️ WS cerrado, reconectando...");
  setTimeout(() => iniciarWebSocket(io), 5000);
});
```

##  Resumen

Se implementa una arquitectura híbrida para optimizar el consumo de la API:

*  WebSocket → tiempo real (1 símbolo)
*  Polling → actualización periódica (otros símbolos)
*  REST → carga inicial

Esto permite balancear:

* rendimiento
* consumo de API
* disponibilidad de datos en tiempo real
