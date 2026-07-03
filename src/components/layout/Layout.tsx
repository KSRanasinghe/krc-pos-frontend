import { Link, Outlet } from "react-router"

function Layout() {
  return (
    <div className="flex">
      <aside className="w-64 h-screen bg-gray-300 p-4">
        <nav className="flex flex-col gap-2">
          <Link to="/">Dashboard</Link>
          <Link to="/orders">Orders</Link>
          <Link to="/invoices">Invoices</Link>
          <Link to="/services">Services</Link>
          <Link to="/payments">Payments</Link>
          <Link to="/customers">Customers</Link>
        </nav>
      </aside>
      <main className="flex-1 p-4">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout