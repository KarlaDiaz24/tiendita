import express, { Request, Response } from 'express';

const app = express();
app.use(express.json());

// Permitir peticiones desde el frontend (CORS simple)
app.use((req: Request, res: Response, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  next();
});

// In-memory data store for the exercise
const processedOrders = new Set<string>();
const orders: any[] = [];
const inventory: Record<string, number> = {
  'BRX-01': 10,
  'BRX-02': 5
};

// Clientes conectados por SSE (Server-Sent Events)
let sseClients: Response[] = [];


app.post('/webhooks/pago', (req: Request, res: Response): any => {
  const { order_id, status, amount, items } = req.body;

  // 1) Validate required fields
  if (!order_id || !status || amount === undefined) {
    return res.status(400).json({ error: 'Faltan campos obligatorios: order_id, status o amount' });
  }

  // 2) If status is paid
  if (status === 'paid') {
    // 3) Avoid duplicate processing
    if (processedOrders.has(order_id)) {
      return res.status(200).json({ message: 'La orden ya fue procesada anteriormente' });
    }

    // Save order
    orders.push(req.body);
    processedOrders.add(order_id);

    // Deduct inventory
    if (Array.isArray(items)) {
      for (const item of items) {
        if (item.sku && item.qty) {
          if (inventory[item.sku] !== undefined) {
            inventory[item.sku] -= item.qty;
          } else {
            inventory[item.sku] = -item.qty;
          }
        }
      }
    }

    // Enviar el evento en tiempo real a los clientes conectados
    sseClients.forEach(client => {
      client.write(`data: ${JSON.stringify({ newOrder: req.body, inventory })}\n\n`);
    });

    return res.status(200).json({ 
      message: 'Webhook procesado correctamente',
      order_id,
      inventory 
    });
  }

  // If status is something else
  return res.status(200).json({ message: `Webhook recibido con status: ${status}` });
});

// Endpoint para que el frontend lea las órdenes iniciales y el inventario
app.get('/api/orders', (req: Request, res: Response) => {
  res.json({ orders, inventory });
});

// Endpoint SSE (Server-Sent Events) para recibir Webhooks en tiempo real
app.get('/api/stream', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  sseClients.push(res);

  req.on('close', () => {
    sseClients = sseClients.filter(client => client !== res);
  });
});


// For local testing
if (require.main === module) {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => {
    console.log(`Backend corriendo en http://localhost:${PORT}`);
  });
}

// Export app for testing purposes
export default app;
