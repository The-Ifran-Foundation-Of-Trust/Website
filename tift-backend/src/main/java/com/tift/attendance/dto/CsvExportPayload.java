package com.tift.attendance.dto;

import java.util.Arrays;

public class CsvExportPayload {
    private final String filename;
    private final byte[] content;

    public CsvExportPayload(String filename, byte[] content) {
        this.filename = filename;
        this.content = content != null ? Arrays.copyOf(content, content.length) : new byte[0];
    }

    public String getFilename() {
        return filename;
    }

    public byte[] getContent() {
        return Arrays.copyOf(content, content.length);
    }
}
