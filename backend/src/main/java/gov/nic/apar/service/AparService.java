package gov.nic.apar.service;

import gov.nic.apar.dto.AparResponseDto;
import gov.nic.apar.dto.AparSubmissionDto;
import gov.nic.apar.entity.AparReport;
import gov.nic.apar.entity.TargetAchievement;
import gov.nic.apar.repository.AparRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AparService {

    private final AparRepository aparRepository;

    @Transactional
    public AparResponseDto submit(AparSubmissionDto dto) {
        AparReport report = new AparReport();
        report.setOfficerName(dto.getOfficerName().trim());
        report.setDob(dto.getDob());
        report.setDepartment(dto.getDepartment().trim());
        report.setPresentPosting(dto.getPresentPosting().trim());
        report.setPayGrade(dto.getPayGrade().trim());
        report.setQualifications(
                dto.getQualifications() != null ? dto.getQualifications().trim() : null);

        for (AparSubmissionDto.TargetDto t : dto.getTargets()) {
            TargetAchievement target = new TargetAchievement();
            target.setTarget(t.getTarget().trim());
            target.setAchievement(t.getAchievement().trim());
            report.addTarget(target);
        }

        // Cascade saves the report and all its targets in one transaction.
        AparReport saved = aparRepository.save(report);

        return new AparResponseDto(
                saved.getSubmissionId(),
                saved.getOfficerName(),
                saved.getSubmittedAt(),
                "APAR submitted successfully. Keep your reference ID.");
    }
}
