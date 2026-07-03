import { useEffect, useState } from "react";
import { getDashboard } from "@/api/dashboard";

function Dashboard() {
    const [data, setData] = useState(null);

    useEffect(() => {
        getDashboard()
            .then((res) => setData(res.data))
            .catch((err) => console.log(err));
    }, []);

    return <div>Dashboard: {JSON.stringify(data)}</div>;
}

export default Dashboard;