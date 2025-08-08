import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { useState } from "react"
import { format } from "date-fns"

const data = [
  { name: "Apr 9", value: 2400 },
  { name: "Apr 17", value: 1398 },
  { name: "Apr 25", value: 9800 },
  { name: "May 3", value: 3908 },
  { name: "May 11", value: 4800 },
  { name: "May 21", value: 3800 },
]

const bestSellers = [
  { name: "Sports Shoes", sold: 316, image: "https://cdn-icons-png.flaticon.com/512/124/124010.png" },
  { name: "Black T-Shirt", sold: 274, image: "https://cdn-icons-png.flaticon.com/512/892/892458.png" },
  { name: "Jeans", sold: 195, image: "https://cdn-icons-png.flaticon.com/512/892/892451.png" },
  { name: "Red Sneakers", sold: 402, image: "https://cdn-icons-png.flaticon.com/512/892/892446.png" },
  { name: "Red Scarf", sold: 280, image: "https://cdn-icons-png.flaticon.com/512/892/892465.png" },
]

const ordersData = [
  { id: 1083, name: "Marvin Dekidis", qty: "2 Items", amount: "$34.5", payment: "E-Wallet", status: "New Order" },
  { id: 1082, name: "Carter Lipshitz", qty: "6 Items", amount: "$60.5", payment: "Banks Transfer", status: "In Progress" },
  { id: 1081, name: "Addison Philips", qty: "3 Items", amount: "$47.5", payment: "E-Wallet", status: "New Order" },
  { id: 1079, name: "Craig Siphorn", qty: "15 Items", amount: "$89.8", payment: "Bank Transfer", status: "On Hold" },
  { id: 1078, name: "Emma Johnson", qty: "4 Items", amount: "$120.75", payment: "Credit Card", status: "Completed" },
  { id: 1077, name: "Michael Smith", qty: "8 Items", amount: "$126.50", payment: "PayPal", status: "Completed" },
  { id: 1077, name: "Michael Smith", qty: "8 Items", amount: "$126.50", payment: "PayPal", status: "Completed" },
  { id: 1077, name: "Michael Smith", qty: "8 Items", amount: "$126.50", payment: "PayPal", status: "Completed" },
  { id: 1077, name: "Michael Smith", qty: "8 Items", amount: "$126.50", payment: "PayPal", status: "Completed" },
  { id: 1077, name: "Michael Smith", qty: "8 Items", amount: "$126.50", payment: "PayPal", status: "Completed" },
]

export default function SalesDashboard() {
  const [date, setDate] = useState(new Date())
  const [page, setPage] = useState(1)
  const itemsPerPage = 3
  const pageCount = Math.ceil(ordersData.length / itemsPerPage)
  const orders = ordersData.slice((page - 1) * itemsPerPage, page * itemsPerPage)

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6 bg-white min-h-screen">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold">Sales Dashboard</h2>
        <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center w-full sm:w-auto">
          <div className="text-sm text-muted-foreground border rounded px-3 py-1 w-full sm:w-auto">
            {format(date, "dd MMM yyyy")} - 22 Jul 2025
          </div>
          <Button className="bg-black text-white w-full sm:w-auto">Download</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card className="xl:col-span-1">
          <CardContent className="p-4">
            <div className="mb-4">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-lg mb-1">Revenue Chart</h3>
                  <p className="text-sm text-muted-foreground">Last 28 days</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="bg-muted px-3 py-2 rounded-md text-sm font-medium text-muted-foreground">
                    <span className="mr-1">Desktop</span>
                    <strong>13,746</strong>
                  </div>
                  <div className="bg-muted px-3 py-2 rounded-md text-sm font-medium text-muted-foreground">
                    <span className="mr-1">Mobile</span>
                    <strong>13,580</strong>
                  </div>
                </div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={data}>
                <XAxis dataKey="name" />
                <YAxis />
                <Bar dataKey="value" fill="#000000" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 xl:col-span-2">
          <Card>
            <CardContent className="p-4">
              <h4 className="text-sm font-medium mb-1">Total Balance</h4>
              <div className="text-xl font-bold">$103,045</div>
              <div className="text-xs text-green-600 mt-1">↑ 3.6% Compare from last month</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <h4 className="text-sm font-medium mb-1">Total Income</h4>
              <div className="text-xl font-bold">$78,000</div>
              <div className="text-xs text-green-600 mt-1">↑ 2.5% Compare from last month</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <h4 className="text-sm font-medium mb-1">Total Expense</h4>
              <div className="text-xl font-bold">$15,010</div>
              <div className="text-xs text-red-600 mt-1">↓ 6.0% Compare from last month</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <h4 className="text-sm font-medium mb-1">Total Sales Tax</h4>
              <div className="text-xl font-bold">$9,090</div>
              <div className="text-xs text-green-600 mt-1">↑ 5.0% Compare from last month</div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardContent className="p-4 space-y-4">
            <h4 className="text-base font-semibold">Best Selling Products</h4>
            <p className="text-xs text-muted-foreground">Top-Selling Products at a Glance</p>
            <div className="space-y-3">
              {bestSellers.map((item, index) => (
                <div key={index} className="flex items-center gap-3 border rounded-md p-3 shadow-sm">
                  <img src={item.image} alt={item.name} className="w-12 h-12 rounded-md object-cover" />
                  <div className="flex justify-between w-full items-center">
                    <p className="font-medium text-sm">{item.name}</p>
                    <p className="text-xs text-green-600 font-medium">{item.sold} sold</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardContent className="p-4">
            <h4 className="text-base font-semibold">Track Order Status</h4>
            <p className="text-xs text-muted-foreground mb-4">Analyze growth and changes in order trends</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center mb-4">
              <div className="rounded bg-green-50 p-3">
                <p className="text-xl font-bold">43</p>
                <p className="text-xs text-green-600">New Order ↑ 0.5%</p>
              </div>
              <div className="rounded bg-red-50 p-3">
                <p className="text-xl font-bold">12</p>
                <p className="text-xs text-red-600">On Progress ↓ 0.3%</p>
              </div>
              <div className="rounded bg-green-50 p-3">
                <p className="text-xl font-bold">40</p>
                <p className="text-xs text-green-600">Completed ↑ 0.5%</p>
              </div>
              <div className="rounded bg-red-50 p-3">
                <p className="text-xl font-bold">2</p>
                <p className="text-xs text-red-600">Return ↓ 0.5%</p>
              </div>
            </div>

            <input
              type="text"
              placeholder="Filter orders..."
              className="w-full mb-4 px-4 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />

            <div className="overflow-x-auto">
              <table className="w-full text-sm border rounded-md">
                <thead>
                  <tr className="text-left text-muted-foreground border-b bg-muted">
                    <th className="py-2 px-2">ID</th>
                    <th className="px-2">Customer Name</th>
                    <th className="px-2">Qty Items</th>
                    <th className="px-2">Amount</th>
                    <th className="px-2">Payment Method</th>
                    <th className="px-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-b hover:bg-muted/10">
                      <td className="py-2 px-2">{order.id}</td>
                      <td className="px-2">{order.name}</td>
                      <td className="px-2">{order.qty}</td>
                      <td className="px-2">{order.amount}</td>
                      <td className="px-2">{order.payment}</td>
                      <td className="px-2">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                          order.status.includes("New") ? "bg-blue-100 text-blue-800" :
                          order.status.includes("Progress") ? "bg-teal-100 text-teal-800" :
                          order.status.includes("Completed") ? "bg-green-100 text-green-800" :
                          order.status.includes("Hold") ? "bg-orange-100 text-orange-800" :
                          "bg-red-100 text-red-800"
                        }`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-center mt-4 gap-2">
              {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-3 py-1 text-sm border rounded ${page === p ? "bg-black text-white" : "bg-white text-black"}`}
                >
                  {p}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
