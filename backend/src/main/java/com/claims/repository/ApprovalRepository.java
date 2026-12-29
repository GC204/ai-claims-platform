package com.claims.repository;

import com.claims.entity.Approval;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ApprovalRepository extends JpaRepository<Approval, UUID> {

    List<Approval> findByClaimId(UUID claimId);

    boolean existsByClaimId(UUID claimId);
}