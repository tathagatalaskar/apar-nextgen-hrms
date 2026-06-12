package gov.nic.apar.controller;

import gov.nic.apar.dto.AparResponseDto;
import gov.nic.apar.dto.AparSubmissionDto;
import gov.nic.apar.service.AparService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

// Full path is /api/v1/apar/submit because of the /api context-path in application.yml.
@RestController
@RequestMapping("/v1/apar")
@RequiredArgsConstructor
public class AparController {

    private final AparService aparService;

    // TODO: Integrate with government SSO portal once the auth team provides the keys.
    @PostMapping("/submit")
    public ResponseEntity<AparResponseDto> submit(@Valid @RequestBody AparSubmissionDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(aparService.submit(dto));
    }
}
