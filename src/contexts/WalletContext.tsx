import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { WalletState, WalletContextType } from '../types';


declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean;
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, callback: (...args: unknown[]) => void) => void;
      removeListener: (event: string, callback: (...args: unknown[]) => void) => void;
      selectedAddress: string | null;
      chainId: string;
    };
  }
}

export const WalletContext = createContext<WalletContextType | undefined>(undefined);

interface WalletProviderProps {
  children: ReactNode;
}

export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  const [walletState, setWalletState] = useState<WalletState>({
    isConnected: false,
    address: null,
    chainId: null,
    isConnecting: false,
    error: null,
  });

  const isMetaMaskInstalled = () => {
    return typeof window !== 'undefined' && window.ethereum && window.ethereum.isMetaMask;
  };


  const connectWallet = async () => {
    if (!isMetaMaskInstalled()) {
      setWalletState(prev => ({
        ...prev,
        error: 'MetaMask is not installed. Please install MetaMask to continue.',
      }));
      return;
    }

    setWalletState(prev => ({ ...prev, isConnecting: true, error: null }));

    try {
      const accounts = await window.ethereum!.request({
        method: 'eth_requestAccounts',
      }) as string[];

      if (accounts.length > 0) {
        const chainId = await window.ethereum!.request({
          method: 'eth_chainId',
        }) as string;

        setWalletState({
          isConnected: true,
          address: accounts[0],
          chainId,
          isConnecting: false,
          error: null,
        });

        localStorage.setItem('walletConnected', 'true');
        localStorage.setItem('walletAddress', accounts[0]);
      }
    } catch (error: unknown) {
      setWalletState(prev => ({
        ...prev,
        isConnecting: false,
        error: error instanceof Error ? error.message : 'Failed to connect wallet',
      }));
    }
  };

  const disconnectWallet = () => {
    setWalletState({
      isConnected: false,
      address: null,
      chainId: null,
      isConnecting: false,
      error: null,
    });

    localStorage.removeItem('walletConnected');
    localStorage.removeItem('walletAddress');
  };

  const copyAddress = async () => {
    if (walletState.address) {
      try {
        await navigator.clipboard.writeText(walletState.address);
        return true;
      } catch (error) {
        console.error('Failed to copy address:', error);
        return false;
      }
    }
    return false;
  };

  const switchAccount = async () => {
    if (!isMetaMaskInstalled()) return;

    try {
      const accounts = await window.ethereum!.request({
        method: 'eth_requestAccounts',
      }) as string[];

      if (accounts.length > 0 && accounts[0] !== walletState.address) {
        setWalletState(prev => ({
          ...prev,
          address: accounts[0],
        }));
        localStorage.setItem('walletAddress', accounts[0]);
      }
    } catch (error) {
      console.error('Failed to switch account:', error);
    }
  };

  useEffect(() => {
    const checkExistingConnection = async () => {
      if (!isMetaMaskInstalled()) return;

      const isConnected = localStorage.getItem('walletConnected') === 'true';
      const savedAddress = localStorage.getItem('walletAddress');

      if (isConnected && savedAddress) {
        try {
          const accounts = await window.ethereum!.request({
            method: 'eth_accounts',
          }) as string[];

          if (accounts.includes(savedAddress)) {
            const chainId = await window.ethereum!.request({
              method: 'eth_chainId',
            }) as string;

            setWalletState({
              isConnected: true,
              address: savedAddress,
              chainId,
              isConnecting: false,
              error: null,
            });
          } else {
            localStorage.removeItem('walletConnected');
            localStorage.removeItem('walletAddress');
          }
        } catch (error) {
          console.error('Error checking existing connection:', error);
          localStorage.removeItem('walletConnected');
          localStorage.removeItem('walletAddress');
        }
      }
    };

    checkExistingConnection();
  }, []);

  useEffect(() => {
    if (!isMetaMaskInstalled()) return;

    const handleAccountsChanged = (...args: unknown[]) => {
      const accounts = args[0] as string[];
      if (accounts.length === 0) {
        // User disconnected
        disconnectWallet();
      } else if (accounts[0] !== walletState.address) {
        // User switched accounts
        setWalletState(prev => ({
          ...prev,
          address: accounts[0],
        }));
        localStorage.setItem('walletAddress', accounts[0]);
      }
    };

    const handleChainChanged = (...args: unknown[]) => {
      const chainId = args[0] as string;
      setWalletState(prev => ({
        ...prev,
        chainId,
      }));
    };

    window.ethereum!.on('accountsChanged', handleAccountsChanged);
    window.ethereum!.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum!.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum!.removeListener('chainChanged', handleChainChanged);
    };
  }, [walletState.address]);

  const value: WalletContextType = {
    walletState,
    connectWallet,
    disconnectWallet,
    copyAddress,
    switchAccount,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};
