"""
Example test file structure
"""

import pytest
from app.services.code_parser import CodeParserService


def test_code_parser_initialization():
    """Test code parser initializes correctly."""
    parser = CodeParserService()
    assert parser is not None


def test_language_detection():
    """Test file language detection."""
    parser = CodeParserService()
    
    assert parser.LANGUAGE_MAP['.py'] == 'python'
    assert parser.LANGUAGE_MAP['.js'] == 'javascript'
    assert parser.LANGUAGE_MAP['.ts'] == 'typescript'


# Add more tests as needed
