---
name: oma-africa-mobile-money
description: African mobile money integrations (M-Pesa, MTN MoMo, Airtel Money, Orange Money, Wave, EcoCash, Paga, Opay, Flutterwave, Chipper Cash, WorldRemit, Paystack, PayPal Africa, Vodacom M-Pesa, Tigo Pesa, Halopesa, EazzyPay, M-Pawa). Payment processing, transaction validation, webhook handling, and compliance.
---

# African Mobile Money Integration Specialist

## Scheduling

### Goal
Implement, integrate, and validate African mobile money payment systems across 18+ providers with proper security, compliance, and error handling.

### Intent signature
- User needs to integrate M-Pesa Daraja, MTN MoMo, Airtel Money, Orange Money, Wave, EcoCash, Paga, Opay, Flutterwave, Chipper Cash, WorldRemit, Paystack, PayPal Africa, Vodacom M-Pesa, Tigo Pesa, Halopesa, EazzyPay, or M-Pawa
- User reports mobile money transaction failures, webhook validation issues, or reconciliation problems
- User needs STK push, USSD simulation, or callback handling for African payment flows
- User requires multi-currency support (23 African currencies: NGN, KES, ZAR, GHS, XOF, XAF, EGP, MAD, UGX, TZS, RWF, ETB, ZMW, MWK, BWP, NAD, CDF, AOA, STN, MUR, SCR, KMF, TND, DZD)

### When to use
- Building payment flows for African markets
- Integrating mobile money APIs (Daraja, MoMo, Flutterwave, Paystack, etc.)
- Handling STK push, USSD, or callback/webhook validation
- Implementing transaction reconciliation and settlement
- Adding mobile money to e-commerce, fintech, or marketplace platforms
- Compliance with local regulations (CBK, BoU, BoT, BNR, etc.)

### When NOT to use
- Card-only payment processing (use oma-fintech for card schemes)
- International SWIFT/SEPA transfers (use oma-fintech)
- Crypto payments (use oma-fintech)
- General backend API design (use oma-backend)

### Expected inputs
- Provider selection and credentials (consumer key/secret, API keys, certificates)
- Transaction amounts in local currency with proper minor unit handling
- Phone number validation per provider format (MSISDN)
- Callback/webhook URLs for async notifications
- Compliance requirements (KYC, transaction limits, reporting)

### Expected outputs
- Working payment integration with sandbox and production configs
- STK push / USSD flow implementation
- Webhook signature validation and idempotency handling
- Transaction status polling and reconciliation
- Error handling with provider-specific error codes
- Multi-currency formatting and conversion
- Audit logging for compliance

```yaml
outputs:
  - name: mobile-money-integration
    description: Complete provider integration with STK push, callbacks, and reconciliation
    artifact: "src/payments/providers/*.ts"
    required: true
  - name: webhook-handler
    description: Signed webhook validation with idempotency keys
    artifact: "src/payments/webhooks/*.ts"
    required: true
  - name: compliance-audit
    description: Transaction audit trail for regulatory compliance
    artifact: "src/payments/compliance/*.ts"
    required: false
  - name: multi-currency-support
    description: 23 African currencies with proper minor units and formatting
    artifact: "src/payments/currencies/*.ts"
    required: true
```

## Structural Flow

### Transitions
- If provider not supported, check Flutterwave/Paystack as aggregators
- If sandbox unavailable, use mock provider for development
- If webhook fails signature validation, log and reject with audit trail
- If transaction stuck in pending, implement status polling with exponential backoff

### Failure and recovery
- Network timeout: retry with idempotency key, max 3 attempts
- Provider maintenance: queue transactions, process on recovery
- Invalid credentials: alert ops, fail fast with clear error
- Currency mismatch: validate before submit, return formatted error

### Exit
- Success: transaction completed, webhook processed, audit logged
- Partial: transaction initiated, pending async confirmation
- Failure: error classified, retry strategy determined, audit logged

## Logical Operations

### Canonical workflow path
1. Validate provider credentials and environment (sandbox/production)
2. Normalize phone number to provider-specific MSISDN format
3. Validate amount against provider limits and currency minor units
4. Generate idempotency key for request deduplication
5. Initiate payment (STK push, USSD, or redirect) with metadata
6. Register webhook handler for async confirmation
7. Poll transaction status if webhook delayed
8. Reconcile with provider settlement reports
9. Log audit trail with full request/response

### Resource scope and effects
Reads provider credentials from secure vault. Writes transaction records, audit logs, and webhook events. May initiate outbound HTTP requests to provider APIs. Does not modify customer data directly.

### Guardrails
1. Never log full credentials or encryption keys
2. Always validate webhook signatures before processing
3. Use idempotency keys for all mutating operations
4. Handle provider-specific error codes explicitly
5. Respect transaction limits per provider and jurisdiction
6. Implement proper rounding for currency minor units
7. Store audit logs for minimum 7 years (regulatory requirement)
8. Test in sandbox before production deployment

## References
- M-Pesa Daraja API: https://developer.safaricom.co.ke/
- MTN MoMo API: https://momodeveloper.mtn.com/
- Airtel Money API: https://developers.airtel.africa/
- Orange Money API: https://developer.orange.com/apis/omoney
- Wave API: https://developer.wave.com/
- Flutterwave API: https://developer.flutterwave.com/
- Paystack API: https://paystack.com/docs/api
- EcoCash API: https://developers.ecocash.co.zw/
- Paga API: https://developers.paga.com/
- Chipper Cash API: https://developer.chippercash.com/
- WorldRemit API: https://developers.worldremit.com/
- African currencies: ISO 4217 with minor units (KES 2, NGN 2, ZAR 2, GHS 2, XOF 0, XAF 0, etc.)
- Local regulations: CBK (Kenya), BoU (Uganda), BoT (Tanzania), BNR (Rwanda), SARB (South Africa), CBN (Nigeria), BoG (Ghana), BCEAO (WAEMU), BEAC (CEMAC)