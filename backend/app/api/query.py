"""
Query Endpoint
Handles code questions using RAG
"""

from fastapi import APIRouter, HTTPException
from app.models.schemas import QueryRequest, QueryResponse
from app.services.rag_engine import get_rag_engine

router = APIRouter()


@router.post("/query", response_model=QueryResponse)
async def query_codebase(request: QueryRequest):
    """
    Ask a question about the codebase using RAG.
    
    This endpoint:
    1. Retrieves relevant code chunks
    2. Uses LLM to generate an answer
    3. Returns answer with source citations
    """
    
    try:
        rag_engine = get_rag_engine()
        
        result = rag_engine.query_codebase(
            project_id=request.project_id,
            question=request.question,
            retrieval_strategy=request.retrieval_strategy,
            max_results=request.max_results,
            include_visualization=request.include_visualization
        )
        
        return QueryResponse(**result)
    
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error processing query: {str(e)}"
        )


@router.get("/query/history/{project_id}")
async def get_query_history(project_id: str):
    """
    Get query history for a project.
    (Future enhancement)
    """
    return {
        "message": "Query history coming soon!",
        "project_id": project_id
    }
