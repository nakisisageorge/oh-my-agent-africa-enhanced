---
name: oma-africa-agriculture
description: African agriculture technology (Apollo Agriculture, ThriveAgric, Hello Tractor, ACRE Africa, Pula Advisors, Twiga Foods, Farmcrowdy, EzyAgric, AgroCenta, Agricorner, M-Farm, WeFarm, Esoko, Farmerline, AgriPredict, Zenvus). Crop insurance, input financing, precision farming, market access, supply chain, weather data, advisory services.
---

# African Agriculture Technology Specialist

## Scheduling

### Goal
Build and integrate African AgTech platforms including crop insurance, input financing, precision farming, market access, supply chain, weather advisory, and farmer services.

### Intent signature
- User integrates Apollo Agriculture, ThriveAgric, Hello Tractor, ACRE Africa, Pula Advisors, or other AgTech platforms
- User builds crop insurance with weather index or yield-based triggers
- User implements input financing (seeds, fertilizer, equipment) with repay-at-harvest
- User needs precision farming (satellite imagery, soil sensors, drone mapping)
- User connects farmers to markets (Twiga Foods, Farmcrowdy, M-Farm, AgroCenta)
- User provides weather data and agronomic advisory (Esoko, Farmerline, AgriPredict, Zenvus)
- User manages agricultural supply chain traceability
- User implements carbon credits or climate-smart agriculture

### When to use
- Crop insurance platform (ACRE Africa, Pula Advisors, OKO)
- Input financing and repay-at-harvest models
- Precision farming with satellite/Drone/IoT
- Market linkage and fair trade platforms
- Agricultural supply chain traceability
- Weather advisory and early warning systems
- Farmer digital identity and credit scoring
- Mechanization booking (Hello Tractor, TingA)
- Carbon credits and climate finance

### When NOT to use
- General marketplace (use oma-backend)
- Mobile money for farmer payments (use oma-africa-mobile-money)
- FinTech for agricultural loans (use oma-africa-fintech)
- Government farmer registry (use oma-africa-government)

### Expected inputs
- Farmer profile (location, crops, acreage, soil type, irrigation)
- Crop calendar and seasonal parameters
- Weather station or satellite data sources
- Input supplier catalog (seeds, fertilizer, crop protection)
- Buyer/offtaker requirements and pricing
- Insurance product parameters (trigger, payout, premium)
- Financial profile for credit scoring

### Expected outputs
- Crop insurance engine with automated claims (weather index)
- Input financing workflow with digital disbursement and collection
- Precision farming dashboard (NDVI, soil moisture, yield prediction)
- Market linkage platform with price discovery and logistics
- Supply chain traceability (farm to fork with QR/blockchain)
- Advisory service (SMS/WhatsApp/USSD in local languages)
- Farmer digital wallet with credit score and transaction history
- Mechanization marketplace with booking and tracking

```yaml
outputs:
  - name: crop-insurance
    description: Weather index and yield-based crop insurance
    artifact: "src/agriculture/insurance/*.ts"
    required: true
  - name: input-financing
    description: Input financing with repay-at-harvest
    artifact: "src/agriculture/financing/*.ts"
    required: true
  - name: precision-farming
    description: Satellite, drone, IoT precision agriculture
    artifact: "src/agriculture/precision/*.ts"
    required: true
  - name: market-linkage
    description: Farmer-to-market platform with logistics
    artifact: "src/agriculture/market/*.ts"
    required: true
  - name: advisory-service
    description: Multi-channel agronomic advisory (SMS, WhatsApp, USSD, IVR)
    artifact: "src/agriculture/advisory/*.ts"
    required: true
  - name: traceability
    description: Supply chain traceability with QR/blockchain
    artifact: "src/agriculture/traceability/*.ts"
    required: false
  - name: mechanization
    description: Tractor/equipment booking marketplace
    artifact: "src/agriculture/mechanization/*.ts"
    required: false
```

## Structural Flow

### Transitions
- If weather trigger met, auto-initiate insurance claim
- If input delivery delayed, notify farmer and adjust schedule
- If market price drops, alert farmer with alternative buyers
- If pest/disease detected, push advisory with treatment protocol

### Failure and recovery
- Satellite imagery cloud cover: use radar/SAR or historical composite
- SMS delivery failed: retry via WhatsApp/USSD/IVR
- Payment collection failed: reschedule with grace period
- IoT sensor offline: interpolate from neighboring stations

### Exit
- Success: insurance paid, inputs delivered, crop sold, advisory sent
- Partial: policy active, inputs dispatched, advisory queued
- Failure: error logged, farmer notified, escalation triggered

## Logical Operations

### Canonical workflow path
1. Register farmer with geolocation, crops, acreage
2. Assess risk profile for insurance and financing
3. Design insurance product with weather triggers
4. Create input package with supplier integration
5. Deploy precision monitoring (satellite/IoT)
6. Connect to buyers with forward contracts
7. Deliver advisory via preferred channel
8. Process harvest, repayment, and payouts
9. Generate insights for next season

### Resource scope and effects
Reads farmer data, weather, satellite imagery, market prices. Writes insurance policies, loan agreements, advisory messages, traceability records. Initiates payments to suppliers and collections from farmers.

### Guardrails
1. Farmer data privacy and consent (GDPR-equivalent, local laws)
2. Transparent pricing (no hidden fees in financing)
3. Weather data accuracy (validated sources, fallback)
4. Insurance claims fairness (independent verification)
5. Offline capability for remote farmers
6. Multi-language support (Swahili, Luganda, Hausa, Amharic, Yoruba, Zulu, Xhosa)
7. Gender-inclusive design (women farmers access)
8. Regulatory compliance (central bank, insurance commission, agriculture ministry)

## References
- Apollo Agriculture: https://apolloagriculture.com/
- ThriveAgric: https://thriveagric.com/
- Hello Tractor: https://hellotractor.com/
- ACRE Africa: https://acreafrica.com/
- Pula Advisors: https://pulaadvisors.com/
- Twiga Foods: https://twigafoods.com/
- Farmcrowdy: https://farmcrowdy.com/
- Esoko: https://esoko.com/
- Farmerline: https://farmerline.co/
- AgriPredict: https://agripredict.com/
- Zenvus: https://zenvus.com/
- OKO Insurance: https://oko.finance/
- African Development Bank: https://afdb.org/ (AgTech programs)
- FAO: https://fao.org/ (Digital agriculture)
- CGIAR: https://cgiar.org/ (Agricultural research)