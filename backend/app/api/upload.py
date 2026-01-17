"""
Upload Endpoint
Handles codebase upload and ingestion
"""

from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import List
import tempfile
import shutil
import os
from pathlib import Path
import zipfile

from app.models.schemas import UploadResponse
from app.services.rag_engine import get_rag_engine
from app.core.config import settings

router = APIRouter()


@router.post("/upload", response_model=UploadResponse)
async def upload_codebase(
    files: List[UploadFile] = File(...),
    project_id: str = Form(...),
    chunking_strategy: str = Form(default="hybrid")
):
    """
    Upload and process a codebase.
    
    Supports:
    - Multiple individual files
    - ZIP archives
    
    Steps:
    1. Save uploaded files to temp directory
    2. Extract if ZIP
    3. Filter by allowed extensions
    4. Ingest into RAG system
    """
    
    if chunking_strategy not in ["function_level", "semantic", "fixed_size", "hybrid"]:
        raise HTTPException(status_code=400, detail="Invalid chunking strategy")
    
    temp_dir = tempfile.mkdtemp()
    
    try:
        # Save uploaded files
        saved_files = []
        
        for upload_file in files:
            file_path = os.path.join(temp_dir, upload_file.filename)
            
            # Create subdirectories if needed
            os.makedirs(os.path.dirname(file_path), exist_ok=True)
            
            with open(file_path, "wb") as f:
                content = await upload_file.read()
                f.write(content)
            
            # If ZIP file, extract it
            if upload_file.filename.endswith('.zip'):
                extract_dir = os.path.join(temp_dir, "extracted")
                os.makedirs(extract_dir, exist_ok=True)
                
                with zipfile.ZipFile(file_path, 'r') as zip_ref:
                    zip_ref.extractall(extract_dir)
                
                # Collect extracted files
                for root, dirs, files_in_dir in os.walk(extract_dir):
                    for file in files_in_dir:
                        full_path = os.path.join(root, file)
                        if any(full_path.endswith(ext) for ext in settings.ALLOWED_EXTENSIONS):
                            saved_files.append(full_path)
            else:
                # Check if file extension is allowed
                if any(upload_file.filename.endswith(ext) for ext in settings.ALLOWED_EXTENSIONS):
                    saved_files.append(file_path)
        
        if not saved_files:
            raise HTTPException(
                status_code=400,
                detail=f"No valid code files found. Allowed extensions: {settings.ALLOWED_EXTENSIONS}"
            )
        
        print(f"📁 Processing {len(saved_files)} files")
        
        # Ingest into RAG system
        rag_engine = get_rag_engine()
        result = rag_engine.ingest_codebase(
            project_id=project_id,
            file_paths=saved_files,
            chunking_strategy=chunking_strategy
        )
        
        return UploadResponse(**result)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing files: {str(e)}")
    
    finally:
        # Cleanup temp directory
        shutil.rmtree(temp_dir, ignore_errors=True)


@router.post("/upload/github")
async def upload_from_github(
    repo_url: str = Form(...),
    project_id: str = Form(...),
    branch: str = Form(default="main")
):
    """
    Clone and process a GitHub repository.
    (Future enhancement)
    """
    return {
        "message": "GitHub integration coming soon!",
        "repo_url": repo_url
    }
