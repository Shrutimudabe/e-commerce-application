
package com.ecommerceapp.store.services;

import com.ecommerceapp.store.dtos.OrderResponse;
import com.ecommerceapp.store.entities.Order;
import com.ecommerceapp.store.entities.OrderItem;
import com.ecommerceapp.store.entities.Payment;
import com.ecommerceapp.store.entities.PaymentStatus;
import com.ecommerceapp.store.repositories.PaymentRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderService orderService;
    private final ProductInteractionService productInteractionService;

    @Value("${razorpay.key.secret}")
    private String razorpaySecret;

    // 1. Create payment
    public Payment createPayment(Order order, String razorpayOrderId) {

        Payment payment = Payment.builder()
                .order(order)
                .razorpayOrderId(razorpayOrderId)
                .amount(order.getTotalAmount())
                .status(PaymentStatus.CREATED)
                .createdAt(LocalDateTime.now())
                .build();

        return paymentRepository.save(payment);
    }

    // 2. Verify payment, place order and record purchases
    @Transactional
    public OrderResponse verifyAndUpdate(Map<String, String> data) {

        String razorpayOrderId = data.get("razorpay_order_id");
        String razorpayPaymentId = data.get("razorpay_payment_id");
        String razorpaySignature = data.get("razorpay_signature");

        // Step 1: Validate input
        if (razorpayOrderId == null ||
                razorpayPaymentId == null ||
                razorpaySignature == null) {

            throw new RuntimeException("Invalid payment data");
        }

        // Step 2: Verify Razorpay signature
        String payload = razorpayOrderId + "|" + razorpayPaymentId;

        String generatedSignature =
                hmacSHA256(payload, razorpaySecret);

        if (!generatedSignature.equals(razorpaySignature)) {
            throw new RuntimeException("Payment verification failed");
        }

        // Step 3: Fetch payment
        Payment payment = paymentRepository
                .findByRazorpayOrderId(razorpayOrderId)
                .orElseThrow(() ->
                        new RuntimeException("Payment not found"));

        // Step 4: Prevent duplicate processing
        if (payment.getStatus() == PaymentStatus.SUCCESS) {
            throw new RuntimeException("Payment already processed");
        }

        Order order = payment.getOrder();

        // Step 5: Update payment status
        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setRazorpayPaymentId(razorpayPaymentId);

        paymentRepository.save(payment);

        // Step 6: Place order and clear cart
        OrderResponse orderResponse =
                orderService.placeOrder(order);

        // Step 7: Record PURCHASE interactions
        for (OrderItem item : order.getItems()) {

            productInteractionService.recordPurchase(
                    order.getUser().getId(),
                    item.getProduct().getId(),
                    item.getQuantity()
            );
        }

        return orderResponse;
    }

    // 3. Generate HMAC SHA256
    private String hmacSHA256(String data, String secret) {

        try {
            Mac mac = Mac.getInstance("HmacSHA256");

            SecretKeySpec secretKey = new SecretKeySpec(
                    secret.getBytes(StandardCharsets.UTF_8),
                    "HmacSHA256"
            );

            mac.init(secretKey);

            byte[] rawHmac = mac.doFinal(
                    data.getBytes(StandardCharsets.UTF_8)
            );

            StringBuilder hex = new StringBuilder(2 * rawHmac.length);

            for (byte b : rawHmac) {

                String hexChar =
                        Integer.toHexString(0xff & b);

                if (hexChar.length() == 1) {
                    hex.append('0');
                }

                hex.append(hexChar);
            }

            return hex.toString();

        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to generate HMAC", e
            );
        }
    }
}
