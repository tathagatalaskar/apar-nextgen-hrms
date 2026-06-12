package gov.nic.apar.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "apar_report")
@Getter
@Setter
public class AparReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Public reference shown to the officer. The internal id is never exposed.
    @Column(name = "submission_id", nullable = false, unique = true, updatable = false)
    private UUID submissionId;

    @Column(name = "officer_name", nullable = false, length = 100)
    private String officerName;

    @Column(nullable = false)
    private LocalDate dob;

    @Column(nullable = false, length = 150)
    private String department;

    @Column(name = "present_posting", nullable = false, length = 150)
    private String presentPosting;

    @Column(name = "pay_grade", nullable = false, length = 60)
    private String payGrade;

    @Column(columnDefinition = "TEXT")
    private String qualifications;

    @Column(name = "submitted_at", nullable = false, updatable = false)
    private LocalDateTime submittedAt;

    @OneToMany(mappedBy = "report", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<TargetAchievement> targets = new ArrayList<>();

    @PrePersist
    void onCreate() {
        this.submissionId = UUID.randomUUID();
        this.submittedAt = LocalDateTime.now();
    }

    // Keeps both sides of the relationship in sync so cascade persists correctly.
    public void addTarget(TargetAchievement t) {
        t.setReport(this);
        this.targets.add(t);
    }
}
