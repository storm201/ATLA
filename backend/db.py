"""SQLite path configuration for ATLA.

Favorites have been removed from the backend (localStorage is the single
source of truth).  This module only provides the shared DB_PATH used by
the cache layer.
"""
from __future__ import annotations

import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "atla.db")
