import React, { useState, useEffect } from 'react';
import { Clock, ArrowUpRight, ArrowDownLeft, Eye, EyeOff, ExternalLink, RefreshCw } from 'lucide-react';
import { Transaction } from '@/types';
import { useSendShield } from '@/hooks/useSendShield';
import { useWallet } from '@/hooks/useWallet';

interface RecentTransactionsProps {
  onViewAll: () => void;
}

export const RecentTransactions: React.FC<RecentTransactionsProps> = ({ onViewAll }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showEncrypted, setShowEncrypted] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { getTransactionHistory, lastTransactionHash } = useSendShield();
  const { user, getTransactionUrl } = useWallet();

  const loadTransactions = async () => {
    if (!user) return;
    
    try {
      setRefreshing(true);
      console.log('🔄 Loading real transaction history...');
      const history = await getTransactionHistory();
      setTransactions(history.slice(0, 3)); // Show only recent 3
      console.log('✅ Loaded transactions:', history.length);
    } catch (error) {
      console.error('Failed to load transaction history:', error);
      setTransactions([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Load transactions on mount and when new transaction is submitted
  useEffect(() => {
    loadTransactions();
  }, [user, lastTransactionHash]); // Re-load when lastTransactionHash changes

  const handleRefresh = () => {
    loadTransactions();
  };

  const formatTime = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getTransactionDirection = (transaction: Transaction) => {
    if (!user) return 'unknown';
    return transaction.from.toLowerCase() === user.address.toLowerCase() ? 'sent' : 'received';
  };

  const getStatusColor = (status: Transaction['status']) => {
    switch (status) {
      case 'confirmed':
        return 'text-green-400 bg-green-500/10';
      case 'pending':
        return 'text-yellow-400 bg-yellow-500/10';
      case 'failed':
        return 'text-red-400 bg-red-500/10';
      default:
        return 'text-gray-400 bg-gray-500/10';
    }
  };

  if (loading) {
    return (
      <div className="card">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-white/10 rounded w-48"></div>
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-center space-x-4">
              <div className="h-10 w-10 bg-white/10 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-white/10 rounded w-3/4"></div>
                <div className="h-3 bg-white/10 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Clock className="h-5 w-5 text-primary-400" />
          <h2 className="text-lg font-semibold text-white">Recent Transactions</h2>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="btn-secondary p-2"
            title="Refresh Transactions"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          
          <button
            onClick={() => setShowEncrypted(!showEncrypted)}
            className="btn-secondary p-2"
            title={showEncrypted ? 'Show Amounts' : 'Hide Amounts'}
          >
            {showEncrypted ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>
          
          <button
            onClick={onViewAll}
            className="text-blue-400 hover:text-blue-300 text-sm font-medium"
          >
            View All
          </button>
        </div>
      </div>

      {/* Transactions List */}
      <div className="space-y-4">
        {transactions.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">No transactions yet</p>
            <p className="text-sm">Your transaction history will appear here</p>
          </div>
        ) : (
          transactions.map((transaction) => {
            const direction = getTransactionDirection(transaction);
            const isOutgoing = direction === 'sent';
            
            return (
              <div 
                key={transaction.id}
                className="flex items-center space-x-4 p-4 glass-hover rounded-lg"
              >
                {/* Transaction Icon */}
                <div className={`p-2 rounded-full ${
                  isOutgoing 
                    ? 'bg-orange-500/10 text-orange-400' 
                    : 'bg-green-500/10 text-green-400'
                }`}>
                  {isOutgoing ? (
                    <ArrowUpRight className="h-5 w-5" />
                  ) : (
                    <ArrowDownLeft className="h-5 w-5" />
                  )}
                </div>

                {/* Transaction Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">
                        {isOutgoing ? 'Sent to' : 'Received from'}
                      </p>
                      <p className="text-gray-400 text-sm">
                        {formatAddress(isOutgoing ? transaction.to : transaction.from)}
                      </p>
                    </div>
                    
                    <div className="text-right">
                      {showEncrypted ? (
                        <div className="font-mono text-sm bg-slate-800 px-2 py-1 rounded border border-white/10">
                          {transaction.encryptedData.slice(0, 12)}...
                        </div>
                      ) : (
                        <p className={`font-semibold ${
                          isOutgoing ? 'text-orange-400' : 'text-green-400'
                        }`}>
                          {isOutgoing ? '-' : '+'}${transaction.amount.toFixed(2)}
                        </p>
                      )}
                      <p className="text-gray-400 text-xs">
                        {transaction.currency}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        getStatusColor(transaction.status)
                      }`}>
                        {transaction.status}
                      </span>
                      <span className="text-gray-400 text-xs">
                        {formatTime(transaction.timestamp)}
                      </span>
                    </div>
                    
                    {transaction.txHash && (
                      <a
                        href={getTransactionUrl(transaction.txHash)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-primary-400 transition-colors"
                        title="View on Block Explorer"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Privacy Notice */}
      {showEncrypted && transactions.length > 0 && (
        <div className="bg-purple-900/20 border border-purple-500/20 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <Eye className="h-4 w-4 text-purple-400" />
            <p className="text-purple-200 text-sm">
              Transaction amounts are encrypted. Click the eye icon to decrypt and view actual values.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};