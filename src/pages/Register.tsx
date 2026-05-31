import { Navigate, useSearchParams } from 'react-router-dom';

const Register = () => {
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  // Registration and Login are unified under the new OTP flow
  return <Navigate to={`/login?redirect=${encodeURIComponent(redirect)}`} replace />;
};

export default Register;
