package gov.nic.apar.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class AparResponseDto {
    private UUID submissionId;
    private String officerName;
    private LocalDateTime submittedAt;
    private String message;
}
