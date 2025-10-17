import React, { useState, useMemo } from "react";

// Interfaz POS simple, lista de productos, carrito, búsqueda, pago (mock)
// Requisitos: Tailwind CSS (clases), opcional: lucide-react, shadcn/ui
// Guardar este archivo como `PosApp.jsx` o `PosApp.tsx` en tu proyecto React.

export default function PosApp() {
  // Ejemplo de productos - en un proyecto real vendrían de un API
  const initialProducts = [
    { id: 1, name: "Leche", price: 38.0, sku: "MGP-01", stock: 12 },
    { id: 2, name: "Huevos", price: 28.0, sku: "TKD-02", stock: 8 },
    { id: 3, name: "Refresco", price: 23.0, sku: "AUD-03", stock: 20 },
    { id: 4, name: "Pan", price: 40.0, sku: "BCN-04", stock: 5 },
    { id: 5, name: "Jamon", price: 39.0, sku: "BAS-05", stock: 15 },
  ];

  const [products] = useState(initialProducts);
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState([]);
  const [showPayment, setShowPayment] = useState(false);
  const [tendered, setTendered] = useState(0);
  const [customer, setCustomer] = useState("");

  // Buscar productos por nombre o sku
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
    );
  }, [products, query]);

  function addToCart(product) {
    setCart((c) => {
      const exists = c.find((it) => it.id === product.id);
      if (exists) {
        return c.map((it) =>
          it.id === product.id ? { ...it, qty: Math.min(it.qty + 1, product.stock) } : it
        );
      }
      return [...c, { ...product, qty: 1 }];
    });
  }

  function updateQty(productId, qty) {
    qty = Number(qty);
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((c) => c.map((it) => (it.id === productId ? { ...it, qty } : it)));
  }

  function removeFromCart(productId) {
    setCart((c) => c.filter((it) => it.id !== productId));
  }

  const subtotal = cart.reduce((s, it) => s + it.price * it.qty, 0);
  const taxRate = 0.16; // ejemplo: IVA 16%
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  function handleCheckout() {
    if (cart.length === 0) return alert("El carrito está vacío");
    setShowPayment(true);
    setTendered(0);
  }

  function confirmPayment() {
    if (tendered < total) return alert("Importe insuficiente");
    // Aquí iría la lógica real: guardar la venta, descontar inventario, imprimir ticket...
    const change = tendered - total;

    // Mock: generar recibo simple en consola
    const receipt = {
      date: new Date().toLocaleString(),
      customer: customer || "---",
      items: cart.map((it) => ({ name: it.name, qty: it.qty, price: it.price })),
      subtotal,
      tax,
      total,
      tendered,
      change,
    };

    console.log("Venta registrada (mock):", receipt);
    alert(`Pago aceptado. Cambio: $${change.toFixed(2)}`);

    // Reset
    setCart([]);
    setShowPayment(false);
    setCustomer("");
  }

  function quickAdd(id) {
    const prod = products.find((p) => p.id === id);
    if (prod) addToCart(prod);
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <header className="mb-6">
        <h1 className="text-3xl font-bold">Punto de Venta - Demo</h1>
        <p className="text-sm text-gray-600">Interfaz demo con búsqueda, carrito y pago.</p>
      </header>

      <div className="grid grid-cols-12 gap-6">
        {/* Panel de productos */}
        <section className="col-span-8 bg-white rounded-2xl shadow p-4">
          <div className="flex items-center gap-3 mb-4">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar producto por nombre o SKU..."
              className="flex-1 border rounded-lg px-3 py-2 focus:outline-none"
            />
            <button
              onClick={() => setQuery("")}
              className="px-3 py-2 rounded-lg border bg-gray-100"
            >
              Limpiar
            </button>
            <button
              onClick={() => quickAdd(1)}
              className="px-3 py-2 rounded-lg border bg-green-50 text-green-700"
              title="Agregar mouse rápido"
            >
              + Mouse
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {filtered.map((p) => (
              <article
                key={p.id}
                className="border rounded-lg p-3 flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold">{p.name}</div>
                  <div className="text-sm text-gray-500">SKU: {p.sku} · Stock: {p.stock}</div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="font-semibold">${p.price.toFixed(2)}</div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => addToCart(p)}
                      className="px-3 py-1 rounded-lg bg-blue-600 text-white text-sm"
                    >
                      Añadir
                    </button>
                    <button
                      onClick={() => alert(JSON.stringify(p, null, 2))}
                      className="px-3 py-1 rounded-lg border text-sm"
                    >
                      Ver
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Panel de carrito */}
        <aside className="col-span-4 bg-white rounded-2xl shadow p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-semibold">Carrito ({cart.length})</h2>
            <button
              onClick={() => { setCart([]); }}
              className="text-sm text-red-600"
            >
              Vaciar
            </button>
          </div>

          <div className="flex-1 overflow-auto">
            {cart.length === 0 ? (
              <div className="text-sm text-gray-500">El carrito está vacío. Agrega productos.</div>
            ) : (
              <ul className="space-y-3">
                {cart.map((it) => (
                  <li key={it.id} className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{it.name}</div>
                      <div className="text-sm text-gray-500">${it.price.toFixed(2)} · SKU {it.sku}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={it.qty}
                        min={1}
                        max={it.stock}
                        onChange={(e) => updateQty(it.id, e.target.value)}
                        className="w-16 text-center border rounded-lg px-1 py-1"
                      />
                      <div className="w-20 text-right">${(it.price * it.qty).toFixed(2)}</div>
                      <button onClick={() => removeFromCart(it.id)} className="text-sm text-red-600">✕</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-4 border-t pt-4">
            <div className="flex justify-between text-sm">
              <div>Subtotal</div>
              <div>${subtotal.toFixed(2)}</div>
            </div>
            <div className="flex justify-between text-sm">
              <div>IVA ({(taxRate * 100).toFixed(0)}%)</div>
              <div>${tax.toFixed(2)}</div>
            </div>
            <div className="flex justify-between font-semibold text-lg mt-2">
              <div>Total</div>
              <div>${total.toFixed(2)}</div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                onClick={() => alert('Función de devolución / nota de crédito (mock)')}
                className="px-3 py-2 rounded-lg border"
              >
                Nota / Devolución
              </button>

              <button
                onClick={handleCheckout}
                className="px-3 py-2 rounded-lg bg-green-600 text-white"
              >
                Cobrar
              </button>
            </div>

            <div className="mt-3 text-xs text-gray-500">
              Cliente: <input value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="Nombre (opcional)" className="ml-2 border rounded px-2 py-1 text-sm" />
            </div>
          </div>
        </aside>
      </div>

      {/* Modal de pago simple */}
      {showPayment && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6">
            <h3 className="text-xl font-semibold mb-2">Pago</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-500">Total a pagar</div>
                <div className="text-2xl font-bold">${total.toFixed(2)}</div>
                <div className="mt-4">
                  <label className="text-sm">Efectivo recibido</label>
                  <input
                    type="number"
                    value={tendered}
                    onChange={(e) => setTendered(Number(e.target.value))}
                    className="w-full border rounded px-3 py-2 mt-1"
                  />
                </div>

                <div className="mt-3 text-sm text-gray-600">Cambio: ${Math.max(0, tendered - total).toFixed(2)}</div>

                <div className="mt-6 flex gap-2">
                  <button onClick={() => setTendered(total)} className="px-3 py-2 border rounded">Exacto</button>
                  <button onClick={() => setTendered(total + 50)} className="px-3 py-2 border rounded">+50</button>
                  <button onClick={() => setTendered(total + 100)} className="px-3 py-2 border rounded">+100</button>
                </div>

                <div className="mt-6 flex gap-2">
                  <button onClick={confirmPayment} className="px-4 py-2 bg-green-600 text-white rounded">Aceptar</button>
                  <button onClick={() => setShowPayment(false)} className="px-4 py-2 border rounded">Cancelar</button>
                </div>
              </div>

              <div>
                <div className="text-sm text-gray-500">Resumen</div>
                <div className="mt-2 border rounded p-3 max-h-64 overflow-auto">
                  <div className="text-sm">Cliente: {customer || '---'}</div>
                  <div className="mt-2">
                    {cart.map((it) => (
                      <div key={it.id} className="flex justify-between text-sm py-1">
                        <div>{it.name} x{it.qty}</div>
                        <div>${(it.price * it.qty).toFixed(2)}</div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t mt-3 pt-3 text-sm">
                    <div className="flex justify-between">Subtotal: <span>${subtotal.toFixed(2)}</span></div>
                    <div className="flex justify-between">IVA: <span>${tax.toFixed(2)}</span></div>
                    <div className="flex justify-between font-semibold">Total: <span>${total.toFixed(2)}</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="mt-6 text-xs text-gray-500">Demo POS • No usar en producción sin pruebas y conexión a backend.</footer>
    </div>
  );
}
