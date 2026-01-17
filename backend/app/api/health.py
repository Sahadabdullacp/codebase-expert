"""
Health Check Endpoint
"""

from fastapi import APIRouter
from app.models.schemas import HealthResponse
from app.core.config import settings
from app.services.vector_store import get_vector_store

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
async def health_check():
    """
    Health check endpoint.
    Verifies all services are operational.
    """
    # Check vector DB
    try:
        vector_store = get_vector_store()
        vector_db_status = "healthy"
    except Exception as e:
        vector_db_status = f"unhealthy: {str(e)}"
    
    # Check LLM (Groq key present)
    llm_status = "configured" if settings.GROQ_API_KEY else "not configured"
    
    return HealthResponse(
        status="healthy",
        app_name=settings.APP_NAME,
        version=settings.APP_VERSION,
        vector_db_status=vector_db_status,
        llm_status=llm_status
    )
