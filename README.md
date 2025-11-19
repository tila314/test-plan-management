# Test Plan Management Tool

A test plan management app.

## Overview

App to create, manage, and organize test plans with associated test steps, and features an AI suggestion system that generates test steps based on input docs.

## Architecture

Overview:
- backend/model:
   - FastAPI backend
   - SQLlite db for storing plans
   - OpenAI api for generating test plans w/ custom context prompt for optimized responses
- frontend:
   - Next.js + React

### Backend
- **Framework**: FastAPI REST api endpoints
- **Database**: SQLite
- **AI Integration**: OpenAI GPT 3.5 to generate test steps
- **Structure**:
  - `app/main.py`: API routes and endpoints
  - `app/models.py`: Db models 
  - `app/schemas.py`: Model schemas
  - `app/database.py`: Db managemenet
  - `app/ai_service.py`: OpenAI integration w/ prompt

### Frontend (Next.js)
- **Framework**: Next.js + react
- **Styling**: CSS styles
- **API Client**: Axios for HTTP requests

## Features

1. **Test Plan Management**
   - Create, view, edit, and delete test plans
   - Each test plan has a title and desc

2. **Test Step Management**
   - Add, edit, and delete test steps in a test plan
   - Each test step has a desc

3. **AI-Powered Suggestions**
   - Input a document or desc of functionality
   - AI generates test steps
   - Quick add suggested steps to test plans

## Use of gen AI tools

Note: I used ChatGPT to improve my custom model prompt for generating test plans, as well as improving my documentation.

## Setup 

### Prerequisites
- Python 3.8+
- Node.js 18+
- OpenAI API key

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create and activate a virtual environment:

```bash
#macOS/Linux*
python3 -m venv venv
source venv/bin/activate
```

```powershell
#Windows (PowerShell)
python -m venv venv
.\venv\Scripts\Activate.ps1
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create a `.env` file in the `backend` directory:
```
OPENAI_API_KEY=your_openai_api_key_here
```

5. Run the backend server:
```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Convenience Run Scripts

- macOS / Linux: `./run-backend.sh` and `./run-frontend.sh` (run `chmod +x` once)
- Windows (PowerShell): `.\run-backend.ps1` and `.\run-frontend.ps1`

## API Endpoints

- `GET /api/test-plans` - List all test plans
- `POST /api/test-plans` - Create a new test plan
- `GET /api/test-plans/{id}` - Get a specific test plan
- `PUT /api/test-plans/{id}` - Update a test plan
- `DELETE /api/test-plans/{id}` - Delete a test plan
- `POST /api/test-plans/{id}/test-steps` - Add a test step to a plan
- `PUT /api/test-steps/{id}` - Update a test step
- `DELETE /api/test-steps/{id}` - Delete a test step
- `POST /api/suggest-test-steps` - Get AI generated test step suggestions

## Usage

1. **Create a Test Plan**: Click "New Plan" and add title and description
2. **View Test Plans**: Click on a test plan in the left sidebar to view
3. **Add Test Steps**: Select a test plan and click "Add Step" to manually add your own steps
4. **AI Suggestions**: Click "AI Suggest Steps" to generate test steps from a doc/description
5. **Edit/Delete**: Use the edit and delete buttons to change or remove plans/steps

## AI Tool Usage

Uses OpenAI's GPT 3.5 turbo model through the official OpenAI Python SDK which
- Takes a document or description as input
- Generates 5-7 test steps
- Returns suggestions that can be directly added to test plans

The AI integration is implemented in `backend/app/ai_service.py` using OpenAI API.

## Design Decisions

1. **SQLite Database**: Chosen for simplicity
2. **FastAPI**: For fast Python framework/automatic API documentation
3. **Next.js App Router**: Latest Next.js architecture for better performance
4. **Custom CSS**: For simple styling with no external UI libraries
5. **RESTful API**: Standard REST patterns
6. **CORS Middleware**: Enabled for frontend to backend connection

## Project Structure

```
altera/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── database.py
│   │   └── ai_service.py
│   ├── requirements.txt
│   └── .gitignore
├── frontend/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── package.json
│   ├── tsconfig.json
│   └── next.config.js
└── README.md
```

