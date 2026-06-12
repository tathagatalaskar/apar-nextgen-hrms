package gov.nic.apar.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "target_achievement")
@Getter
@Setter
public class TargetAchievement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "report_id", nullable = false)
    private AparReport report;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String target;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String achievement;
}
