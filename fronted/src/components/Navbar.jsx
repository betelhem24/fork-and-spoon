import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo">
          🍴 Fork & Spoon
        </Link>

        <div className="nav-links">
          <NavLink to="/" end className={({ isActive }) => isActive ? "active-link" : ""}>Home</NavLink>
          <NavLink to="/recipes" className={({ isActive }) => isActive ? "active-link" : ""}>Recipes</NavLink>

          {user ? (
            <>
              <NavLink to="/my-recipes" className={({ isActive }) => isActive ? "active-link" : ""}>My Recipes</NavLink>
              <NavLink to="/favorites" className={({ isActive }) => isActive ? "active-link" : ""}>Favorites</NavLink>
              <NavLink to="/add-recipe" className={({ isActive }) => isActive ? "btn-primary active-button" : "btn-primary"}>Add Recipe</NavLink>
              <NavLink to={`/profile/${user.id}`} className={({ isActive }) => isActive ? "active-link" : ""}>Profile</NavLink>
              <button onClick={handleLogout} className="btn-secondary">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">Login</Link>
              <Link to="/signup" className="btn-primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
