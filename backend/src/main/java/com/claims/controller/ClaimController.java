package com.claims.controller;

import com.claims.dto.AgentRunResponse;
import com.claims.dto.ApprovalRequest;
import com.claims.dto.ClaimDTO;
import com.claims.dto.CreateClaimRequest;
import com.claims.service.ClaimService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/claims")
@RequiredArgsConstructor
public class ClaimController {

    private final ClaimService claimService;

    @GetMapping
    public ResponseEntity<java.util.List<ClaimDTO>> listClaims(
            @RequestParam(required = false) String status) {
        java.util.List<ClaimDTO> claims;
        if (status != null) {
            claims = claimService.listByStatus(status);
        } else {
            claims = claimService.listAll();
        }
        return ResponseEntity.ok(claims);
    }

    @PostMapping
    public ResponseEntity<ClaimDTO> createClaim(@Valid @RequestBody CreateClaimRequest request) {
        ClaimDTO dto = claimService.createClaim(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }

    @GetMapping("/{claimId}")
    public ResponseEntity<ClaimDTO> getClaim(@PathVariable UUID claimId) {
        return ResponseEntity.ok(claimService.getClaim(claimId));
    }

    @PostMapping("/{claimId}/agent-runs")
    public ResponseEntity<AgentRunResponse> triggerAgentRun(@PathVariable UUID claimId) {
        AgentRunResponse response = claimService.triggerAgentRun(claimId);
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(response);
    }

    @PostMapping("/approvals")
    public ResponseEntity<Void> recordApproval(@Valid @RequestBody ApprovalRequest request) {
        claimService.recordApproval(request);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }
}