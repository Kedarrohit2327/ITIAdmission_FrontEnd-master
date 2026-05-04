import { useState, useCallback } from "react";
import { razorpayServices } from "../../services/payment/razorpayService";

// Loads the Razorpay checkout.js SDK once — skips if already loaded
const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

// =============================================================================
// useRazorpay()
//
// Handles the complete Razorpay payment lifecycle:
//   1. Load SDK
//   2. Create order on backend
//   3. Open Razorpay checkout modal
//   4. Verify signature on backend
//   5. Return result
//
// Returns:
//   initiatePayment  fn      — trigger payment
//   isCreatingOrder  bool    — step 2 in progress
//   isVerifying      bool    — step 4 in progress
//   isProcessing     bool    — any step in progress (isCreatingOrder || isVerifying)
//   error            string  — last error message (empty on success or dismiss)
//   setError         fn      — clear error manually
// =============================================================================
const useRazorpay = () => {
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState("");

  const initiatePayment = useCallback(
    async ({
      payeeId,
      payeeApplicationId,
      phaseId,
      paymentProviderId,
      userLoginId,
      onSuccess, // (data) => void — called on full success
      onFailure, // ({ error, code }) => void
      onDismiss, // () => void — user closed modal
    }) => {
      setError("");
      setIsCreatingOrder(true);

      try {
        // Step 1: Load Razorpay SDK
        const sdkLoaded = await loadRazorpayScript();
        if (!sdkLoaded) {
          throw Object.assign(
            new Error(
              "Razorpay SDK failed to load. Please check your internet connection.",
            ),
            { code: "SDK_LOAD_FAILED" },
          );
        }

        // Step 2: Create order on backend
        const order = await razorpayServices.createRazorpayOrderApi({
          payeeId,
          payeeApplicationId,
          phaseId,
          paymentProviderId,
          userLoginId,
        });

        if (!order.Success) {
          throw Object.assign(
            new Error(order.errorMessage ?? "Failed to create payment order."),
            { code: "ORDER_CREATE_FAILED" },
          );
        }

        setIsCreatingOrder(false);

        // Step 3: Open Razorpay checkout modal
        const paymentResult = await new Promise((resolve, reject) => {
          const options = {
            key: order.KeyId,
            amount: order.Amount,
            currency: order.Currency,
            name: import.meta.env.VITE_PROJECT_NAME,
            description: order.Purpose,
            order_id: order.OrderId,
            prefill: {
              name: order.PayeeName,
              email: order.PayeeEMailId,
              contact: order.PayeeMobileNo,
            },
            theme: {
              color: "#2563EB",
            },
            modal: {
              // User closed the modal without completing payment
              ondismiss: () => {
                onDismiss?.();
                reject(
                  Object.assign(new Error("Payment was cancelled."), {
                    code: "DISMISSED",
                  }),
                );
              },
            },
            // Called by Razorpay on successful payment in the modal.
            // DO NOT treat this as final — always verify on backend (Step 4).
            handler: (response) => {
              resolve({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
            },
          };

          const rzp = new window.Razorpay(options);

          // Called on card decline, wrong OTP, etc.
          rzp.on("payment.failed", (response) => {
            reject(
              Object.assign(
                new Error(response.error?.description ?? "Payment failed."),
                {
                  code: response.error?.code,
                  razorpayError: response.error,
                },
              ),
            );
          });

          rzp.open();
        });

        // Step 4: Verify signature on backend
        setIsVerifying(true);

        const verification = await razorpayServices.verifyRazorpayPaymentApi({
          payeeId,
          payeeApplicationId,
          transactionId: order.TransactionId,
          feeAmount: order.Amount,
          razorpayOrderId: paymentResult.razorpayOrderId,
          razorpayPaymentId: paymentResult.razorpayPaymentId,
          razorpaySignature: paymentResult.razorpaySignature,
          userLoginId: userLoginId,
        });

        if (!verification.Success) {
          throw Object.assign(
            new Error(verification.message ?? "Payment verification failed."),
            { code: "VERIFY_FAILED" },
          );
        }

        // Step 5: Done
        const successData = {
          transactionId: verification.TransactionId,
          orderId: paymentResult.razorpayOrderId,
          paymentId: paymentResult.razorpayPaymentId,
        };

        onSuccess?.(successData);
        return { ok: true, ...successData };
      } catch (err) {
        const msg = err.message ?? "An unexpected error occurred.";
        const code = err.code ?? "UNKNOWN";

        // Don't show error message when user simply dismissed the modal
        setError(code !== "DISMISSED" ? msg : "");

        onFailure?.({ error: msg, code, raw: err });
        return { ok: false, error: msg, code };
      } finally {
        setIsCreatingOrder(false);
        setIsVerifying(false);
      }
    },
    [],
  );

  return {
    initiatePayment,
    isCreatingOrder,
    isVerifying,
    isProcessing: isCreatingOrder || isVerifying,
    error,
    setError,
  };
};

export default useRazorpay;
