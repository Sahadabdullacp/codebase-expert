"""
Code Parser Service
Parses code files and extracts structured information using AST
"""

import ast
import os
from typing import List, Dict, Any, Optional
from pathlib import Path


class CodeElement:
    """Represents a code element (function, class, etc.)"""
    
    def __init__(
        self,
        element_type: str,
        name: str,
        content: str,
        line_start: int,
        line_end: int,
        file_path: str,
        language: str,
        metadata: Optional[Dict[str, Any]] = None
    ):
        self.element_type = element_type
        self.name = name
        self.content = content
        self.line_start = line_start
        self.line_end = line_end
        self.file_path = file_path
        self.language = language
        self.metadata = metadata or {}


class CodeParserService:
    """Service for parsing code files into structured elements."""
    
    LANGUAGE_MAP = {
        '.py': 'python',
        '.js': 'javascript',
        '.ts': 'typescript',
        '.tsx': 'typescript',
        '.jsx': 'javascript',
        '.java': 'java',
        '.cpp': 'cpp',
        '.c': 'c',
        '.go': 'go',
        '.rs': 'rust',
        '.rb': 'ruby',
        '.php': 'php',
        '.cs': 'csharp'
    }
    
    def parse_file(self, file_path: str) -> List[CodeElement]:
        """Parse a code file and extract elements."""
        ext = Path(file_path).suffix.lower()
        language = self.LANGUAGE_MAP.get(ext, 'unknown')
        
        if language == 'python':
            return self._parse_python(file_path)
        elif language in ['javascript', 'typescript']:
            return self._parse_javascript(file_path)
        else:
            return self._parse_generic(file_path, language)
    
    def _parse_python(self, file_path: str) -> List[CodeElement]:
        """Parse Python files using AST."""
        elements = []
        
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                source = f.read()
                lines = source.split('\n')
            
            tree = ast.parse(source, filename=file_path)
            
            for node in ast.walk(tree):
                if isinstance(node, ast.FunctionDef):
                    # Extract function
                    element = self._extract_function(node, lines, file_path)
                    if element:
                        elements.append(element)
                
                elif isinstance(node, ast.ClassDef):
                    # Extract class
                    element = self._extract_class(node, lines, file_path)
                    if element:
                        elements.append(element)
        
        except Exception as e:
            print(f"Error parsing {file_path}: {e}")
            # Fallback to generic parsing
            return self._parse_generic(file_path, 'python')
        
        return elements
    
    def _extract_function(
        self,
        node: ast.FunctionDef,
        lines: List[str],
        file_path: str
    ) -> Optional[CodeElement]:
        """Extract function details from AST node."""
        try:
            line_start = node.lineno
            line_end = node.end_lineno or line_start
            
            content = '\n'.join(lines[line_start - 1:line_end])
            
            # Extract docstring
            docstring = ast.get_docstring(node) or ""
            
            # Extract parameters
            params = [arg.arg for arg in node.args.args]
            
            # Extract decorators
            decorators = [
                lines[dec.lineno - 1].strip()
                for dec in node.decorator_list
            ]
            
            metadata = {
                'docstring': docstring,
                'parameters': params,
                'decorators': decorators,
                'is_async': isinstance(node, ast.AsyncFunctionDef)
            }
            
            return CodeElement(
                element_type='function',
                name=node.name,
                content=content,
                line_start=line_start,
                line_end=line_end,
                file_path=file_path,
                language='python',
                metadata=metadata
            )
        except Exception as e:
            print(f"Error extracting function: {e}")
            return None
    
    def _extract_class(
        self,
        node: ast.ClassDef,
        lines: List[str],
        file_path: str
    ) -> Optional[CodeElement]:
        """Extract class details from AST node."""
        try:
            line_start = node.lineno
            line_end = node.end_lineno or line_start
            
            content = '\n'.join(lines[line_start - 1:line_end])
            
            # Extract docstring
            docstring = ast.get_docstring(node) or ""
            
            # Extract methods
            methods = [
                m.name for m in node.body
                if isinstance(m, (ast.FunctionDef, ast.AsyncFunctionDef))
            ]
            
            # Extract base classes
            bases = [
                lines[base.lineno - 1].strip()
                if hasattr(base, 'lineno') else str(base)
                for base in node.bases
            ]
            
            metadata = {
                'docstring': docstring,
                'methods': methods,
                'base_classes': bases
            }
            
            return CodeElement(
                element_type='class',
                name=node.name,
                content=content,
                line_start=line_start,
                line_end=line_end,
                file_path=file_path,
                language='python',
                metadata=metadata
            )
        except Exception as e:
            print(f"Error extracting class: {e}")
            return None
    
    def _parse_javascript(self, file_path: str) -> List[CodeElement]:
        """Parse JavaScript/TypeScript files (simplified)."""
        # For production, use tree-sitter or esprima
        # This is a simplified version
        return self._parse_generic(file_path, 'javascript')
    
    def _parse_generic(self, file_path: str, language: str) -> List[CodeElement]:
        """Generic parser for unsupported languages - chunks by lines."""
        elements = []
        
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                lines = f.readlines()
            
            # Simple chunking: every 50 lines
            chunk_size = 50
            for i in range(0, len(lines), chunk_size):
                chunk_lines = lines[i:i + chunk_size]
                content = ''.join(chunk_lines)
                
                elements.append(CodeElement(
                    element_type='code_block',
                    name=f"Block_{i // chunk_size + 1}",
                    content=content,
                    line_start=i + 1,
                    line_end=min(i + chunk_size, len(lines)),
                    file_path=file_path,
                    language=language,
                    metadata={'chunk_index': i // chunk_size}
                ))
        
        except Exception as e:
            print(f"Error in generic parsing for {file_path}: {e}")
        
        return elements
    
    def get_file_stats(self, file_path: str) -> Dict[str, Any]:
        """Get statistics about a code file."""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
                lines = content.split('\n')
            
            ext = Path(file_path).suffix.lower()
            language = self.LANGUAGE_MAP.get(ext, 'unknown')
            
            return {
                'file_path': file_path,
                'language': language,
                'total_lines': len(lines),
                'non_empty_lines': len([l for l in lines if l.strip()]),
                'file_size_bytes': os.path.getsize(file_path)
            }
        except Exception as e:
            print(f"Error getting stats for {file_path}: {e}")
            return {}
