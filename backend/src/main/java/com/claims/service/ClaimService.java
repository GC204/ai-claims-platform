package com.claims.service;

import com.claims.dto.AgentRunRequest;
import com.claims.dto.AgentRunResponse;
import com.claims.dto.ApprovalRequest;
import com.claims.dto.ClaimDTO;
import com.claims.dto.CreateClaimRequest;
import com.claims.entity.Approval;
import com.claims.entity.Claim;
import com.claims.mapper.ClaimMapper;
import com.claims.repository.ApprovalRepository;
import com.claims.repository.ClaimRepository;
import com.claims.client.AiServiceClient;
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
@Transactional
public class ClaimService {

    private final ClaimRepository claimRepository;
    private final ClaimMapper claimMapper;
    private final AiServiceClient aiServiceClient;
    private final ApprovalRepository approvalRepository;
    private final AgentTraceService agentTraceService;

    public ClaimDTO createClaim(CreateClaimRequest request) {
        if (claimRepository.existsByClaimNumber(request.getClaimNumber())) {
            throw new IllegalArgumentException("Claim number already exists: " + request.getClaimNumber());
        }
        Claim claim = claimMapper.toEntity(request);
        claim.setStatus("INTAKE");
        Claim saved = claimRepository.save(claim);
        log.info("Created claim: {}", saved.getClaimNumber());
        return claimMapper.toDto(saved);
    }

    public ClaimDTO getClaim(UUID claimId) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new IllegalArgumentException("Claim not found: " + claimId));
        return claimMapper.toDto(claim);
    }

    public AgentRunResponse triggerAgentRun(UUID claimId) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new IllegalArgumentException("Claim not found: " + claimId));

        if (!"INTAKE".equals(claim.getStatus()) && !"PENDING_REVIEW".equals(claim.getStatus()) && !"PROCESSING".equals(claim.getStatus())) {
            throw new IllegalStateException("Claim is not in a state that allows agent run: " + claim.getStatus());
        }

        claim.setStatus("PROCESSING");
        claimRepository.save(claim);

        AgentRunRequest request = AgentRunRequest.builder()
                .claimId(claimId)
                .claimantName(claim.getClaimantName())
                .lossType(claim.getLossType())
                .lossDate(claim.getLossDate())
                .claimedAmount(claim.getClaimedAmount())
                .policyNumber(claim.getPolicyNumber())
                .documentUrl(claim.getDocumentUrl())
                .build();

        AgentRunResponse response = aiServiceClient.startAgentRun(request);
        log.info("Triggered agent run {} for claim {}", response.getRunId(), claimId);
        return response;
    }

    public List<ClaimDTO> listAll() {
        return claimRepository.findAll().stream()
                .map(claimMapper::toDto)
                .collect(Collectors.toList());
    }

    public List<ClaimDTO> listByStatus(String status) {
        return claimRepository.findByStatus(status).stream()
                .map(claimMapper::toDto)
                .collect(Collectors.toList());
    }

    public void completeAgentRun(UUID claimId, java.util.Map<String, Object> callback) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new IllegalArgumentException("Claim not found: " + claimId));
        claim.setStatus("PENDING_REVIEW");
        claimRepository.save(claim);

        // Save agent traces from callback (trace is nested inside result)
        @SuppressWarnings("unchecked")
        java.util.Map<String, Object> result =
                (java.util.Map<String, Object>) callback.getOrDefault("result", java.util.Map.of());
        @SuppressWarnings("unchecked")
        java.util.List<java.util.Map<String, Object>> trace =
                (java.util.List<java.util.Map<String, Object>>) result.getOrDefault("trace", java.util.List.of());
        for (java.util.Map<String, Object> entry : trace) {
            String agentName = String.valueOf(entry.getOrDefault("agent", "unknown"));
            java.util.Map<String, Object> input = (java.util.Map<String, Object>) entry.getOrDefault("input", java.util.Map.of());
            java.util.Map<String, Object> output = (java.util.Map<String, Object>) entry.getOrDefault("output", java.util.Map.of());
            Integer durationMs = entry.containsKey("duration_ms")
                    ? Integer.valueOf(entry.get("duration_ms").toString())
                    : null;
            agentTraceService.saveTrace(claimId, agentName, input, output, durationMs);
        }

        log.info("Agent run completed for claim {}, status set to PENDING_REVIEW", claimId);
    }

    public void recordApproval(ApprovalRequest request) {
        Claim claim = claimRepository.findById(request.getClaimId())
                .orElseThrow(() -> new IllegalArgumentException("Claim not found: " + request.getClaimId()));

        if (approvalRepository.existsByClaimId(request.getClaimId())) {
            throw new IllegalStateException("Approval already exists for claim: " + request.getClaimId());
        }

        Approval approval = Approval.builder()
                .claimId(request.getClaimId())
                .adjusterId(request.getAdjusterId())
                .decision(request.getDecision())
                .notes(request.getNotes())
                .build();
        approvalRepository.save(approval);

        claim.setStatus("APPROVED".equalsIgnoreCase(request.getDecision()) ? "APPROVED" : "REJECTED");
        claimRepository.save(claim);

        log.info("Recorded {} decision for claim {}", request.getDecision(), request.getClaimId());
    }
}