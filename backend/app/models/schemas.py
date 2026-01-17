"""
Pydantic Models for Request/Response Schemas
Clean API contracts
"""

from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from enum import Enum


class ChunkingStrategy(str, Enum):
    """Available chunking strategies."""
    FUNCTION_LEVEL = "function_level"
    SEMANTIC = "semantic"
    FIXED_SIZE = "fixed_size"
    HYBRID = "hybrid"


class RetrievalStrategy(str, Enum):
    """Available retrieval strategies."""
    BASIC = "basic"
    HYBRID = "hybrid"
    RERANKED = "reranked"
    MULTI_QUERY = "multi_query"


# Upload Schemas
class UploadResponse(BaseModel):
    """Response for file upload."""
    success: bool
    message: str
    project_id: str
    files_processed: int
    chunks_created: int
    processing_time_seconds: float


# Query Schemas
class QueryRequest(BaseModel):
    """Request for code query."""
    question: str = Field(..., description="User's question about the codebase")
    project_id: str = Field(..., description="Project identifier")
    retrieval_strategy: str = Field(
        default="hybrid",
        description="Strategy to use for retrieval (basic, hybrid, reranked, multi_query)"
    )
    max_results: int = Field(default=5, ge=1, le=20)
    include_visualization: bool = Field(
        default=True,
        description="Include RAG pipeline visualization data"
    )


class CodeChunk(BaseModel):
    """Represents a retrieved code chunk."""
    content: str
    file_path: str
    line_start: int
    line_end: int
    chunk_type: str
    language: str
    confidence_score: float
    metadata: Dict[str, Any] = {}


class RAGVisualization(BaseModel):
    """RAG pipeline visualization data."""
    query_embedding_preview: List[float] = Field(
        default=[],
        description="First 5 dimensions of query embedding"
    )
    retrieved_chunks_count: int
    retrieval_time_ms: float
    generation_time_ms: float
    chunks_details: List[Dict[str, Any]]


class QueryResponse(BaseModel):
    """Response for code query."""
    answer: str
    sources: List[CodeChunk]
    confidence: float
    retrieval_strategy_used: str
    visualization: Optional[RAGVisualization] = None
    metadata: Dict[str, Any] = {}


# Analytics Schemas
class ProjectStats(BaseModel):
    """Statistics about a processed project."""
    project_id: str
    total_files: int
    total_chunks: int
    languages: Dict[str, int]
    file_types: Dict[str, int]
    total_lines_of_code: int
    last_updated: str


class HealthResponse(BaseModel):
    """Health check response."""
    status: str
    app_name: str
    version: str
    vector_db_status: str
    llm_status: str


# Error Schemas
class ErrorResponse(BaseModel):
    """Standard error response."""
    error: str
    detail: Optional[str] = None
    type: Optional[str] = None
