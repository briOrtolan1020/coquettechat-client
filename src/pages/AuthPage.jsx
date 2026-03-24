import AuthCard from '../components/AuthCard';

export default function AuthPage(props) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-dreamy p-6">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute left-10 top-10 h-40 w-40 rounded-full bg-pink-200/40 blur-3xl" />
        <div className="absolute bottom-8 right-12 h-64 w-64 rounded-full bg-purple-200/40 blur-3xl" />
      </div>
      <div className="relative z-10 w-full max-w-md">
        <AuthCard {...props} />
      </div>
    </div>
  );
}
