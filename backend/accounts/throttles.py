from rest_framework.throttling import AnonRateThrottle


class RegisterRateThrottle(AnonRateThrottle):
    """Limit registration attempts per IP address."""

    scope = "register"


class OTPRateThrottle(AnonRateThrottle):
    """Limit OTP send and verification attempts per IP address."""

    scope = "otp"


class LoginRateThrottle(AnonRateThrottle):
    """Limit login attempts per IP address to mitigate brute-force attacks."""

    scope = "login"
