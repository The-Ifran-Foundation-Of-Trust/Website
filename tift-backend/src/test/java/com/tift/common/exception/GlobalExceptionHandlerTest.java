package com.tift.common.exception;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.*;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    @DisplayName("handleIllegalState - maps IllegalStateException to 400 BAD_REQUEST with message")
    void handleIllegalState_ReturnsBadRequest() {
        IllegalStateException ex = new IllegalStateException("Library is closed. Operating hours are 22:00 to 08:00");
        ResponseEntity<ErrorResponse> response = handler.handleIllegalState(ex);

        assertNotNull(response);
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("BAD_REQUEST", response.getBody().getErrorCode());
        assertEquals("Library is closed. Operating hours are 22:00 to 08:00", response.getBody().getMessage());
    }
}
