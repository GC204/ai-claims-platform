package com.claims.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AgentTraceDTO {

    private UUID id;
    private UUID claimId;
    private String agentName;
    private Map<String, Object> inputPayload;
    private Map<String, Object> outputPayload;
    private Integer durationMs;
    private LocalDateTime createdAt;
}