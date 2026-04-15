# Crypto Top-Up Platform API Documentation

## Overview

The Crypto Top-Up Platform API allows users to recharge mobile phones using cryptocurrency. The API follows RESTful principles and returns JSON responses.

## Base URL

```
https://api.crypto-topup.com/api/v1
```

## Authentication

Most endpoints require authentication via JWT tokens.

### Get Access Token

```http
POST /auth/token
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "token_type": "bearer",
  "expires_in": 604800
}
```

### Using the Token

Include the token in the Authorization header:

```http
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...
```

## Endpoints

### Operators

#### Get Countries
```http
GET /operators/countries
```

Response:
```json
{
  "countries": [
    {
      "country_code": "US",
      "country_name": "United States",
      "currency_code": "USD",
      "currency_name": "US Dollar"
    },
    {
      "country_code": "GB",
      "country_name": "United Kingdom",
      "currency_code": "GBP",
      "currency_name": "British Pound"
    }
  ]
}
```

#### Get Operators by Country
```http
GET /operators?country=US
```

Response:
```json
{
  "operators": [
    {
      "operator_id": "att_us",
      "name": "AT&T",
      "country_code": "US",
      "country_name": "United States",
      "min_amount": 5.0,
      "max_amount": 100.0,
      "suggested_amounts": [10, 20, 50, 100],
      "is_active": true
    }
  ]
}
```

### Transactions

#### Create Transaction
```http
POST /transactions/create
Authorization: Bearer <token>
Content-Type: application/json

{
  "country_code": "US",
  "operator_id": "att_us",
  "amount": 20.0,
  "phone_number": "+1234567890",
  "payment_method": "btc-ln"
}
```

Response:
```json
{
  "transaction_id": "txn_1234567890",
  "invoice_id": "inv_1234567890",
  "payment_address": "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
  "payment_amount": 0.00054321,
  "payment_currency": "BTC",
  "expires_at": "2026-04-15T06:30:00Z",
  "qr_code": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg..."
}
```

#### Get Transaction Status
```http
GET /transactions/{transaction_id}
Authorization: Bearer <token>
```

Response:
```json
{
  "transaction_id": "txn_1234567890",
  "status": "paid",
  "payment_status": "confirmed",
  "delivery_status": "processing",
  "created_at": "2026-04-15T06:00:00Z",
  "paid_at": "2026-04-15T06:01:30Z",
  "confirmed_at": "2026-04-15T06:02:00Z",
  "delivered_at": null,
  "amount": 20.0,
  "currency": "USD",
  "phone_number": "+1234567890",
  "operator_name": "AT&T"
}
```

#### List User Transactions
```http
GET /transactions?limit=10&offset=0
Authorization: Bearer <token>
```

Response:
```json
{
  "transactions": [
    {
      "transaction_id": "txn_1234567890",
      "status": "completed",
      "amount": 20.0,
      "currency": "USD",
      "phone_number": "+1234567890",
      "operator_name": "AT&T",
      "created_at": "2026-04-15T06:00:00Z",
      "delivered_at": "2026-04-15T06:02:30Z"
    }
  ],
  "total": 1,
  "limit": 10,
  "offset": 0
}
```

### Payments

#### Get Exchange Rates
```http
GET /payments/rates
```

Response:
```json
{
  "rates": {
    "BTC": 45000.50,
    "BTC-LN": 45000.50,
    "USDC": 1.00
  },
  "timestamp": "2026-04-15T06:00:00Z",
  "source": "coinbase"
}
```

#### Calculate Payment Amount
```http
POST /payments/calculate
Content-Type: application/json

{
  "amount": 20.0,
  "currency": "USD",
  "payment_method": "btc-ln"
}
```

Response:
```json
{
  "fiat_amount": 20.0,
  "fiat_currency": "USD",
  "crypto_amount": 0.00044444,
  "crypto_currency": "BTC",
  "exchange_rate": 45000.0,
  "service_fee": 0.25,
  "network_fee": 0.01,
  "total_crypto_amount": 0.00044999
}
```

### Webhooks

#### BTCPay Server Webhook
```http
POST /webhooks/btcpay
Content-Type: application/json
BTCPay-Sig: sha256=...

{
  "id": "inv_1234567890",
  "storeId": "store_123",
  "invoiceId": "inv_1234567890",
  "type": "InvoiceReceivedPayment",
  "payload": {
    "invoiceId": "inv_1234567890",
    "status": "paid",
    "amount": "0.00054321",
    "currency": "BTC",
    "confirmations": 1
  }
}
```

#### NOWPayments Webhook
```http
POST /webhooks/nowpayments
Content-Type: application/json
x-nowpayments-sig: ...

{
  "payment_id": "pay_1234567890",
  "invoice_id": "inv_1234567890",
  "payment_status": "finished",
  "pay_address": "0x1234567890abcdef",
  "price_amount": 20.25,
  "price_currency": "USD",
  "pay_amount": 20.25,
  "pay_currency": "USDC",
  "actually_paid": 20.25,
  "confirmations": 12
}
```

#### Reloadly Webhook
```http
POST /webhooks/reloadly
Content-Type: application/json

{
  "transactionId": "reloadly_1234567890",
  "status": "SUCCESSFUL",
  "operatorTransactionId": "operator_1234567890",
  "recipientPhone": "+1234567890",
  "amount": 20.0,
  "currencyCode": "USD",
  "requestedAmount": 20.0,
  "deliveredAmount": 20.0
}
```

## Error Handling

All errors follow this format:

```json
{
  "error": "error_code",
  "message": "Human readable error message",
  "details": {
    "field": "additional error details"
  }
}
```

### Common Error Codes

| Code | Description | HTTP Status |
|------|-------------|-------------|
| `invalid_request` | Invalid request parameters | 400 |
| `authentication_required` | Authentication required | 401 |
| `insufficient_permissions` | Insufficient permissions | 403 |
| `not_found` | Resource not found | 404 |
| `rate_limit_exceeded` | Rate limit exceeded | 429 |
| `internal_error` | Internal server error | 500 |
| `service_unavailable` | Service temporarily unavailable | 503 |

## Rate Limiting

- **Unauthenticated requests**: 100 requests per hour
- **Authenticated requests**: 1000 requests per hour
- **Transaction creation**: 10 transactions per hour per user

Rate limit headers are included in responses:

```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1703275200
```

## Webhook Security

All webhooks are secured with signatures:

### BTCPay Server
- Verify `BTCPay-Sig` header
- Signature format: `sha256=<hex_signature>`
- Signed with BTCPay Server's private key

### NOWPayments
- Verify `x-nowpayments-sig` header
- HMAC-SHA512 signature
- Secret: `NOWPAYMENTS_IPN_SECRET`

### Reloadly
- Verify `Reloadly-Signature` header
- HMAC-SHA256 signature
- Secret: `RELOADLY_WEBHOOK_SECRET`

## Testing

### Sandbox Environment

Use the sandbox environment for testing:

```
https://sandbox-api.crypto-topup.com/api/v1
```

### Test Credentials

- **Reloadly Sandbox**: Use test credentials from Reloadly dashboard
- **BTCPay Server Testnet**: Use Bitcoin testnet
- **NOWPayments Sandbox**: Use test API key

## SDKs and Libraries

### Python
```python
pip install crypto-topup-sdk
```

```python
from crypto_topup import CryptoTopUp

client = CryptoTopUp(api_key="your_api_key")
countries = client.get_countries()
```

### JavaScript/TypeScript
```bash
npm install crypto-topup-sdk
```

```typescript
import { CryptoTopUp } from 'crypto-topup-sdk';

const client = new CryptoTopUp({ apiKey: 'your_api_key' });
const operators = await client.getOperators('US');
```

### cURL Examples

Create a transaction:
```bash
curl -X POST https://api.crypto-topup.com/api/v1/transactions/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "country_code": "US",
    "operator_id": "att_us",
    "amount": 20.0,
    "phone_number": "+1234567890",
    "payment_method": "btc-ln"
  }'
```

Get transaction status:
```bash
curl -X GET https://api.crypto-topup.com/api/v1/transactions/txn_1234567890 \
  -H "Authorization: Bearer $TOKEN"
```

## Support

For API support:
- Email: api-support@crypto-topup.com
- Documentation: https://docs.crypto-topup.com
- Status: https://status.crypto-topup.com

## Changelog

### v1.0.0 (2026-04-15)
- Initial release
- Support for BTC, BTC-LN, USDC
- Integration with Reloadly API
- Webhook support for payment gateways
- Rate limiting and security features