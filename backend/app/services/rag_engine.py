"""
RAG Engine - Main Orchestrator
Coordinates the entire RAG pipeline
"""

from typing import List, Dict, Any, Optional
import time
from pathlib import Path
import os

from app.services.code_parser import CodeParserService
from app.services.chunking_service import ChunkingService
from app.services.embedding_service import get_embedding_service
from app.services.vector_store import get_vector_store
from app.services.retrieval_service import get_retrieval_service
from app.core.config import settings

from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate


class RAGEngine:
    """Main RAG orchestration engine."""
    
    def __init__(self):
        self.code_parser = CodeParserService()
        self.chunking_service = ChunkingService(
            chunk_size=settings.CHUNK_SIZE,
            overlap=settings.CHUNK_OVERLAP
        )
        self.embedding_service = get_embedding_service()
        self.vector_store = get_vector_store()
        self.retrieval_service = get_retrieval_service()
        
        # Initialize LLM (Groq)
        self.llm = ChatGroq(
            model=settings.LLM_MODEL,
            temperature=settings.LLM_TEMPERATURE,
            max_tokens=settings.MAX_TOKENS,
            groq_api_key=settings.GROQ_API_KEY
        )
    
    def ingest_codebase(
        self,
        project_id: str,
        file_paths: List[str],
        chunking_strategy: str = "hybrid"
    ) -> Dict[str, Any]:
        """
        Ingest a codebase into the RAG system.
        
        Pipeline:
        1. Parse code files
        2. Create chunks
        3. Generate embeddings
        4. Store in vector DB
        
        Returns:
            Statistics about the ingestion process
        """
        start_time = time.time()
        
        print(f"📂 Ingesting {len(file_paths)} files for project: {project_id}")
        
        # Step 1: Parse all files
        all_elements = []
        parse_stats = {
            'files_processed': 0,
            'files_failed': 0,
            'total_elements': 0
        }
        
        for file_path in file_paths:
            try:
                elements = self.code_parser.parse_file(file_path)
                all_elements.extend(elements)
                parse_stats['files_processed'] += 1
                parse_stats['total_elements'] += len(elements)
            except Exception as e:
                print(f"❌ Error parsing {file_path}: {e}")
                parse_stats['files_failed'] += 1
        
        print(f"✅ Parsed {parse_stats['files_processed']} files, extracted {parse_stats['total_elements']} elements")
        
        # Step 2: Create chunks
        if chunking_strategy == "function_level":
            chunks = self.chunking_service.chunk_function_level(all_elements)
        elif chunking_strategy == "semantic":
            chunks = self.chunking_service.chunk_semantic(all_elements)
        elif chunking_strategy == "fixed_size":
            chunks = self.chunking_service.chunk_fixed_size(all_elements)
        else:  # hybrid
            chunks = self.chunking_service.chunk_hybrid(all_elements)
        
        print(f"✅ Created {len(chunks)} chunks using {chunking_strategy} strategy")
        
        # Step 3: Generate embeddings
        chunk_texts = [chunk.content for chunk in chunks]
        embeddings = self.embedding_service.embed_texts(chunk_texts)
        
        print(f"✅ Generated {len(embeddings)} embeddings")
        
        # Step 4: Store in vector DB
        self.vector_store.create_collection(project_id, reset=True)
        
        chunk_ids = [chunk.chunk_id for chunk in chunks]
        metadatas = [chunk.metadata for chunk in chunks]
        
        self.vector_store.add_chunks(
            project_id=project_id,
            chunk_ids=chunk_ids,
            embeddings=embeddings,
            documents=chunk_texts,
            metadatas=metadatas
        )
        
        processing_time = time.time() - start_time
        
        return {
            'success': True,
            'message': f"Successfully processed {parse_stats['files_processed']} files and created {len(chunks)} chunks",
            'project_id': project_id,
            'files_processed': parse_stats['files_processed'],
            'chunks_created': len(chunks),
            'processing_time_seconds': round(processing_time, 2)
        }
    
    def query_codebase(
        self,
        project_id: str,
        question: str,
        retrieval_strategy: str = "hybrid",
        max_results: int = 5,
        include_visualization: bool = True
    ) -> Dict[str, Any]:
        """
        Query the codebase using RAG.
        
        Pipeline:
        1. Retrieve relevant chunks
        2. Construct prompt with context
        3. Generate answer using LLM
        4. Return with sources
        
        Returns:
            Answer with sources and metadata
        """
        start_time = time.time()
        
        print(f"❓ Query: {question}")
        print(f"🔍 Using {retrieval_strategy} retrieval")
        
        # Step 1: Retrieve relevant chunks
        retrieved_chunks, retrieval_metadata = self.retrieval_service.retrieve(
            project_id=project_id,
            query=question,
            strategy=retrieval_strategy,
            n_results=max_results
        )
        
        if not retrieved_chunks:
            return {
                'answer': "I couldn't find any relevant code to answer your question. Please make sure you've uploaded a codebase first.",
                'sources': [],
                'confidence': 0.0,
                'retrieval_strategy_used': retrieval_strategy,
                'visualization': None
            }
        
        print(f"✅ Retrieved {len(retrieved_chunks)} relevant chunks")
        
        # Step 2: Construct context from retrieved chunks
        context_parts = []
        for i, chunk in enumerate(retrieved_chunks, 1):
            metadata = chunk['metadata']
            context_parts.append(
                f"--- CODE SNIPPET {i} ---\n"
                f"File: {metadata.get('file_path', 'unknown')}\n"
                f"Type: {metadata.get('element_type', 'unknown')}\n"
                f"Lines {metadata.get('line_start', '?')}-{metadata.get('line_end', '?')}\n"
                f"Relevance Score: {chunk['confidence_score']}\n\n"
                f"{chunk['document']}\n"
            )
        
        context = "\n".join(context_parts)
        
        # Step 3: Generate answer using LLM
        generation_start = time.time()
        
        prompt = ChatPromptTemplate.from_messages([
            ("system", """You are a concise code analyst assistant. Answer questions about codebases briefly and directly.

Rules:
- Keep answers short and to the point
- For simple questions, give simple answers (e.g., "which language?" → "TypeScript")
- Only provide detailed explanations when asked or when complexity requires it
- Reference specific files/functions only when relevant
- Use bullet points for multiple items
- Format code references with backticks
- Skip unnecessary introductions or preambles

Be direct, accurate, and efficient."""),
            ("user", """Code Context:
{context}

Question: {question}

Answer concisely:""")
        ])
        
        chain = prompt | self.llm
        
        response = chain.invoke({
            "context": context,
            "question": question
        })
        
        answer = response.content
        generation_time = (time.time() - generation_start) * 1000
        
        print(f"✅ Generated answer ({len(answer)} chars)")
        
        # Step 4: Format response
        sources = []
        for chunk in retrieved_chunks:
            metadata = chunk['metadata']
            sources.append({
                'content': chunk['document'][:500] + "..." if len(chunk['document']) > 500 else chunk['document'],
                'file_path': metadata.get('file_path', 'unknown'),
                'line_start': metadata.get('line_start', 0),
                'line_end': metadata.get('line_end', 0),
                'chunk_type': metadata.get('element_type', 'code'),
                'language': metadata.get('language', 'unknown'),
                'confidence_score': chunk['confidence_score'],
                'metadata': metadata
            })
        
        # Calculate overall confidence
        avg_confidence = sum(c['confidence_score'] for c in retrieved_chunks) / len(retrieved_chunks)
        
        # Visualization data
        visualization = None
        if include_visualization:
            visualization = {
                'query_embedding_preview': retrieval_metadata.get('query_embedding_preview', []),
                'retrieved_chunks_count': len(retrieved_chunks),
                'retrieval_time_ms': retrieval_metadata.get('retrieval_time_ms', 0),
                'generation_time_ms': round(generation_time, 2),
                'chunks_details': [
                    {
                        'file': chunk['metadata'].get('file_path', 'unknown'),
                        'type': chunk['metadata'].get('element_type', 'unknown'),
                        'score': chunk['confidence_score'],
                        'length': len(chunk['document'])
                    }
                    for chunk in retrieved_chunks
                ]
            }
        
        total_time = time.time() - start_time
        
        return {
            'answer': answer,
            'sources': sources,
            'confidence': round(avg_confidence, 3),
            'retrieval_strategy_used': retrieval_strategy,
            'visualization': visualization,
            'metadata': {
                'total_time_seconds': round(total_time, 2),
                'chunks_retrieved': len(retrieved_chunks)
            }
        }


# Singleton
_rag_engine = None


def get_rag_engine() -> RAGEngine:
    """Get or create RAG engine singleton."""
    global _rag_engine
    
    if _rag_engine is None:
        _rag_engine = RAGEngine()
    
    return _rag_engine
