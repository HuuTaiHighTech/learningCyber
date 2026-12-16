import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { getAuthToken, getAuthUser } from './interceptors'

const ProtectedRoute = ({ requiredRole }) => {
  const location = useLocation()
  const accessToken = getAuthToken()

  if (!accessToken?.trim()) {
    return <Navigate to="/sign-in" replace state={{ from: location }} />
  }

  const user = getAuthUser()
  if (requiredRole && user?.maLoaiNguoiDung !== requiredRole) {
    return <Navigate to="/403" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
