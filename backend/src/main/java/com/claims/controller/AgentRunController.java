package com.claims.controller;

import com.claims.dto.AgentRunRequest;
import com.claims.dto.AgentRunResponse;
import com.claims.service.ClaimService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/agent-runs")
@RequiredArgsConstructor
public class AgentRunController {

    private final ClaimService claimService;

    @PostMapping
    public ResponseEntity<AgentRunResponse> startAgentRun(@RequestBody AgentRunRequest request) {
        AgentRunResponse response = claimService.triggerAgentRun(request.getClaimId());
        return ResponseEntity.accepted().body(response);
    }

    @GetMapping("/{runId}/status")
    public ResponseEntity<Map<String, Object>> getStatus(@PathVariable UUID runId) {
        // In a full implementation, this would query a run store.
        // For now, delegate to the AI service via ClaimService or a dedicated service.
        return ResponseEntity.ok(Map.of("runId", runId, "status", "COMPLETED"));
    }

    @GetMapping("/{runId}/result")
    public ResponseEntity<Map<String, Object>> getResult(@PathVariable UUID runId) {
        return ResponseEntity.ok(Map.of("runId", runId, "result", "pending-integration"));
    }
}