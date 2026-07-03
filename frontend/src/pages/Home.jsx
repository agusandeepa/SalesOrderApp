import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { fetchSalesOrders } from '../redux/slices/salesOrderSlice'

export default function Home() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items: orders, status } = useSelector((state) => state.salesOrders)

  useEffect(() => {
    dispatch(fetchSalesOrders())
  }, [dispatch])

  const formatDate = (d) => (d ? new Date(d).toLocaleDateString() : '-')
  const formatMoney = (n) => (n ?? 0).toFixed(2)

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-ink">Sales Orders</h1>
        <button
          onClick={() => navigate('/sales-order')}
          className="bg-accent hover:bg-accent-dark text-white px-4 py-2 rounded-md font-medium transition-colors"
        >
          + Add New
        </button>
      </div>

      <div className="bg-white rounded-lg border border-line overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-accent-light text-left text-ink">
              <th className="px-4 py-3 font-semibold">Invoice No</th>
              <th className="px-4 py-3 font-semibold">Customer</th>
              <th className="px-4 py-3 font-semibold">Invoice Date</th>
              <th className="px-4 py-3 font-semibold">Reference No</th>
              <th className="px-4 py-3 font-semibold text-right">Total Excl</th>
              <th className="px-4 py-3 font-semibold text-right">Total Tax</th>
              <th className="px-4 py-3 font-semibold text-right">Total Incl</th>
            </tr>
          </thead>
          <tbody>
            {status === 'loading' && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-muted">
                  Loading orders...
                </td>
              </tr>
            )}
            {status === 'succeeded' && orders.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-muted">
                  No orders yet. Click "Add New" to create one.
                </td>
              </tr>
            )}
            {orders.map((order) => (
              <tr
                key={order.orderId}
                onDoubleClick={() => navigate(`/sales-order/${order.orderId}`)}
                className="border-t border-line hover:bg-accent-light/50 cursor-pointer"
                title="Double click to edit"
              >
                <td className="px-4 py-3">{order.invoiceNo}</td>
                <td className="px-4 py-3">{order.client?.customerName ?? '-'}</td>
                <td className="px-4 py-3">{formatDate(order.invoiceDate)}</td>
                <td className="px-4 py-3">{order.referenceNo}</td>
                <td className="px-4 py-3 text-right">{formatMoney(order.totalExcl)}</td>
                <td className="px-4 py-3 text-right">{formatMoney(order.totalTax)}</td>
                <td className="px-4 py-3 text-right font-medium">{formatMoney(order.totalIncl)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}