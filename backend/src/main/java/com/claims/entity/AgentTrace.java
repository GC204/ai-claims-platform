package com.claims.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcType;
import org.hibernate.type.JsonBinaryType;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "agent_traces")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AgentTrace {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "claim_id", nullable = false)
    private UUID claimId;

    @Column(name = "agent_name", nullable = false, length = 50)
    private String agentName;

    @Column(name = "input_payload", columnDefinition = "jsonb")
    @JdbcType(JsonBinaryType.class)
    private Map<String, Object> inputPayload;

    @Column(name = "output_payload", columnDefinition = "jsonb")
    @JdbcType(JsonBinaryType.class)
    private Map<String, Object> outputPayload;

    @Column(name = "duration_ms")
    private Integer durationMs;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}