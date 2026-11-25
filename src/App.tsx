import { Toaster } from 'react-hot-toast';
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import Login from "./pages/Login";
import ProtectedRoutes from './components/auth/ProtectedRoutes';
import PublicRoutes from './components/auth/PublicRoutes';
import Dashboard from './pages/Dashboard';
import Layout from './components/layout/Layout';
import Service from './pages/Service';
import Order from './pages/Order';
import Invoice from './pages/Invoice';
import Customer from './pages/Customer';
import Payment from './pages/Payment';

const router = createBrowserRouter([
    {
        element: <PublicRoutes />,
        children: [
            { path: "/login", element: <Login /> },
        ]
    },
    {
        element: <ProtectedRoutes />,
        children: [
            {
                element: <Layout />,
                children: [
                    { path: "/", element: <Dashboard /> },
                    { path: "/orders", element: <Order /> },
                    { path: "/invoices", element: <Invoice/> },
                    { path: "/services", element: <Service /> },
                    { path: "/payments", element: <Payment /> },
                    { path: "/customers", element: <Customer /> },
                ]
            }
        ]
    }
]);

function App() {
    return (
        <>
            <Toaster position='top-center' />
            <RouterProvider router={router} />
        </>
    );
}

export default App;