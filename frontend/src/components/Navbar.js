import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useFamily } from '../context/FamilyContext';
import './Navbar.css';

const Navbar = () => {
  const { logout } = useAuth();
  const { currentFamily, userFamilies, switchFamily } = useFamily();
  const location = useLocation();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const navItems = [
    { path: '/dashboard/recipes', label: 'Recipes' },
    { path: '/dashboard/calendar', label: 'Weekly Calendar' },
    { path: '/dashboard/inventory', label: 'Inventory' },
    { path: '/dashboard/grocery', label: 'Grocery List' }
  ];

  const handleFamilyChange = (family) => {
    switchFamily(family);
    setIsDropdownOpen(false);
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/dashboard/recipes" className="navbar-logo">
          FamilyFood
        </Link>
      </div>

      <div className="navbar-menu">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`navbar-link ${location.pathname === item.path ? 'active' : ''}`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="navbar-right">
        {/* Family Dropdown */}
        <div className="family-dropdown">
          <button
            className="family-dropdown-toggle"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            {currentFamily ? currentFamily.name : 'Select Family'}
            <span className="dropdown-arrow">▼</span>
          </button>
          
          {isDropdownOpen && (
            <div className="family-dropdown-menu">
              {userFamilies.map((family) => (
                <button
                  key={family._id}
                  className={`family-dropdown-item ${currentFamily?._id === family._id ? 'active' : ''}`}
                  onClick={() => handleFamilyChange(family)}
                >
                  {family.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Logout Button */}
        <button onClick={handleLogout} className="navbar-logout">
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar; 