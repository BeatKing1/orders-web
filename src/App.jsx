import { useState, useEffect } from 'react'

const API = 'http://localhost:8000'

function OrderForm({ onCreated }) {
  const [customerId, setCustomerId] = useState('')
  const [items, setItems] = useState([{ product_id: '', name: '', quantity: 1, unit_price: '' }])
  const [error, setError] = useState(null)

  function updateItem(i, field, value) {
    setItems(items.map((item, idx) => idx === i ? { ...item, [field]: value } : item))
  }

  function addItem() {
    setItems([...items, { product_id: '', name: '', quantity: 1, unit_price: '' }])
  }

  function removeItem(i) {
    setItems(items.filter((_, idx) => idx !== i))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    const payload = {
      customer_id: customerId,
      items: items.map(item => ({
        ...item,
        quantity: parseInt(item.quantity),
        unit_price: parseFloat(item.unit_price),
      })),
    }
    const res = await fetch(`${API}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      setError('Failed to create order')
      return
    }
    const order = await res.json()
    onCreated(order)
    setCustomerId('')
    setItems([{ product_id: '', name: '', quantity: 1, unit_price: '' }])
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: 32 }}>
      <h2>Create Order</h2>
      <div style={{ marginBottom: 12 }}>
        <label>Customer ID<br />
          <input placeholder="e.g. cust-123" value={customerId} onChange={e => setCustomerId(e.target.value)} required style={{ width: 240 }} />
        </label>
      </div>
      <h3>Items</h3>
      {items.map((item, i) => (
        <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
          <input placeholder="Product ID" value={item.product_id} onChange={e => updateItem(i, 'product_id', e.target.value)} required style={{ width: 110 }} />
          <input placeholder="Name" value={item.name} onChange={e => updateItem(i, 'name', e.target.value)} required style={{ width: 110 }} />
          <input placeholder="Qty" type="number" min="1" value={item.quantity} onChange={e => updateItem(i, 'quantity', e.target.value)} required style={{ width: 60 }} />
          <input placeholder="Unit price" type="number" min="0.01" step="0.01" value={item.unit_price} onChange={e => updateItem(i, 'unit_price', e.target.value)} required style={{ width: 90 }} />
          {items.length > 1 && <button type="button" onClick={() => removeItem(i)}>✕</button>}
        </div>
      ))}
      <button type="button" onClick={addItem} style={{ marginBottom: 12 }}>+ Add item</button>
      <br />
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <button type="submit">Place Order</button>
    </form>
  )
}

function OrderList({ orders }) {
  if (!orders.length) return <p>No orders yet.</p>
  return (
    <div>
      <h2>Orders</h2>
      {orders.map(order => (
        <div key={order.id} style={{ border: '1px solid #ccc', borderRadius: 6, padding: 12, marginBottom: 12 }}>
          <strong>{order.id}</strong>
          <span style={{ marginLeft: 12, color: '#555' }}>Customer: {order.customer_id}</span>
          <span style={{ marginLeft: 12 }}>Status: <em>{order.status}</em></span>
          <span style={{ marginLeft: 12 }}>Total: ${order.total.toFixed(2)}</span>
          <ul style={{ marginTop: 8 }}>
            {order.items.map((item, i) => (
              <li key={i}>{item.name} × {item.quantity} @ ${item.unit_price.toFixed(2)}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export default function App() {
  const [orders, setOrders] = useState([])

  useEffect(() => {
    fetch(`${API}/orders`).then(r => r.json()).then(setOrders)
  }, [])

  function handleCreated(order) {
    setOrders(prev => [order, ...prev])
  }

  return (
    <div style={{ maxWidth: 720, margin: '40px auto', fontFamily: 'sans-serif', padding: '0 16px' }}>
      <h1>Orders</h1>
      <OrderForm onCreated={handleCreated} />
      <OrderList orders={orders} />
    </div>
  )
}
