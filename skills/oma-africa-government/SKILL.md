---
name: oma-africa-government
description: African government digital systems (Kenya: eCitizen, KRA iTax, NTSA, Huduma, IFMIS, IPRS, NIN; Uganda: URA eTax, NIRA, eCitizen, URA, UNBS; Ghana: GRA, NIA, DVLA, SSNIT, Ghana.gov; Nigeria: FIRS, NIMC, NIN, BVN, CAC, NIBSS, CBN; Tanzania: TRA, NIDA, BRELA, eGovernment; Rwanda: RRA, Irembo, NIDA, RSSB; South Africa: SARS, Home Affairs, CIPC, SARS eFiling; Ethiopia: ERCA, NIDP, eGovernment). Digital identity, tax, business registration, permits, procurement, citizen services.
---

# African Government Digital Systems Specialist

## Scheduling

### Goal
Integrate and build African government digital platforms including digital identity, tax administration, business registration, permits/licensing, public procurement, and citizen service delivery.

### Intent signature
- User integrates Kenya eCitizen, KRA iTax, NTSA, Huduma, IFMIS, IPRS
- User integrates Uganda URA eTax, NIRA, Uganda Revenue Authority, UNBS
- User integrates Ghana GRA, NIA (Ghana Card), DVLA, SSNIT, Ghana.gov
- User integrates Nigeria FIRS, NIMC (NIN), BVN, CAC, NIBSS
- User integrates Tanzania TRA, NIDA, BRELA, eGovernment
- User integrates Rwanda RRA, Irembo, RSSB, NIDA
- User integrates South Africa SARS, Home Affairs, CIPC, eFiling
- User implements digital identity (NIN, Ghana Card, Huduma Namba, NIDA)
- User builds tax filing, business registration, permit systems
- User integrates public procurement (Kenya IFMIS, Tanzania NeST, Rwanda Umucyo)

### When to use
- Digital identity verification (NIN, Ghana Card, Huduma Namba, NIDA, Rwanda ID)
- Tax administration (KRA, URA, GRA, FIRS, TRA, RRA, SARS)
- Business registration (CAC, BRELA, RDB, CIPC, URSB)
- Permits and licensing (NTSA, DVLA, NEMA, NESREA, REMA)
- Public procurement (IFMIS, NeST, Umucyo, GPPA)
- Citizen service portals (eCitizen, Irembo, Ghana.gov, eGovernment)
- Social protection (NHIF, SHA, RSSB, SSNIT, NSFAS)
- Interoperability (OpenIMIS, OpenCRVS, MOSIP)

### When NOT to use
- General backend API (use oma-backend)
- Mobile money for gov payments (use oma-africa-mobile-money)
- FinTech for tax payments (use oma-africa-fintech)
- Healthcare insurance (use oma-africa-healthcare)

### Expected inputs
- Citizen/business identifiers (NIN, Ghana Card, NIN, TIN, VAT, BRN)
- Service request type (tax, permit, license, procurement, ID)
- Supporting documents (certificates, IDs, financials)
- Payment reference for gov fees
- Jurisdiction and agency targeting

### Expected outputs
- Digital identity verification (KYC with NIMC, NIA, NIRA, NIDA)
- Tax filing and compliance (iTax, eTax, GRA, FIRS, TRA, RRA, SARS)
- Business registration workflow (CAC, BRELA, RDB, CIPC, URSB)
- Permit/license application and tracking
- Procurement bid submission and award tracking
- Citizen service portal integration
- Social security contributions and benefits
- Interoperability adapters (MOSIP, OpenIMIS, OpenCRVS)

```yaml
outputs:
  - name: digital-identity
    description: NIN, Ghana Card, Huduma Namba, NIDA, Rwanda ID verification
    artifact: "src/government/identity/*.ts"
    required: true
  - name: tax-administration
    description: KRA, URA, GRA, FIRS, TRA, RRA, SARS integration
    artifact: "src/government/tax/*.ts"
    required: true
  - name: business-registration
    description: CAC, BRELA, RDB, CIPC, URSB workflows
    artifact: "src/government/business/*.ts"
    required: true
  - name: permits-licensing
    description: NTSA, DVLA, NEMA, NESREA, REMA permits
    artifact: "src/government/permits/*.ts"
    required: true
  - name: public-procurement
    description: IFMIS, NeST, Umucyo, GPPA integration
    artifact: "src/government/procurement/*.ts"
    required: true
  - name: citizen-services
    description: eCitizen, Irembo, Ghana.gov, eGovernment portals
    artifact: "src/government/citizen/*.ts"
    required: true
  - name: social-protection
    description: NHIF, SHA, RSSB, SSNIT, NSFAS integration
    artifact: "src/government/social/*.ts"
    required: false
  - name: interoperability
    description: MOSIP, OpenIMIS, OpenCRVS adapters
    artifact: "src/government/interop/*.ts"
    required: false
```

## Structural Flow

### Transitions
- If ID verification fails, fallback to document-based KYC
- If tax filing rejected, parse error and guide correction
- If permit expired, auto-initiate renewal workflow
- If procurement bid disqualified, notify with reasons

### Failure and recovery
- Gov API downtime: queue requests, retry with exponential backoff
- Network failure: offline form capture, sync when online
- Data mismatch: flag for manual reconciliation
- Rate limiting: respect limits, implement polite polling

### Exit
- Success: verified, filed, registered, permitted, awarded
- Partial: submitted, pending review, payment initiated
- Failure: error classified, citizen notified, escalation path

## Logical Operations

### Canonical workflow path
1. Identify target jurisdiction and agency
2. Validate citizen/business identifiers against registry
3. Prepare service request with required documents
4. Submit via agency API or portal automation
5. Track status with polling/webhook
6. Handle callbacks (approval, rejection, query)
7. Generate compliance receipt/certificate
8. Archive for audit trail

### Resource scope and effects
Reads citizen/business registers, tax records, business registries. Writes applications, returns, permits, bids. Initiates payments to gov accounts. Handles PII with encryption.

### Guardrails
1. Data sovereignty (Nigeria NDPR, Kenya DPA, SA POPIA, Ghana DPA, Rwanda Law 058)
2. Encrypt all PII (NIN, Ghana Card, biometrics, tax data)
3. Audit trail for all gov interactions (7+ years)
4. Never store gov API credentials in code
5. Respect rate limits and terms of service
6. Inclusive design (multi-language, disability access, offline)
7. Anti-corruption (no bribe facilitation, transparent fees)
8. Regulatory compliance per jurisdiction

## References
- Kenya: eCitizen (ecitizen.go.ke), KRA iTax (itax.kra.go.ke), NTSA (ntsa.go.ke), Huduma (huduma.go.ke), IFMIS (ifmis.go.ke), IPRS (iprs.go.ke)
- Uganda: URA eTax (ura.go.ug), NIRA (nira.go.ug), UNBS (unbs.go.ug), URSB (ursb.go.ug)
- Ghana: GRA (gra.gov.gh), NIA (nia.gov.gh), DVLA (dvla.gov.gh), SSNIT (ssnit.org.gh), Ghana.gov (ghana.gov.gh)
- Nigeria: FIRS (firs.gov.ng), NIMC (nimc.gov.ng), CAC (cac.gov.ng), NIBSS (nibss-plc.com.ng), CBN (cbn.gov.ng)
- Tanzania: TRA (tra.go.tz), NIDA (nida.go.tz), BRELA (brela.go.tz), eGovernment (egov.go.tz)
- Rwanda: RRA (rra.gov.rw), Irembo (irembo.gov.rw), NIDA (nida.gov.rw), RSSB (rssb.rw)
- South Africa: SARS (sars.gov.za), Home Affairs (dha.gov.za), CIPC (cipc.co.za)
- Ethiopia: ERCA (erca.gov.et), NIDP (nidp.gov.et)
- Standards: MOSIP (mosip.io), OpenIMIS (openimis.org), OpenCRVS (opencrvs.org), W3C DID (did-spec)
- AfCFTA Digital Trade Protocol
- Smart Africa Alliance (smartafrica.org)