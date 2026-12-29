package com.claims.controller;

import com.claims.dto.ApprovalRequest;
import com.claims.service.ClaimService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/approvals")
@RequiredArgsConstructor
public class ApprovalController {

    private final ClaimService claimService;

    @PostMapping
    public ResponseEntity<Void> recordApproval(@Valid @RequestBody ApprovalRequest request) {
        claimService.recordApproval(request);
        return ResponseEntity.status(org.springframework.http.HttpStatus.CREATED).build();
    }
}