#!/usr/bin/env bash
set -e
cp -n .env.example .env 2>/dev/null || true
cp -n backend/.env.example backend/.env 2>/dev/null || true
cp -n frontend/.env.example frontend/.env 2>/dev/null || true
echo "Environment files are ready. Use: docker compose up --build"
