package com.claims.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClaimDTO {

    private UUID id;

    @NotBlank
    @Size(max = 50)
    private String claimNumber;

    @NotBlank
    @Size(max = 200)
    private String claimantName;

    @NotBlank
    @Size(max = 100)
    private String lossType;

    @NotNull
    private LocalDate lossDate;

    @NotNull
    @DecimalMin("0")
    @Digits(integer = 10, fraction = 2)
    private BigDecimal claimedAmount;

    @NotBlank
    @Size(max = 100)
    private String policyNumber;

    private String documentUrl;

    private String status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}