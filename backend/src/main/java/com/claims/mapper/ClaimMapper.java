package com.claims.mapper;

import com.claims.dto.ClaimDTO;
import com.claims.dto.CreateClaimRequest;
import com.claims.entity.Claim;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface ClaimMapper {

    ClaimMapper INSTANCE = Mappers.getMapper(ClaimMapper.class);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    Claim toEntity(CreateClaimRequest request);

    ClaimDTO toDto(Claim claim);
}