package com.claims.service;

import com.claims.client.AiServiceClient;
import com.claims.dto.CreateClaimRequest;
import com.claims.entity.Claim;
import com.claims.repository.ApprovalRepository;
import com.claims.repository.ClaimRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ClaimServiceTest {

    @Mock
    private ClaimRepository claimRepository;

    @Mock
    private AiServiceClient aiServiceClient;

    @Mock
    private ApprovalRepository approvalRepository;

    @InjectMocks
    private ClaimService claimService;

    @Test
    void createClaim_shouldSaveAndReturnDto() {
        CreateClaimRequest request = CreateClaimRequest.builder()
                .claimNumber("CLM-001")
                .claimantName("Alice")
                .lossType("auto_collision")
                .lossDate(LocalDate.of(2024, 1, 15))
                .claimedAmount(new BigDecimal("5000.00"))
                .policyNumber("POL-100")
                .build();

        Claim saved = Claim.builder()
                .id(UUID.randomUUID())
                .claimNumber("CLM-001")
                .claimantName("Alice")
                .lossType("auto_collision")
                .lossDate(LocalDate.of(2024, 1, 15))
                .claimedAmount(new BigDecimal("5000.00"))
                .policyNumber("POL-100")
                .status("INTAKE")
                .build();

        when(claimRepository.existsByClaimNumber("CLM-001")).thenReturn(false);
        when(claimRepository.save(any(Claim.class))).thenReturn(saved);

        var result = claimService.createClaim(request);

        assertThat(result.getClaimNumber()).isEqualTo("CLM-001");
        assertThat(result.getStatus()).isEqualTo("INTAKE");
        verify(claimRepository, times(1)).save(any(Claim.class));
    }

    @Test
    void createClaim_duplicateNumber_shouldThrow() {
        CreateClaimRequest request = CreateClaimRequest.builder()
                .claimNumber("CLM-001")
                .claimantName("Alice")
                .lossType("auto_collision")
                .lossDate(LocalDate.of(2024, 1, 15))
                .claimedAmount(new BigDecimal("5000.00"))
                .policyNumber("POL-100")
                .build();

        when(claimRepository.existsByClaimNumber("CLM-001")).thenReturn(true);

        assertThatThrownBy(() -> claimService.createClaim(request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("already exists");

        verify(claimRepository, never()).save(any(Claim.class));
    }
}