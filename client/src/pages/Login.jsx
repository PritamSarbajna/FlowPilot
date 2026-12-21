import { useLocation } from 'react-router-dom';

import AuthLayout from '../components/AuthLayout';
import LoginForm from '../components/auth/LoginForm';

export default function Login() {
  const location = useLocation();
  const message = location.state?.message || '';

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue to your FlowPilot workspace."
    >
      <LoginForm successMessage={message} />
    </AuthLayout>
  );
}
