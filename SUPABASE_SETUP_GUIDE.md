# 🚀 Supabase Setup Guide for Surface Blasting Dashboard

## Your Supabase Project Details
- **Project URL**: https://jmxdvfkxvfugnzbqmdaq.supabase.co
- **Project ID**: jmxdvfkxvfugnzbqmdaq
- **Anon Key**: Already configured in your app

## Step-by-Step Setup

### 1. Access Your Supabase Dashboard
1. Go to [supabase.com](https://supabase.com) and sign in
2. Navigate to your project: `jmxdvfkxvfugnzbqmdaq`

### 2. Create Database Tables
1. In your Supabase dashboard, go to **SQL Editor**
2. Create a new query
3. Copy and paste the entire content from `supabase-setup.sql` file
4. Click **"Run"** to execute the script

This will create:
- `equipment` table (5 demo records)
- `production` table (30 days of demo data)
- `safety` table (4 demo incidents)
- `operations` table (4 demo operations)
- `kpis` table (7 days of demo KPIs)

### 3. Verify Tables Created
After running the SQL script, check:
1. Go to **Table Editor** in Supabase dashboard
2. You should see 5 new tables with demo data
3. Click on each table to view the sample data

### 4. Test Real-time Connection
1. Your app is already configured with your credentials
2. Open the dashboard at: http://localhost:5176
3. Look for connection status indicators
4. If connected, you'll see "Supabase connected successfully" in browser console

## 🎯 What the Script Creates

### Tables with Demo Data:
- **Equipment (5 records)**: Drill rigs, excavators, blast trucks
- **Production (30 records)**: Daily production data for last 30 days
- **Safety (4 records)**: Safety incidents and near-misses
- **Operations (4 records)**: Current and completed blast operations
- **KPIs (7 records)**: Key performance indicators for last 7 days

### Security Features:
- Row Level Security (RLS) enabled
- Public read policies for dashboard access
- Proper indexing for performance
- Real-time subscriptions ready

## 🔧 Troubleshooting

### If Connection Fails:
1. Check your Supabase project is active
2. Verify the anon key is correct
3. Ensure tables exist by running the SQL script
4. Check browser console for error messages

### If No Data Shows:
1. Verify tables have demo data
2. Check Table Editor in Supabase dashboard
3. Look for JavaScript errors in browser console
4. App will use mock data if Supabase connection fails

## 🚀 Real-time Features

Once connected, your dashboard will have:
- **Live Equipment Monitoring**: Real-time status updates
- **Production Tracking**: Live production metrics
- **Safety Alerts**: Instant incident notifications
- **KPI Updates**: Real-time performance indicators

## 📊 Demo Data Overview

### Equipment Status:
- Drill Rig #1: Operational (92.5% efficiency)
- Drill Rig #2: Operational (88.3% efficiency)
- Drill Rig #3: Under maintenance
- Excavator CAT 390F: Operational (95.1% efficiency)
- Blast Truck BT-200: Operational (87.2% efficiency)

### Production Metrics:
- 30 days of historical data
- Daily targets vs actual production
- Efficiency tracking by shift and sector

### Safety Records:
- Recent near-miss incidents
- Injury reports with resolution status
- Compliance tracking and scores

## ✅ Verification Steps

1. **Database Setup**: Run SQL script in Supabase
2. **Table Creation**: Verify 5 tables exist with data
3. **App Connection**: Check browser console for "Supabase connected"
4. **Real-time Data**: Watch for live updates in dashboard
5. **Dashboard Functions**: Test all KPI cards and charts

Your advanced dashboard is now ready with real Supabase backend! 🎉

---
**Support**: If you encounter any issues, check the browser console for detailed error messages.
