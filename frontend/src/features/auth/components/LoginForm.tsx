import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Mail, Lock, Loader2, Wallet, ArrowRight } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../slice';
import type { AppDispatch, RootState } from '../../../store';
import { useNavigate, Link } from 'react-router-dom';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginForm = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state: RootState) => state.auth);
  
  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    const result = await dispatch(loginUser(data));
    if (loginUser.fulfilled.match(result)) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex" id="login-page">
      {/* Left — Branding Panel */}
      <div className="hidden lg:flex lg:w-[480px] xl:w-[520px] flex-col justify-between p-12 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 40%, #818cf8 100%)',
        }}
      >
        {/* Subtle grid pattern overlay */}
        <div className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="bg-white/20 backdrop-blur-sm p-2.5 rounded-xl">
            <Wallet className="h-6 w-6 text-white" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">Marcari</span>
        </div>

        {/* Hero copy */}
        <div className="relative z-10 space-y-6">
          <h1 className="text-4xl xl:text-[2.75rem] font-bold text-white leading-[1.15] tracking-tight">
            Your finances,<br />
            beautifully<br />
            organized.
          </h1>
          <p className="text-indigo-100 text-lg leading-relaxed max-w-sm">
            Track expenses, set budgets, and understand your spending habits with clear, actionable analytics.
          </p>
          
          {/* Feature pills */}
          <div className="flex flex-wrap gap-2 pt-2">
            {['Smart Analytics', 'Budget Alerts', 'Category Tracking'].map(feature => (
              <span key={feature} className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-white/15 text-white backdrop-blur-sm border border-white/10">
                {feature}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom attribution */}
        <p className="relative z-10 text-indigo-200 text-sm">
          © {new Date().getFullYear()} Marcari. All rights reserved.
        </p>
      </div>

      {/* Right — Form Panel */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-16 xl:px-20" style={{ background: 'var(--surface-1)' }}>
        <div className="w-full max-w-[400px] mx-auto">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-10">
            <div className="p-2 rounded-xl" style={{ background: 'linear-gradient(135deg, #4f46e5, #6366f1)' }}>
              <Wallet className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Marcari</span>
          </div>

          <div className="space-y-2 mb-8">
            <h2 className="text-display" style={{ color: 'var(--text-primary)', fontSize: '1.75rem' }}>Welcome back</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
              Sign in to continue to your dashboard.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} id="login-form">
            
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg text-sm" style={{ background: 'var(--danger-50)', color: 'var(--danger-600)', border: '1px solid var(--danger-100)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>
                {error}
              </div>
            )}

            <div>
              <label className="label" htmlFor="login-email">Email address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-[18px] w-[18px]" style={{ color: 'var(--text-tertiary)' }} />
                </div>
                <input
                  {...register('email')}
                  type="email"
                  id="login-email"
                  className="input"
                  style={{ paddingLeft: '40px' }}
                  placeholder="you@example.com"
                />
              </div>
              {errors.email && <p className="mt-1.5 text-sm" style={{ color: 'var(--danger-500)' }}>{errors.email.message}</p>}
            </div>

            <div>
              <label className="label" htmlFor="login-password">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-[18px] w-[18px]" style={{ color: 'var(--text-tertiary)' }} />
                </div>
                <input
                  {...register('password')}
                  type="password"
                  id="login-password"
                  className="input"
                  style={{ paddingLeft: '40px' }}
                  placeholder="••••••••"
                />
              </div>
              {errors.password && <p className="mt-1.5 text-sm" style={{ color: 'var(--danger-500)' }}>{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
              id="login-submit"
              style={{ padding: '12px 20px', fontSize: '0.9375rem' }}
            >
              {loading ? <Loader2 className="animate-spin h-5 w-5" /> : (
                <>
                  Sign in
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm" style={{ color: 'var(--text-tertiary)' }}>
            Don't have an account?{' '}
            <Link to="/register" className="font-medium hover:underline" style={{ color: 'var(--text-brand)' }}>
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
