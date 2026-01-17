"""
Chunking Service
Implements multiple chunking strategies for code
"""

from typing import List, Dict, Any
from app.services.code_parser import CodeElement


class Chunk:
    """Represents a text chunk for embedding."""
    
    def __init__(
        self,
        content: str,
        metadata: Dict[str, Any],
        chunk_id: str
    ):
        self.content = content
        self.metadata = metadata
        self.chunk_id = chunk_id
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary."""
        return {
            'content': self.content,
            'metadata': self.metadata,
            'chunk_id': self.chunk_id
        }


class ChunkingService:
    """Service for creating chunks from code elements."""
    
    def __init__(self, chunk_size: int = 500, overlap: int = 50):
        self.chunk_size = chunk_size
        self.overlap = overlap
    
    def chunk_function_level(
        self,
        code_elements: List[CodeElement]
    ) -> List[Chunk]:
        """
        Strategy 1: Function-level chunking
        Each function/class becomes a chunk
        Best for: Precise code retrieval
        """
        chunks = []
        
        for idx, element in enumerate(code_elements):
            # Add context header
            context_header = f"# File: {element.file_path}\n"
            context_header += f"# {element.element_type.title()}: {element.name}\n"
            context_header += f"# Lines {element.line_start}-{element.line_end}\n\n"
            
            content = context_header + element.content
            
            metadata = {
                'file_path': element.file_path,
                'element_type': element.element_type,
                'element_name': element.name,
                'line_start': element.line_start,
                'line_end': element.line_end,
                'language': element.language,
                'chunking_strategy': 'function_level',
                **element.metadata
            }
            
            chunk = Chunk(
                content=content,
                metadata=metadata,
                chunk_id=f"{element.file_path}_{element.element_type}_{element.name}_{idx}"
            )
            
            chunks.append(chunk)
        
        return chunks
    
    def chunk_semantic(
        self,
        code_elements: List[CodeElement]
    ) -> List[Chunk]:
        """
        Strategy 2: Semantic chunking with overlap
        Combines related elements with context preservation
        Best for: Understanding relationships
        """
        chunks = []
        
        # Group by file
        files_dict = {}
        for element in code_elements:
            if element.file_path not in files_dict:
                files_dict[element.file_path] = []
            files_dict[element.file_path].append(element)
        
        # Create chunks with context from neighboring elements
        for file_path, elements in files_dict.items():
            for i, element in enumerate(elements):
                # Include context from previous element
                context_parts = []
                
                if i > 0:
                    prev = elements[i - 1]
                    context_parts.append(
                        f"# Previous: {prev.element_type} {prev.name}\n"
                    )
                
                # Main content
                context_parts.append(element.content)
                
                # Include context from next element
                if i < len(elements) - 1:
                    next_elem = elements[i + 1]
                    context_parts.append(
                        f"\n# Next: {next_elem.element_type} {next_elem.name}\n"
                    )
                
                content = '\n'.join(context_parts)
                
                metadata = {
                    'file_path': element.file_path,
                    'element_type': element.element_type,
                    'element_name': element.name,
                    'line_start': element.line_start,
                    'line_end': element.line_end,
                    'language': element.language,
                    'chunking_strategy': 'semantic',
                    'has_context': True,
                    **element.metadata
                }
                
                chunk = Chunk(
                    content=content,
                    metadata=metadata,
                    chunk_id=f"{file_path}_semantic_{i}"
                )
                
                chunks.append(chunk)
        
        return chunks
    
    def chunk_fixed_size(
        self,
        code_elements: List[CodeElement]
    ) -> List[Chunk]:
        """
        Strategy 3: Fixed-size chunking with overlap
        Splits large elements into smaller chunks
        Best for: Large files
        """
        chunks = []
        
        for element in code_elements:
            content = element.content
            
            # If content is small enough, create single chunk
            if len(content) <= self.chunk_size:
                chunk = Chunk(
                    content=content,
                    metadata={
                        'file_path': element.file_path,
                        'element_type': element.element_type,
                        'element_name': element.name,
                        'line_start': element.line_start,
                        'line_end': element.line_end,
                        'language': element.language,
                        'chunking_strategy': 'fixed_size',
                        'chunk_part': 0,
                        'total_parts': 1
                    },
                    chunk_id=f"{element.file_path}_{element.name}_0"
                )
                chunks.append(chunk)
            else:
                # Split into multiple chunks with overlap
                start = 0
                part = 0
                total_parts = (len(content) - self.overlap) // (self.chunk_size - self.overlap) + 1
                
                while start < len(content):
                    end = min(start + self.chunk_size, len(content))
                    chunk_content = content[start:end]
                    
                    chunk = Chunk(
                        content=chunk_content,
                        metadata={
                            'file_path': element.file_path,
                            'element_type': element.element_type,
                            'element_name': element.name,
                            'line_start': element.line_start,
                            'line_end': element.line_end,
                            'language': element.language,
                            'chunking_strategy': 'fixed_size',
                            'chunk_part': part,
                            'total_parts': total_parts
                        },
                        chunk_id=f"{element.file_path}_{element.name}_{part}"
                    )
                    chunks.append(chunk)
                    
                    start += (self.chunk_size - self.overlap)
                    part += 1
        
        return chunks
    
    def chunk_hybrid(
        self,
        code_elements: List[CodeElement]
    ) -> List[Chunk]:
        """
        Strategy 4: Hybrid approach
        Combines function-level and semantic strategies
        Best for: Overall accuracy
        """
        # Use function-level for small elements
        small_elements = [e for e in code_elements if len(e.content) < self.chunk_size]
        function_chunks = self.chunk_function_level(small_elements)
        
        # Use fixed-size for large elements
        large_elements = [e for e in code_elements if len(e.content) >= self.chunk_size]
        fixed_chunks = self.chunk_fixed_size(large_elements)
        
        return function_chunks + fixed_chunks
