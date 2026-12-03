import { Link } from "react-router-dom"
import "./Navbar.css"

const Navbar = ({ user, onLogout }) => (
  <header className="site-header">
    <div className="site-header__inner">
      <Link className="site-header__brand" to="/home" aria-label="ATHLETIX dashboard">
        <span className="site-header__mark">A</span>
        <span>
          <strong>ATHLETIX</strong>
          <small>Sports Training &amp; Performance Tracker</small>
        </span>
      </Link>
      <div className="site-header__account">
        <span className="site-header__welcome">Welcome, {user.name}</span>
        <button type="button" className="site-header__logout" onClick={onLogout}>Log out</button>
      </div>
    </div>
  </header>
)

export default Navbar
