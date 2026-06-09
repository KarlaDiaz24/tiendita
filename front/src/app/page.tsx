"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [orders, setOrders] = useState<any[]>([]);
  const [inventory, setInventory] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // 1. Cargar las órdenes iniciales
    fetch("http://localhost:3001/api/orders")
      .then((res) => {
        if (!res.ok) throw new Error("Error en la red");
        return res.json();
      })
      .then((data) => {
        setOrders(data.orders || []);
        setInventory(data.inventory || {});
        setLoading(false);
        setError("");
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });

    // 2. SSE en tiempo real
    const eventSource = new EventSource("http://localhost:3001/api/stream");

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      const newOrder = data.newOrder;
      const updatedInventory = data.inventory;

      setOrders((prevOrders) => {
        if (prevOrders.some((o) => o.order_id === newOrder.order_id)) return prevOrders;
        return [newOrder, ...prevOrders]; // Los más nuevos arriba
      });


      if (updatedInventory) {
        setInventory(updatedInventory);
      }
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const handleBuyProduct = async (sku: string) => {
    try {
      // Generamos un webhook de prueba con una orden aleatoria
      const payload = {
        order_id: `${Math.floor(Math.random() * 1000000)}`,
        status: "paid",
        amount: Math.floor(Math.random() * 5000) + 1000, // Precio aleatorio
        items: [{ sku, qty: 1 }]
      };

      await fetch("http://localhost:3001/webhooks/pago", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      // No necesitamos hacer nada más, ¡el SSE actualizará la UI en tiempo real!
    } catch (err) {
      console.error("Error enviando webhook de prueba:", err);
    }
  };

  return (
    <main className="h-screen relative flex flex-col items-center font-sans overflow-hidden bg-[#fafafa]">
      {/* Dynamic Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
      <div className="absolute top-[20%] right-[-10%] w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>

      <div className="w-full max-w-7xl p-6 sm:px-10 sm:py-8 relative z-10 flex flex-col h-full max-h-screen">

        {/* Header */}
        <div className="mb-8 text-center shrink-0 mt-4">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-gray-800 to-gray-500 mb-2 tracking-tight">
            Dashboard de Órdenes
          </h1>
          <p className="text-gray-500 font-medium">Monitoreo en tiempo real de inventario y webhooks</p>
        </div>

        {loading && (
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          </div>
        )}

        {error && (
          <div className="bg-red-50/80 backdrop-blur-md border-l-4 border-red-500 p-4 rounded-lg shadow-sm mb-8 animate-pulse">
            <div className="flex">
              <div className="shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700 font-medium">
                  Error de conexión: Verifica que el backend esté en el puerto 3001.
                </p>
              </div>
            </div>
          </div>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-0 pb-4">

            {/* Left Column: Inventory */}
            <div className="lg:col-span-1 space-y-6 flex flex-col min-h-0">
              <div className="bg-white/70 backdrop-blur-xl p-6 rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 shrink-0">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold text-gray-800 tracking-tight">Stock Actual</h2>
                  <div className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold shadow-inner">
                    En vivo
                  </div>
                </div>

                <div className="space-y-4">
                  {Object.entries(inventory).reverse().map(([sku, qty]) => {
                    const isLow = qty <= 5;
                    const isOut = qty <= 0;
                    return (
                      <div key={sku} className="group flex justify-between items-center p-4 rounded-2xl bg-white shadow-sm border border-gray-100 transition-all duration-300 hover:shadow-md hover:-translate-y-1">
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${isOut ? 'bg-red-500 animate-pulse' : isLow ? 'bg-amber-400' : 'bg-emerald-400'}`}></div>
                          <span className="font-semibold text-gray-700 text-sm">{sku}</span>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="flex flex-col items-end">
                            <span className={`text-lg font-bold ${isOut ? 'text-red-600' : 'text-gray-900'}`}>
                              {qty}
                            </span>
                            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-medium">Unidades</span>
                          </div>

                          <button
                            onClick={() => handleBuyProduct(sku)}
                            disabled={isOut}
                            className="bg-indigo-50 cursor-pointer hover:bg-indigo-100 text-indigo-600 disabled:bg-gray-50 disabled:text-gray-300 p-2 rounded-xl transition-all hover:scale-105 active:scale-95 disabled:hover:scale-100 disabled:cursor-not-allowed"
                            title="Descontar 1 unidad"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    )
                  })}
                  {Object.keys(inventory).length === 0 && (
                    <div className="p-4 bg-gray-50 rounded-2xl text-center border border-dashed border-gray-200">
                      <p className="text-gray-400 text-sm">Sin inventario</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Orders Feed */}
            <div className="lg:col-span-2 flex flex-col min-h-0 h-full">
              <div className="bg-white/70 backdrop-blur-xl p-6 rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 flex flex-col h-full min-h-0">
                <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-100 shrink-0">
                  <h2 className="text-lg font-bold text-gray-800 tracking-tight">Últimas Transacciones</h2>
                  <span className="text-xs font-medium text-gray-400">{orders.length} recibidas</span>
                </div>

                {orders.length === 0 ? (
                  <div className="flex flex-col items-center justify-center flex-1 text-center min-h-[200px]">
                    <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mb-4 shadow-inner">
                      <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                      </svg>
                    </div>
                    <p className="text-gray-500 font-medium">Esperando webhooks...</p>
                    <p className="text-sm text-gray-400 mt-1 max-w-xs">Envía un POST a tu endpoint para ver la magia en tiempo real.</p>
                  </div>
                ) : (
                  <div className="space-y-4 overflow-y-auto flex-1 pr-2 pb-2 custom-scrollbar">
                    {orders.map((order, index) => (
                      <div
                        key={order.order_id + index}
                        className="group bg-white p-5 rounded-[20px] shadow-sm border border-gray-100 flex items-center justify-between transition-all duration-300 hover:shadow-[0_8px_20px_rgb(0,0,0,0.06)] hover:border-gray-200"
                        style={{ animation: 'slideIn 0.3s ease-out forwards' }}
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-indigo-50 to-purple-50 flex items-center justify-center border border-indigo-100">
                            <svg className="w-6 h-6 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500 font-medium mb-0.5">Orden</p>
                            <p className="text-gray-900 font-bold tracking-tight">#{order.order_id}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-8">
                          <div className="hidden sm:block text-right">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                              {String(order.status).toUpperCase()}
                            </span>
                          </div>
                          <div className="text-right min-w-[80px]">
                            <p className="text-[11px] text-gray-400 font-semibold uppercase tracking-wider mb-0.5">Total</p>
                            <p className="text-lg text-gray-900 font-extrabold">${order.amount}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

          </div>
        )}
      </div>
      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: #cbd5e1;
        }
      `}} />
    </main>
  );
}
