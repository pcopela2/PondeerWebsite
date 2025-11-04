#!/bin/bash

# Database Restore Script
# This script helps restore the backup file to Supabase

BACKUP_FILE="/Users/parkercopeland/Downloads/db_cluster-21-06-2025@20-26-08.backup"
PROJECT_DIR="/Users/parkercopeland/Downloads/pondeer (2)/pondeer-next"

echo "🔄 Database Restore Script"
echo "=========================="
echo ""

# Check if backup file exists
if [ ! -f "$BACKUP_FILE" ]; then
    echo "❌ Backup file not found: $BACKUP_FILE"
    exit 1
fi

echo "✅ Backup file found: $BACKUP_FILE"
echo "   Size: $(du -h "$BACKUP_FILE" | cut -f1)"
echo "   Lines: $(wc -l < "$BACKUP_FILE")"
echo ""

# Check if psql is available
if command -v psql &> /dev/null; then
    echo "✅ psql is available"
    echo ""
    echo "To restore via command line, run:"
    echo "  psql \"[YOUR_CONNECTION_STRING]\" < \"$BACKUP_FILE\""
    echo ""
    echo "Get connection string from: Supabase Dashboard → Settings → Database → Connection string"
else
    echo "⚠️  psql not found. Please restore via Supabase SQL Editor instead."
    echo ""
fi

echo "📋 Recommended Approach:"
echo "1. Open Supabase SQL Editor: https://app.supabase.com/project/pmkmgcorqujxgyeyavgv/sql/new"
echo "2. Open backup file in text editor: $BACKUP_FILE"
echo "3. Copy entire contents"
echo "4. Paste into SQL Editor"
echo "5. Click 'Run'"
echo ""
echo "⚠️  WARNING: This will overwrite existing data!"
echo ""
echo "After restore, run the page builder migration:"
echo "  migrations/add-page-builder.sql"
echo ""
