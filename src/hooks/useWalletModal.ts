import { useContext } from 'react';
import { WalletModalContext } from '../components/WalletModal/WalletModalProvider';

export const useWalletModal = () => {
  const context = useContext(WalletModalContext);
  if (context === undefined) {
    throw new Error('useWalletModal must be used within a WalletModalProvider');
  }
  return context;
};
