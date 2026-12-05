"""Abstract backend hook interface for plugging any content source into Optical Atlas."""
from __future__ import annotations

from abc import ABC, abstractmethod
from collections import deque
from typing import Any


class ContentProvider(ABC):
    """Base contract for serving dynamic contexts and handling UI ribbon actions.

    Future backends (Obsidian vaults, research DBs, Vanguard triage queues,
    live agent sessions) implement this class and attach via:
        python3 scripts/serve.py --provider my_module:MyProvider
    """

    def __init__(self, max_events: int = 100) -> None:
        self._action_log: deque[dict[str, Any]] = deque(maxlen=max_events)

    @abstractmethod
    def list_contexts(self) -> list[dict[str, Any]]:
        """Return lightweight descriptors: [{'id', 'title', 'edition', 'entries'}]."""

    @abstractmethod
    def get_context(self, context_id: str | None = None) -> dict[str, Any]:
        """Return a schema-valid context dictionary (default context if None)."""

    def put_context(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Optional hook to hot-load or persist a new context payload."""
        raise NotImplementedError("This provider is read-only.")

    def on_action(self, event: dict[str, Any]) -> dict[str, Any]:
        """Receive ribbon/card interaction events from the UI.

        Override to persist bookmarks/reviews, trigger workflows, or sync state.
        """
        self._action_log.appendleft(event)
        return {"ok": True, "recorded": True, "event": event}

    def list_actions(self) -> list[dict[str, Any]]:
        """Return recent action hook events (newest first)."""
        return list(self._action_log)
