package app.exception;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.dao.CannotAcquireLockException;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.dao.OptimisticLockingFailureException;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;

import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    // =====================================================
    // CUSTOM EXCEPTION CLASSES
    // =====================================================

    public static class ResourceNotFoundException extends RuntimeException {

        public ResourceNotFoundException(String message) {
            super(message);
        }
    }

    public static class UserIdNotFoundException extends RuntimeException {

        public UserIdNotFoundException(String message) {
            super(message);
        }
    }

    public static class BadRequestException extends RuntimeException {

        public BadRequestException(String message) {
            super(message);
        }
    }

    public static class InvalidUserActionException extends RuntimeException {

        public InvalidUserActionException(String message) {
            super(message);
        }
    }

    public static class DuplicateResourceException extends RuntimeException {

        public DuplicateResourceException(String message) {
            super(message);
        }
    }

    public static class InvalidCouponException extends RuntimeException {

        public InvalidCouponException(String message) {
            super(message);
        }
    }

    public static class CouponExpiredException extends RuntimeException {

        public CouponExpiredException(String message) {
            super(message);
        }
    }

    public static class CouponInactiveException extends RuntimeException {

        public CouponInactiveException(String message) {
            super(message);
        }
    }

    public static class CouponNotStartedException extends RuntimeException {

        public CouponNotStartedException(String message) {
            super(message);
        }
    }

    public static class UsageLimitExceededException extends RuntimeException {

        public UsageLimitExceededException(String message) {
            super(message);
        }
    }

    public static class InvalidDiscountException extends RuntimeException {

        public InvalidDiscountException(String message) {
            super(message);
        }
    }

    public static class InvalidValidityException extends RuntimeException {

        public InvalidValidityException(String message) {
            super(message);
        }
    }

    public static class MinimumOrderValueException extends RuntimeException {

        public MinimumOrderValueException(String message) {
            super(message);
        }
    }

    public static class CouponNotApplicableException extends RuntimeException {

        public CouponNotApplicableException(String message) {
            super(message);
        }
    }

    public static class RedemptionException extends RuntimeException {

        public RedemptionException(String message) {
            super(message);
        }
    }

    public static class InvalidStatusException extends RuntimeException {

        public InvalidStatusException(String message) {
            super(message);
        }
    }

    public static class UnauthorizedException extends RuntimeException {

        public UnauthorizedException(String message) {
            super(message);
        }
    }

    public static class ForbiddenException extends RuntimeException {

        public ForbiddenException(String message) {
            super(message);
        }
    }

    // =====================================================
    // 400 - BAD REQUEST
    // =====================================================

    @ExceptionHandler({
        IllegalArgumentException.class,
        BadRequestException.class,
        InvalidUserActionException.class,
        InvalidCouponException.class,
        InvalidDiscountException.class,
        InvalidValidityException.class
    })
    public ResponseEntity<Map<String, Object>> handleBadRequest(
            RuntimeException ex,
            HttpServletRequest request) {

        log.warn("Invalid request: {}", ex.getMessage());

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                ex.getMessage(),
                request
        );
    }

    // =====================================================
    // 401 - UNAUTHORIZED
    // =====================================================

    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<Map<String, Object>> handleUnauthorized(
            UnauthorizedException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.UNAUTHORIZED,
                ex.getMessage(),
                request
        );
    }

    // =====================================================
    // 403 - FORBIDDEN
    // =====================================================

    @ExceptionHandler(ForbiddenException.class)
    public ResponseEntity<Map<String, Object>> handleForbidden(
            ForbiddenException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.FORBIDDEN,
                ex.getMessage(),
                request
        );
    }

    // =====================================================
    // 404 - RESOURCE NOT FOUND
    // =====================================================

    @ExceptionHandler({
        ResourceNotFoundException.class,
        UserIdNotFoundException.class
    })
    public ResponseEntity<Map<String, Object>> handleNotFound(
            RuntimeException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.NOT_FOUND,
                ex.getMessage(),
                request
        );
    }

    // =====================================================
    // 409 - CONFLICT
    // =====================================================

    @ExceptionHandler({
        DuplicateResourceException.class,
        UsageLimitExceededException.class,
        RedemptionException.class,
        InvalidStatusException.class
    })
    public ResponseEntity<Map<String, Object>> handleConflict(
            RuntimeException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.CONFLICT,
                ex.getMessage(),
                request
        );
    }

    // =====================================================
    // 422 - UNPROCESSABLE CONTENT
    // =====================================================

    @ExceptionHandler({
        CouponExpiredException.class,
        CouponInactiveException.class,
        CouponNotStartedException.class,
        MinimumOrderValueException.class,
        CouponNotApplicableException.class
    })
    public ResponseEntity<Map<String, Object>> handleCouponValidation(
            RuntimeException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.UNPROCESSABLE_ENTITY,
                ex.getMessage(),
                request
        );
    }

    // =====================================================
    // DTO VALIDATION EXCEPTION
    // =====================================================

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(
            MethodArgumentNotValidException ex,
            HttpServletRequest request) {

        Map<String, String> errors = new LinkedHashMap<>();

        ex.getBindingResult().getFieldErrors().forEach(error -> {

            errors.merge(
                    error.getField(),
                    error.getDefaultMessage() == null
                            ? "Invalid value"
                            : error.getDefaultMessage(),
                    (first, second) -> first + ", " + second
            );
        });

        ex.getBindingResult().getGlobalErrors().forEach(error -> {

            errors.merge(
                    error.getObjectName(),
                    error.getDefaultMessage() == null
                            ? "Invalid request"
                            : error.getDefaultMessage(),
                    (first, second) -> first + ", " + second
            );
        });

        Map<String, Object> response = createResponse(
                HttpStatus.BAD_REQUEST,
                "Validation failed",
                request
        );

        response.put("errors", errors);

        return ResponseEntity
                .badRequest()
                .body(response);
    }

    // =====================================================
    // CONSTRAINT VALIDATION EXCEPTION
    // =====================================================

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<Map<String, Object>> handleConstraintViolation(
            ConstraintViolationException ex,
            HttpServletRequest request) {

        Map<String, String> errors = new LinkedHashMap<>();

        ex.getConstraintViolations().forEach(error -> {

            errors.merge(
                    error.getPropertyPath().toString(),
                    error.getMessage(),
                    (first, second) -> first + ", " + second
            );
        });

        Map<String, Object> response = createResponse(
                HttpStatus.BAD_REQUEST,
                "Request validation failed",
                request
        );

        response.put("errors", errors);

        return ResponseEntity
                .badRequest()
                .body(response);
    }

    // =====================================================
    // DATABASE EXCEPTIONS
    // =====================================================

    @ExceptionHandler(DuplicateKeyException.class)
    public ResponseEntity<Map<String, Object>> handleDuplicateKey(
            DuplicateKeyException ex,
            HttpServletRequest request) {

        log.warn("Duplicate database record: {}",
                request.getRequestURI());

        return buildResponse(
                HttpStatus.CONFLICT,
                "Record already exists",
                request
        );
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> handleDataIntegrity(
            DataIntegrityViolationException ex,
            HttpServletRequest request) {

        log.error("Database integrity violation", ex);

        return buildResponse(
                HttpStatus.CONFLICT,
                "Operation violates database constraints",
                request
        );
    }

    @ExceptionHandler(EmptyResultDataAccessException.class)
    public ResponseEntity<Map<String, Object>> handleEmptyResult(
            EmptyResultDataAccessException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.NOT_FOUND,
                "Requested record not found",
                request
        );
    }

    @ExceptionHandler(OptimisticLockingFailureException.class)
    public ResponseEntity<Map<String, Object>> handleOptimisticLock(
            OptimisticLockingFailureException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.CONFLICT,
                "Record has been modified. Refresh and try again.",
                request
        );
    }

    @ExceptionHandler(CannotAcquireLockException.class)
    public ResponseEntity<Map<String, Object>> handleDatabaseLock(
            CannotAcquireLockException ex,
            HttpServletRequest request) {

        log.warn("Database lock acquisition failed", ex);

        return buildResponse(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Operation is temporarily busy. Please try again.",
                request
        );
    }

    @ExceptionHandler(DataAccessException.class)
    public ResponseEntity<Map<String, Object>> handleDatabaseException(
            DataAccessException ex,
            HttpServletRequest request) {

        log.error("Database operation failed", ex);

        return buildResponse(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Database operation failed",
                request
        );
    }

    // =====================================================
    // INVALID JSON REQUEST
    // =====================================================

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleInvalidJson(
            HttpMessageNotReadableException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "Invalid JSON request, field format or enum value",
                request
        );
    }

    // =====================================================
    // INVALID PARAMETER TYPE
    // =====================================================

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, Object>> handleTypeMismatch(
            MethodArgumentTypeMismatchException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "Invalid value for parameter: " + ex.getName(),
                request
        );
    }

    // =====================================================
    // MISSING REQUEST PARAMETER
    // =====================================================

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<Map<String, Object>> handleMissingParameter(
            MissingServletRequestParameterException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "Required parameter is missing: " + ex.getParameterName(),
                request
        );
    }

    // =====================================================
    // 405 - METHOD NOT ALLOWED
    // =====================================================

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<Map<String, Object>> handleMethodNotSupported(
            HttpRequestMethodNotSupportedException ex,
            HttpServletRequest request) {

        return ResponseEntity
                .status(HttpStatus.METHOD_NOT_ALLOWED)
                .headers(ex.getHeaders())
                .body(createResponse(
                        HttpStatus.METHOD_NOT_ALLOWED,
                        "HTTP method is not supported",
                        request
                ));
    }

    // =====================================================
    // 415 - UNSUPPORTED MEDIA TYPE
    // =====================================================

    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    public ResponseEntity<Map<String, Object>> handleMediaType(
            HttpMediaTypeNotSupportedException ex,
            HttpServletRequest request) {

        return ResponseEntity
                .status(HttpStatus.UNSUPPORTED_MEDIA_TYPE)
                .headers(ex.getHeaders())
                .body(createResponse(
                        HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                        "Unsupported request content type",
                        request
                ));
    }

    // =====================================================
    // API ENDPOINT NOT FOUND
    // =====================================================

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<Map<String, Object>> handleEndpointNotFound(
            NoResourceFoundException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.NOT_FOUND,
                "Requested API endpoint not found",
                request
        );
    }

    // =====================================================
    // 500 - GENERAL EXCEPTION
    // =====================================================

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneralException(
            Exception ex,
            HttpServletRequest request) {

        log.error("Unexpected server error occurred", ex);

        return buildResponse(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Something went wrong. Please try again later.",
                request
        );
    }

    // =====================================================
    // COMMON RESPONSE BUILDER
    // =====================================================

    private ResponseEntity<Map<String, Object>> buildResponse(
            HttpStatus status,
            String message,
            HttpServletRequest request) {

        return ResponseEntity
                .status(status)
                .body(createResponse(status, message, request));
    }

    // =====================================================
    // COMMON ERROR RESPONSE STRUCTURE
    // =====================================================

    private Map<String, Object> createResponse(
            HttpStatus status,
            String message,
            HttpServletRequest request) {

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("success", false);
        response.put("status", status.value());
        response.put("error", status.getReasonPhrase());
        response.put("message", message);
        response.put("path", request.getRequestURI());
        response.put("timestamp", LocalDateTime.now().toString());

        return response;
    }
	
		@ExceptionHandler(PaymentNotPendingException.class)
	public ResponseEntity<String> handlePaymentNotPending(
	        PaymentNotPendingException ex) {
	    return ResponseEntity.status(HttpStatus.CONFLICT).body(ex.getMessage());
	}

	@ExceptionHandler(BookingNotFoundException.class)
	public ResponseEntity<String> handleBookingNotFound(
	        BookingNotFoundException ex) {
	    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ex.getMessage());
	}

	@ExceptionHandler(PaymentNotFoundException.class)
	public ResponseEntity<String> handlePaymentNotFound(
	        PaymentNotFoundException ex) {
	    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ex.getMessage());
	}

	@ExceptionHandler(PaymentOwnershipException.class)
	public ResponseEntity<String> handlePaymentOwnership(
	        PaymentOwnershipException ex) {
	    return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ex.getMessage());
	}

	@ExceptionHandler(PaymentVerificationException.class)
	public ResponseEntity<String> handlePaymentVerification(
	        PaymentVerificationException ex) {
	    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
	}

	@ExceptionHandler(PaymentProcessingException.class)
	public ResponseEntity<String> handlePaymentProcessing(
	        PaymentProcessingException ex) {
	    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(ex.getMessage());
	}
	
	
	@ExceptionHandler(CancellationAlreadyExistsException.class)
	public ResponseEntity<String> cancellationAlreadyExistsException(
	        CancellationAlreadyExistsException ex) {
	    return ResponseEntity.status(HttpStatus.CONFLICT).body(ex.getMessage());
	}
	
	@ExceptionHandler(AccessDeniedException.class)
	public ResponseEntity<String> AccessDeniedException(
			AccessDeniedException ex) {
	    return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ex.getMessage());
	}
	
	@ExceptionHandler(BookingCancellationNotAllowedException.class)
	public ResponseEntity<String> bookingCancellationNotAllowedException(
			BookingCancellationNotAllowedException ex) {
	    return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ex.getMessage());
	}
	
	@ExceptionHandler(InvalidBookingStatusException.class)
	public ResponseEntity<String> invalidBookingStatusException(
			InvalidBookingStatusException ex) {
	    return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ex.getMessage());
	}
	
	@ExceptionHandler(SuccessfulPaymentNotFoundException.class)
	public ResponseEntity<String> handleSuccessfulPaymentNotFound(
	        SuccessfulPaymentNotFoundException ex) {

	    return ResponseEntity
	            .status(HttpStatus.NOT_FOUND)
	            .body(ex.getMessage());
	}


	@ExceptionHandler(RazorpayRefundException.class)
	public ResponseEntity<String> handleRazorpayRefundException(
	        RazorpayRefundException ex) {

	    return ResponseEntity
	            .status(HttpStatus.BAD_GATEWAY)
	            .body(ex.getMessage());
	}


	@ExceptionHandler(RefundNotAllowedException.class)
	public ResponseEntity<String> handleRefundNotAllowed(
	        RefundNotAllowedException ex) {

	    return ResponseEntity
	            .status(HttpStatus.CONFLICT)
	            .body(ex.getMessage());
	}
	

}