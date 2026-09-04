package com.tift.academic;

import com.tift.academic.entity.ClassCancellation;
import com.tift.academic.repository.ClassCancellationRepository;
import com.tift.academic.service.ClassCancellationService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class ClassCancellationServiceTest {

    @Mock
    private ClassCancellationRepository classCancellationRepository;

    @Mock
    private com.tift.academic.service.ClassOffAttendanceAsyncProcessor asyncProcessor;

    @Mock
    private com.tift.academic.repository.StudentRepository studentRepository;

    @Mock
    private com.tift.auth.service.MassEmailSlowQueueService massEmailSlowQueueService;

    @InjectMocks
    private ClassCancellationService classCancellationService;

    @Test
    void declareClassOff_Success() {
        LocalDate date = LocalDate.now();
        when(classCancellationRepository.existsByClassNameAndCancellationDate("Class VI", date)).thenReturn(false);
        when(classCancellationRepository.save(any(ClassCancellation.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        ClassCancellation cancellation = classCancellationService.declareClassOff("Class VI", date, "Holiday", "teacher1");

        assertNotNull(cancellation);
        assertEquals("Class VI", cancellation.getClassName());
        assertEquals("Holiday", cancellation.getReason());
        verify(classCancellationRepository).save(any(ClassCancellation.class));
        verify(asyncProcessor).processClassOffAttendanceAsync("Class VI", date, "Holiday");
        verify(massEmailSlowQueueService).sendClassOffNotificationAsync("Class VI", date, "Holiday");
    }

    @Test
    void declareClassOff_Duplicate_ThrowsIllegalArgumentException() {
        LocalDate date = LocalDate.now();
        when(classCancellationRepository.existsByClassNameAndCancellationDate("Class VI", date)).thenReturn(true);

        assertThrows(IllegalArgumentException.class, () ->
                classCancellationService.declareClassOff("Class VI", date, "Holiday", "teacher1")
        );

        verify(classCancellationRepository, never()).save(any());
    }
}
