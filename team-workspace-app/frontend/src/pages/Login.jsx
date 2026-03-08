import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BoltIcon } from '@heroicons/react/24/outline';
import { useAuthStore } from '../store/authStore';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const { login, register, loading, error } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = isLogin
      ? await login(formData.email, formData.password)
      : await register(formData.name, formData.email, formData.password);

    if (success) {
      navigate('/app');
    }
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f7f1e4_0%,#efe2c8_100%)] px-4 py-12">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-stone-200 bg-[#fffdf8] shadow-[0_30px_80px_rgba(87,63,24,0.12)] lg:grid lg:grid-cols-[1.1fr_0.9fr]">
        <section className="relative hidden overflow-hidden bg-[radial-gradient(circle_at_top_left,#fbbf24_0%,#fb923c_35%,#292524_100%)] p-12 text-white lg:block">
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.12),transparent_45%)]" />
          <div className="relative">
            <div className="inline-flex items-center gap-3 rounded-full bg-white/10 px-4 py-2 text-sm backdrop-blur">
              <BoltIcon className="h-5 w-5" />
              Nexus Workspace
            </div>
            <h1 className="mt-10 max-w-md text-5xl font-semibold leading-tight">
              Team chat, tasks, files and notifications in one place.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-white/80">
              Create a workspace, open channels, upload files, store chat history in MongoDB, and keep work moving with task tracking.
            </p>
            <div className="mt-12 grid gap-4">
              <div className="rounded-3xl bg-white/10 p-5 backdrop-blur">
                <p className="text-sm font-semibold">Realtime channel chat</p>
                <p className="mt-2 text-sm text-white/80">Messages are stored and broadcast live through WebSockets.</p>
              </div>
              <div className="rounded-3xl bg-white/10 p-5 backdrop-blur">
                <p className="text-sm font-semibold">Task board and notifications</p>
                <p className="mt-2 text-sm text-white/80">Track work, update status, and review notification history from the same workspace.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="p-8 sm:p-12">
          <Link to="/" className="inline-flex items-center gap-3 text-stone-900">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg">
              <BoltIcon className="h-6 w-6" />
            </div>
            <span className="text-2xl font-semibold tracking-tight">Nexus</span>
          </Link>

          <div className="mt-12">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-stone-500">
              {isLogin ? 'Welcome back' : 'Create account'}
            </p>
            <h2 className="mt-3 text-4xl font-semibold text-stone-900">
              {isLogin ? 'Sign in to your workspace' : 'Create your workspace account'}
            </h2>
            <p className="mt-3 text-sm leading-6 text-stone-600">
              {isLogin
                ? 'Use your email and password to open the app.'
                : 'Registration signs you in immediately and stores your account in the database.'}
            </p>
          </div>

          {error ? (
            <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {!isLogin ? (
              <div>
                <label className="mb-2 block text-sm font-medium text-stone-700">Full name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-amber-400"
                  placeholder="Abhi Kumar"
                />
              </div>
            ) : null}

            <div>
              <label className="mb-2 block text-sm font-medium text-stone-700">Work email</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-amber-400"
                placeholder="name@company.com"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-stone-700">Password</label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-amber-400"
                placeholder="Enter password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-stone-900 px-4 py-4 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:opacity-60"
            >
              {loading ? 'Please wait...' : isLogin ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <p className="mt-8 text-sm text-stone-600">
            {isLogin ? "Don't have an account?" : 'Already registered?'}{' '}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="font-semibold text-amber-700 transition hover:text-amber-900"
            >
              {isLogin ? 'Sign up' : 'Log in'}
            </button>
          </p>
        </section>
      </div>
    </div>
  );
};

export default Login;
