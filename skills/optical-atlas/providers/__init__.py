"""Pluggable backend content, universal ingestion adapters, and action-hook providers for Optical Atlas."""
from .adapters import ingest_content, list_adapters, register_adapter
from .base import ContentProvider
from .json_provider import JsonDirectoryProvider

__all__ = [
    "ContentProvider",
    "JsonDirectoryProvider",
    "ingest_content",
    "list_adapters",
    "register_adapter",
]
