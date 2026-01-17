"""
Retrieval Service
Implements advanced RAG retrieval strategies
"""

from typing import List, Dict, Any, Optional
from app.services.vector_store import get_vector_store
from app.services.embedding_service import get_embedding_service
import time


class RetrievalService:
    """Service for implementing retrieval strategies."""
    
    def __init__(self):
        self.vector_store = get_vector_store()
        self.embedding_service = get_embedding_service()
    
    def retrieve_basic(
        self,
        project_id: str,
        query: str,
        n_results: int = 5
    ) -> tuple[List[Dict[str, Any]], Dict[str, Any]]:
        """
        Strategy 1: Basic Semantic Search
        Simple vector similarity search
        """
        start_time = time.time()
        
        # Embed query
        query_embedding = self.embedding_service.embed_single(query)
        
        # Retrieve
        results = self.vector_store.query_with_score(
            project_id=project_id,
            query_embedding=query_embedding,
            n_results=n_results
        )
        
        retrieval_time = (time.time() - start_time) * 1000
        
        metadata = {
            'strategy': 'basic',
            'retrieval_time_ms': round(retrieval_time, 2),
            'query_embedding_preview': query_embedding[:5]
        }
        
        return results, metadata
    
    def retrieve_hybrid(
        self,
        project_id: str,
        query: str,
        n_results: int = 5,
        keyword_boost: float = 0.3
    ) -> tuple[List[Dict[str, Any]], Dict[str, Any]]:
        """
        Strategy 2: Hybrid Search
        Combines semantic search with keyword matching
        """
        start_time = time.time()
        
        # Step 1: Semantic retrieval (get more candidates)
        query_embedding = self.embedding_service.embed_single(query)
        semantic_results = self.vector_store.query_with_score(
            project_id=project_id,
            query_embedding=query_embedding,
            n_results=n_results * 2  # Get 2x candidates
        )
        
        # Step 2: Keyword matching boost
        query_keywords = set(query.lower().split())
        
        for result in semantic_results:
            document = result['document'].lower()
            
            # Count keyword matches
            keyword_matches = sum(
                1 for keyword in query_keywords
                if keyword in document
            )
            
            # Boost score based on keyword matches
            keyword_score = min(keyword_matches / len(query_keywords), 1.0)
            
            # Combine scores
            original_score = result['confidence_score']
            hybrid_score = (
                original_score * (1 - keyword_boost) +
                keyword_score * keyword_boost
            )
            
            result['confidence_score'] = round(hybrid_score, 3)
            result['keyword_matches'] = keyword_matches
        
        # Sort by hybrid score and take top n
        semantic_results.sort(key=lambda x: x['confidence_score'], reverse=True)
        results = semantic_results[:n_results]
        
        retrieval_time = (time.time() - start_time) * 1000
        
        metadata = {
            'strategy': 'hybrid',
            'retrieval_time_ms': round(retrieval_time, 2),
            'query_embedding_preview': query_embedding[:5],
            'keyword_boost': keyword_boost
        }
        
        return results, metadata
    
    def retrieve_reranked(
        self,
        project_id: str,
        query: str,
        n_results: int = 5
    ) -> tuple[List[Dict[str, Any]], Dict[str, Any]]:
        """
        Strategy 3: Retrieval with Re-ranking
        First retrieval, then re-rank using cross-encoder (simulated)
        """
        start_time = time.time()
        
        # Step 1: Initial retrieval (get 3x candidates)
        query_embedding = self.embedding_service.embed_single(query)
        candidates = self.vector_store.query_with_score(
            project_id=project_id,
            query_embedding=query_embedding,
            n_results=n_results * 3
        )
        
        # Step 2: Re-rank using more sophisticated scoring
        # In production, use a cross-encoder model
        # Here we simulate with enhanced scoring
        for result in candidates:
            document = result['document']
            
            # Simulate cross-encoder scoring
            # Factor in: semantic similarity, keyword overlap, length match
            base_score = result['confidence_score']
            
            # Length penalty (very long or short docs)
            ideal_length = 500
            length_factor = 1.0 - abs(len(document) - ideal_length) / ideal_length
            length_factor = max(0.5, min(length_factor, 1.0))
            
            # Keyword density
            query_terms = set(query.lower().split())
            doc_terms = document.lower().split()
            keyword_density = sum(1 for t in query_terms if t in doc_terms) / len(query_terms)
            
            # Reranked score
            reranked_score = (
                base_score * 0.6 +
                length_factor * 0.2 +
                keyword_density * 0.2
            )
            
            result['confidence_score'] = round(reranked_score, 3)
            result['reranked'] = True
        
        # Sort by reranked score
        candidates.sort(key=lambda x: x['confidence_score'], reverse=True)
        results = candidates[:n_results]
        
        retrieval_time = (time.time() - start_time) * 1000
        
        metadata = {
            'strategy': 'reranked',
            'retrieval_time_ms': round(retrieval_time, 2),
            'candidates_evaluated': len(candidates),
            'query_embedding_preview': query_embedding[:5]
        }
        
        return results, metadata
    
    def retrieve_multi_query(
        self,
        project_id: str,
        query: str,
        n_results: int = 5
    ) -> tuple[List[Dict[str, Any]], Dict[str, Any]]:
        """
        Strategy 4: Multi-Query Retrieval
        Generate multiple query variations and merge results
        """
        start_time = time.time()
        
        # Generate query variations (simplified)
        query_variations = [
            query,
            f"code that {query}",
            f"function {query}",
            f"implementation of {query}"
        ]
        
        all_results = {}
        
        for variation in query_variations:
            query_embedding = self.embedding_service.embed_single(variation)
            results = self.vector_store.query_with_score(
                project_id=project_id,
                query_embedding=query_embedding,
                n_results=n_results
            )
            
            # Merge results (keep highest score per chunk)
            for result in results:
                chunk_id = result['chunk_id']
                if chunk_id not in all_results or result['confidence_score'] > all_results[chunk_id]['confidence_score']:
                    all_results[chunk_id] = result
        
        # Sort and take top n
        merged_results = list(all_results.values())
        merged_results.sort(key=lambda x: x['confidence_score'], reverse=True)
        results = merged_results[:n_results]
        
        retrieval_time = (time.time() - start_time) * 1000
        
        metadata = {
            'strategy': 'multi_query',
            'retrieval_time_ms': round(retrieval_time, 2),
            'query_variations': len(query_variations),
            'unique_chunks_found': len(all_results)
        }
        
        return results, metadata
    
    def retrieve(
        self,
        project_id: str,
        query: str,
        strategy: str = "hybrid",
        n_results: int = 5
    ) -> tuple[List[Dict[str, Any]], Dict[str, Any]]:
        """
        Main retrieval method - routes to specific strategy.
        
        Args:
            project_id: Project identifier
            query: User query
            strategy: 'basic', 'hybrid', 'reranked', or 'multi_query'
            n_results: Number of results to return
            
        Returns:
            Tuple of (results, metadata)
        """
        if strategy == "basic":
            return self.retrieve_basic(project_id, query, n_results)
        elif strategy == "hybrid":
            return self.retrieve_hybrid(project_id, query, n_results)
        elif strategy == "reranked":
            return self.retrieve_reranked(project_id, query, n_results)
        elif strategy == "multi_query":
            return self.retrieve_multi_query(project_id, query, n_results)
        else:
            # Default to hybrid
            return self.retrieve_hybrid(project_id, query, n_results)


# Singleton
_retrieval_service = None


def get_retrieval_service() -> RetrievalService:
    """Get or create retrieval service singleton."""
    global _retrieval_service
    
    if _retrieval_service is None:
        _retrieval_service = RetrievalService()
    
    return _retrieval_service
