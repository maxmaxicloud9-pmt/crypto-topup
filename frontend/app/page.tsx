'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Zap, 
  Globe, 
  Shield, 
  Bitcoin, 
  DollarSign, 
  Clock,
  CheckCircle,
  Smartphone,
  ArrowRight
} from 'lucide-react';
import CountrySelector from '@/components/CountrySelector';
import AmountInput from '@/components/AmountInput';
import PaymentMethodSelector from '@/components/PaymentMethodSelector';
import TransactionStatus from '@/components/TransactionStatus';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';

export default function Home() {
  const [step, setStep] = useState(1);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [selectedOperator, setSelectedOperator] = useState<string | null>(null);
  const [amount, setAmount] = useState<string>('');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'btc' | 'btc-ln' | 'usdc' | null>(null);
  const [transactionId, setTransactionId] = useState<string | null>(null);

  // Fetch operators for selected country
  const { data: operators, isLoading: loadingOperators } = useQuery({
    queryKey: ['operators', selectedCountry],
    queryFn: async () => {
      if (!selectedCountry) return [];
      const response = await fetch(`/api/v1/operators?country=${selectedCountry}`);
      if (!response.ok) throw new Error('Failed to fetch operators');
      return response.json();
    },
    enabled: !!selectedCountry,
  });

  // Fetch exchange rates
  const { data: exchangeRates } = useQuery({
    queryKey: ['exchange-rates'],
    queryFn: async () => {
      const response = await fetch('/api/v1/payments/rates');
      if (!response.ok) throw new Error('Failed to fetch exchange rates');
      return response.json();
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const handleCountrySelect = (countryCode: string) => {
    setSelectedCountry(countryCode);
    setSelectedOperator(null);
    setStep(2);
  };

  const handleOperatorSelect = (operatorId: string) => {
    setSelectedOperator(operatorId);
    setStep(3);
  };

  const handleAmountSubmit = () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    setStep(4);
  };

  const handlePaymentMethodSelect = (method: 'btc' | 'btc-ln' | 'usdc') => {
    setPaymentMethod(method);
    setStep(5);
  };

  const handleCreateTransaction = async () => {
    if (!selectedCountry || !selectedOperator || !amount || !phoneNumber || !paymentMethod) {
      toast.error('Please fill all fields');
      return;
    }

    try {
      const response = await fetch('/api/v1/transactions/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          country_code: selectedCountry,
          operator_id: selectedOperator,
          amount: parseFloat(amount),
          phone_number: phoneNumber,
          payment_method: paymentMethod,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create transaction');
      }

      const data = await response.json();
      setTransactionId(data.transaction_id);
      setStep(6);
      toast.success('Transaction created successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create transaction');
    }
  };

  const features = [
    {
      icon: <Zap className="h-6 w-6" />,
      title: 'Instant Delivery',
      description: 'Airtime delivered in 2-5 seconds',
    },
    {
      icon: <Globe className="h-6 w-6" />,
      title: 'Global Coverage',
      description: '150+ countries supported',
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: 'Secure Payments',
      description: 'Non-custodial crypto payments',
    },
    {
      icon: <Bitcoin className="h-6 w-6" />,
      title: 'Multiple Currencies',
      description: 'BTC, Lightning, USDC supported',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-gradient-bitcoin rounded-lg">
              <Zap className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold">CryptoTopUp</h1>
          </div>
          <nav className="hidden md:flex space-x-6">
            <a href="#" className="hover:text-bitcoin transition-colors">Home</a>
            <a href="#" className="hover:text-bitcoin transition-colors">How it works</a>
            <a href="#" className="hover:text-bitcoin transition-colors">Countries</a>
            <a href="#" className="hover:text-bitcoin transition-colors">Support</a>
          </nav>
          <button className="px-4 py-2 bg-gradient-bitcoin rounded-lg font-semibold hover:opacity-90 transition-opacity">
            Connect Wallet
          </button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-bitcoin via-usdc to-success bg-clip-text text-transparent"
          >
            Recharge Any Phone
            <br />
            <span className="text-white">With Crypto</span>
          </motion.h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Pay with Bitcoin, Lightning, or USDC to recharge mobile phones in 150+ countries.
            Instant delivery, competitive rates, no KYC required.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 hover:border-bitcoin transition-colors"
            >
              <div className="mb-4 text-bitcoin">{feature.icon}</div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-400">{feature.description}</p>
            </motion.div>
          ))}
        </div>

        {/* Transaction Flow */}
        <div className="max-w-4xl mx-auto">
          {/* Progress Steps */}
          <div className="flex items-center justify-between mb-12 relative">
            {[1, 2, 3, 4, 5, 6].map((stepNumber) => (
              <div key={stepNumber} className="flex flex-col items-center relative z-10">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${
                  step >= stepNumber 
                    ? 'bg-gradient-bitcoin text-white' 
                    : 'bg-gray-800 text-gray-400'
                }`}>
                  {stepNumber}
                </div>
                <span className="text-sm">
                  {stepNumber === 1 && 'Country'}
                  {stepNumber === 2 && 'Operator'}
                  {stepNumber === 3 && 'Amount'}
                  {stepNumber === 4 && 'Phone'}
                  {stepNumber === 5 && 'Payment'}
                  {stepNumber === 6 && 'Confirm'}
                </span>
              </div>
            ))}
            <div className="absolute top-6 left-12 right-12 h-1 bg-gray-800 -z-10">
              <div 
                className="h-full bg-gradient-bitcoin transition-all duration-300"
                style={{ width: `${((step - 1) / 5) * 100}%` }}
              />
            </div>
          </div>

          {/* Step Content */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700">
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <h2 className="text-2xl font-bold mb-6">Select Country</h2>
                <CountrySelector onSelect={handleCountrySelect} />
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <h2 className="text-2xl font-bold mb-6">Select Mobile Operator</h2>
                {loadingOperators ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-bitcoin mx-auto"></div>
                    <p className="mt-4 text-gray-400">Loading operators...</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {operators?.map((operator: any) => (
                      <button
                        key={operator.id}
                        onClick={() => handleOperatorSelect(operator.operator_id)}
                        className="p-4 bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors text-left"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-bitcoin rounded-lg flex items-center justify-center">
                            <Smartphone className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{operator.name}</h3>
                            <p className="text-sm text-gray-400">{operator.country_name}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <h2 className="text-2xl font-bold mb-6">Enter Amount</h2>
                <AmountInput
                  value={amount}
                  onChange={setAmount}
                  onSubmit={handleAmountSubmit}
                  exchangeRates={exchangeRates}
                />
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <h2 className="text-2xl font-bold mb-6">Enter Phone Number</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+1 234 567 8900"
                      className="w-full px-4 py-3 bg-gray-900 rounded-lg border border-gray-700 focus:border-bitcoin focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={() => setStep(5)}
                    className="w-full py-3 bg-gradient-bitcoin rounded-lg font-semibold hover:opacity-90 transition-opacity"
                  >
                    Continue to Payment
                  </button>
                </div>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <h2 className="text-2xl font-bold mb-6">Select Payment Method</h2>
                <PaymentMethodSelector
                  selectedMethod={paymentMethod}
                  onSelect={handlePaymentMethodSelect}
                  exchangeRates={exchangeRates}
                  amount={parseFloat(amount) || 0}
                />
              </motion.div>
            )}

            {step === 6 && transactionId && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <h2 className="text-2xl font-bold mb-6">Confirm Transaction</h2>
                <div className="space-y-6">
                  <div className="bg-gray-900 rounded-xl p-6">
                    <h3 className="font-semibold mb-4">Transaction Details</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Amount:</span>
                        <span className="font-semibold">${amount} USD</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Payment Method:</span>
                        <span className="font-semibold">
                          {paymentMethod === 'btc' && 'Bitcoin'}
                          {paymentMethod === 'btc-ln' && 'Bitcoin Lightning'}
                          {paymentMethod === 'usdc' && 'USDC'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Phone Number:</span>
                        <span className="font-semibold">{phoneNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Service Fee:</span>
                        <span className="font-semibold">$0.25</span>
                      </div>
                      <div className="flex justify-between border-t border-gray-700 pt-3">
                        <span className="text-gray-400">Total to Pay:</span>
                        <span className="text-xl font-bold text-bitcoin">
                          {paymentMethod === 'btc' && exchangeRates?.btc && 
                            `${((parseFloat(amount) + 0.25) / exchangeRates.btc).toFixed(8)} BTC`}
                          {paymentMethod === 'btc-ln' && exchangeRates?.btc && 
                            `${((parseFloat(amount) + 0.25) / exchangeRates.btc).toFixed(8)} BTC`}
                          {paymentMethod === 'usdc' && exchangeRates?.usdc && 
                            `${((parseFloat(amount) + 0.25) / exchangeRates.usdc).toFixed(2)} USDC`}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={handleCreateTransaction}
                    className="w-full py-4 bg-gradient-success rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center justify-center space-x-2"
                  >
                    <span>Confirm & Pay</span>
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 7 && transactionId && (
              <TransactionStatus transactionId={transactionId} />
            )}
          </div>

          {/* Back/Next Buttons */}
          {step > 1 && step < 7 && (
            <div className="flex justify-between mt-6">
              <button
                onClick={() => setStep(step - 1)}
                className="px-6 py-2 border border-gray-700 rounded-lg hover:bg-gray-800 transition-colors"
              >
                Back
              </button>
              {step < 6 && (
                <button
                  onClick={() => setStep(step + 1)}
                  className="px-6 py-2 bg-gradient-bitcoin rounded-lg font-semibold hover:opacity-90 transition-opacity"
                >
                  Next
                </button>
              )}
            </div>
          )}
        </div>

        {/* Stats Section */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="text-4xl font-bold text-bitcoin mb-2">150+</div>
            <div className="text-gray-400">Countries Supported</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-usdc mb-2">2-5s</div>
            <div className="text-gray-400">Average Delivery Time</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-success mb-2">99.5%</div>
            <div className="text-gray-400">Success Rate</div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-24 border-t border-gray-800 py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-6 md:mb-0">
              <div className="flex items-center space-x-2 mb-4">
