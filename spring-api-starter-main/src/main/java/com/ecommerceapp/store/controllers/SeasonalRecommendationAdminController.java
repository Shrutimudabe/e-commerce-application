
package com.ecommerceapp.store.controllers;

import com.ecommerceapp.store.dtos.SeasonalRecommendationAdminResponse;
import com.ecommerceapp.store.dtos.SeasonalRecommendationRequest;
import com.ecommerceapp.store.services.SeasonalRecommendationAdminService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/seasonal-recommendations")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class SeasonalRecommendationAdminController {

    private final SeasonalRecommendationAdminService adminService;

    // CREATE
    @PostMapping
    public ResponseEntity<SeasonalRecommendationAdminResponse> create(
            @Valid @RequestBody SeasonalRecommendationRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.create(request));
    }

    // GET ALL
    @GetMapping
    public ResponseEntity<List<SeasonalRecommendationAdminResponse>> getAll() {

        return ResponseEntity.ok(adminService.getAll());
    }

    // GET BY ID
    @GetMapping("/{id}")
    public ResponseEntity<SeasonalRecommendationAdminResponse> getById(
            @PathVariable Long id) {

        return ResponseEntity.ok(adminService.getById(id));
    }

    // UPDATE
    @PutMapping("/{id}")
    public ResponseEntity<SeasonalRecommendationAdminResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody SeasonalRecommendationRequest request) {

        return ResponseEntity.ok(adminService.update(id, request));
    }

    // DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {

        adminService.delete(id);

        return ResponseEntity.noContent().build();
    }
}
