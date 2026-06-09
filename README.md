# Tiendita Webhooks

Este proyecto resuelve el reto de procesar webhooks de pagos de una tienda online, descontar inventario en tiempo real y mostrar las transacciones en un dashboard reactivo.

## Cómo correrlo

El proyecto se divide en dos partes: **backend** y **front**.

### 1. Instalar dependencias
Abre tu terminal e instala las dependencias de ambos proyectos:
```bash
# En la carpeta del backend
cd backend
npm install

# En la carpeta del frontend
cd ../front
npm install
```

### 2. Levantar el Backend (Puerto 3001)
En una terminal, asegúrate de estar en la carpeta `backend` y ejecuta:
```bash
npm run dev
```
*(El servidor se ejecutará en `http://localhost:3001` y expondrá los endpoints `/webhooks/pago` y `/api/stream`)*.

### 3. Levantar el Frontend (Puerto 3000)
Abre otra terminal, entra a la carpeta `front` y ejecuta:
```bash
npm run dev
```
Luego abre **[http://localhost:3000](http://localhost:3000)** en tu navegador.

### 4. Pruebas
- **Manuales**: Puedes usar los botones del Frontend en la sección "Stock Actual" para simular compras, o hacer peticiones POST directamente con Postman a `http://localhost:3001/webhooks/pago`.
- **Automatizadas (Cypress)**: Entra a la carpeta `backend` en una terminal y ejecuta `npx cypress run` para validar los webhooks y la lógica de deduplicación de IDs.

---

## Cómo lo abordé

- **¿En qué me ayudó la IA?** Me apoyé en la IA principalmente para armar rápido la base de los proyectos (Express y Next.js) y para darle un diseño bonito con Tailwind sin perder tanto tiempo en el CSS. También me ayudó a escribir rápido las pruebas de Cypress.
- **¿Qué resolví yo?** Tomé las decisiones de cómo debía funcionar todo: decidí que la interfaz se actualizara en tiempo real (usando Server-Sent Events), y agregué los botones de simulación en el front para que probarlo sea fácil e interactivo.
- **¿Qué me costó?** Me costó un poco de tiempo entender y luego implementar la lógica de comunicación en tiempo real entre el back y el front.
