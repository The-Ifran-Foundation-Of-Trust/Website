const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..', '..');
const prismaSchemaPath = path.join(rootDir, 'prisma', 'schema.prisma');
const javaSourcePath = path.join(rootDir, 'tift-backend', 'src', 'main', 'java', 'com', 'tift');
const reportOutputDir = path.join(rootDir, 'tift-backend', 'target');

console.log('🔍 Starting JPA Entity to Prisma Schema Synchronization & Data Type Check...');

if (!fs.existsSync(prismaSchemaPath)) {
  console.error(`❌ Error: Prisma schema file not found at ${prismaSchemaPath}`);
  process.exit(1);
}

const schemaContent = fs.readFileSync(prismaSchemaPath, 'utf8');

// Java to Prisma Data Type Mapping Matrix
const JAVA_TO_PRISMA_TYPES = {
  'Integer': ['Int'],
  'int': ['Int'],
  'Long': ['BigInt'],       // Long requires BigInt in Prisma / BIGINT in SQL
  'long': ['BigInt'],
  'String': ['String'],
  'Boolean': ['Boolean'],
  'boolean': ['Boolean'],
  'Double': ['Float'],
  'double': ['Float'],
  'Float': ['Float'],
  'float': ['Float'],
  'LocalDate': ['DateTime'],
  'LocalDateTime': ['DateTime']
};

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
const errors = [];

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
    const fieldRegex = /(?:@Column\(([\s\S]*?)\)[\s\S]*?)?(?:private|protected|public)\s+([\w<>?,\s]+)\s+(\w+);/g;
    let match;

    while ((match = fieldRegex.exec(content)) !== null) {
      const columnAnnotation = match[1] || '';
      const fieldType = match[2].trim();
      const fieldName = match[3];

      if (fieldType.startsWith('Set<') || fieldType.startsWith('List<')) continue;
      if (fieldName === 'attendanceRecords' || fieldName === 'libraryVisits' || fieldName === 'student') continue;

      let columnName = fieldName;
      const colNameMatch = columnAnnotation.match(/name\s*=\s*["'\\]+([^"'\\]+)["'\\]+/);
      const isCamelCase = /[a-z]+[A-Z]/.test(fieldName);

      if (colNameMatch) {
        columnName = colNameMatch[1].replace(/["'\\/]/g, '').trim();
      } else if (isCamelCase) {
        errors.push(`PostgreSQL Case Sensitivity Warning: Field '${fieldName}' in Entity [${className}] is camelCase but lacks an explicit @Column(name = "\\"${fieldName}\\"") annotation! Unquoted column names will fail in PostgreSQL.`);
      }

      fields.push({ fieldName, columnName, fieldType, columnAnnotation });
    }

    entities.push({ className, tableName, file, fields });
  }
}

console.log(`\n📦 Found ${entities.length} JPA Entity classes in backend:`);
entities.forEach(e => console.log(`   - ${e.className} (Table: "${e.tableName}") [${e.fields.length} fields]`));

for (const entity of entities) {
  const cleanTable = entity.tableName.replace(/[^\w]/g, '');
  const cleanClass = entity.className.replace(/[^\w]/g, '');

  let modelName = entity.className;
  if (cleanClass === 'StudentEntity') modelName = 'Student';
  if (cleanClass === 'AttendanceRecordEntity') modelName = 'AttendanceRecord';
  if (cleanClass === 'RegistrationRequest') modelName = 'VerificationRequest';

  const hasModel = schemaContent.includes(`model ${cleanClass}`)
    || schemaContent.includes(`model ${cleanTable}`)
    || schemaContent.includes(`model ${modelName}`)
    || schemaContent.includes(`@@map("${entity.tableName}")`);

  if (!hasModel) {
    errors.push(`Missing Prisma Model for JPA Entity [${entity.className}] (Table: "${entity.tableName}")`);
    continue;
  }

  // Extract model block from schema.prisma
  const modelBlockMatch = schemaContent.match(new RegExp(`model\\s+(${cleanClass}|${cleanTable}|${modelName})\\s*\\{([^}]+)\\}`, 'm'));
  const modelBlock = modelBlockMatch ? modelBlockMatch[2] : '';

  // Check fields and data types
  for (const field of entity.fields) {
    const fieldMirrored = schemaContent.includes(field.fieldName) || schemaContent.includes(field.columnName);
    if (!fieldMirrored) {
      errors.push(`Missing field in schema.prisma for Entity [${entity.className}]: property '${field.fieldName}' (Column: '${field.columnName}')`);
      continue;
    }

    // Type Validation Check
    if (modelBlock) {
      const fieldLineRegex = new RegExp(`\\b(${field.fieldName}|${field.columnName})\\b\\s+(\\w+)`);
      const fieldLineMatch = modelBlock.match(fieldLineRegex);
      if (fieldLineMatch) {
        const prismaType = fieldLineMatch[2]; // e.g. "Int", "String", "BigInt", "DateTime"
        const allowedPrismaTypes = JAVA_TO_PRISMA_TYPES[field.fieldType];

        if (allowedPrismaTypes && !allowedPrismaTypes.includes(prismaType)) {
          errors.push(
            `Data Type Mismatch in Entity [${entity.className}]: Field '${field.fieldName}' is typed as '${field.fieldType}' in Java (requires '${allowedPrismaTypes.join('/')}'), but typed as '${prismaType}' in schema.prisma!`
          );
        }
      }
    }
  }
}

// Audit cleanup.sql Coverage & Table Quotation Syntax
const cleanupSqlPath = path.join(rootDir, 'tift-backend', 'src', 'test', 'resources', 'cleanup.sql');
if (fs.existsSync(cleanupSqlPath)) {
  const cleanupSqlContent = fs.readFileSync(cleanupSqlPath, 'utf8');
  for (const entity of entities) {
    const rawTableName = entity.tableName;
    const hasTableTruncate = cleanupSqlContent.includes(`TRUNCATE TABLE "${rawTableName}";`) || cleanupSqlContent.includes(`TRUNCATE TABLE ${rawTableName};`);
    
    if (!hasTableTruncate) {
      errors.push(`Test Cleanup Failure: JPA Entity table '${rawTableName}' (Entity [${entity.className}]) is missing or has mismatched quotation syntax in cleanup.sql! All JPA tables must be included in cleanup.sql for test isolation.`);
    }
  }
}

// Generate Dynamic Real-Time Markdown Report
let markdownReport = `## 🛡️ Prisma Schema & JPA Entity Mirroring Report\n\n`;
markdownReport += `**Generated At**: \`${new Date().toISOString()}\`  \n`;
markdownReport += `**Total JPA Entities Audited**: **${entities.length}**  \n`;
markdownReport += `**Audit Status**: ${errors.length === 0 ? '✅ **100% PASSED (Fully Synchronized)**' : '❌ **FAILED (Type or Schema Discrepancy)**'}  \n\n`;

markdownReport += `### 📦 Audited JPA Entities Summary\n\n`;
markdownReport += `| JPA Entity Class | Table Name | Key Fields | Type Check Status |\n`;
markdownReport += `| :--- | :--- | :--- | :--- |\n`;

for (const entity of entities) {
  const entityErrors = errors.filter(e => e.includes(`[${entity.className}]`));
  const status = entityErrors.length === 0 ? '✅ Mirrored & Type Validated' : '❌ Discrepancy Found';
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
  console.error('❌ CI Verification Failure! Prisma Schema / Data Types are OUT OF SYNC with Backend JPA Entities:\n');
  errors.forEach(err => console.error(`  - ${err}`));
  process.exit(1);
} else {
  console.log('✅ SUCCESS: prisma/schema.prisma & data types are perfectly mirrored to all backend JPA entities!');
  process.exit(0);
}
