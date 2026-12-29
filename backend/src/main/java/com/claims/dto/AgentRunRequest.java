package com.claims.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AgentRunRequest {

    @NotNull
    private UUID claimId;

    private String claimantName;
    private String lossType;
    private LocalDate lossDate;
    private BigDecimal claimedAmount;
    private String policyNumber;
    private String documentUrl;
}