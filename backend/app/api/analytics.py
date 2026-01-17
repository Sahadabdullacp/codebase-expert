"""
Analytics Endpoint
Project statistics and insights
"""

from fastapi import APIRouter, HTTPException
from app.models.schemas import ProjectStats
from app.services.vector_store import get_vector_store

router = APIRouter()


@router.get("/analytics/{project_id}", response_model=ProjectStats)
async def get_project_stats(project_id: str):
    """
    Get statistics about a processed project.
    """
    
    try:
        vector_store = get_vector_store()
        stats = vector_store.get_collection_stats(project_id)
        
        if not stats['exists']:
            raise HTTPException(
                status_code=404,
                detail=f"Project {project_id} not found"
            )
        
        # Return basic stats (can be enhanced)
        return ProjectStats(
            project_id=project_id,
            total_files=0,  # TODO: Track in metadata
            total_chunks=stats['total_chunks'],
            languages={},  # TODO: Aggregate from metadata
            file_types={},  # TODO: Aggregate from metadata
            total_lines_of_code=0,  # TODO: Calculate during ingestion
            last_updated="2026-01-03"  # TODO: Store in metadata
        )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error retrieving project stats: {str(e)}"
        )


@router.delete("/analytics/{project_id}")
async def delete_project(project_id: str):
    """Delete a project and its associated data."""
    
    try:
        vector_store = get_vector_store()
        success = vector_store.delete_collection(project_id)
        
        if success:
            return {"message": f"Project {project_id} deleted successfully"}
        else:
            raise HTTPException(
                status_code=404,
                detail=f"Project {project_id} not found"
            )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error deleting project: {str(e)}"
        )
