import { useWallet } from './useWallet';
import { useCallback } from 'react';

export const useWalletConnection = () => {
  const { walletState, connectWallet, disconnectWallet } = useWallet();

  const isConnected = walletState.isConnected;
  const isConnecting = walletState.isConnecting;
  const address = walletState.address;
  const error = walletState.error;

  const formatAddress = useCallback((addr: string) => {
    if (!addr) return '';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  }, []);

  const isMetaMaskInstalled = useCallback(() => {
    return typeof window !== 'undefined' && window.ethereum && window.ethereum.isMetaMask;
  }, []);

  return {
    isConnected,
    isConnecting,
    address,
    error,
    
    connectWallet,
    disconnectWallet,
    
    formatAddress,
    isMetaMaskInstalled,
  };
};