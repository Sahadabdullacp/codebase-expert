# 🚀 Quick Start Guide

## Backend Setup

### 1. Create Virtual Environment

```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
```

### 2. Install Dependencies

```powershell
pip install -r requirements.txt
```

### 3. Configure Environment

Create `.env` file:

```bash
cp .env.example .env
```

Edit `.env` and add your OpenAI API key:

```env
OPENAI_API_KEY=sk-your-key-here
```

### 4. Run Backend

```powershell
uvicorn app.main:app --reload --port 8000
```

Backend will be available at: **http://localhost:8000**

API Docs: **http://localhost:8000/api/docs**

---

## Frontend Setup

### 1. Install Node Packages

```powershell
cd frontend
npm install
```

### 2. Run Frontend

```powershell
ng serve
```

Or:

```powershell
npm start
```

Frontend will be available at: **http://localhost:4200**

---

## Usage

1. **Open** http://localhost:4200 in your browser
2. **Enter** a project name (e.g., "my-project")
3. **Upload** your code files (.py, .js, .ts, etc.)
4. **Wait** for processing (usually 10-30 seconds)
5. **Ask** questions about your code!

### Example Questions:

- "How does authentication work?"
- "Where is the database configured?"
- "Show me all API endpoints"
- "Explain the main application flow"
- "What does the calculate_price function do?"

---

## Troubleshooting

### Backend Issues

**Error: "OpenAI API key not found"**
- Make sure `.env` file exists in `backend/` directory
- Check that `OPENAI_API_KEY` is set correctly

**Error: "Module not found"**
- Activate virtual environment: `.\venv\Scripts\activate`
- Reinstall dependencies: `pip install -r requirements.txt`

**Error: "Port 8000 already in use"**
- Change port: `uvicorn app.main:app --reload --port 8001`

### Frontend Issues

**Error: "ng: command not found"**
- Install Angular CLI: `npm install -g @angular/cli`

**Error: "Cannot connect to backend"**
- Make sure backend is running on port 8000
- Check `src/environments/environment.ts` has correct API URL

---

## Tech Stack

**Backend:**
- Python 3.11+
- FastAPI
- LangChain
- ChromaDB
- Sentence Transformers
- OpenAI GPT-4

**Frontend:**
- Angular 17
- Angular Material
- RxJS
- TypeScript

---

## Next Steps

1. ✅ Upload your first codebase
2. ✅ Try different RAG strategies (hybrid, reranked, multi-query)
3. ✅ Explore the visualization tab
4. ✅ Share on LinkedIn! 🎉

---

Need help? Check the main [README.md](../README.md) for more details.
