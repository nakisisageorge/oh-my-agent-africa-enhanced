---
name: oma-africa-education
description: African education technology (Eneza Education, M-Shule, uLesson, Ubongo, Kukua, Kytabu, eLimu, Snapplify, GetSmarter, ALX, Moringa School, Andela, Gebeya, Decagon, AltSchool Africa, Zwart Academy, TalentsIn Africa, Gebeya, Gebeya). LMS, adaptive learning, SMS/USSD/IVR content delivery, teacher tools, assessment, certification, skills training, job placement.
---

# African Education Technology Specialist

## Scheduling

### Goal
Build and integrate African EdTech platforms including LMS, adaptive learning, low-bandwidth content delivery (SMS/USSD/IVR), teacher tools, assessment, certification, skills training, and job placement.

### Intent signature
- User integrates Eneza Education, M-Shule, uLesson, Ubongo, Kukua, Kytabu, eLimu, Snapplify
- User builds LMS for African schools (Moodle, Canvas, custom with offline sync)
- User needs adaptive learning with AI personalization
- User delivers content via SMS, USSD, IVR, WhatsApp for low-bandwidth
- User creates teacher tools (lesson planning, grading, attendance, parent communication)
- User implements assessment and certification (KNEC, WAEC, UNEB, NECTA, ZIMSEC, DBE)
- User builds skills training and job placement (ALX, Moringa, Andela, Gebeya, Decagon, AltSchool)
- User integrates with EMIS (Education Management Information Systems)

### When to use
- LMS with offline-first for African schools
- Adaptive learning and personalized pathways
- Low-bandwidth content delivery (SMS, USSD, IVR, WhatsApp, zero-rated)
- Teacher productivity tools
- Assessment engines (formative, summative, national exams)
- Certification and credentialing (blockchain/verifiable credentials)
- Technical skills training and job placement
- EMIS integration for government reporting
- Early childhood (Ubongo, Kukua) and K-12
- Higher education and TVET

### When NOT to use
- General backend API (use oma-backend)
- Mobile money for school fees (use oma-africa-mobile-money)
- FinTech for student loans (use oma-africa-fintech)
- Government EMIS portal (use oma-africa-government)

### Expected inputs
- Learner profile (grade, curriculum, language, connectivity, device)
- Curriculum mapping (CBC Kenya, NCE Uganda, GES Ghana, NERDC Nigeria, CAPS SA)
- Content library (videos, interactive, PDF, audio, game-based)
- Teacher/class roster and timetable
- Assessment framework (competency-based, exam-aligned)
- Connectivity profile (offline, 2G, 3G, 4G, WiFi, zero-rated)
- Language preference (English, Swahili, Luganda, Hausa, Amharic, Yoruba, Zulu, Xhosa, French, Arabic, Portuguese)

### Expected outputs
- LMS with offline sync and multi-device support
- Adaptive engine with knowledge tracing and recommendation
- Multi-channel content delivery (app, web, SMS, USSD, IVR, WhatsApp)
- Teacher dashboard (lessons, grades, attendance, analytics, parent portal)
- Assessment engine (item bank, CAT, exam prep, auto-grading)
- Credentialing with verifiable credentials (W3C VC, blockchain anchor)
- Skills platform with portfolio, projects, job matching
- EMIS data exchange (enrollment, attendance, performance, infrastructure)
- Analytics for ministry/decision makers

```yaml
outputs:
  - name: lms-offline
    description: LMS with offline-first sync for low-connectivity schools
    artifact: "src/education/lms/*.ts"
    required: true
  - name: adaptive-learning
    description: AI-powered adaptive learning with knowledge tracing
    artifact: "src/education/adaptive/*.ts"
    required: true
  - name: content-delivery
    description: Multi-channel (app, web, SMS, USSD, IVR, WhatsApp, zero-rated)
    artifact: "src/education/delivery/*.ts"
    required: true
  - name: teacher-tools
    description: Lesson planning, grading, attendance, parent communication
    artifact: "src/education/teacher/*.ts"
    required: true
  - name: assessment
    description: Formative, summative, national exam prep, CAT
    artifact: "src/education/assessment/*.ts"
    required: true
  - name: credentialing
    description: Verifiable credentials, certificates, blockchain anchor
    artifact: "src/education/credentialing/*.ts"
    required: true
  - name: skills-platform
    description: Technical training, portfolio, job placement
    artifact: "src/education/skills/*.ts"
    required: false
  - name: emis-integration
    description: EMIS data exchange for government reporting
    artifact: "src/education/emis/*.ts"
    required: false
```

## Structural Flow

### Transitions
- If learner offline, queue progress, sync when connected
- If mastery low, auto-generate remediation pathway
- If teacher unavailable, deploy AI tutor for practice
- If exam approaching, prioritize past papers and weak areas

### Failure and recovery
- Sync conflict: last-write-wins with teacher override
- Content download failed: retry with lower quality/resolution
- SMS/USSD gateway down: fallback to IVR or app push
- Assessment submission failed: local cache, auto-submit

### Exit
- Success: lesson complete, mastery achieved, credential issued
- Partial: in progress, offline data pending sync
- Failure: error logged, learner/teacher notified, support ticket

## Logical Operations

### Canonical workflow path
1. Onboard learner with curriculum, language, connectivity profile
2. Diagnostic assessment to establish baseline
3. Generate personalized learning path with adaptive engine
4. Deliver content via optimal channel for connectivity
5. Continuous formative assessment with real-time feedback
6. Teacher monitors via dashboard, intervenes as needed
7. Summative assessment aligned to national framework
8. Issue verifiable credential/certificate
9. For skills: portfolio review, job matching, placement support

### Resource scope and effects
Reads learner data, curriculum, content library, assessment items. Writes progress, mastery, credentials, analytics. Delivers content via multiple channels. Handles learner PII with encryption.

### Guardrails
1. Learner data privacy (COPPA-equivalent, local child protection laws)
2. Offline-first: never block learning on connectivity
3. Inclusive: multi-language, disability access (screen reader, captions)
4. Age-appropriate content and data collection
5. Teacher oversight: AI assists, teacher decides
6. Assessment integrity: proctoring, plagiarism detection
7. Credential portability: W3C VC, interoperable
8. Zero-rating partnerships for equitable access
9. Curriculum alignment: national frameworks (CBC, NCE, GES, NERDC, CAPS)

## References
- Eneza Education: https://enezaeducation.com/
- M-Shule: https://mshule.com/
- uLesson: https://ulesson.com/
- Ubongo: https://ubongo.org/
- Kukua: https://kukua.com/
- Kytabu: https://kytabu.com/
- eLimu: https://elimu.co.ke/
- Snapplify: https://snapplify.com/
- GetSmarter: https://getsmarter.com/
- ALX: https://alxafrica.com/
- Moringa School: https://moringaschool.com/
- Andela: https://andela.com/
- Gebeya: https://gebeya.com/
- Decagon: https://decagonhq.com/
- AltSchool Africa: https://altschoolafrica.com/
- Zwart Academy: https://zwartacademy.com/
- TalentsIn Africa: https://talentsinafrica.com/
- Curricula: CBC (Kenya), NCE (Uganda), GES (Ghana), NERDC (Nigeria), CAPS (SA), Rwanda CBC
- Exam bodies: KNEC, UNEB, NECTA, WAEC, ZIMSEC, DBE, REB
- EMIS: Kenya NEMIS, Uganda EMIS, Ghana EMIS, Nigeria NEMIS, Rwanda EMIS
- Standards: W3C Verifiable Credentials, IEEE LTSC, xAPI, IMS LTI, OpenBadges
- UNESCO: https://unesco.org/ (EdTech in Africa)
- Mastercard Foundation: https://mastercardfdn.org/ (EdTech portfolio)