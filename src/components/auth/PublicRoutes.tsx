import { Navigate, Outlet } from "react-router";

function PublicRoutes() {
  const token = localStorage.getItem('accessToken');

  return token ? <Navigate to='/' /> : <Outlet />;
}

export default PublicRoutes;