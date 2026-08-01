package com.tift;

import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import com.tift.auth.entity.User;
import com.tift.auth.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
@org.springframework.scheduling.annotation.EnableScheduling
@org.springframework.scheduling.annotation.EnableAsync
public class TiftPortalApplication {

    @jakarta.annotation.PostConstruct
    public void init() {
        java.util.TimeZone.setDefault(java.util.TimeZone.getTimeZone("Asia/Kolkata"));
    }

    public static void main(String[] args) {
        SpringApplication.run(TiftPortalApplication.class, args);
    }

    @Bean
    @Profile("!test")
    public CommandLineRunner initData(UserRepository userRepository, StudentRepository studentRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.findByUsername("admin").isEmpty()) {
                userRepository.save(new User("admin", passwordEncoder.encode("adminpassword"), "ADMIN"));
            }
            if (userRepository.findByUsername("teacher1").isEmpty()) {
                userRepository.save(new User("teacher1", passwordEncoder.encode("teacherpassword"), "TEACHER"));
            }
            if (userRepository.findByUsername("student1").isEmpty()) {
                userRepository.save(new User("student1", passwordEncoder.encode("studentpassword"), "STUDENT"));
                if (studentRepository.findByUsername("student1").isEmpty()) {
                    StudentEntity s = new StudentEntity();
                    s.setRollNo("01");
                    s.setName("Rohan Sharma");
                    s.setUsername("student1");
                    s.setEmail("student1@tift.edu");
                    s.setClassName("Class IX");
                    studentRepository.save(s);
                }
            }
            if (userRepository.findByUsername("library1").isEmpty()) {
                userRepository.save(new User("library1", passwordEncoder.encode("librarypassword"), "LIBRARY_STUDENT"));
                if (studentRepository.findByUsername("library1").isEmpty()) {
                    StudentEntity s2 = new StudentEntity();
                    s2.setRollNo("LIB01");
                    s2.setName("Library Member");
                    s2.setUsername("library1");
                    s2.setEmail("library1@tift.edu");
                    s2.setClassName("Library");
                    studentRepository.save(s2);
                }
            }
        };
    }
}
