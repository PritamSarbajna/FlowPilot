import AuthLayout from '../components/AuthLayout';
import RegisterForm from '../components/auth/RegisterForm';

export default function Register() {
  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start understanding and improving your website."
    >
      <RegisterForm />
    </AuthLayout>
  );
}
