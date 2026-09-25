package com.tift.common.config;

import com.tift.common.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final CorsConfigurationSource corsConfigurationSource;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter,
                          CorsConfigurationSource corsConfigurationSource) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.corsConfigurationSource = corsConfigurationSource;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource))
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Public auth endpoints
                .requestMatchers("/api/v1/auth/login").permitAll()
                .requestMatchers("/api/v1/auth/register/teacher").permitAll()
                .requestMatchers("/api/v1/auth/register/library").permitAll()
                .requestMatchers("/api/v1/auth/register/student").permitAll()
                .requestMatchers("/api/v1/auth/request-otp").permitAll()
                .requestMatchers("/api/v1/auth/verify-otp").permitAll()
                .requestMatchers("/api/v1/auth/forgot-password").permitAll()
                .requestMatchers("/api/v1/auth/reset-password").permitAll()
                .requestMatchers("/api/v1/auth/password/change").authenticated()
                .requestMatchers("/api/v1/auth/profile").authenticated()

                // Teacher routes: base URL + wildcard both required to avoid trailing-slash bypass
                .requestMatchers("/api/v1/teacher/profile").hasRole("TEACHER")
                .requestMatchers("/api/v1/teacher/verifications", "/api/v1/teacher/verifications/**").hasRole("TEACHER")
                .requestMatchers("/api/v1/teacher/applications", "/api/v1/teacher/applications/**").hasRole("TEACHER")
                .requestMatchers("/api/v1/teacher/class-off", "/api/v1/teacher/class-off/**").hasRole("TEACHER")
                .requestMatchers("/api/v1/classes/*/students").hasRole("TEACHER")
                .requestMatchers("/api/v1/classes/*/attendance").hasRole("TEACHER")
                .requestMatchers("/api/v1/teacher/dashboard/**").hasRole("TEACHER")
                .requestMatchers(HttpMethod.GET, "/api/v1/students/*/analytics").hasAnyRole("TEACHER", "ADMIN")
                .requestMatchers("/api/v1/attendance/export/class").hasAnyRole("TEACHER", "ADMIN")
                .requestMatchers("/api/v1/attendance/export/student").hasAnyRole("STUDENT", "ADMIN")

                // Student dashboard routes
                .requestMatchers("/api/v1/student/dashboard/stats").hasRole("STUDENT")
                .requestMatchers("/api/v1/student/profile").hasAnyRole("STUDENT", "LIBRARY_STUDENT")
                .requestMatchers("/api/v1/student/attendance/calendar").hasRole("STUDENT")

                // Shared student directory (TEACHER and ADMIN)
                .requestMatchers(HttpMethod.GET, "/api/v1/students").hasAnyRole("TEACHER", "ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/v1/students").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/v1/students/*").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/v1/students/*").hasRole("ADMIN")

                // Admin verification: base URL + wildcard
                .requestMatchers("/api/v1/admin/verifications", "/api/v1/admin/verifications/**").hasRole("ADMIN")
                .requestMatchers("/api/v1/admin/teachers", "/api/v1/admin/teachers/**").hasRole("ADMIN")
                .requestMatchers("/api/v1/admin/dashboard/**").hasRole("ADMIN")
                .requestMatchers("/api/v1/academic/library-students", "/api/v1/academic/library-students/**").hasAnyRole("ADMIN", "LIBRARY_STAFF")
                .requestMatchers(HttpMethod.POST, "/api/v1/admin/announcements").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/v1/admin/announcements/*").hasRole("ADMIN")

                // Library staff and student routes
                .requestMatchers("/api/v1/library/attendance/check").hasAnyRole("LIBRARY_STAFF", "LIBRARY_STUDENT")
                .requestMatchers("/api/v1/library/attendance/mark").hasAnyRole("LIBRARY_STAFF", "LIBRARY_STUDENT")
                .requestMatchers("/api/v1/library/session/**").hasAnyRole("LIBRARY_STAFF", "LIBRARY_STUDENT")
                .requestMatchers(HttpMethod.GET, "/api/v1/library/operating-hours").authenticated()
                .requestMatchers("/api/v1/library/admin/**").hasRole("ADMIN")
                .requestMatchers("/api/v1/library/stats").hasAnyRole("LIBRARY_STAFF", "LIBRARY_STUDENT")
                .requestMatchers(HttpMethod.GET, "/api/v1/library/leaderboard", "/api/v1/library/students", "/api/v1/library/students/**").hasAnyRole("LIBRARY_STAFF", "LIBRARY_STUDENT", "ADMIN")

                // Announcements: readable by all authenticated users
                .requestMatchers(HttpMethod.GET, "/api/v1/announcements").authenticated()

                // Actuator health check
                .requestMatchers("/actuator/health").permitAll()
                .anyRequest().authenticated()
            );

        http.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
