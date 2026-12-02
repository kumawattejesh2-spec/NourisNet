import { Outlet, Link } from "react-router-dom";
export function AuthLayout() { return <main className="auth-page"><Link to="/" className="brand"><span className="brand-mark">✳</span><span>Nourish<span>Net</span></span></Link><Outlet /></main>; }
