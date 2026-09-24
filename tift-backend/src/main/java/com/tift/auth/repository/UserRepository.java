package com.tift.auth.repository;

import com.tift.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Integer> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    java.util.List<User> findByRole(String role);
    long countByRole(String role);
    long countByRoleAndActiveTrue(String role);
    java.util.List<User> findByRoleAndActiveTrue(String role);
    boolean existsByRollNo(String rollNo);
    boolean existsByRollNoAndActiveTrue(String rollNo);
}
