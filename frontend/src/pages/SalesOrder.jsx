import { useEffect, useState, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchClients } from '../redux/slices/clientSlice'
import { fetchItems } from '../redux/slices/itemSlice'
import { saveSalesOrder } from '../redux/slices/salesOrderSlice'
import salesOrderService from '../api/salesOrderService'

let rowIdCounter = 0
const newRow = () => ({
  rowId: ++rowIdCounter,
  itemId: '',
  note: '',
  quantity: 0,
  price: 0,
  taxRate: 0,
  exclAmount: 0,
  taxAmount: 0,
  inclAmount: 0,
})

export default function SalesOrder() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { id } = useParams() // present when editing an existing order

  const { items: clients } = useSelector((state) => state.clients)
  const { items: itemCatalog } = useSelector((state) => state.items)

  const [clientId, setClientId] = useState('')
  const [address, setAddress] = useState({ address1: '', address2: '', address3: '', city: '', state: '', postCode: '' })
  const [invoiceNo, setInvoiceNo] = useState('')
  const [invoiceDate, setInvoiceDate] = useState('')
  const [referenceNo, setReferenceNo] = useState('')
  const [rows, setRows] = useState([newRow()])
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    dispatch(fetchClients())
    dispatch(fetchItems())
  }, [dispatch])

  // Load existing order when editing
  useEffect(() => {
    if (!id) return
    salesOrderService.getById(id).then((res) => {
      const order = res.data
      setClientId(order.clientId)
      setInvoiceNo(order.invoiceNo || '')
      setInvoiceDate(order.invoiceDate ? order.invoiceDate.slice(0, 10) : '')
      setReferenceNo(order.referenceNo || '')
      if (order.client) {
        setAddress({
          address1: order.client.address1 || '',
          address2: order.client.address2 || '',
          address3: order.client.address3 || '',
          city: order.client.city || '',
          state: order.client.state || '',
          postCode: order.client.postCode || '',
        })
      }
      if (order.salesOrderItems?.length) {
        setRows(
          order.salesOrderItems.map((it) => ({
            rowId: ++rowIdCounter,
            itemId: it.itemId,
            note: it.note || '',
            quantity: it.quantity,
            price: it.price,
            taxRate: it.taxRate,
            exclAmount: it.exclAmount,
            taxAmount: it.taxAmount,
            inclAmount: it.inclAmount,
          }))
        )
      }
    })
  }, [id])

  // Screen 1, point 2: autofill address when customer selected
  const handleClientChange = (e) => {
    const selectedId = e.target.value
    setClientId(selectedId)
    const client = clients.find((c) => String(c.clientId) === String(selectedId))
    if (client) {
      setAddress({
        address1: client.address1 || '',
        address2: client.address2 || '',
        address3: client.address3 || '',
        city: client.city || '',
        state: client.state || '',
        postCode: client.postCode || '',
      })
    } else {
      setAddress({ address1: '', address2: '', address3: '', city: '', state: '', postCode: '' })
    }
  }

  // Screen 1, point 5: calculations
  const recalcRow = useCallback((row) => {
    const exclAmount = (row.quantity || 0) * (row.price || 0)
    const taxAmount = (exclAmount * (row.taxRate || 0)) / 100
    const inclAmount = exclAmount + taxAmount
    return { ...row, exclAmount, taxAmount, inclAmount }
  }, [])

  const updateRow = (rowId, changes) => {
    setRows((prev) =>
      prev.map((r) => (r.rowId === rowId ? recalcRow({ ...r, ...changes }) : r))
    )
  }

  // Item code / description dropdown both select the same item
  const handleItemSelect = (rowId, itemId) => {
    const item = itemCatalog.find((i) => String(i.itemId) === String(itemId))
    updateRow(rowId, {
      itemId,
      price: item ? item.price : 0,
    })
  }

  const addRow = () => setRows((prev) => [...prev, newRow()])
  const removeRow = (rowId) => setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.rowId !== rowId) : prev))

  const totals = rows.reduce(
    (acc, r) => ({
      totalExcl: acc.totalExcl + (r.exclAmount || 0),
      totalTax: acc.totalTax + (r.taxAmount || 0),
      totalIncl: acc.totalIncl + (r.inclAmount || 0),
    }),
    { totalExcl: 0, totalTax: 0, totalIncl: 0 }
  )

  const handleSave = async () => {
    if (!clientId) {
      setMessage({ type: 'error', text: 'Please select a customer.' })
      return
    }
    const validRows = rows.filter((r) => r.itemId)
    if (validRows.length === 0) {
      setMessage({ type: 'error', text: 'Please add at least one item.' })
      return
    }

    const payload = {
      clientId: Number(clientId),
      invoiceNo,
      invoiceDate: invoiceDate ? new Date(invoiceDate).toISOString() : null,
      referenceNo,
      totalExcl: totals.totalExcl,
      totalTax: totals.totalTax,
      totalIncl: totals.totalIncl,
      salesOrderItems: validRows.map((r) => ({
        itemId: Number(r.itemId),
        note: r.note,
        quantity: r.quantity,
        price: r.price,
        taxRate: r.taxRate,
        exclAmount: r.exclAmount,
        taxAmount: r.taxAmount,
        inclAmount: r.inclAmount,
      })),
    }

    setSaving(true)
    setMessage(null)
    try {
      await dispatch(saveSalesOrder({ id, payload })).unwrap()
      setMessage({ type: 'success', text: 'Order saved successfully.' })
      setTimeout(() => navigate('/'), 800)
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to save order. Please check the details and try again.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-ink">Sales Order</h1>
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-good hover:opacity-90 disabled:opacity-50 text-white px-5 py-2 rounded-md font-medium transition-opacity"
        >
          {saving ? 'Saving...' : 'Save Order'}
        </button>
      </div>

      {message && (
        <div
          className={`mb-4 px-4 py-2 rounded-md text-sm ${
            message.type === 'error' ? 'bg-red-50 text-warn border border-warn/30' : 'bg-good/10 text-good border border-good/30'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Customer + Invoice section */}
      <div className="bg-white rounded-lg border border-line p-5 mb-5 grid grid-cols-2 gap-x-8 gap-y-3">
        <div>
          <label className="block text-sm font-medium text-muted mb-1">Customer Name</label>
          <select
            value={clientId}
            onChange={handleClientChange}
            className="w-full border border-line rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <option value="">-- Select Customer --</option>
            {clients.map((c) => (
              <option key={c.clientId} value={c.clientId}>
                {c.customerName}
              </option>
            ))}
          </select>

          <label className="block text-sm font-medium text-muted mb-1 mt-3">Address 1</label>
          <input className="w-full border border-line rounded-md px-3 py-2 bg-gray-50" value={address.address1} readOnly />
          <label className="block text-sm font-medium text-muted mb-1 mt-3">Address 2</label>
          <input className="w-full border border-line rounded-md px-3 py-2 bg-gray-50" value={address.address2} readOnly />
          <label className="block text-sm font-medium text-muted mb-1 mt-3">Address 3</label>
          <input className="w-full border border-line rounded-md px-3 py-2 bg-gray-50" value={address.address3} readOnly />
          <div className="grid grid-cols-3 gap-2 mt-3">
            <div>
              <label className="block text-sm font-medium text-muted mb-1">City</label>
              <input className="w-full border border-line rounded-md px-3 py-2 bg-gray-50" value={address.city} readOnly />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted mb-1">State</label>
              <input className="w-full border border-line rounded-md px-3 py-2 bg-gray-50" value={address.state} readOnly />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted mb-1">Post Code</label>
              <input className="w-full border border-line rounded-md px-3 py-2 bg-gray-50" value={address.postCode} readOnly />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-muted mb-1">Invoice No.</label>
          <input
            className="w-full border border-line rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent"
            value={invoiceNo}
            onChange={(e) => setInvoiceNo(e.target.value)}
          />
          <label className="block text-sm font-medium text-muted mb-1 mt-3">Invoice Date</label>
          <input
            type="date"
            className="w-full border border-line rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent"
            value={invoiceDate}
            onChange={(e) => setInvoiceDate(e.target.value)}
          />
          <label className="block text-sm font-medium text-muted mb-1 mt-3">Reference No</label>
          <input
            className="w-full border border-line rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent"
            value={referenceNo}
            onChange={(e) => setReferenceNo(e.target.value)}
          />
        </div>
      </div>

      {/* Item grid */}
      <div className="bg-white rounded-lg border border-line overflow-hidden mb-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-accent-light text-left">
              <th className="px-3 py-2 font-semibold">Item Code</th>
              <th className="px-3 py-2 font-semibold">Description</th>
              <th className="px-3 py-2 font-semibold">Note</th>
              <th className="px-3 py-2 font-semibold text-right">Quantity</th>
              <th className="px-3 py-2 font-semibold text-right">Price</th>
              <th className="px-3 py-2 font-semibold text-right">Tax %</th>
              <th className="px-3 py-2 font-semibold text-right">Excl Amount</th>
              <th className="px-3 py-2 font-semibold text-right">Tax Amount</th>
              <th className="px-3 py-2 font-semibold text-right">Incl Amount</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.rowId} className="border-t border-line">
                <td className="px-3 py-2">
                  <select
                    value={row.itemId}
                    onChange={(e) => handleItemSelect(row.rowId, e.target.value)}
                    className="w-32 border border-line rounded-md px-2 py-1"
                  >
                    <option value="">--</option>
                    {itemCatalog.map((it) => (
                      <option key={it.itemId} value={it.itemId}>
                        {it.itemCode}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-3 py-2">
                  <select
                    value={row.itemId}
                    onChange={(e) => handleItemSelect(row.rowId, e.target.value)}
                    className="w-40 border border-line rounded-md px-2 py-1"
                  >
                    <option value="">--</option>
                    {itemCatalog.map((it) => (
                      <option key={it.itemId} value={it.itemId}>
                        {it.description}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-3 py-2">
                  <input
                    className="w-28 border border-line rounded-md px-2 py-1"
                    value={row.note}
                    onChange={(e) => updateRow(row.rowId, { note: e.target.value })}
                  />
                </td>
                <td className="px-3 py-2 text-right">
                  <input
                    type="number"
                    className="w-20 border border-line rounded-md px-2 py-1 text-right"
                    value={row.quantity}
                    onChange={(e) => updateRow(row.rowId, { quantity: parseFloat(e.target.value) || 0 })}
                  />
                </td>
                <td className="px-3 py-2 text-right">
                  <input
                    type="number"
                    className="w-20 border border-line rounded-md px-2 py-1 text-right bg-gray-50"
                    value={row.price}
                    readOnly
                  />
                </td>
                <td className="px-3 py-2 text-right">
                  <input
                    type="number"
                    className="w-16 border border-line rounded-md px-2 py-1 text-right"
                    value={row.taxRate}
                    onChange={(e) => updateRow(row.rowId, { taxRate: parseFloat(e.target.value) || 0 })}
                  />
                </td>
                <td className="px-3 py-2 text-right">{row.exclAmount.toFixed(2)}</td>
                <td className="px-3 py-2 text-right">{row.taxAmount.toFixed(2)}</td>
                <td className="px-3 py-2 text-right font-medium">{row.inclAmount.toFixed(2)}</td>
                <td className="px-3 py-2 text-center">
                  <button onClick={() => removeRow(row.rowId)} className="text-warn hover:opacity-70" title="Remove row">
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="p-3 border-t border-line">
          <button onClick={addRow} className="text-accent hover:text-accent-dark text-sm font-medium">
            + Add Item
          </button>
        </div>
      </div>

      {/* Totals */}
      <div className="flex justify-end">
        <div className="bg-white rounded-lg border border-line p-5 w-72 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted">Total Excl</span>
            <span className="font-medium">{totals.totalExcl.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted">Total Tax</span>
            <span className="font-medium">{totals.totalTax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-base border-t border-line pt-2">
            <span className="font-semibold">Total Incl</span>
            <span className="font-semibold">{totals.totalIncl.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}