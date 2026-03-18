<<<<<<< HEAD
﻿# Simrose Resort & Spa — Complete Platform

## ⚠️ FIRST: Add Supabase API Key

1. Go to: https://supabase.com/dashboard/project/uzssdsetrerstgeovtzg/settings/api
2. Copy the "anon public" key (starts with eyJ...)
3. Replace REPLACE_WITH_ANON_KEY_FROM_SUPABASE_DASHBOARD in these files:
   - D:\simrosedemo\property\.env
   - D:\simrosedemo\menu\sea-serene-delight\.env
   - D:\simrosedemo\admin\.env

## Architecture

| App | Folder | Purpose |
|-----|--------|---------|
| Guest Website | property\ | Hotel booking + menu for guests |
| Menu App | menu\sea-serene-delight\ | Standalone restaurant menu |
| Admin Dashboard | admin\ | Staff management portal |

All 3 apps share ONE Supabase database:
  https://uzssdsetrerstgeovtzg.supabase.co

## Run All 3 Apps (open 3 PowerShell windows)

### Terminal 1 — Guest Website
  cd D:\simrosedemo\property
  npm install --legacy-peer-deps
  npm run dev

### Terminal 2 — Menu App
  cd D:\simrosedemo\menu\sea-serene-delight
  npm install --legacy-peer-deps
  npm run dev

### Terminal 3 — Admin Dashboard
  cd D:\simrosedemo\admin
  npm install --legacy-peer-deps
  npm run dev

## Supabase SQL Setup
Run D:\simrosedemo\admin\supabase\migrations\001_multi_property_schema.sql
in Supabase SQL Editor:
  https://supabase.com/dashboard/project/uzssdsetrerstgeovtzg/sql/new

=======
# SimroseDemo
>>>>>>> eab510b535fec9ee384ddc0199e17a44ddab6893
