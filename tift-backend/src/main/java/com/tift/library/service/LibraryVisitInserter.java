package com.tift.library.service;

import com.tift.library.entity.LibraryVisit;
import com.tift.library.repository.LibraryVisitRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Isolated service bean for library visit inserts.
 * Using a separate class (not self-invocation) ensures the REQUIRES_NEW
 * propagation is honoured by the Spring CGLIB proxy.
 */
@Service
public class LibraryVisitInserter {

    private final LibraryVisitRepository libraryVisitRepository;

    public LibraryVisitInserter(LibraryVisitRepository libraryVisitRepository) {
        this.libraryVisitRepository = libraryVisitRepository;
    }

    /**
     * Insert a library visit in its own independent transaction.
     * DataIntegrityViolationException propagates to the caller — Spring cleanly rolls back
     * only this inner transaction before rethrowing, keeping the outer transaction intact.
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void insert(LibraryVisit visit) {
        libraryVisitRepository.saveAndFlush(visit);
    }
}
