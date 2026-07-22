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
                .requestMatchers("/api/v1/auth/login").permitAll()
                .requestMatchers("/api/v1/auth/register/teacher").permitAll()
                .requestMatchers("/api/v1/auth/register/library").permitAll()
                .requestMatchers("/api/v1/auth/register/student").permitAll()
                
                .requestMatchers("/api/v1/teacher/applications/**").hasRole("TEACHER")
                .requestMatchers("/api/v1/classes/*/students").hasRole("TEACHER")
                .requestMatchers("/api/v1/classes/*/attendance").hasRole("TEACHER")
                
                .requestMatchers("/api/v1/student/dashboard/stats").hasRole("STUDENT")
                .requestMatchers("/api/v1/student/profile").hasRole("STUDENT")
                .requestMatchers("/api/v1/student/change-password").hasRole("STUDENT")
                .requestMatchers("/api/v1/student/attendance/calendar").hasRole("STUDENT")
                
                .requestMatchers(HttpMethod.GET, "/api/v1/students").hasAnyRole("TEACHER", "ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/v1/students").hasRole("ADMIN")
                
                .requestMatchers("/api/v1/admin/verifications/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/v1/admin/announcements").hasRole("ADMIN")
                
                .requestMatchers("/api/v1/library/attendance/check").hasRole("LIBRARY_STUDENT")
                .requestMatchers("/api/v1/library/attendance/mark").hasRole("LIBRARY_STUDENT")
                .requestMatchers("/api/v1/library/stats").hasRole("LIBRARY_STUDENT")
                
                .requestMatchers(HttpMethod.GET, "/api/v1/announcements").authenticated()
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
