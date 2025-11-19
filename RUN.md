# Quick Start Guide

## Prerequisites
- Python 3.8+ installed
- Node.js 18+ installed
- OpenAI API key

## Quick Start (Recommended)

### macOS/Linux

1. Make scripts executable (one-time setup):
```bash
chmod +x run-backend.sh run-frontend.sh
```

2. Create `.env` file in the `backend` directory:
```bash
echo "OPENAI_API_KEY=your_openai_api_key_here" > backend/.env
```
(Replace `your_openai_api_key_here` with your actual OpenAI API key)

3. Run backend (in one terminal):
```bash
./run-backend.sh
```

4. Run frontend (in another terminal):
```bash
./run-frontend.sh
```

### Windows (PowerShell)

1. If you get an execution policy error, run this first (one-time):
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
```

2. Create `.env` file in the `backend` directory:
```powershell
Set-Content -Path "backend\.env" -Value "OPENAI_API_KEY=your_openai_api_key_here"
```
(Replace `your_openai_api_key_here` with your actual OpenAI API key)

3. Run backend (in one terminal):
```powershell
.\run-backend.ps1
```

4. Run frontend (in another terminal):
```powershell
.\run-frontend.ps1
```

## Manual Setup (Alternative)

If you prefer to set up manually instead of using the run scripts:

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create and activate virtual environment:

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

**Windows (PowerShell):**
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create `.env` file:
```bash
#macOS / Linux
echo "OPENAI_API_KEY=your_openai_api_key_here" > .env  
```

```powershell
#Windows (PowerShell)
Set-Content -Path ".env" -Value "OPENAI_API_KEY=your_openai_api_key_here"
```
(Replace `your_openai_api_key_here` with your actual OpenAI API key)

5. Run backend:
```bash
uvicorn app.main:app --reload --port 8000
```

Backend will run on: http://localhost:8000

### Frontend Setup

Open a new terminal window:

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run frontend:
```bash
npm run dev
```

Frontend will run on: http://localhost:3000

## Access the Application

Open your browser and navigate to: **http://localhost:3000**

Make sure both servers are running before using the application.

