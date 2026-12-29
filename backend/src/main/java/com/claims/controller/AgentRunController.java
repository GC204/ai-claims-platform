package com.claims.controller;

import com.claims.client.AiServiceClient;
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
    private final AiServiceClient aiServiceClient;

    @PostMapping
    public ResponseEntity<AgentRunResponse> startAgentRun(@RequestBody AgentRunRequest request) {
        AgentRunResponse response = claimService.triggerAgentRun(request.getClaimId());
        return ResponseEntity.accepted().body(response);
    }

    @GetMapping("/{runId}/status")
    public ResponseEntity<Map<String, Object>> getStatus(@PathVariable UUID runId) {
        Map<String, Object> status = aiServiceClient.getAgentRunStatus(runId);
        return ResponseEntity.ok(status);
    }

    @GetMapping("/{runId}/result")
    public ResponseEntity<Map<String, Object>> getResult(@PathVariable UUID runId) {
        Map<String, Object> result = aiServiceClient.getAgentRunResult(runId);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/{runId}/callback")
    public ResponseEntity<Void> agentRunCallback(@PathVariable UUID runId,
                                                 @RequestBody Map<String, Object> callback) {
        Object claimIdObj = callback.get("claimId");
        if (claimIdObj == null) {
            return ResponseEntity.badRequest().build();
        }
        UUID claimId = UUID.fromString(claimIdObj.toString());
        claimService.completeAgentRun(claimId, callback);
        return ResponseEntity.ok().build();
    }
}