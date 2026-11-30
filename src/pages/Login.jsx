import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GitBranch } from 'lucide-react';
import Logo from '../components/Logo';
import { usePortfolio } from '../context/PortfolioContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '', keep: true });
  const [error, setError] = useState('');
  const { update } = usePortfolio();
  const navigate = useNavigate();
  const change = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email address.');
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');
    update({ username: 'omar-dev' });
    navigate('/review');
  };

  return (
    <div className="login-page">
      <aside className="login-side">
        <Logo light />
        <div>
          <h1>Your next portfolio is already on GitHub.</h1>
          <p className="lead muted-d">Pick up where you left off. Your drafts, themes and published page are waiting.</p>
          <div className="login-card">
            <div className="between"><span className="mono lime">omar-dev</span><span className="badge badge-dark">Last edited today</span></div>
            <i className="skel w1" /><i className="skel w2" /><i className="skel w3" />
            <div className="row"><span className="tag tag-d">4 projects</span><span className="tag tag-d">Midnight theme</span><span className="badge badge-lime">AI polished</span></div>
          </div>
        </div>
        <span className="small muted-d">Built with React Hooks, React Router and Design Thinking</span>
      </aside>
      <main className="login-form">
        <form onSubmit={submit} noValidate>
          <h1>Log in</h1>
          <p className="lead muted">Welcome back. Choose how you want to sign in.</p>
          <button type="button" className="btn btn-dark btn-block" onClick={() => navigate('/connect')}><GitBranch size={18} /> Continue with GitHub</button>
          <div className="divider"><span className="small muted">or with email</span></div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" className="input" type="email" placeholder="you@example.com" value={form.email} onChange={change('email')} />
          <div className="between"><label className="label" htmlFor="pw">Password</label><a className="link small" href="#forgot">Forgot password?</a></div>
          <input id="pw" className="input" type="password" placeholder="At least 8 characters" value={form.password} onChange={change('password')} />
          <label className="row"><input type="checkbox" checked={form.keep} onChange={change('keep')} /> Keep me logged in</label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-block" type="submit">Log in</button>
          <p className="center muted">New to PortfolioGenie? <Link to="/signup" className="link">Create an account</Link></p>
        </form>
      </main>
    </div>
  );
}
