import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getDashboard } from "@/api/dashboard";
import { getAllOrders } from "@/api/order";
import type { DashboardRes, OrderSummary } from "@/types";
import toast from "react-hot-toast";
import StatCard from "@/components/dashboard/StatCard";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FormatDate } from "@/utils/FormatDate";
import { FileWarning, HandCoins, ShoppingCart, Wallet } from "lucide-react";

function Dashboard() {
    const navigate = useNavigate();

    const [data, setData] = useState<DashboardRes | null>(null);

    //just keeping the 5 newest orders here, so there's something to look at without leaving the page
    const [recentOrders, setRecentOrders] = useState<OrderSummary[]>([]);

    useEffect(() => {
        getDashboard()
            .then((res) => setData(res.data))
            .catch(() => toast.error("Failed to load dashboard."));
    }, []);

    useEffect(() => {
        getAllOrders()
            .then((res) => {
                const sorted = [...res.data].sort(
                    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                );
                setRecentOrders(sorted.slice(0, 5));
            })
            .catch(() => toast.error("Failed to load recent orders."));
    }, []);

    if (!data) return <div>Loading...</div>;

    return (
        <div className="flex flex-col gap-6">
            <h1 className="font-outfit text-2xl md:text-3xl font-bold">Dashboard</h1>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard accent="emerald" icon={Wallet} label="Monthly Revenue" value={`Rs. ${data.monthlyRevenue}`} />
                <StatCard accent="teal" icon={ShoppingCart} label="Pending Orders" value={data.pendingOrders} />
                <StatCard accent="amber" icon={FileWarning} label="Unpaid Invoices" value={data.unpaidInvoices} />
                <StatCard accent="rose" icon={HandCoins} label="Total Due" value={`Rs. ${data.totalDueSum}`} />
            </div>

            {/* quick peek at the newest orders */}
            <Card className="w-full">
                <CardHeader>
                    <CardTitle className="text-lg">Recent Orders</CardTitle>
                    <CardAction>
                        <Button variant="outline" size="sm" onClick={() => navigate("/orders")}>View all</Button>
                    </CardAction>
                </CardHeader>
                <CardContent>
                    <Table className="border">
                        <TableHeader>
                            <TableRow className="border-b">
                                <TableHead className="border-r border-border font-bold">Order No.</TableHead>
                                <TableHead className="border-r border-border font-bold">Customer</TableHead>
                                <TableHead className="border-r border-border font-bold">Status</TableHead>
                                <TableHead className="font-bold">Created At</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {recentOrders.length === 0 ? (
                                <TableRow className="border-b">
                                    <TableCell className="border-r border-border text-center text-gray-500" colSpan={4}>No orders yet.</TableCell>
                                </TableRow>
                            ) : (
                                recentOrders.map((order) => (
                                    <TableRow className="border-b" key={order.uuid}>
                                        <TableCell className="border-r border-border">{order.orderNo}</TableCell>
                                        <TableCell className="border-r border-border">{order.customer.name}</TableCell>
                                        <TableCell className="border-r border-border">
                                            <Badge className="text-md font-semibold" variant={order.status === "COMPLETED" ? "success" : order.status === "PENDING" ? "warning" : "destructive"}>
                                                {order.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{FormatDate(order.createdAt)}</TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}

export default Dashboard;
