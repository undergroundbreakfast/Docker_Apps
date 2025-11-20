import { db } from '../server/db';
import { users, projects, budgetLines } from '../shared/schema';
import { eq } from 'drizzle-orm';

const DEMO_USER_ID = 'demo-user';
const CANCER_IMMUNOTHERAPY_PROJECT_ID = '5374cff1-4e75-4876-88ee-50986f895d4e';

async function seedDatabase() {
  console.log('Starting database seeding...');

  try {
    const existingUser = await db.select().from(users).where(eq(users.id, DEMO_USER_ID));
    
    if (existingUser.length === 0) {
      console.log('Creating demo user...');
      await db.insert(users).values({
        id: DEMO_USER_ID,
        email: 'demo@ucsf.edu',
        firstName: 'Demo',
        lastName: 'User',
        role: 'researcher',
      });
      console.log('✓ Demo user created');
    } else {
      console.log('✓ Demo user already exists');
    }

    const existingProject = await db.select().from(projects).where(eq(projects.id, CANCER_IMMUNOTHERAPY_PROJECT_ID));
    
    if (existingProject.length === 0) {
      console.log('Creating Cancer Immunotherapy Study project...');
      await db.insert(projects).values({
        id: CANCER_IMMUNOTHERAPY_PROJECT_ID,
        title: 'Cancer Immunotherapy Study',
        description: 'Novel checkpoint inhibitors',
        piId: DEMO_USER_ID,
        status: 'active',
        projectType: 'R01',
        startDate: new Date('2025-01-01'),
        endDate: new Date('2029-12-31'),
        totalBudget: '500000.00',
      });
      console.log('✓ Cancer Immunotherapy Study project created');
    } else {
      console.log('✓ Cancer Immunotherapy Study project already exists');
    }

    const existingBudgetLines = await db.select().from(budgetLines).where(eq(budgetLines.projectId, CANCER_IMMUNOTHERAPY_PROJECT_ID));
    
    if (existingBudgetLines.length === 0) {
      console.log('Creating 14 budget line items...');
      
      const budgetLineData = [
        {
          id: '117a1ded-19a0-4df8-b7f5-b929b7819f63',
          projectId: CANCER_IMMUNOTHERAPY_PROJECT_ID,
          description: 'PI effort',
          category: 'Personnel',
          subcategory: 'PI',
          year1Amount: '15000.00',
          year2Amount: '15000.00',
          year3Amount: '15000.00',
          year4Amount: '15000.00',
          year5Amount: '15000.00',
          rate: '15000.00',
          basis: 'calendar month/year',
          notes: '~1.0 calendar month/year (≈8.3% FTE). Salary + fringe.',
          amount: '75000.00',
        },
        {
          id: '6dc91be2-6875-4130-b816-faf416200ec2',
          projectId: CANCER_IMMUNOTHERAPY_PROJECT_ID,
          description: 'Co-investigator effort',
          category: 'Personnel',
          subcategory: 'Co-I',
          year1Amount: '7000.00',
          year2Amount: '7000.00',
          year3Amount: '7000.00',
          year4Amount: '7000.00',
          year5Amount: '7000.00',
          rate: '7000.00',
          basis: 'calendar month/year',
          notes: '~0.5 calendar month/year (small advisory role)',
          amount: '35000.00',
        },
        {
          id: 'ff930d9b-a3e8-418e-bdba-d285b7a085be',
          projectId: CANCER_IMMUNOTHERAPY_PROJECT_ID,
          description: 'Data scientist / analyst (primary staff)',
          category: 'Personnel',
          subcategory: 'Research Assistant',
          year1Amount: '30000.00',
          year2Amount: '30000.00',
          year3Amount: '30000.00',
          year4Amount: '30000.00',
          year5Amount: '30000.00',
          rate: '30000.00',
          basis: 'FTE',
          notes: '≈0.4 FTE for data engineering, analysis, dashboards',
          amount: '150000.00',
        },
        {
          id: '0143d1cd-5bf9-404d-82ac-c98989000ba4',
          projectId: CANCER_IMMUNOTHERAPY_PROJECT_ID,
          description: 'Research coordinator / RA',
          category: 'Personnel',
          subcategory: 'Research Assistant',
          year1Amount: '8000.00',
          year2Amount: '8000.00',
          year3Amount: '8000.00',
          year4Amount: '8000.00',
          year5Amount: '8000.00',
          rate: '8000.00',
          basis: 'FTE',
          notes: '≈0.1–0.15 FTE for recruitment, scheduling, data QC',
          amount: '40000.00',
        },
        {
          id: 'e1386e6e-7f21-4559-9611-ec8d364f40ee',
          projectId: CANCER_IMMUNOTHERAPY_PROJECT_ID,
          description: 'Biostatistics consultation',
          category: 'ARS Services',
          subcategory: 'Biostatistics',
          year1Amount: '4800.00',
          year2Amount: '4800.00',
          year3Amount: '4800.00',
          year4Amount: '4800.00',
          year5Amount: '4800.00',
          rate: '150.00',
          basis: 'hours/year',
          notes: '~32 hrs/year @ $150/hr for design, monitoring, interim and final analyses',
          amount: '24000.00',
        },
        {
          id: '2a3966a8-fccc-4f18-b8b7-f11ef8647a3f',
          projectId: CANCER_IMMUNOTHERAPY_PROJECT_ID,
          description: 'Bioinformatics analysis',
          category: 'ARS Services',
          subcategory: 'Bioinformatics',
          year1Amount: '7600.00',
          year2Amount: '7600.00',
          year3Amount: '7600.00',
          year4Amount: '7600.00',
          year5Amount: '7600.00',
          rate: '200.00',
          basis: 'hours/year',
          notes: '~38 hrs/year @ $200/hr for pipelines, QC, and multi-omics integration',
          amount: '38000.00',
        },
        {
          id: '3802136e-8020-4faa-a008-ea030a5374e5',
          projectId: CANCER_IMMUNOTHERAPY_PROJECT_ID,
          description: 'Data management services',
          category: 'ARS Services',
          subcategory: 'Data Management',
          year1Amount: '5000.00',
          year2Amount: '5000.00',
          year3Amount: '5000.00',
          year4Amount: '5000.00',
          year5Amount: '5000.00',
          rate: '125.00',
          basis: 'hours/year',
          notes: '~40 hrs/year @ $125/hr for registry/REDCap build, reporting, and support',
          amount: '25000.00',
        },
        {
          id: 'd4ec6d66-2bf7-437a-9fd4-e060dcc9837e',
          projectId: CANCER_IMMUNOTHERAPY_PROJECT_ID,
          description: 'Regulatory / IRB support',
          category: 'ARS Services',
          subcategory: 'Regulatory Affairs',
          year1Amount: '2100.00',
          year2Amount: '2100.00',
          year3Amount: '2100.00',
          year4Amount: '2100.00',
          year5Amount: '2100.00',
          rate: '175.00',
          basis: 'hours/year',
          notes: '~12 hrs/year @ $175/hr for initial IRB, continuing review, amendments',
          amount: '10500.00',
        },
        {
          id: 'cb896343-01c0-4f0c-a40e-54a1f109cd64',
          projectId: CANCER_IMMUNOTHERAPY_PROJECT_ID,
          description: 'Project management',
          category: 'ARS Services',
          subcategory: 'Regulatory Affairs',
          year1Amount: '5000.00',
          year2Amount: '5000.00',
          year3Amount: '5000.00',
          year4Amount: '5000.00',
          year5Amount: '5000.00',
          rate: '100.00',
          basis: 'hours/year',
          notes: '~50 hrs/year @ $100/hr for timelines, milestones, reporting',
          amount: '25000.00',
        },
        {
          id: 'cca4fb63-edce-4584-b3ff-232dbfaf7358',
          projectId: CANCER_IMMUNOTHERAPY_PROJECT_ID,
          description: 'OnCore CTMS',
          category: 'ARS Services',
          subcategory: 'OnCore',
          year1Amount: '2500.00',
          year2Amount: '0.00',
          year3Amount: '0.00',
          year4Amount: '0.00',
          year5Amount: '0.00',
          rate: '2500.00',
          basis: 'one-time setup',
          notes: 'One-time OnCore clinical trial management system setup for 1 protocol',
          amount: '2500.00',
        },
        {
          id: '0ba4dc74-3423-4ccc-a1d0-4ce1a1aac516',
          projectId: CANCER_IMMUNOTHERAPY_PROJECT_ID,
          description: 'Materials & supplies',
          category: 'Other Direct Costs',
          subcategory: 'Supplies',
          year1Amount: '8000.00',
          year2Amount: '7000.00',
          year3Amount: '6000.00',
          year4Amount: '5000.00',
          year5Amount: '4000.00',
          rate: null,
          basis: null,
          notes: 'Software licenses, minor equipment (<$5K each), general lab/office supplies',
          amount: '30000.00',
        },
        {
          id: '919e1e2b-04e8-4993-883e-04a411cacef8',
          projectId: CANCER_IMMUNOTHERAPY_PROJECT_ID,
          description: 'Travel',
          category: 'Other Direct Costs',
          subcategory: 'Travel',
          year1Amount: '1000.00',
          year2Amount: '4000.00',
          year3Amount: '4000.00',
          year4Amount: '5000.00',
          year5Amount: '6000.00',
          rate: null,
          basis: null,
          notes: 'PI + key staff to annual national meetings; optional site visits to collaborators',
          amount: '20000.00',
        },
        {
          id: '52084cc1-9eb1-4beb-b592-9bcec0a2497c',
          projectId: CANCER_IMMUNOTHERAPY_PROJECT_ID,
          description: 'Publication costs',
          category: 'Other Direct Costs',
          subcategory: 'Publication Costs',
          year1Amount: '0.00',
          year2Amount: '0.00',
          year3Amount: '3000.00',
          year4Amount: '5000.00',
          year5Amount: '7000.00',
          rate: null,
          basis: null,
          notes: 'Open access fees, page charges, figure/layout support; concentrated in later years',
          amount: '15000.00',
        },
        {
          id: 'afa1e6dc-f666-420a-893a-b00baacde99e',
          projectId: CANCER_IMMUNOTHERAPY_PROJECT_ID,
          description: 'Data sharing / repositories',
          category: 'Other Direct Costs',
          subcategory: 'Other',
          year1Amount: '4000.00',
          year2Amount: '4000.00',
          year3Amount: '1000.00',
          year4Amount: '1000.00',
          year5Amount: '0.00',
          rate: null,
          basis: null,
          notes: 'Long-term archiving, DOIs, public repository fees. Fits NIH expectations for data management & sharing costs',
          amount: '10000.00',
        },
      ];

      await db.insert(budgetLines).values(budgetLineData);
      console.log('✓ All 14 budget line items created');
    } else {
      console.log('✓ Budget line items already exist');
    }

    console.log('\n✅ Database seeding completed successfully!');
    console.log('\nSeeded data:');
    console.log('- Demo User (demo@ucsf.edu)');
    console.log('- Cancer Immunotherapy Study project');
    console.log('- 14 budget line items totaling $500,000 over 5 years');
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

seedDatabase()
  .then(() => {
    console.log('\nYou can now use this data in your production environment!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Failed to seed database:', error);
    process.exit(1);
  });
