package gov.nic.apar.repository;

import gov.nic.apar.entity.AparReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface AparRepository extends JpaRepository<AparReport, Long> {
    Optional<AparReport> findBySubmissionId(UUID submissionId);
}
