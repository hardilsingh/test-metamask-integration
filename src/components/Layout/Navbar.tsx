import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Wallet, Copy, LogOut } from 'lucide-react';
import { useWalletConnection, useWalletModal, useCopyToClipboard } from '../../hooks';
import { Toast } from '../Toast/Toast';

export const Navbar: React.FC = () => {
  const { 
    isConnected, 
    address, 
    disconnectWallet, 
    formatAddress 
  } = useWalletConnection();
  const { openModal } = useWalletModal();
  const { copied, copyToClipboard } = useCopyToClipboard();
  const [showToast, setShowToast] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  // Handle copy address
  const handleCopyAddress = async () => {
    if (address) {
      const success = await copyToClipboard(address);
      if (success) {
        setShowToast(true);
      }
    }
  };

  // Handle wallet button click
  const handleWalletClick = () => {
    openModal();
  };

  return (
    <nav className="bg-white/90 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2 group">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-emerald-500 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                <Home className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">
                PropChain
              </span>
            </Link>
          </div>
          
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className={`px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                isActive('/') 
                  ? 'text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              Home
            </Link>
            <Link
              to="/listings"
              className={`px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                isActive('/listings') 
                  ? 'text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              Listings
            </Link>
            <Link
              to="/favorites"
              className={`px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                isActive('/favorites') 
                  ? 'text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              Favorites
            </Link>
            <Link
              to="/dashboard"
              className={`px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                isActive('/dashboard') 
                  ? 'text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              Dashboard
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            {isConnected ? (
              // Connected State - Show address with dropdown
              <div className="relative group">
                <button
                  onClick={handleWalletClick}
                  className="flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                >
                  <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                  <span className="hidden sm:block font-mono text-sm">
                    {address && formatAddress(address)}
                  </span>
                </button>
                
                {/* Quick Actions Dropdown */}
                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="py-2">
                    <button
                      onClick={handleCopyAddress}
                      className="w-full flex items-center space-x-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                    >
                      {copied ? (
                        <span className="w-4 h-4 text-emerald-500">✓</span>
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      <span>{copied ? 'Copied!' : 'Copy Address'}</span>
                    </button>
                    <button
                      onClick={() => {
                        disconnectWallet();
                      }}
                      className="w-full flex items-center space-x-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Disconnect</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              // Not Connected State
              <button
                onClick={handleWalletClick}
                className="flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <Wallet className="w-4 h-4" />
                <span className="hidden sm:block">Connect Wallet</span>
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Toast Notification */}
      <Toast
        message="Address copied to clipboard!"
        type="success"
        isVisible={showToast}
        onClose={() => setShowToast(false)}
      />
    </nav>
  );
};