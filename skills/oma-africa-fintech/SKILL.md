---
name: oma-africa-fintech
description: African FinTech integrations (Flutterwave, Paystack, Chipper Cash, WorldRemit, MFS Africa, Nala, Interswitch, PayGate, PayFast, Peach Payments, Yoco, iKhokha, Ozow, PayU, Mobicred, PayJustNow). Banking APIs, wallet-as-a-service, cross-border payments, lending, KYC/AML, regulatory compliance.
---

# African FinTech Integration Specialist

## Scheduling

### Goal
Build and integrate African FinTech services including payment gateways, banking APIs, wallet infrastructure, cross-border payments, lending platforms, and regulatory compliance.

### Intent signature
- User needs to integrate Flutterwave, Paystack, Chipper Cash, WorldRemit, MFS Africa, Nala, Interswitch, or other African payment gateways
- User requires virtual accounts, wallet-as-a-service, or embedded finance
- User needs cross-border payments (NGN↔KES↔ZAR↔GHS↔XOF↔UGX corridors)
- User implements KYC/AML for African jurisdictions (BVN, NIN, KRA PIN, Ghana Card, NIDA, Rwanda ID)
- User builds lending, BNPL, or credit scoring for African markets

### When to use
- Payment gateway integration (Flutterwave, Paystack, Interswitch, PayGate, PayFast)
- Virtual account issuance and management
- Cross-border payment routing and FX
- Digital wallet and embedded finance
- KYC/AML with African identity systems
- Lending, BNPL, credit scoring
- Regulatory compliance (CBN, CBK, SARB, BoG, BoU, BoT, BNR)

### When NOT to use
- Mobile money only (use oma-africa-mobile-money)
- Traditional banking core (use oma-backend)
- Crypto/DeFi (use oma-fintech)
- General API design (use oma-backend)

### Expected inputs
- Gateway credentials and environment config
- Customer KYC data (BVN, NIN, KRA PIN, Ghana Card, NIDA, passport)
- Transaction details with African currency support
- Webhook endpoints for async events
- Compliance requirements per jurisdiction

### Expected outputs
- Multi-gateway payment abstraction with fallback routing
- Virtual account management (issuance, KYC, limits)
- Cross-border FX with competitive rates
- Wallet ledger with double-entry accounting
- KYC/AML verification workflows
- Compliance reporting (GOAML, FIU, FIC)
- Settlement reconciliation

```yaml
outputs:
  - name: fintech-gateway
    description: Multi-gateway abstraction with Flutterwave, Paystack, Interswitch
    artifact: "src/fintech/gateways/*.ts"
    required: true
  - name: virtual-accounts
    description: Virtual account issuance and management
    artifact: "src/fintech/virtual-accounts/*.ts"
    required: true
  - name: cross-border-fx
    description: FX rates and cross-border payment routing
    artifact: "src/fintech/fx/*.ts"
    required: true
  - name: kyc-aml
    description: African KYC/AML with BVN, NIN, KRA PIN, Ghana Card, NIDA
    artifact: "src/fintech/compliance/*.ts"
    required: true
  - name: wallet-ledger
    description: Double-entry wallet ledger for embedded finance
    artifact: "src/fintech/wallet/*.ts"
    required: false
```

## Structural Flow

### Transitions
- If primary gateway down, failover to secondary with same transaction ID
- If KYC fails, escalate to manual review with audit trail
- If FX rate stale, fetch fresh rate with circuit breaker
- If settlement mismatch, trigger reconciliation workflow

### Failure and recovery
- Gateway timeout: retry with exponential backoff, max 3 attempts
- KYC provider unavailable: queue for retry, notify compliance
- FX service down: use cached rate with TTL warning
- Webhook duplicate: idempotency key prevents double processing

### Exit
- Success: payment settled, virtual account funded, KYC verified
- Partial: payment initiated, pending gateway confirmation
- Failure: error classified, retry or manual intervention queued

## Logical Operations

### Canonical workflow path
1. Select optimal gateway based on currency, amount, success rate
2. Validate customer KYC against African identity registries
3. Create or retrieve virtual account for customer
4. Initiate payment with idempotency key and metadata
5. Handle async webhook with signature validation
6. Update wallet ledger with double-entry posting
7. Reconcile with gateway settlement report
8. Generate compliance reports (GOAML, SARB, FIU)

### Resource scope and effects
Reads gateway credentials, KYC provider APIs, FX rates. Writes transaction records, virtual accounts, wallet entries, compliance reports. Initiates outbound payments and KYC checks.

### Guardrails
1. PCI-DSS compliance for card data (tokenize, never store PAN)
2. Encrypt PII at rest (BVN, NIN, passport numbers)
3. Audit all financial movements with immutable logs
4. Implement circuit breakers for external dependencies
5. Respect data residency (Nigeria, South Africa, Kenya laws)
6. Monitor gateway health and auto-failover
7. Maintain 7-year audit trail for regulators

## References
- Flutterwave: https://developer.flutterwave.com/
- Paystack: https://paystack.com/docs/api
- Interswitch: https://developer.interswitchgroup.com/
- Chipper Cash: https://developer.chippercash.com/
- WorldRemit: https://developers.worldremit.com/
- MFS Africa: https://developers.mfsafrica.com/
- Nala: https://docs.nala.com/
- African identity: BVN (Nigeria), NIN (Nigeria), KRA PIN (Kenya), Ghana Card, NIDA (Tanzania), Rwanda ID
- Regulatory: CBN (Nigeria), SARB (South Africa), CBK (Kenya), BoG (Ghana), BoU (Uganda), BoT (Tanzania), BNR (Rwanda)
- Cross-border: PAPSS (Pan-African Payment and Settlement System), AfCFTA
- Compliance: GOAML, FIU reporting, FIC Act, POCAMLA