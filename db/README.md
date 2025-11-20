# Database Seeding Instructions

This directory contains the database seeding script to populate your production database with the Cancer Immunotherapy Study project and all its budget data.

## What Gets Seeded

The `seed.ts` script creates:

1. **Demo User**
   - Email: demo@ucsf.edu
   - Name: Demo User
   - Role: Researcher

2. **Cancer Immunotherapy Study Project**
   - Title: Cancer Immunotherapy Study
   - Description: Novel checkpoint inhibitors
   - Activity Code: R01
   - Project Period: 1/1/2025 to 12/31/2029
   - Total Budget: $500,000

3. **14 Budget Line Items** ($500K total across 5 years)
   - **Personnel** ($300K): PI, Co-I, Data Scientist, Research Coordinator
   - **ARS Services** ($125K): Biostatistics, Bioinformatics, Data Management, Regulatory/IRB, Project Management, OnCore
   - **Other Direct Costs** ($75K): Materials, Travel, Publications, Data Sharing

## How to Run the Seed Script

### Option 1: From the Shell (Recommended)

1. Click the **Shell** tab in your Replit workspace
2. Run the following command:

```bash
tsx db/seed.ts
```

3. You should see output like:
```
Starting database seeding...
Creating demo user...
✓ Demo user created
Creating Cancer Immunotherapy Study project...
✓ Cancer Immunotherapy Study project created
Creating 14 budget line items...
✓ All 14 budget line items created

✅ Database seeding completed successfully!

Seeded data:
- Demo User (demo@ucsf.edu)
- Cancer Immunotherapy Study project
- 14 budget line items totaling $500,000 over 5 years
```

### Option 2: For Production Environment

If you want to seed your **published production app**:

1. Navigate to your published app's deployment in Replit
2. Open the **Shell** for the production deployment
3. Run: `tsx db/seed.ts`

**Important:** The script automatically uses the `DATABASE_URL` environment variable, so it will populate whichever database is configured in that environment (development or production).

## Safety Features

The script is **idempotent**, meaning:
- ✅ Safe to run multiple times
- ✅ Checks if data already exists before inserting
- ✅ Won't create duplicates
- ✅ Won't overwrite existing data

If you run it and the data already exists, you'll see:
```
✓ Demo user already exists
✓ Cancer Immunotherapy Study project already exists
✓ Budget line items already exist
```

## Verifying the Seeded Data

After running the seed script, verify it worked:

1. **In Development:**
   - Go to Budget Tools → Select "Cancer Immunotherapy Study"
   - You should see all 14 budget line items prepopulated

2. **In Production:**
   - Log into your published app
   - Navigate to Budget Tools
   - Select "Cancer Immunotherapy Study"
   - Verify all 14 line items appear

## Troubleshooting

**"Cannot find module" errors:**
- Make sure you're running the command from the project root directory
- Try: `cd /path/to/project && tsx db/seed.ts`

**Database connection errors:**
- Verify your `DATABASE_URL` environment variable is set correctly
- Check that the database service is running

**"Already exists" messages:**
- This is normal! The script detected existing data and skipped insertion
- Your data is already populated

## Need Help?

If you encounter issues:
1. Check that your database is running
2. Verify the `DATABASE_URL` environment variable is set
3. Look at the error messages for specific issues
