Aquí va el ejercicio. Recuerda: ~2–3 horas, puedes (y debes) apoyarte en IA como trabajamos aquí, y me interesa tanto el resultado como tu proceso. No busco perfección, busco ver cómo resuelves.

— EL RETO —

Imagina una tienda online. Cuando se paga una orden, un servicio externo nos manda un "webhook" (un POST con JSON). Tu tarea:

1) BACKEND (Node + TypeScript)
Crea un endpoint POST /webhooks/pago que reciba este JSON:
{ "order_id": "1023", "status": "paid", "amount": 1450, "items": [{ "sku": "BRX-01", "qty": 2 }] }

• Valida que vengan order_id, status y amount. Si falta algo, responde 400 con un mensaje claro.
• Si status es "paid": guarda la orden (archivo JSON o memoria, no necesitas base de datos real) y descuenta el qty del inventario de cada sku.
• Importante: si llega DOS veces el mismo order_id, no lo proceses de nuevo (no descuentes inventario doble).

2) PRUEBAS
Agrega 2 pruebas (con lo que conozcas: Jest, Cypress, lo que sea) que cubran: (a) un webhook válido y (b) el caso del order_id repetido.

3) FRONT (Next.js)
Una página simple que liste las órdenes recibidas (id, status, monto). Diseño libre — no busco que sea bonita, busco que funcione y se entienda.

— ENTREGA —
• Súbelo a un repo de GitHub y me pasas el link.
• Incluye un README corto: cómo correrlo + 3–4 líneas de cómo lo abordaste (qué te ayudó la IA, qué resolviste tú, qué te costó).

¿Te queda claro? Cualquier duda me dices. ¿Para cuándo crees poder entregarlo? Sin prisa, dime tú una fecha realista. 🙌