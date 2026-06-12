package gov.nic.apar.repository;

import gov.nic.apar.entity.TargetAchievement;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TargetRepository extends JpaRepository<TargetAchievement, Long> {
}
