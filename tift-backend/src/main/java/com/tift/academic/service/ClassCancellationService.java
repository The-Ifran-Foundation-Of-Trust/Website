package com.tift.academic.service;

import com.tift.academic.entity.ClassCancellation;
import com.tift.academic.repository.ClassCancellationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;

@Service
public class ClassCancellationService {

    private static final Logger log = LoggerFactory.getLogger(ClassCancellationService.class);

    private final ClassCancellationRepository classCancellationRepository;
    private final ClassOffAttendanceAsyncProcessor asyncProcessor;

    public ClassCancellationService(ClassCancellationRepository classCancellationRepository,
                                    ClassOffAttendanceAsyncProcessor asyncProcessor) {
        this.classCancellationRepository = classCancellationRepository;
        this.asyncProcessor = asyncProcessor;
    }

    @Transactional
    public ClassCancellation declareClassOff(String className, LocalDate cancellationDate, String reason, String teacherUsername) {
        if (classCancellationRepository.existsByClassNameAndCancellationDate(className, cancellationDate)) {
            throw new IllegalArgumentException("Class cancellation already declared for class " + className + " on " + cancellationDate);
        }

        // Friday IST Holiday Rule Notice
        if (cancellationDate.getDayOfWeek() == DayOfWeek.FRIDAY) {
            log.info("Class off declared for Friday IST holiday/schedule on date: {}", cancellationDate);
        }

        ClassCancellation cancellation = new ClassCancellation(className, cancellationDate, reason, teacherUsername);
        ClassCancellation saved = classCancellationRepository.save(cancellation);

        // Process asynchronous auto-attendance marking queue via Spring proxy
        asyncProcessor.processClassOffAttendanceAsync(className, cancellationDate, reason);

        return saved;
    }

    @Transactional(readOnly = true)
    public List<ClassCancellation> getClassCancellationsByDate(LocalDate date) {
        return classCancellationRepository.findByCancellationDate(date);
    }
}
