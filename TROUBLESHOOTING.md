# 🔧 Troubleshooting Guide

## Common Issues & Solutions

---

## Backend Issues

### ❌ Error: "OpenAI API key not found"

**Problem:** `.env` file missing or API key not set

**Solution:**
```powershell
cd backend
cp .env.example .env
# Edit .env and add:
OPENAI_API_KEY=sk-your-actual-key-here
```

---

### ❌ Error: "Module 'app' has no attribute 'main'"

**Problem:** Not running from correct directory

**Solution:**
```powershell
# Make sure you're in the backend/ directory
cd backend
uvicorn app.main:app --reload
```

---

### ❌ Error: "Address already in use" (Port 8000)

**Problem:** Another process using port 8000

**Solutions:**

**Option 1: Use different port**
```powershell
uvicorn app.main:app --reload --port 8001
```

**Option 2: Kill existing process**
```powershell
# Find process
netstat -ano | findstr :8000
# Kill it (replace PID with actual number)
taskkill /PID <PID> /F
```

---

### ❌ Error: "No module named 'sentence_transformers'"

**Problem:** Dependencies not installed or wrong environment

**Solution:**
```powershell
# Activate virtual environment
cd backend
.\venv\Scripts\activate

# Reinstall dependencies
pip install -r requirements.txt
```

---

### ❌ Error: "ChromaDB connection failed"

**Problem:** Database directory issues

**Solution:**
```powershell
# Delete and recreate database
Remove-Item -Recurse -Force backend/chroma_db
# Restart backend - it will recreate automatically
```

---

### ❌ Error: "OpenAI rate limit exceeded"

**Problem:** Too many API calls

**Solution:**
- Wait a few minutes
- Check your OpenAI usage at platform.openai.com
- Consider adding delays between requests
- Use caching for repeated questions

---

## Frontend Issues

### ❌ Error: "'ng' is not recognized"

**Problem:** Angular CLI not installed

**Solution:**
```powershell
npm install -g @angular/cli
```

---

### ❌ Error: "Cannot connect to backend"

**Problem:** Backend not running or wrong URL

**Solutions:**

**Check backend is running:**
```powershell
# Visit in browser
http://localhost:8000/api/health
```

**Check environment configuration:**
```typescript
// frontend/src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000/api'  // Make sure this matches
};
```

---

### ❌ Error: "Port 4200 is already in use"

**Problem:** Another Angular app running

**Solutions:**

**Option 1: Use different port**
```powershell
ng serve --port 4300
```

**Option 2: Kill existing process**
```powershell
netstat -ano | findstr :4200
taskkill /PID <PID> /F
```

---

### ❌ Error: "Module not found" in Angular

**Problem:** Dependencies not installed

**Solution:**
```powershell
cd frontend
Remove-Item -Recurse -Force node_modules
npm install
```

---

## Upload Issues

### ❌ Error: "No valid code files found"

**Problem:** Unsupported file types

**Solution:**
- Make sure files have correct extensions: `.py`, `.js`, `.ts`, `.java`, etc.
- Check `backend/app/core/config.py` for `ALLOWED_EXTENSIONS`

---

### ❌ Error: "Upload failed: 413 Payload Too Large"

**Problem:** Files too large

**Solution:**
- Reduce file count or size
- Increase limit in `backend/app/core/config.py`:
```python
MAX_UPLOAD_SIZE_MB: int = 200  # Increase from 100
```

---

### ❌ Files uploaded but no chunks created

**Problem:** Parsing errors

**Solution:**
- Check backend console for errors
- Try different chunking strategy
- Make sure files contain valid code

---

## Query Issues

### ❌ "I couldn't find any relevant code"

**Problem:** No matching content or project not uploaded

**Solutions:**
1. Verify project was uploaded successfully
2. Try different query phrasing
3. Check that project_id matches
4. Try different retrieval strategy

---

### ❌ Slow response times

**Problem:** Large codebase or slow embeddings

**Solutions:**
1. Use smaller `max_results` (default: 5)
2. Reduce chunk count during upload
3. Use faster embedding model:
```python
# In backend/app/core/config.py
EMBEDDING_MODEL: str = "sentence-transformers/all-MiniLM-L6-v2"  # Faster
```

---

### ❌ Poor quality answers

**Problem:** Wrong retrieval strategy or bad chunks

**Solutions:**
1. Try different retrieval strategies:
   - `hybrid` (recommended)
   - `reranked` (more accurate but slower)
2. Re-upload with different chunking strategy
3. Ask more specific questions
4. Increase `max_results` to 8-10

---

## Installation Issues

### ❌ Python version too old

**Problem:** Need Python 3.11+

**Solution:**
```powershell
# Download from python.org
# Or use Microsoft Store
winget install Python.Python.3.11
```

---

### ❌ Node.js version too old

**Problem:** Need Node.js 18+

**Solution:**
```powershell
# Download from nodejs.org
# Or use winget
winget install OpenJS.NodeJS
```

---

### ❌ Virtual environment activation fails

**Problem:** Execution policy restrictions

**Solution:**
```powershell
# Run PowerShell as Administrator
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Then try again
.\venv\Scripts\Activate.ps1
```

---

## Performance Optimization

### 🚀 Faster Embeddings

Use lighter model:
```python
# backend/app/core/config.py
EMBEDDING_MODEL: str = "sentence-transformers/all-MiniLM-L6-v2"
```

### 🚀 Faster Retrieval

Reduce results:
```python
MAX_CHUNKS_PER_QUERY: int = 3  # Instead of 5
```

### 🚀 Faster LLM

Use GPT-3.5 instead of GPT-4:
```python
LLM_MODEL: str = "gpt-3.5-turbo"
```

---

## Development Tips

### 🔍 Enable Debug Logging

```python
# backend/app/core/config.py
DEBUG: bool = True
```

### 🔍 View API Docs

Visit: `http://localhost:8000/api/docs`

### 🔍 Test Backend Without Frontend

```powershell
# Using curl or PowerShell
Invoke-WebRequest -Uri http://localhost:8000/api/health
```

---

## Database Issues

### Reset Everything

```powershell
# Stop both servers

# Delete database
Remove-Item -Recurse -Force backend/chroma_db

# Restart backend
cd backend
uvicorn app.main:app --reload
```

---

## CORS Issues

### ❌ "CORS policy: No 'Access-Control-Allow-Origin' header"

**Problem:** Frontend port not in allowed origins

**Solution:**
```python
# backend/app/core/config.py
ALLOWED_ORIGINS: List[str] = [
    "http://localhost:4200",
    "http://localhost:4300",  # Add your port
]
```

---

## Still Having Issues?

### 📝 Check Logs

**Backend logs:**
- Console where uvicorn is running
- Look for error messages and stack traces

**Frontend logs:**
- Browser DevTools Console (F12)
- Network tab for API call failures

### 🔍 Verify Versions

```powershell
# Python
python --version  # Should be 3.11+

# Node
node --version    # Should be 18+

# Pip packages
pip list

# NPM packages
npm list
```

### 🧪 Test Components Individually

1. **Test Backend Health:**
   ```powershell
   curl http://localhost:8000/api/health
   ```

2. **Test Frontend Build:**
   ```powershell
   cd frontend
   ng build
   ```

3. **Test Embedding Service:**
   ```python
   from app.services.embedding_service import get_embedding_service
   service = get_embedding_service()
   result = service.embed_single("test")
   print(len(result))  # Should print embedding dimension
   ```

---

## Clean Reinstall

If all else fails:

```powershell
# Backend
Remove-Item -Recurse -Force backend/venv
Remove-Item -Recurse -Force backend/chroma_db
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt

# Frontend
Remove-Item -Recurse -Force frontend/node_modules
Remove-Item -Recurse -Force frontend/.angular
cd frontend
npm install

# Start fresh
.\start.bat
```

---

## Need More Help?

1. Check Python/Node.js documentation
2. Review FastAPI docs: https://fastapi.tiangolo.com/
3. Review Angular docs: https://angular.io/
4. Check OpenAI API status: https://status.openai.com/

---

**Remember:** Most issues are environment-related. Make sure:
- ✅ Virtual environment is activated
- ✅ All dependencies are installed
- ✅ `.env` file is configured
- ✅ Ports are available
- ✅ Correct directories

Happy debugging! 🐛➡️✨
