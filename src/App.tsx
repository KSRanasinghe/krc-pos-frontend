import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";

const router = createBrowserRouter([
    {
        path: "/login",
        element: <div>Login</div>
    },
    {
        path: "/",
        element: <div>Dashboard</div>
    },
    {
        path: "/orders",
        element: <div>Orders</div>
    },
    {
        path: "/invoices",
        element: <div>Invoices</div>
    },
    {
        path: "/services",
        element: <div>Services</div>
    },
    {
        path: "/payments",
        element: <div>Payments</div>
    },
    {
        path: "/customers",
        element: <div>Customers</div>
    },
]);

function App() {
    return <RouterProvider router={router} />;
}

export default App;