---
name: oma-africa-healthcare
description: African healthcare integrations (mPharma, Helium Health, LifeBank, AfyaRekod, Ilara Health, MedSource, RxAll, Yodawy, Chefaa, Kena Health, Hello Doctor, Vezeeta, TIBU Health, Ponea Health). EMR/EHR, telemedicine, pharmacy supply chain, lab networks, insurance (NHIS, SHA, RSSB, private), DHIS2, HL7/FHIR.
---

# African Healthcare Systems Specialist

## Scheduling

### Goal
Integrate and build African healthcare platforms including EMR/EHR, telemedicine, pharmacy supply chain, lab networks, health insurance, and public health reporting (DHIS2).

### Intent signature
- User integrates mPharma, Helium Health, LifeBank, AfyaRekod, Ilara Health, or other African health tech
- User builds EMR/EHR for African clinics/hospitals (OpenMRS, Bahmni, custom)
- User needs telemedicine platform (Kena Health, Hello Doctor, Vezeeta, TIBU)
- User integrates pharmacy supply chain (mPharma, RxAll, MedSource, Yodawy, Chefaa)
- User connects to national insurance (NHIS Nigeria, SHA Kenya, RSSB Rwanda, NHIF Tanzania)
- User implements DHIS2 for public health reporting
- User needs HL7/FHIR interoperability for African health systems

### When to use
- Building EMR/EHR for African healthcare facilities
- Telemedicine platform development
- Pharmacy inventory and supply chain management
- Lab network integration and results delivery
- Health insurance claims processing (NHIS, SHA, RSSB, NHIF)
- Public health reporting with DHIS2
- HL7/FHIR integration for interoperability
- Patient management and appointment systems

### When NOT to use
- General backend API (use oma-backend)
- Mobile money payments for health (use oma-africa-mobile-money)
- FinTech for insurance premiums (use oma-africa-fintech)
- Government health portals (use oma-africa-government)

### Expected inputs
- Facility type and scale (clinic, hospital, pharmacy, lab)
- Integration targets (OpenMRS, DHIS2, NHIS, SHA, mPharma, Helium)
- Patient demographics with African identifiers (NIN, Ghana Card, NIDA)
- Clinical workflows (outpatient, inpatient, pharmacy, lab, radiology)
- Compliance requirements (HIPAA-equivalent, local data protection)

### Expected outputs
- EMR/EHR module with African clinical workflows
- Telemedicine integration (video, chat, prescription, referral)
- Pharmacy supply chain with stock visibility and auto-reorder
- Lab network with digital results and QR verification
- Insurance claims engine with local schema validation
- DHIS2 data exchange for indicator reporting
- FHIR server with African extensions (patient identifiers, facilities)

```yaml
outputs:
  - name: emr-ehr-core
    description: Core EMR/EHR with African clinical workflows
    artifact: "src/healthcare/emr/*.ts"
    required: true
  - name: telemedicine
    description: Telemedicine platform integration
    artifact: "src/healthcare/telemedicine/*.ts"
    required: true
  - name: pharmacy-supply-chain
    description: Pharmacy inventory, supply chain, auto-reorder
    artifact: "src/healthcare/pharmacy/*.ts"
    required: true
  - name: lab-network
    description: Lab ordering, results, QR verification
    artifact: "src/healthcare/lab/*.ts"
    required: true
  - name: insurance-claims
    description: NHIS, SHA, RSSB, NHIF claims processing
    artifact: "src/healthcare/insurance/*.ts"
    required: true
  - name: dhis2-integration
    description: DHIS2 data exchange for public health reporting
    artifact: "src/healthcare/dhis2/*.ts"
    required: false
  - name: fhir-server
    description: FHIR R4 with African extensions
    artifact: "src/healthcare/fhir/*.ts"
    required: false
```

## Structural Flow

### Transitions
- If facility offline, queue sync for when connectivity restored
- If insurance claim rejected, auto-generate appeal with clinical evidence
- If drug stock critical, trigger emergency procurement workflow
- If lab result critical, auto-escalate to clinician via SMS/WhatsApp

### Failure and recovery
- DHIS2 sync failure: retry with exponential backoff, alert M&E team
- Insurance API down: queue claims, process on recovery
- Telemedicine video failed: fallback to audio/chat
- Pharmacy API timeout: use cached formulary, sync later

### Exit
- Success: patient record complete, claim submitted, stock updated
- Partial: encounter documented, pending lab/insurance sync
- Failure: error logged, clinical safety alert if critical

## Logical Operations

### Canonical workflow path
1. Identify facility type and integration requirements
2. Map clinical workflows to African context (language, connectivity, cost)
3. Implement patient registration with African identifiers
4. Build clinical encounter forms (SOAP, vitals, diagnosis, Rx)
5. Integrate pharmacy for dispensing and stock management
6. Connect lab for orders and digital results
7. Implement insurance claims with local schema
8. Configure DHIS2 indicator mapping
9. Deploy FHIR endpoint for interoperability

### Resource scope and effects
Reads patient data, clinical records, pharmacy stock, lab results. Writes encounters, prescriptions, claims, DHIS2 data. Initiates telemedicine sessions, SMS/WhatsApp notifications. Handles PHI with encryption.

### Guardrails
1. Encrypt all PHI at rest and in transit (AES-256)
2. Audit all clinical data access (who, when, what)
3. Role-based access (clinician, nurse, pharmacist, admin, M&E)
4. Offline-first architecture for low-connectivity facilities
5. Respect data sovereignty (Nigeria NDPR, Kenya DPA, SA POPIA)
5. Clinical safety: never lose critical alerts (lab, drug interaction)
6. Backup and disaster recovery for clinical data
7. Consent management for data sharing

## References
- mPharma: https://mpharma.com/
- Helium Health: https://heliumhealth.com/
- LifeBank: https://lifebank.ng/
- AfyaRekod: https://afyarekod.com/
- Ilara Health: https://ilarahealth.com/
- OpenMRS: https://openmrs.org/
- Bahmni: https://bahmni.org/
- DHIS2: https://dhis2.org/
- FHIR R4: https://hl7.org/fhir/R4/
- NHIS Nigeria: https://nhis.gov.ng/
- SHA Kenya: https://sha.go.ke/
- RSSB Rwanda: https://rssb.rw/
- NHIF Tanzania: https://nhif.go.tz/
- Data protection: NDPR (Nigeria), DPA (Kenya), POPIA (SA), DPA (Ghana), Law 058 (Rwanda)
- African FHIR extensions: OpenHIE, HIE Kenya, OpenHIM