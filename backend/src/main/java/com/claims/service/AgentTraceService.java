package com.claims.service;

import com.claims.dto.AgentTraceDTO;
import com.claims.entity.AgentTrace;
import com.claims.repository.AgentTraceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AgentTraceService {

    private final AgentTraceRepository agentTraceRepository;

    public List<AgentTraceDTO> getTracesForClaim(UUID claimId) {
        List<AgentTrace> traces = agentTraceRepository.findByClaimIdOrderByCreatedAtAsc(claimId);
        return traces.stream().map(this::toDto).collect(Collectors.toList());
    }

    @Transactional
    public void saveTrace(UUID claimId, String agentName,
                          java.util.Map<String, Object> input,
                          java.util.Map<String, Object> output,
                          Integer durationMs) {
        AgentTrace trace = AgentTrace.builder()
                .claimId(claimId)
                .agentName(agentName)
                .inputPayload(input)
                .outputPayload(output)
                .durationMs(durationMs)
                .build();
        agentTraceRepository.save(trace);
        log.info("Saved trace for agent {} on claim {}", agentName, claimId);
    }

    private AgentTraceDTO toDto(AgentTrace trace) {
        return AgentTraceDTO.builder()
                .id(trace.getId())
                .claimId(trace.getClaimId())
                .agentName(trace.getAgentName())
                .inputPayload(trace.getInputPayload())
                .outputPayload(trace.getOutputPayload())
                .durationMs(trace.getDurationMs())
                .createdAt(trace.getCreatedAt())
                .build();
    }
}