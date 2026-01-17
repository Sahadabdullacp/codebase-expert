"""
Vector Store Service
Manages ChromaDB for vector storage and retrieval
"""

import chromadb
from chromadb.config import Settings
from typing import List, Dict, Any, Optional
from app.core.config import settings as app_settings


class VectorStoreService:
    """Service for managing vector database operations."""
    
    def __init__(self):
        """Initialize ChromaDB client."""
        print(f"🗄️  Initializing ChromaDB at: {app_settings.CHROMA_PERSIST_DIRECTORY}")
        
        self.client = chromadb.Client(Settings(
            persist_directory=app_settings.CHROMA_PERSIST_DIRECTORY,
            anonymized_telemetry=False
        ))
        
        self.collection_name = app_settings.COLLECTION_NAME
        self.collection = None
        
    def create_collection(self, project_id: str, reset: bool = False):
        """
        Create or get a collection for a project.
        
        Args:
            project_id: Unique identifier for the project
            reset: If True, delete existing collection
        """
        collection_name = f"{self.collection_name}_{project_id}"
        
        if reset:
            try:
                self.client.delete_collection(name=collection_name)
                print(f"🗑️  Deleted existing collection: {collection_name}")
            except Exception:
                pass
        
        self.collection = self.client.get_or_create_collection(
            name=collection_name,
            metadata={"project_id": project_id}
        )
        
        print(f"✅ Collection ready: {collection_name}")
        return self.collection
    
    def add_chunks(
        self,
        project_id: str,
        chunk_ids: List[str],
        embeddings: List[List[float]],
        documents: List[str],
        metadatas: List[Dict[str, Any]]
    ):
        """
        Add chunks to the vector store.
        
        Args:
            project_id: Project identifier
            chunk_ids: Unique IDs for each chunk
            embeddings: Vector embeddings for each chunk
            documents: Text content of each chunk
            metadatas: Metadata dict for each chunk
        """
        if self.collection is None:
            self.create_collection(project_id)
        
        self.collection.add(
            ids=chunk_ids,
            embeddings=embeddings,
            documents=documents,
            metadatas=metadatas
        )
        
        print(f"📥 Added {len(chunk_ids)} chunks to vector store")
    
    def query(
        self,
        project_id: str,
        query_embedding: List[float],
        n_results: int = 5,
        where_filter: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Query the vector store for similar chunks.
        
        Args:
            project_id: Project identifier
            query_embedding: Query vector
            n_results: Number of results to return
            where_filter: Optional metadata filter
            
        Returns:
            Query results with documents, metadatas, and distances
        """
        collection_name = f"{self.collection_name}_{project_id}"
        
        try:
            collection = self.client.get_collection(name=collection_name)
        except Exception as e:
            print(f"❌ Collection not found: {collection_name}")
            return {
                'ids': [],
                'documents': [],
                'metadatas': [],
                'distances': []
            }
        
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=n_results,
            where=where_filter
        )
        
        return results
    
    def query_with_score(
        self,
        project_id: str,
        query_embedding: List[float],
        n_results: int = 5
    ) -> List[Dict[str, Any]]:
        """
        Query and return results with confidence scores.
        
        Returns:
            List of dicts with 'document', 'metadata', 'score'
        """
        results = self.query(project_id, query_embedding, n_results)
        
        # Convert distances to similarity scores (0-1)
        # ChromaDB returns squared L2 distances
        # Convert to cosine similarity approximation
        formatted_results = []
        
        if results['ids'] and len(results['ids'][0]) > 0:
            for i in range(len(results['ids'][0])):
                distance = results['distances'][0][i]
                # Convert distance to similarity score (0-1)
                # Lower distance = higher similarity
                score = max(0.0, 1.0 - (distance / 2.0))  # Normalize
                
                formatted_results.append({
                    'chunk_id': results['ids'][0][i],
                    'document': results['documents'][0][i],
                    'metadata': results['metadatas'][0][i],
                    'distance': distance,
                    'confidence_score': round(score, 3)
                })
        
        return formatted_results
    
    def get_collection_stats(self, project_id: str) -> Dict[str, Any]:
        """Get statistics about a collection."""
        collection_name = f"{self.collection_name}_{project_id}"
        
        try:
            collection = self.client.get_collection(name=collection_name)
            count = collection.count()
            
            return {
                'collection_name': collection_name,
                'total_chunks': count,
                'exists': True
            }
        except Exception:
            return {
                'collection_name': collection_name,
                'total_chunks': 0,
                'exists': False
            }
    
    def delete_collection(self, project_id: str):
        """Delete a collection."""
        collection_name = f"{self.collection_name}_{project_id}"
        
        try:
            self.client.delete_collection(name=collection_name)
            print(f"🗑️  Deleted collection: {collection_name}")
            return True
        except Exception as e:
            print(f"❌ Error deleting collection: {e}")
            return False


# Singleton instance
_vector_store = None


def get_vector_store() -> VectorStoreService:
    """Get or create vector store singleton."""
    global _vector_store
    
    if _vector_store is None:
        _vector_store = VectorStoreService()
    
    return _vector_store
