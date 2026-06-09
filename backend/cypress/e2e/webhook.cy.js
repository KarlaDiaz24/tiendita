describe('Webhook POST /webhooks/pago', () => {
  const apiUrl = 'http://localhost:3001/webhooks/pago';

  it('1. Debe procesar un webhook válido correctamente', () => {
    const payload = {
      order_id: "1023",
      status: "paid",
      amount: 1450,
      items: [{ sku: "BRX-01", qty: 2 }]
    };

    cy.request('POST', apiUrl, payload).then((response) => {
      // Validamos que el estatus HTTP sea 200 OK
      expect(response.status).to.eq(200);
      
      // Validamos el mensaje de éxito
      expect(response.body.message).to.eq('Webhook procesado correctamente');
      
      // Validamos que el inventario se haya descontado correctamente
      // El inventario inicial en código de BRX-01 es 10, restando 2 debe quedar en 8
      expect(response.body.inventory['BRX-01']).to.eq(8);
    });
  });

  it('2. No debe procesar dos veces el mismo order_id', () => {
    // Usamos exactamente el mismo order_id de la prueba anterior
    const payload = {
      order_id: "1023",
      status: "paid",
      amount: 1450,
      items: [{ sku: "BRX-01", qty: 2 }]
    };

    cy.request('POST', apiUrl, payload).then((response) => {
      // El endpoint sigue devolviendo 200, pero el mensaje cambia
      expect(response.status).to.eq(200);
      expect(response.body.message).to.eq('La orden ya fue procesada anteriormente');
    });
  });

  it('3. (Extra) Debe devolver 400 si faltan campos obligatorios', () => {
    const payloadIncompleto = {
      // Falta order_id
      status: "paid",
      amount: 1450
    };

    cy.request({
      method: 'POST', 
      url: apiUrl, 
      body: payloadIncompleto,
      // failOnStatusCode en false permite que la prueba no truene al recibir un 4xx o 5xx,
      // permitiéndonos hacer aserciones sobre esa respuesta de error
      failOnStatusCode: false 
    }).then((response) => {
      expect(response.status).to.eq(400);
      expect(response.body.error).to.include('Faltan campos obligatorios');
    });
  });
});
