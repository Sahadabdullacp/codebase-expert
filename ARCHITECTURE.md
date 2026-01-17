# 🏗️ Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER BROWSER                             │
│                      http://localhost:4200                       │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTP/REST
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                      ANGULAR FRONTEND                            │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Upload Component                                        │   │
│  │  • Drag & drop files                                     │   │
│  │  • Strategy selection                                    │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Chat Component                                          │   │
│  │  • Q&A interface                                         │   │
│  │  • Source display                                        │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Visualization Component                                 │   │
│  │  • RAG pipeline viz                                      │   │
│  │  • Metrics dashboard                                     │   │
│  └──────────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ API Calls
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                    FASTAPI BACKEND                               │
│                  http://localhost:8000                           │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │               API LAYER (Routers)                        │   │
│  │  /api/upload    /api/query    /api/health               │   │
│  └────────────────┬─────────────────────┬───────────────────┘   │
│                   │                     │                        │
│  ┌────────────────▼─────────────────────▼───────────────────┐   │
│  │              SERVICE LAYER (Business Logic)              │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │            RAG ENGINE (Orchestrator)               │  │   │
│  │  └───┬──────────────────────────────────────────┬─────┘  │   │
│  │      │                                          │        │   │
│  │  ┌───▼────────┐  ┌─────────────┐  ┌───────────▼─────┐  │   │
│  │  │Code Parser │  │  Chunking   │  │   Retrieval     │  │   │
│  │  │   Service  │  │  Service    │  │   Service       │  │   │
│  │  └────────────┘  └─────────────┘  └─────────────────┘  │   │
│  │  ┌────────────┐  ┌─────────────┐  ┌─────────────────┐  │   │
│  │  │ Embedding  │  │Vector Store │  │  LLM (OpenAI)   │  │   │
│  │  │  Service   │  │  Service    │  │     GPT-4       │  │   │
│  │  └────────────┘  └─────────────┘  └─────────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
┌───────▼──────────┐  ┌──────▼──────┐  ┌─────────▼────────┐
│   ChromaDB       │  │   OpenAI    │  │ Sentence         │
│ (Vector Store)   │  │     API     │  │ Transformers     │
│  • Embeddings    │  │  • GPT-4    │  │ • Embeddings     │
│  • Similarity    │  │  • Chat     │  │ • Code models    │
└──────────────────┘  └─────────────┘  └──────────────────┘
```

---

## RAG Pipeline Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    1. INGESTION PHASE                            │
└─────────────────────────────────────────────────────────────────┘

Upload Files (.py, .js, etc.)
        │
        ▼
┌─────────────────┐
│  Code Parser    │ Parse with AST → Extract functions/classes
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Chunking Service│ Apply Strategy → Create chunks with metadata
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│Embedding Service│ Encode text → Generate 384/768-dim vectors
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Vector Store   │ Store → ChromaDB persistence
└─────────────────┘


┌─────────────────────────────────────────────────────────────────┐
│                    2. QUERY PHASE (RAG)                          │
└─────────────────────────────────────────────────────────────────┘

User Question: "How does authentication work?"
        │
        ▼
┌─────────────────┐
│ Embed Question  │ → [0.234, -0.123, 0.456, ...]
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Retrieval     │ Vector Similarity Search
│   Strategy:     │ • Basic / Hybrid / Reranked / Multi-Query
└────────┬────────┘
         │
         ▼
Top 5 Relevant Chunks with confidence scores
        │
        ▼
┌─────────────────┐
│  LLM (GPT-4)    │ Generate answer using retrieved context
│  with Prompt    │
└────────┬────────┘
         │
         ▼
Answer + Sources + Visualization Data
```

---

## Data Flow

### Upload Flow

```
User Upload → Temp Storage → File Processing → Parse Code → 
Create Chunks → Generate Embeddings → Store in ChromaDB → 
Return Stats
```

### Query Flow

```
User Question → Embed Query → Search Vector DB → 
Retrieve Chunks → Rank/Filter → Construct Prompt → 
Call LLM → Format Response → Return with Sources
```

---

## Component Interactions

```
┌──────────────┐        ┌──────────────┐        ┌──────────────┐
│   Upload     │───────▶│  RAG Engine  │───────▶│ Vector Store │
│  Component   │ files  │              │ chunks │              │
└──────────────┘        └──────┬───────┘        └──────────────┘
                               │
                               │ orchestrates
                               │
      ┌────────────────────────┼────────────────────────┐
      │                        │                        │
┌─────▼──────┐        ┌────────▼──────┐      ┌─────────▼──────┐
│   Parser   │        │   Chunking    │      │   Embeddings   │
│            │        │               │      │                │
└────────────┘        └───────────────┘      └────────────────┘


┌──────────────┐        ┌──────────────┐        ┌──────────────┐
│    Chat      │───────▶│  RAG Engine  │───────▶│  Retrieval   │
│  Component   │question│              │        │   Service    │
└──────────────┘        └──────┬───────┘        └──────┬───────┘
       ▲                       │                       │
       │                       │ orchestrates          │ queries
       │                       │                       │
       │                ┌──────▼───────┐        ┌─────▼────────┐
       │                │     LLM      │        │Vector Store  │
       │                │   (GPT-4)    │        │  (ChromaDB)  │
       │                └──────────────┘        └──────────────┘
       │
       └─────────── Answer + Sources + Viz
```

---

## Technology Stack Details

### Backend Stack

```
┌─────────────────────────────────────┐
│          FastAPI                    │  Web Framework
├─────────────────────────────────────┤
│         LangChain                   │  RAG Framework
├─────────────────────────────────────┤
│         Pydantic                    │  Data Validation
├─────────────────────────────────────┤
│    Sentence Transformers            │  Embeddings
├─────────────────────────────────────┤
│         ChromaDB                    │  Vector Database
├─────────────────────────────────────┤
│        OpenAI API                   │  LLM (GPT-4)
└─────────────────────────────────────┘
```

### Frontend Stack

```
┌─────────────────────────────────────┐
│         Angular 17                  │  Web Framework
├─────────────────────────────────────┤
│      Angular Material               │  UI Components
├─────────────────────────────────────┤
│          RxJS                       │  Reactive Programming
├─────────────────────────────────────┤
│       TypeScript                    │  Type Safety
├─────────────────────────────────────┤
│       HttpClient                    │  API Communication
└─────────────────────────────────────┘
```

---

## File Organization

```
Backend (Clean Architecture)
├── API Layer        → Handle HTTP requests
├── Service Layer    → Business logic & RAG
├── Models Layer     → Data schemas
└── Core Layer       → Configuration

Frontend (Component-Based)
├── Components       → UI building blocks
├── Services         → API communication
├── Models           → TypeScript interfaces
└── Environments     → Configuration
```

---

## Security & Best Practices

✅ Environment variables for secrets  
✅ CORS configuration  
✅ Input validation (Pydantic)  
✅ Error handling  
✅ Type safety (TypeScript)  
✅ Clean separation of concerns  
✅ Modular, testable code  

---

## Scalability Considerations

🔧 **Current:**
- Single-user, local deployment
- In-memory ChromaDB
- Synchronous processing

🚀 **Can Scale To:**
- Multi-user with authentication
- Cloud-hosted ChromaDB
- Async job queues
- Kubernetes deployment
- Load balancing

---

This architecture is production-ready and follows industry best practices! 🎉
