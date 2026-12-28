# BrainHealth

A Final Year Project: a mental-health support platform for people with **OCD** or **bipolar**-related concerns. It offers screening questionnaires, guided pathways and structured CBT exercises, and connects patients with therapists and guardians.

> BrainHealth gives screening results and risk indicators. It does **not** diagnose.

## What it does

- **Screening:** OCI-R (OCD), MDQ and HCL-32 (bipolar), scored by fixed published rules.
- **Guided pathways:** set questions for OCD and bipolar concerns, with rule-based next steps.
- **CBT:** structured exercises, therapist-written ERP plans and practice logs.
- **Daily tracking:** mood, energy, sleep and a journal.
- **Safety:** crisis-phrase detection, helpline messages and alerts to linked therapists.
- **Roles:** patient, therapist, guardian and administrator, with patient-controlled sharing and an access log.
- **Optional extras:** text, voice and photo analysis feed a separate, experimental combined indicator that never changes a questionnaire score.

The scoring and decision logic is rule-based. No model is trained in this project; the text, face and voice analysis use pretrained models.

## Repository layout

| Folder | What it is | Built with | Port |
|---|---|---|---|
| [`backend/`](backend) | REST API | NestJS, Prisma, PostgreSQL | 8001 |
| [`brainhealth-frontend/`](brainhealth-frontend) | Website | Next.js (App Router) | 3000 |
| [`brainhealth-mobile/`](brainhealth-mobile) | Patient mobile app | React Native, Expo | 8081 |
| [`brainhealth-ml-service/`](brainhealth-ml-service) | Internal face and voice service | Python, FastAPI | 8002 |

## Running it

Needs Node.js 22.13 or newer, Python 3.12 and a PostgreSQL database. Secrets are not in this repository. `backend/.env` needs `DATABASE_URL`, `JWT_SECRET`, `REFRESH_JWT_SECRET`, `REFRESH_JWT_EXPIRES_IN`, `FRONTEND_URL`, `ML_SERVICE_URL` and `ML_SERVICE_KEY`. Chat, text analysis, email and Google sign-in also need the `GROQ_`, `HUGGINGFACE_`, `MAIL_` and `GOOGLE_` variables.

```bash
# 1. API (create backend/.env first)
cd backend
npm install
npx prisma generate
npx prisma db push          # on a new, empty database
npm run seed:pathways
npm run dev

# 2. Website (set NEXT_PUBLIC_API_URL in brainhealth-frontend/.env.local)
cd ../brainhealth-frontend
npm install
npm run dev

# 3. Face and voice service (set ML_SERVICE_KEY to the same value as the API)
cd ../brainhealth-ml-service
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8002

# 4. Mobile app (set EXPO_PUBLIC_API_URL in brainhealth-mobile/.env)
cd ../brainhealth-mobile
npm install
npx expo start
```

Android development builds also need your own `google-services.json` in `brainhealth-mobile/`.

## Note on history

Each folder was developed in its own repository. They are combined here with their full commit history.
