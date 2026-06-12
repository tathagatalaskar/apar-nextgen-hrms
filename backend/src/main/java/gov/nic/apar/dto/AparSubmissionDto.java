package gov.nic.apar.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;

// Catches the React payload. Entities are never bound directly to the request body.
@Getter
@Setter
public class AparSubmissionDto {

    @NotBlank(message = "Officer name is required")
    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    private String officerName;

    @NotNull(message = "Date of birth is required")
    @Past(message = "Date of birth must be in the past")
    private LocalDate dob;

    @NotBlank(message = "Department is required")
    @Size(max = 150)
    private String department;

    @NotBlank(message = "Present posting is required")
    @Size(max = 150)
    private String presentPosting;

    @NotBlank(message = "Pay grade is required")
    @Size(max = 60)
    private String payGrade;

    @Size(max = 2000, message = "Qualifications cannot exceed 2000 characters")
    private String qualifications;

    @NotNull
    @Size(min = 1, max = 20, message = "Provide between 1 and 20 target rows")
    @Valid
    private List<TargetDto> targets;

    @Getter
    @Setter
    public static class TargetDto {
        @NotBlank(message = "Target is required")
        @Size(max = 1000)
        private String target;

        @NotBlank(message = "Achievement is required")
        @Size(max = 1000)
        private String achievement;
    }
}
