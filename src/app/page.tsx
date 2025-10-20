'use client'

import React, { useState, useEffect } from 'react';
import { ConnectWallet, Wallet, WalletDropdown, WalletDropdownLink, WalletDropdownDisconnect } from '@coinbase/onchainkit/wallet';
import { Address, Avatar, Name, Identity, EthBalance } from '@coinbase/onchainkit/identity';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { baseSepolia } from 'wagmi/chains';

const CONTRACT_ADDRESS = '0x5720D43bA0547F84D7DFd6e562868B688fBcFE5' as `0x${string}`;

const CONTRACT_ABI = [
  {
    "type": "function",
    "name": "number",
    "inputs": [],
    "outputs": [{"name": "", "type": "uint256"}],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "increment",
    "inputs": [],
    "outputs": [],
    "stateMutability": "nonpayable"
  }
] as const;

const BaseDApp = () => {
  const { address, isConnected } = useAccount();
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();

  // Read count from contract
  const { data: count, refetch: refetchCount } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'number',
    chainId: baseSepolia.id,
  });

  // Write to contract
  const { writeContract, isPending, data: hash } = useWriteContract();

  // Wait for transaction
  const { isSuccess: isTxSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
    chainId: baseSepolia.id,
  });

  // Update txHash when we get a new one
  useEffect(() => {
    if (hash) {
      setTxHash(hash);
    }
  }, [hash]);

  // Refetch count after successful transaction
  useEffect(() => {
    if (isTxSuccess) {
      refetchCount();
    }
  }, [isTxSuccess, refetchCount]);

  // Auto-refresh count every 10 seconds
  useEffect(() => {
    if (isConnected) {
      const interval = setInterval(() => {
        refetchCount();
      }, 10000);
      return () => clearInterval(interval);
    }
  }, [isConnected, refetchCount]);

  const incrementCounter = async () => {
    setTxHash(undefined);
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'increment',
      chainId: baseSepolia.id,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
          <h1 className="text-3xl font-bold mb-2">Base Counter DApp</h1>
          <p className="text-blue-100 text-sm">Built with OnchainKit</p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Wallet Connection */}
          {!isConnected ? (
            <div className="flex flex-col items-center gap-4">
              <Wallet>
                <ConnectWallet className="w-full">
                  <Avatar className="h-6 w-6" />
                  <Name />
                </ConnectWallet>
                <WalletDropdown>
                  <Identity className="px-4 pt-3 pb-2" hasCopyAddressOnClick>
                    <Avatar />
                    <Name />
                    <Address />
                    <EthBalance />
                  </Identity>
                  <WalletDropdownLink icon="wallet" href="https://keys.coinbase.com">
                    Wallet
                  </WalletDropdownLink>
                  <WalletDropdownDisconnect />
                </WalletDropdown>
              </Wallet>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Account Info */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-xl border border-blue-200">
                <p className="text-xs text-gray-600 mb-2">Connected Wallet</p>
                <Wallet>
                  <ConnectWallet className="w-full">
                    <Avatar className="h-6 w-6" />
                    <Name />
                  </ConnectWallet>
                  <WalletDropdown>
                    <Identity className="px-4 pt-3 pb-2" hasCopyAddressOnClick>
                      <Avatar />
                      <Name />
                      <Address />
                      <EthBalance />
                    </Identity>
                    <WalletDropdownLink icon="wallet" href="https://keys.coinbase.com">
                      Wallet
                    </WalletDropdownLink>
                    <WalletDropdownDisconnect />
                  </WalletDropdown>
                </Wallet>
                {address && (
                  <div className="mt-2">
                    <p className="font-mono text-sm text-gray-800 truncate">
                      {address}
                    </p>
                  </div>
                )}
              </div>

              {/* Counter Display */}
              <div className="bg-gradient-to-br from-purple-100 to-pink-100 p-8 rounded-xl border-2 border-purple-300 text-center">
                <p className="text-sm text-gray-600 mb-2">Current Count</p>
                <p className="text-6xl font-bold text-purple-600 mb-4">
                  {count?.toString() || '0'}
                </p>
                <button
                  onClick={incrementCounter}
                  disabled={isPending || !isConnected}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 px-8 rounded-lg font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isPending ? 'Incrementing...' : '➕ Increment'}
                </button>
              </div>

              {/* Transaction Hash */}
              {txHash && (
                <div className="bg-green-50 p-4 rounded-xl border border-green-200">
                  <p className="text-xs text-gray-600 mb-1">Transaction Hash</p>
                  <a
                    href={`https://sepolia.basescan.org/tx/${txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs text-blue-600 hover:text-blue-800 break-all underline"
                  >
                    {txHash}
                  </a>
                  {isTxSuccess && (
                    <p className="text-xs text-green-600 mt-2">✓ Transaction confirmed!</p>
                  )}
                </div>
              )}

              {/* Refresh Button */}
              <button
                onClick={() => refetchCount()}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg text-sm transition-colors"
              >
                🔄 Refresh Count
              </button>
            </div>
          )}

          {/* Contract Info */}
          <div className="border-t pt-4">
            <p className="text-xs text-gray-500 text-center">
              Contract: {CONTRACT_ADDRESS.slice(0, 6)}...{CONTRACT_ADDRESS.slice(-4)}
            </p>
            <p className="text-xs text-gray-400 text-center mt-1">
              Base Sepolia Testnet
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BaseDApp;
