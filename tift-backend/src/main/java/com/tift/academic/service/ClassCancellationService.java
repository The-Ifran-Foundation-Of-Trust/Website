package com.tift.academic.service;

import com.tift.academic.entity.ClassCancellation;
import com.tift.academic.repository.ClassCancellationRepository;
import com.tift.academic.repository.StudentRepository;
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
    private final StudentRepository studentRepository;
    private final com.tift.auth.service.MassEmailSlowQueueService massEmailSlowQueueService;

    public ClassCancellationService(ClassCancellationRepository classCancellationRepository,
                                    ClassOffAttendanceAsyncProcessor asyncProcessor,
                                    StudentRepository studentRepository,
                                    @org.springframework.beans.factory.annotation.Autowired(required = false) com.tift.auth.service.MassEmailSlowQueueService massEmailSlowQueueService) {
        this.classCancellationRepository = classCancellationRepository;
        this.asyncProcessor = asyncProcessor;
        this.studentRepository = studentRepository;
        this.massEmailSlowQueueService = massEmailSlowQueueService;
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

        // Process asynchronous slow mass email queue for enrolled students
        if (massEmailSlowQueueService != null) {
            massEmailSlowQueueService.sendClassOffNotificationAsync(className, cancellationDate, reason);
        }

        return saved;
    }

    @Transactional(readOnly = true)
    public List<ClassCancellation> getClassCancellationsByDate(LocalDate date) {
        return classCancellationRepository.findByCancellationDate(date);
    }

    @Transactional(readOnly = true)
    public List<ClassCancellation> getClassCancellationsForStudent(String username) {
        if (username == null || username.isBlank()) return List.of();
        return studentRepository.findByUsername(username)
                .map(s -> classCancellationRepository.findByClassNameOrderByCancellationDateDesc(s.getClassName()))
                .orElse(List.of());
    }
}
