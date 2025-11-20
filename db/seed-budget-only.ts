import { db } from '../server/db';
import { budgetLines, projects } from '../shared/schema';
import { eq } from 'drizzle-orm';

async function seedBudgetLinesOnly() {
  console.log('🌱 Starting budget lines seeding (only)...\n');

  try {
    console.log('1. Finding Cancer Immunotherapy Study project...');
    const allProjects = await db.select().from(projects);
    console.log(`   Total projects in database: ${allProjects.length}`);
    
    const cancerProject = allProjects.find(p => 
      p.title?.toLowerCase().includes('cancer') && 
      p.title?.toLowerCase().includes('immunotherapy')
    );

    if (!cancerProject) {
      console.error('❌ Error: Cancer Immunotherapy Study project not found!');
      console.log('\nAvailable projects:');
      allProjects.forEach(p => console.log(`  - ${p.title} (ID: ${p.id})`));
      process.exit(1);
    }

    console.log('✅ Found project:', cancerProject.title);
    console.log('   Project ID:', cancerProject.id);
    console.log('   PI ID:', cancerProject.piId);

    const projectId = cancerProject.id;

    console.log('\n2. Checking for existing budget lines...');
    const existingBudgetLines = await db.select().from(budgetLines).where(eq(budgetLines.projectId, projectId));
    console.log(`   Found ${existingBudgetLines.length} existing budget lines`);

    if (existingBudgetLines.length > 0) {
      console.log('⚠️  Budget lines already exist. Skipping insertion.');
      console.log('\nExisting budget lines:');
      existingBudgetLines.forEach((line, index) => {
        console.log(`   ${index + 1}. ${line.description} - ${line.category}`);
      });
      process.exit(0);
    }

    console.log('\n3. Creating 14 budget line items...');
    
    const budgetLineData = [
      {
        projectId: projectId,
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
        projectId: projectId,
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
        projectId: projectId,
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
        projectId: projectId,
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
        projectId: projectId,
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
        projectId: projectId,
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
        projectId: projectId,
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
        projectId: projectId,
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
        projectId: projectId,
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
        projectId: projectId,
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
        projectId: projectId,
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
        projectId: projectId,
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
        projectId: projectId,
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
        projectId: projectId,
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
    console.log('✅ All 14 budget line items created successfully!');

    console.log('\n4. Verifying budget lines were created...');
    const verifyBudgetLines = await db.select().from(budgetLines).where(eq(budgetLines.projectId, projectId));
    console.log(`   ✅ Confirmed: ${verifyBudgetLines.length} budget lines now exist`);

    console.log('\n✅ Budget lines seeding completed successfully!');
    console.log('\nYou can now:');
    console.log('- Go to Budget Tools and select "Cancer Immunotherapy Study"');
    console.log('- Generate a grant application PDF with budget details included');
    
  } catch (error) {
    console.error('❌ Error seeding budget lines:', error);
    throw error;
  }
}

seedBudgetLinesOnly()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Failed to seed budget lines:', error);
    process.exit(1);
  });
