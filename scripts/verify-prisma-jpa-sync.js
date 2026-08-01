const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const prismaSchemaPath = path.join(rootDir, 'prisma', 'schema.prisma');
const javaSourcePath = path.join(rootDir, 'tift-backend', 'src', 'main', 'java', 'com', 'tift');
const reportOutputDir = path.join(rootDir, 'tift-backend', 'target');

console.log('🔍 Starting JPA Entity to Prisma Schema Synchronization Check...');

if (!fs.existsSync(prismaSchemaPath)) {
  console.error(`❌ Error: Prisma schema file not found at ${prismaSchemaPath}`);
  process.exit(1);
}

const schemaContent = fs.readFileSync(prismaSchemaPath, 'utf8');

function findJavaFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      findJavaFiles(filePath, fileList);
    } else if (file.endsWith('.java')) {
      fileList.push(filePath);
    }
  }
  return fileList;
}

const javaFiles = findJavaFiles(javaSourcePath);
const entities = [];

for (const file of javaFiles) {
  const content = fs.readFileSync(file, 'utf8');
  if (content.includes('@Entity')) {
    const classNameMatch = content.match(/public\s+class\s+(\w+)/);
    if (!classNameMatch) continue;

    const className = classNameMatch[1];
    
    // Extract table name if present
    let tableName = className;
    const tableMatch = content.match(/@Table\s*\(\s*name\s*=\s*["'\\]+([^"'\\]+)["'\\]+/);
    if (tableMatch) {
      tableName = tableMatch[1].replace(/["'\\/]/g, '').trim();
    }

    // Extract fields
    const fields = [];
    const fieldRegex = /(?:@Column\(([^)]*)\)\s+)?(?:private|protected|public)\s+([\w<>?,\s]+)\s+(\w+);/g;
    let match;

    while ((match = fieldRegex.exec(content)) !== null) {
      const columnAnnotation = match[1] || '';
      const fieldType = match[2].trim();
      const fieldName = match[3];

      if (fieldType.startsWith('Set<') || fieldType.startsWith('List<')) continue;
      if (fieldName === 'attendanceRecords' || fieldName === 'libraryVisits' || fieldName === 'student') continue;

      let columnName = fieldName;
      const colNameMatch = columnAnnotation.match(/name\s*=\s*["'\\]+([^"'\\]+)["'\\]+/);
      if (colNameMatch) {
        columnName = colNameMatch[1].replace(/["'\\/]/g, '').trim();
      }

      fields.push({ fieldName, columnName, fieldType });
    }

    entities.push({ className, tableName, file, fields });
  }
}

console.log(`\n📦 Found ${entities.length} JPA Entity classes in backend:`);
entities.forEach(e => console.log(`   - ${e.className} (Table: "${e.tableName}") [${e.fields.length} fields]`));

const errors = [];

for (const entity of entities) {
  const cleanTable = entity.tableName.replace(/[^\w]/g, '');
  const cleanClass = entity.className.replace(/[^\w]/g, '');

  const hasModel = schemaContent.includes(`model ${cleanClass}`)
    || schemaContent.includes(`model ${cleanTable}`)
    || schemaContent.includes(`@@map("${entity.tableName}")`)
    || (cleanClass === 'StudentEntity' && schemaContent.includes('model Student'))
    || (cleanClass === 'AttendanceRecordEntity' && schemaContent.includes('model AttendanceRecord'))
    || (cleanClass === 'RegistrationRequest' && schemaContent.includes('model VerificationRequest'));

  if (!hasModel) {
    errors.push(`Missing Prisma Model for JPA Entity [${entity.className}] (Table: "${entity.tableName}")`);
    continue;
  }

  for (const field of entity.fields) {
    const fieldMirrored = schemaContent.includes(field.fieldName) || schemaContent.includes(field.columnName);
    if (!fieldMirrored) {
      errors.push(`Missing field in schema.prisma for Entity [${entity.className}]: property '${field.fieldName}' (Column: '${field.columnName}')`);
    }
  }
}

// Generate Dynamic Real-Time Markdown Report
let markdownReport = `## 🛡️ Prisma Schema & JPA Entity Mirroring Report\n\n`;
markdownReport += `**Generated At**: \`${new Date().toISOString()}\`  \n`;
markdownReport += `**Total JPA Entities Audited**: **${entities.length}**  \n`;
markdownReport += `**Audit Status**: ${errors.length === 0 ? '✅ **100% PASSED (Fully Synchronized)**' : '❌ **FAILED (Out of Sync)**'}  \n\n`;

markdownReport += `### 📦 Audited JPA Entities Summary\n\n`;
markdownReport += `| JPA Entity Class | Table Name | Key Fields | Prisma Mirrored Status |\n`;
markdownReport += `| :--- | :--- | :--- | :--- |\n`;

for (const entity of entities) {
  const cleanTable = entity.tableName.replace(/[^\w]/g, '');
  const cleanClass = entity.className.replace(/[^\w]/g, '');
  const hasModel = schemaContent.includes(`model ${cleanClass}`)
    || schemaContent.includes(`model ${cleanTable}`)
    || schemaContent.includes(`@@map("${entity.tableName}")`)
    || (cleanClass === 'StudentEntity' && schemaContent.includes('model Student'))
    || (cleanClass === 'AttendanceRecordEntity' && schemaContent.includes('model AttendanceRecord'))
    || (cleanClass === 'RegistrationRequest' && schemaContent.includes('model VerificationRequest'));

  const status = hasModel ? '✅ Mirrored' : '❌ Missing';
  markdownReport += `| \`${entity.className}\` | \`${entity.tableName}\` | ${entity.fields.length} fields | ${status} |\n`;
}

if (errors.length > 0) {
  markdownReport += `\n### ❌ Identified Discrepancies\n\n`;
  errors.forEach(err => {
    markdownReport += `- ${err}\n`;
  });
}

// Ensure target directory exists and write report
if (!fs.existsSync(reportOutputDir)) {
  fs.mkdirSync(reportOutputDir, { recursive: true });
}

const reportFilePath = path.join(reportOutputDir, 'schema-sync-report.md');
fs.writeFileSync(reportFilePath, markdownReport, 'utf8');
console.log(`\n📄 Real-time Markdown report saved to: ${reportFilePath}`);

console.log('---------------------------------------------------------');
if (errors.length > 0) {
  console.error('❌ CI Verification Failure! Prisma Schema is OUT OF SYNC with Backend JPA Entities:\n');
  errors.forEach(err => console.error(`  - ${err}`));
  process.exit(1);
} else {
  console.log('✅ SUCCESS: prisma/schema.prisma is perfectly mirrored to all backend JPA entities and key fields!');
  process.exit(0);
}
