import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { DEMO_ADMIN, DEMO_CUSTOMER, ensureSeedUsers, useAuth } from '../store/auth';

export default function Auth({ mode = 'login' }) {
  const isLogin = mode === 'login';
  const { user, login, signup } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { ensureSeedUsers(); }, []);
  useEffect(() => { setError(''); }, [mode]);

  // Already signed in → go where they were heading.
  useEffect(() => {
    if (user) navigate(next || (user.role === 'admin' ? '/admin' : '/account'), { replace: true });
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) return setError('Please enter a valid email address.');
    if (!isLogin) {
      if (form.name.trim().length < 2) return setError('Please enter your name.');
      if (form.phone && !/^(09|\+639)\d{9}$/.test(form.phone.replace(/[\s-]/g, ''))) return setError('Enter a valid PH mobile number, e.g. 0917 123 4567.');
      if (form.password.length < 6) return setError('Use at least 6 characters for your password.');
      if (form.password !== form.confirm) return setError('Passwords don’t match.');
    } else if (!form.password) return setError('Please enter your password.');
    setBusy(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await signup(form);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const fillDemo = (d) => setForm((f) => ({ ...f, email: d.email, password: d.password }));
  const q = next ? `?next=${encodeURIComponent(next)}` : '';

  return (
    <div className="page auth-page">
      <div className="auth-shell">
        <aside className="auth-art" aria-hidden="true">
          <img src="/images/products/wax-seal-invitation.jpg" alt="" />
          <div className="auth-art-note">
            <span className="script-accent left">for your big day</span>
            <p>Save your details, follow your orders and keep every conversation with us in one place.</p>
          </div>
        </aside>

        <div className="auth-card">
          <div className="auth-tabs" role="tablist">
            <Link to={`/login${q}`} className={isLogin ? 'on' : ''} role="tab" aria-selected={isLogin}>Log in</Link>
            <Link to={`/signup${q}`} className={!isLogin ? 'on' : ''} role="tab" aria-selected={!isLogin}>Sign up</Link>
          </div>
          <h1>{isLogin ? 'Welcome back' : 'Create your account'}</h1>
          <p className="muted">{isLogin ? 'Log in to see your orders and messages.' : 'It only takes a minute. Guests can still check out without an account.'}</p>

          <form onSubmit={submit} noValidate className="auth-form">
            {!isLogin && (
              <label className="field"><span>Full name</span><input value={form.name} onChange={set('name')} autoComplete="name" /></label>
            )}
            <label className="field"><span>Email</span><input type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
            {!isLogin && (
              <label className="field"><span>Mobile number <em>(optional)</em></span><input value={form.phone} onChange={set('phone')} placeholder="0917 123 4567" autoComplete="tel" /></label>
            )}
            <label className="field pw-field">
              <span>Password</span>
              <input type={show ? 'text' : 'password'} value={form.password} onChange={set('password')} autoComplete={isLogin ? 'current-password' : 'new-password'} />
              <button type="button" className="icon-btn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </label>
            {!isLogin && (
              <label className="field"><span>Confirm password</span><input type={show ? 'text' : 'password'} value={form.confirm} onChange={set('confirm')} autoComplete="new-password" /></label>
            )}
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="btn btn-primary btn-block" disabled={busy}>
              {busy ? <><Loader2 size={16} className="spin" /> Please wait…</> : isLogin ? 'Log in' : 'Create account'}
            </button>
          </form>

          {isLogin && (
            <div className="demo-box">
              <strong>Prototype demo accounts</strong>
              <button type="button" onClick={() => fillDemo(DEMO_ADMIN)}>Admin: {DEMO_ADMIN.email} / {DEMO_ADMIN.password}</button>
              <button type="button" onClick={() => fillDemo(DEMO_CUSTOMER)}>Customer: {DEMO_CUSTOMER.email} / {DEMO_CUSTOMER.password}</button>
              <small>Accounts are saved in this browser only.</small>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
