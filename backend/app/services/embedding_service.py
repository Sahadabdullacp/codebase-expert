"""
Embedding Service
Generates embeddings for code chunks using specialized models
"""

from typing import List
from sentence_transformers import SentenceTransformer
import numpy as np


class EmbeddingService:
    """Service for generating embeddings from text."""
    
    def __init__(self, model_name: str = "sentence-transformers/all-MiniLM-L6-v2"):
        """
        Initialize embedding service.
        
        Recommended models:
        - all-MiniLM-L6-v2: Fast, general purpose (384 dims)
        - microsoft/codebert-base: Code-specific (768 dims)
        - sentence-transformers/all-mpnet-base-v2: High quality (768 dims)
        """
        print(f"📦 Loading embedding model: {model_name}")
        self.model = SentenceTransformer(model_name)
        self.embedding_dimension = self.model.get_sentence_embedding_dimension()
        print(f"✅ Model loaded. Embedding dimension: {self.embedding_dimension}")
    
    def embed_texts(self, texts: List[str]) -> List[List[float]]:
        """
        Generate embeddings for a list of texts.
        
        Args:
            texts: List of text strings to embed
            
        Returns:
            List of embedding vectors (each is a list of floats)
        """
        if not texts:
            return []
        
        # Generate embeddings
        embeddings = self.model.encode(
            texts,
            batch_size=32,
            show_progress_bar=len(texts) > 10,
            convert_to_numpy=True
        )
        
        # Convert to list of lists
        return embeddings.tolist()
    
    def embed_single(self, text: str) -> List[float]:
        """Generate embedding for a single text."""
        embedding = self.model.encode(text, convert_to_numpy=True)
        return embedding.tolist()
    
    def compute_similarity(
        self,
        embedding1: List[float],
        embedding2: List[float]
    ) -> float:
        """
        Compute cosine similarity between two embeddings.
        
        Returns:
            Similarity score between -1 and 1 (1 = identical)
        """
        vec1 = np.array(embedding1)
        vec2 = np.array(embedding2)
        
        # Cosine similarity
        similarity = np.dot(vec1, vec2) / (np.linalg.norm(vec1) * np.linalg.norm(vec2))
        
        return float(similarity)
    
    def get_dimension(self) -> int:
        """Get the embedding dimension of the model."""
        return self.embedding_dimension


# Singleton instance
_embedding_service = None


def get_embedding_service(model_name: str = None) -> EmbeddingService:
    """Get or create embedding service singleton."""
    global _embedding_service
    
    if _embedding_service is None:
        if model_name is None:
            from app.core.config import settings
            model_name = settings.EMBEDDING_MODEL
        _embedding_service = EmbeddingService(model_name)
    
    return _embedding_service
