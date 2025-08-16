import React, { useState, useEffect, useRef } from "react";
import { User, Search, Heart, ShoppingBag } from "lucide-react";
import logoBlack from "/assets/logoblack.png"; // adjust path if needed
import logoWhite from "/assets/logowhite.png"; // adjust path if needed
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import AuthModal from './AuthModal';

interface NavbarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  onCategoryFilter?: (category: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentPage, onPageChange, onCategoryFilter }) => {
  const [scrolled, setScrolled] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, logout } = useAuth();
  const { itemCount, toggleCart } = useCart();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleLogout = async () => {
    try {
      await logout();
      setShowUserMenu(false);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleProfileClick = () => {
    onPageChange('profile');
    setShowUserMenu(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    if (showUserMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showUserMenu]);

  // Close dropdown when user changes
  useEffect(() => {
    setShowUserMenu(false);
  }, [user]);

  const isHomePage = currentPage === "home";

  // Dynamic background classes
  const navbarStyles = isHomePage
    ? scrolled
      ? "bg-white/90 shadow-sm border-b border-neutral-200 backdrop-blur-sm"
      : "bg-transparent border-transparent"
    : "bg-white/90 shadow-sm border-b border-neutral-200 backdrop-blur-sm";

  // Determine logo
  const logoSrc =
    isHomePage && !scrolled
      ? logoWhite // not scrolled on home
      : logoBlack; // scrolled or not home

  const handleMenuClick = (label: string, page: string) => {
    if ((label === "Dresses" || label === "Sets") && onCategoryFilter) {
      onPageChange("shop");
      onCategoryFilter(label);
    } else {
      onPageChange(page);
    }
  };

  const menuItems = [
    { label: "Dresses", page: "dresses" },
    { label: "Sets", page: "sets" },
    { label: "Shop", page: "shop" },
    { label: "About Us", page: "about" },
    { label: "Contact", page: "contact" },
  ];

  return (
    <div
      className={`fixed top-0 left-0 z-50 flex items-center justify-between text-lg uppercase ${navbarStyles}`}
      style={{
        width: 'calc(100vw - (100vw - 100%))',
        paddingLeft: '3rem',
        paddingRight: '3rem',
        paddingTop: '1rem',
        paddingBottom: '1rem',
        transition: 'background-color 300ms ease-in-out, border-color 300ms ease-in-out, backdrop-filter 300ms ease-in-out'
      }}
    >
      {/* Logo */}
      <div className="cursor-pointer" onClick={() => onPageChange("home")}>
        <img src={logoSrc} alt="Logo" className="h-16 w-auto transition-all duration-300" />
      </div>

      {/* Navigation Links */}
      <div className="flex space-x-10 font-medium">
        {menuItems.map(({ label, page }) => (
          <button
            key={page}
            onClick={() => handleMenuClick(label, page)}
            className={`${
              isHomePage
                ? scrolled
                  ? "text-black"
                  : "text-white"
                : "text-black"
            } transition-colors duration-300 ${
              currentPage === page ? "font-semibold" : ""
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Icons */}
      <div className="flex space-x-6 items-center">
        <Search
          className={`w-7 h-7 ${
            isHomePage
              ? scrolled
                ? "text-black"
                : "text-white"
              : "text-black"
          } transition-colors duration-300 cursor-pointer hover:opacity-70`}
        />
        <Heart
          className={`w-7 h-7 ${
            isHomePage
              ? scrolled
                ? "text-black"
                : "text-white"
              : "text-black"
          } transition-colors duration-300 cursor-pointer hover:opacity-70`}
        />
        <div className="relative cursor-pointer" onClick={toggleCart}>
          <ShoppingBag
            className={`w-7 h-7 ${
              isHomePage
                ? scrolled
                  ? "text-black"
                  : "text-white"
                : "text-black"
            } transition-colors duration-300 hover:opacity-70`}
          />
          {itemCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
              {itemCount > 99 ? '99+' : itemCount}
            </span>
          )}
        </div>
        
        {/* User Authentication */}
        <div className="relative" ref={dropdownRef}>
          {user ? (
            <div>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className={`flex items-center space-x-2 ${
                  isHomePage
                    ? scrolled
                      ? "text-black"
                      : "text-white"
                    : "text-black"
                } transition-colors duration-300 hover:opacity-70`}
              >
                <User className="w-7 h-7" />
                <span className="text-sm hidden md:block">
                  {user.displayName || user.email?.split('@')[0]}
                </span>
              </button>
              
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                <div className="p-4 border-b border-gray-200">
                  <p className="font-medium text-base text-gray-900">{user.displayName || user.email}</p>
                  <p className="text-sm text-gray-500 mt-1">{user.email}</p>
                </div>
                <div className="py-2">
                  <button
                    onClick={handleProfileClick}
                    className="w-full text-left px-4 py-3 text-base text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    My Account
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-3 text-base text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => setShowAuthModal(true)}
              className={`flex items-center justify-center ${
                isHomePage
                  ? scrolled
                    ? "text-black"
                    : "text-white"
                  : "text-black"
              } transition-colors duration-300 hover:opacity-70`}
            >
              <User className="w-7 h-7" />
            </button>
          )}
        </div>
      </div>
      
      {/* Auth Modal */}
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />
    </div>
  );
};

export default Navbar;
