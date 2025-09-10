import React, { createContext, useState, ReactNode } from 'react';
import { WalletModal } from './WalletModal';

interface WalletModalContextType {
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
}

export const WalletModalContext = createContext<WalletModalContextType | undefined>(undefined);

interface WalletModalProviderProps {
  children: ReactNode;
}

export const WalletModalProvider: React.FC<WalletModalProviderProps> = ({ children }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  return (
    <WalletModalContext.Provider value={{ isModalOpen, openModal, closeModal }}>
      {children}
      <WalletModal isOpen={isModalOpen} onClose={closeModal} />
    </WalletModalContext.Provider>
  );
};
