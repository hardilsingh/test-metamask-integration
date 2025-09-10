import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Copy, ExternalLink, Check, AlertCircle, Loader2 } from 'lucide-react';
import { useWalletConnection, useCopyToClipboard } from '../../hooks';
import { Toast } from '../Toast/Toast';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WalletModal: React.FC<WalletModalProps> = ({ isOpen, onClose }) => {
  const { 
    isConnected, 
    address, 
    isConnecting, 
    error, 
    connectWallet, 
    disconnectWallet, 
    formatAddress, 
    isMetaMaskInstalled 
  } = useWalletConnection();
  const { copied, copyToClipboard } = useCopyToClipboard();
  const [isAnimating, setIsAnimating] = useState(false);
  const [showToast, setShowToast] = useState(false);

  // Handle modal animation
  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Handle copy address
  const handleCopyAddress = async () => {
    if (address) {
      const success = await copyToClipboard(address);
      if (success) {
        setShowToast(true);
      }
    }
  };

  // Handle disconnect
  const handleDisconnect = () => {
    disconnectWallet();
    onClose();
  };

  if (!isOpen) return null;

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
          isAnimating ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
      />
      
      {/* Modal */}
      <div 
        className={`relative bg-white rounded-2xl shadow-2xl max-w-md w-full transform transition-all duration-300 ${
          isAnimating 
            ? 'scale-100 opacity-100 translate-y-0' 
            : 'scale-95 opacity-0 translate-y-4'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900">
            {isConnected ? 'Wallet Connected' : 'Connect Wallet'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {isConnected ? (
            // Connected State
            <div className="space-y-6">
              {/* Success Animation */}
              <div className="flex justify-center">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
                  <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                    <Check className="w-5 h-5 text-white" />
                  </div>
                </div>
              </div>

              {/* Wallet Info */}
              <div className="text-center">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  MetaMask Connected
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Your wallet is successfully connected
                </p>
                
                {/* Address Display */}
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <p className="text-xs text-gray-500 mb-1">Connected Address</p>
                  <div className="flex items-center justify-center space-x-2">
                    <code className="text-sm font-mono text-gray-900">
                      {address && formatAddress(address)}
                    </code>
                    <button
                      onClick={handleCopyAddress}
                      className="p-1 hover:bg-gray-200 rounded transition-colors duration-200"
                      title="Copy address"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Copy className="w-4 h-4 text-gray-500" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-3">
                  <button
                    onClick={handleDisconnect}
                    className="w-full bg-red-50 text-red-600 hover:bg-red-100 py-3 px-4 rounded-lg font-medium transition-colors duration-200"
                  >
                    Disconnect Wallet
                  </button>
                </div>
              </div>
            </div>
          ) : (
            // Not Connected State
            <div className="space-y-6">
              {/* MetaMask Installation Check */}
              {!isMetaMaskInstalled() ? (
                <div className="text-center">
                  <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertCircle className="w-8 h-8 text-orange-500" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    MetaMask Not Found
                  </h3>
                  <p className="text-sm text-gray-600 mb-6">
                    Please install MetaMask to connect your wallet
                  </p>
                  <a
                    href="https://metamask.io/download/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-3 px-6 rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Install MetaMask</span>
                  </a>
                </div>
              ) : (
                // MetaMask Available
                <div className="text-center">
                  <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                      {/* Crypto/Blockchain Logo */}
                      <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="currentColor"/>
                        <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" fill="none"/>
                        <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" fill="none"/>
                        <circle cx="12" cy="7" r="1" fill="white"/>
                        <circle cx="12" cy="12" r="1" fill="white"/>
                        <circle cx="12" cy="17" r="1" fill="white"/>
                      </svg>
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Connect to MetaMask
                  </h3>
                  <p className="text-sm text-gray-600 mb-6">
                    Connect your MetaMask wallet to access blockchain features
                  </p>

                  {/* Error Display */}
                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                      <p className="text-sm text-red-600">{error}</p>
                    </div>
                  )}

                  {/* Connect Button */}
                  <button
                    onClick={connectWallet}
                    disabled={isConnecting}
                    className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:from-gray-400 disabled:to-gray-500 text-white py-3 px-6 rounded-lg font-medium transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl"
                  >
                    {isConnecting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Connecting...</span>
                      </>
                    ) : (
                      <>
                        {/* MetaMask Fox Logo */}
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M21.5 2.5L12 8.5L2.5 2.5L12 14.5L21.5 2.5Z" fill="currentColor"/>
                          <path d="M12 8.5L21.5 2.5L12 14.5L2.5 2.5L12 8.5Z" fill="currentColor"/>
                          <circle cx="12" cy="8.5" r="2" fill="white"/>
                        </svg>
                        <span>Connect MetaMask</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Toast Notification */}
      <Toast
        message="Address copied to clipboard!"
        type="success"
        isVisible={showToast}
        onClose={() => setShowToast(false)}
      />
    </div>
  );

  return createPortal(modalContent, document.body);
};
