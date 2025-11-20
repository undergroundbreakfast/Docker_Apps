import { db } from '../server/db';
import { users, projects, budgetLines } from '../shared/schema';
import { eq } from 'drizzle-orm';

const DEMO_USER_ID = 'demo-user';
const CANCER_IMMUNOTHERAPY_PROJECT_ID = '5374cff1-4e75-4876-88ee-50986f895d4e';

async function checkDatabaseData() {
  console.log('🔍 Checking production database data...\n');

  try {
    console.log('1. Checking for Demo User...');
    const userResult = await db.select().from(users).where(eq(users.id, DEMO_USER_ID));
    if (userResult.length > 0) {
      console.log('✅ Demo user found:', userResult[0].email);
    } else {
      console.log('❌ Demo user NOT found');
    }

    console.log('\n2. Checking for Cancer Immunotherapy Study project...');
    const projectResult = await db.select().from(projects).where(eq(projects.id, CANCER_IMMUNOTHERAPY_PROJECT_ID));
    if (projectResult.length > 0) {
      console.log('✅ Project found:', projectResult[0].title);
      console.log('   - ID:', projectResult[0].id);
      console.log('   - PI ID:', projectResult[0].piId);
      console.log('   - Total Budget:', projectResult[0].totalBudget);
    } else {
      console.log('❌ Project NOT found with expected ID');
      console.log('   Searching for any project with title "Cancer Immunotherapy Study"...');
      const allProjects = await db.select().from(projects);
      const cancerProject = allProjects.find(p => p.title?.includes('Cancer Immunotherapy'));
      if (cancerProject) {
        console.log('   ⚠️  Found project with DIFFERENT ID:', cancerProject.id);
        console.log('   - Title:', cancerProject.title);
        console.log('   - PI ID:', cancerProject.piId);
        console.log('   - Total Budget:', cancerProject.totalBudget);
      } else {
        console.log('   ❌ No project found with similar title');
      }
    }

    console.log('\n3. Checking for budget lines...');
    const budgetResult = await db.select().from(budgetLines).where(eq(budgetLines.projectId, CANCER_IMMUNOTHERAPY_PROJECT_ID));
    console.log(`   Found ${budgetResult.length} budget lines for project ID: ${CANCER_IMMUNOTHERAPY_PROJECT_ID}`);
    
    if (budgetResult.length > 0) {
      console.log('✅ Budget lines exist:');
      budgetResult.forEach((line, index) => {
        console.log(`   ${index + 1}. ${line.description} - ${line.category}`);
      });
    } else {
      console.log('❌ No budget lines found for this project ID');
      
      console.log('\n   Checking all budget lines in database...');
      const allBudgetLines = await db.select().from(budgetLines);
      console.log(`   Total budget lines in database: ${allBudgetLines.length}`);
      
      if (allBudgetLines.length > 0) {
        console.log('   Budget lines exist for these project IDs:');
        const projectIds = [...new Set(allBudgetLines.map(b => b.projectId))];
        projectIds.forEach(pid => {
          const count = allBudgetLines.filter(b => b.projectId === pid).length;
          console.log(`   - ${pid}: ${count} lines`);
        });
      }
    }

    console.log('\n4. Checking all projects in database...');
    const allProjects = await db.select().from(projects);
    console.log(`   Total projects in database: ${allProjects.length}`);
    if (allProjects.length > 0) {
      console.log('   Projects:');
      allProjects.forEach((proj, index) => {
        console.log(`   ${index + 1}. ${proj.title} (ID: ${proj.id})`);
      });
    }

    console.log('\n✅ Database check complete!');
    
  } catch (error) {
    console.error('❌ Error checking database:', error);
    throw error;
  }
}

checkDatabaseData()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Failed to check database:', error);
    process.exit(1);
  });
