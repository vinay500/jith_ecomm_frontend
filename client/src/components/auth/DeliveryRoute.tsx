import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';

const DeliveryRoute = () => {
    const { userInfo } = useSelector((state: RootState) => state.auth);
    return userInfo && userInfo.role === 'delivery' ? (
        <Outlet />
    ) : (
        <Navigate to='/login' replace />
    );
};

export default DeliveryRoute;
