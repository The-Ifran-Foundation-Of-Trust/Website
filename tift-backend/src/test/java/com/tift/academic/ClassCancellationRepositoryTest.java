package com.tift.academic;

import com.tift.academic.entity.ClassCancellation;
import com.tift.academic.repository.ClassCancellationRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@ActiveProfiles("test")
public class ClassCancellationRepositoryTest {

    @Autowired
    private ClassCancellationRepository classCancellationRepository;

    @Test
    void saveAndFindByClassNameAndCancellationDate_Success() {
        LocalDate today = LocalDate.now();
        ClassCancellation cancellation = new ClassCancellation("10-A", today, "Teacher unwell", "teacher1");
        classCancellationRepository.save(cancellation);

        Optional<ClassCancellation> found = classCancellationRepository.findByClassNameAndCancellationDate("10-A", today);
        assertTrue(found.isPresent());
        assertEquals("Teacher unwell", found.get().getReason());
        assertEquals("teacher1", found.get().getDeclaredByTeacherUsername());
    }

    @Test
    void existsByClassNameAndCancellationDate_ReturnsTrue() {
        LocalDate today = LocalDate.now();
        ClassCancellation cancellation = new ClassCancellation("10-B", today, "Field trip", "teacher2");
        classCancellationRepository.save(cancellation);

        boolean exists = classCancellationRepository.existsByClassNameAndCancellationDate("10-B", today);
        assertTrue(exists);
        assertFalse(classCancellationRepository.existsByClassNameAndCancellationDate("10-B", today.plusDays(1)));
    }
}
