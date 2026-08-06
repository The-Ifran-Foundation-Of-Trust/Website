package com.tift;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.io.File;
import java.io.IOException;
import java.lang.reflect.Field;
import java.nio.file.Files;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

class PrismaSchemaSynchronizationTest {

    private static final List<Class<?>> ENTITY_CLASSES = List.of(
            com.tift.academic.entity.ClassCancellation.class,
            com.tift.academic.entity.EnrollmentApplication.class,
            com.tift.academic.entity.StudentEntity.class,
            com.tift.announcement.entity.Announcement.class,
            com.tift.attendance.entity.AttendanceRecordEntity.class,
            com.tift.auth.entity.OtpVerification.class,
            com.tift.auth.entity.PasswordResetToken.class,
            com.tift.auth.entity.RegistrationRequest.class,
            com.tift.auth.entity.User.class,
            com.tift.library.entity.LibraryVisit.class
    );

    @Test
    @DisplayName("CI Gate: Verify schema.prisma mirrors all JPA entities, fields, and table mappings")
    void verifyPrismaSchemaMirrorsJpaEntities() throws IOException {
        File schemaFile = findPrismaSchemaFile();
        assertNotNull(schemaFile, "prisma/schema.prisma file must exist in the workspace root.");
        assertTrue(schemaFile.exists(), "prisma/schema.prisma file must exist.");

        String schemaContent = Files.readString(schemaFile.toPath());
        assertFalse(schemaContent.isBlank(), "prisma/schema.prisma must not be empty.");

        List<String> missingElements = new ArrayList<>();

        for (Class<?> entityClass : ENTITY_CLASSES) {
            assertTrue(entityClass.isAnnotationPresent(Entity.class), 
                    entityClass.getSimpleName() + " must be annotated with @Entity");

            String tableName = getTableName(entityClass);
            String modelName = getExpectedModelName(entityClass);

            boolean hasModelOrMap = schemaContent.contains("model " + modelName) 
                    || schemaContent.contains("model " + entityClass.getSimpleName())
                    || schemaContent.contains("@@map(\"" + tableName + "\")")
                    || schemaContent.contains("model " + tableName);

            if (!hasModelOrMap) {
                missingElements.add("Missing Prisma Model mapping for JPA Entity: " 
                        + entityClass.getSimpleName() + " (Table: " + tableName + ")");
                continue;
            }

            // Inspect fields
            for (Field field : entityClass.getDeclaredFields()) {
                if (isJpaMappedColumn(field)) {
                    String columnName = getColumnName(field);
                    String fieldName = field.getName();

                    boolean fieldMirrored = schemaContent.contains(columnName) || schemaContent.contains(fieldName);
                    if (!fieldMirrored) {
                        missingElements.add("Entity [" + entityClass.getSimpleName() 
                                + "] field '" + fieldName + "' (column: '" + columnName 
                                + "') is missing in prisma/schema.prisma");
                    }
                }
            }
        }

        if (!missingElements.isEmpty()) {
            fail("Prisma Schema Out-of-Sync Error! The following JPA entity fields/models are missing in prisma/schema.prisma:\n" 
                    + String.join("\n - ", missingElements));
        }
    }

    private File findPrismaSchemaFile() {
        File candidate = new File("prisma/schema.prisma");
        if (candidate.exists()) return candidate;

        candidate = new File("../prisma/schema.prisma");
        if (candidate.exists()) return candidate;

        candidate = new File("../../prisma/schema.prisma");
        if (candidate.exists()) return candidate;

        File currentDir = new File(".").getAbsoluteFile();
        while (currentDir != null) {
            File testFile = new File(currentDir, "prisma/schema.prisma");
            if (testFile.exists()) return testFile;
            currentDir = currentDir.getParentFile();
        }
        return null;
    }

    private String getTableName(Class<?> clazz) {
        if (clazz.isAnnotationPresent(Table.class)) {
            Table table = clazz.getAnnotation(Table.class);
            if (!table.name().isBlank()) {
                return table.name().replace("\"", "");
            }
        }
        return clazz.getSimpleName();
    }

    private String getExpectedModelName(Class<?> clazz) {
        if (clazz.equals(com.tift.academic.entity.StudentEntity.class)) {
            return "Student";
        }
        if (clazz.equals(com.tift.attendance.entity.AttendanceRecordEntity.class)) {
            return "AttendanceRecord";
        }
        if (clazz.equals(com.tift.auth.entity.RegistrationRequest.class)) {
            return "VerificationRequest";
        }
        return clazz.getSimpleName();
    }

    private boolean isJpaMappedColumn(Field field) {
        if (java.lang.reflect.Modifier.isStatic(field.getModifiers())) return false;
        if (field.isAnnotationPresent(jakarta.persistence.Transient.class)) return false;
        if (field.isAnnotationPresent(jakarta.persistence.OneToMany.class)) return false;
        if (field.isAnnotationPresent(jakarta.persistence.ManyToMany.class)) return false;
        return true;
    }

    private String getColumnName(Field field) {
        if (field.isAnnotationPresent(Column.class)) {
            Column col = field.getAnnotation(Column.class);
            if (!col.name().isBlank()) {
                return col.name().replace("\"", "");
            }
        }
        return field.getName();
    }
}
