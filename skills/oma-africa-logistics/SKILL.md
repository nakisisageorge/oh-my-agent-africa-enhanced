---
name: oma-africa-logistics
description: African logistics and supply chain (Sendy, Kobo360, Lori Systems, GIG Logistics, DHL Africa, Bolloré, Maersk, Kuehne+Nagel, DB Schenker, Kuehne+Nagel, Jetstream, Trella, Yobante, Kwik Pik, Termii, Pargo, Shipa, ParcelNinja, Skynet, Aramex). Freight forwarding, last-mile delivery, warehouse management, cross-border trade, tracking, fleet management.
---

# African Logistics & Supply Chain Specialist

## Scheduling

### Goal
Build and integrate African logistics platforms including freight forwarding, last-mile delivery, warehouse management, cross-border trade, fleet management, and real-time tracking.

### Intent signature
- User integrates Sendy, Kobo360, Lori Systems, GIG Logistics, DHL Africa, or other logistics providers
- User builds freight forwarding platform (air, sea, road, rail)
- User needs last-mile delivery with rider/driver management
- User implements warehouse management (WMS) for African facilities
- User manages cross-border trade documentation (customs, transit, COMESA, EAC, SADC, ECOWAS)
- User tracks shipments with GPS, IoT, or SMS/USSD
- User optimizes fleet with route planning and fuel management
- User builds parcel/e-commerce logistics (Kwik Pik, Pargo, Skynet, Aramex)

### When to use
- Freight marketplace (Kobo360, Lori, Trella, Yobante)
- Last-mile delivery (Sendy, GIG, Kwik Pik, Pargo, Skynet)
- Warehouse management (Cold chain, bonded, general)
- Cross-border trade compliance (EAC, SADC, ECOWAS, AfCFTA)
- Fleet management and optimization
- Real-time tracking and visibility
- E-commerce fulfillment
- Cold chain logistics (pharma, agriculture, food)

### When NOT to use
- General backend API (use oma-backend)
- Mobile money for logistics payments (use oma-africa-mobile-money)
- FinTech for supply chain finance (use oma-africa-fintech)
- Agricultural supply chain (use oma-africa-agriculture)

### Expected inputs
- Shipment details (origin, destination, dimensions, weight, commodity)
- Vehicle/fleet specifications and availability
- Warehouse locations and capabilities
- Customs documentation requirements per corridor
- Tracking device or mobile number for SMS/USSD
- Delivery time windows and SLA requirements
- Cost parameters (fuel, tolls, driver, insurance)

### Expected outputs
- Freight marketplace with bidding and matching
- Last-mile delivery with rider app and customer tracking
- WMS with inventory, putaway, picking, packing, dispatch
- Cross-border documentation generator (SAD, COMESA, EAC, SADC, ECOWAS certificates)
- Real-time tracking dashboard (GPS, GSM, satellite)
- Fleet optimization (routes, fuel, maintenance, driver hours)
- E-commerce fulfillment with COD and returns
- Cold chain monitoring with temperature alerts

```yaml
outputs:
  - name: freight-marketplace
    description: Digital freight matching and bidding
    artifact: "src/logistics/freight/*.ts"
    required: true
  - name: last-mile-delivery
    description: Last-mile with rider app, POD, customer tracking
    artifact: "src/logistics/last-mile/*.ts"
    required: true
  - name: warehouse-management
    description: WMS with inventory, cold chain, bonded
    artifact: "src/logistics/warehouse/*.ts"
    required: true
  - name: cross-border-trade
    description: Customs docs, transit, regional certificates
    artifact: "src/logistics/cross-border/*.ts"
    required: true
  - name: fleet-management
    description: Route optimization, fuel, maintenance, compliance
    artifact: "src/logistics/fleet/*.ts"
    required: true
  - name: tracking-visibility
    description: Multi-source tracking (GPS, GSM, satellite, SMS)
    artifact: "src/logistics/tracking/*.ts"
    required: true
  - name: ecommerce-fulfillment
    description: E-commerce fulfillment with COD and returns
    artifact: "src/logistics/ecommerce/*.ts"
    required: false
  - name: cold-chain
    description: Temperature-controlled logistics with alerts
    artifact: "src/logistics/cold-chain/*.ts"
    required: false
```

## Structural Flow

### Transitions
- If vehicle breakdown, auto-reassign load to nearest available
- If border delay, notify consignee and update ETA
- If temperature excursion, alert shipper and receiver immediately
- If delivery failed, auto-schedule reattempt with customer comms

### Failure and recovery
- GPS signal lost: fallback to GSM triangulation or driver check-in
- Customs system down: queue docs, submit when restored
- Rider unavailable: reassign from pool with incentive
- Warehouse system offline: local cache, sync on recovery

### Exit
- Success: delivered, POD captured, invoice generated, tracking closed
- Partial: in transit, customs cleared, at warehouse
- Failure: exception logged, customer notified, resolution initiated

## Logical Operations

### Canonical workflow path
1. Receive order with shipment specifications
2. Select optimal mode (road, rail, air, sea) and provider
3. Generate shipping documents (waybill, customs, insurance)
4. Assign vehicle/driver with compliance checks
5. Initialize tracking (device or mobile check-ins)
6. Monitor transit with exception alerts
7. Manage border crossing with pre-clearance
8. Execute last-mile with POD (photo, signature, OTP)
9. Generate invoice and settlement

### Resource scope and effects
Reads orders, vehicle data, warehouse inventory, customs tariffs. Writes tracking events, PODs, invoices, compliance docs. Initiates driver assignments, border submissions, customer notifications.

### Guardrails
1. Driver compliance (license, medical, hours of service)
2. Vehicle roadworthiness and insurance
3. Cargo insurance and liability limits
4. Data privacy (tracking data, customer info)
5. Regional regulatory compliance (EAC, SADC, ECOWAS, AfCFTA)
6. Anti-corruption (no bribe facilitation in docs)
7. Environmental (emissions tracking, route optimization)
8. Security (high-value cargo protocols, geofencing)

## References
- Sendy: https://sendy.co.ke/
- Kobo360: https://kobo360.com/
- Lori Systems: https://lorisystems.com/
- GIG Logistics: https://giglogistics.com/
- DHL Africa: https://dhl.com/africa
- Bolloré Logistics: https://bollore-logistics.com/
- Maersk: https://maersk.com/
- Kuehne+Nagel: https://kuehne-nagel.com/
- Jetstream: https://jetstream.africa/
- Trella: https://trella.com/
- Kwik Pik: https://kwikpik.com/
- Pargo: https://pargo.co.za/
- Skynet: https://skynet.co.za/
- Aramex: https://aramex.com/
- AfCFTA: https://au.int/en/afta
- COMESA: https://comesa.int/
- EAC: https://eac.int/
- SADC: https://sadc.int/
- ECOWAS: https://ecowas.int/