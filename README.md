# KSP Intelligence Portal (केएसपी इंटेलिजेंस पोर्टल)

A state-of-the-art Intelligence Portal for the Karnataka State Police (KSP), combining dark visual design, glassmorphism UI widgets, bilingual English-Hindi documentation, interactive graph structures for criminal link analysis, SHA-256 blockchain audit logs, and an AI chat assistant powered by Google Gemini 2.5 Flash.

## Folder Structure

- `frontend/`: React 18 frontend with Vite and Tailwind CSS.
- `backend/`: Python FastAPI handlers designed to run serverless on Zoho Catalyst, including database mock routines and blockchain generation tools.

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)

### 1. Seed Database & Start Backend
Navigate to the backend directory, install python packages, and run the seeding script:

```bash
cd backend
python -m venv venv
venv\Scripts\activate   # On Windows
pip install -r functions/auth/requirements.txt
pip install -r functions/chat/requirements.txt
pip install -r functions/fir/requirements.txt
pip install -r functions/criminals/requirements.txt
pip install -r functions/audit/requirements.txt

# Run seed generator
python seed/seed_data.py
```

Then launch the FastAPI backend server:
```bash
python main.py
```

### 2. Launch Frontend React Dashboard
Navigate to the frontend folder, install npm packages, and run the development server:

```bash
cd frontend
npm install
npm run dev
```

The portal will be available at [http://localhost:5173](http://localhost:5173). Log in using Badge ID `KA-BLR-2847`, password `KSP@2026`, and select `DCP` role.
