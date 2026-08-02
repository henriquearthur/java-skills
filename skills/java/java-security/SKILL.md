---
name: java-security
description: >-
  Guide to modernizing Java security code with SecureRandom, RandomGenerator, KDF (key derivation functions), PEM encoding, and TLS defaults. Use when implementing cryptography, secure random generation, key derivation, PEM encoding, or TLS configuration.
license: MIT
---
# Modern Java Security

A practical reference for writing secure, modern Java code.

## Key derivation functions

**Legacy approach (Java 8):** Manual PBKDF2
**Modern approach (Java 25):** KDF API

**Legacy code:**
```java
SecretKeyFactory factory =
    SecretKeyFactory.getInstance(
        "PBKDF2WithHmacSHA256");
KeySpec spec = new PBEKeySpec(
    password, salt, 10000, 256);
SecretKey key =
    factory.generateSecret(spec);
```

**Modern code:**
```java
var kdf = KDF.getInstance("HKDF-SHA256");
SecretKey key = kdf.deriveKey(
    "AES",
    KDF.HKDFParameterSpec
        .ofExtract()
        .addIKM(inputKey)
        .addSalt(salt)
        .thenExpand(info, 32)
        .build()
);
```

**Summary:** Derive cryptographic keys with the standard KDF API.

**Explanation:** The KDF API provides a standard interface for key derivation functions, including HKDF. It replaces the awkward SecretKeyFactory + PBEKeySpec pattern with a clean builder API.

**Why it is better:**
- **Clean API**: A builder pattern instead of awkward KeySpec constructors.
- **HKDF support**: Modern HKDF alongside PBKDF2.
- **Standardized**: One API for all key derivation algorithms.

---

## PEM encoding/decoding

**Legacy approach (Java 8):** Manual Base64 + headers
**Modern approach (Java 25 (Preview)):** PEM API

**Legacy code:**
```java
String pem = "-----BEGIN CERTIFICATE-----\n"
    + Base64.getMimeEncoder()
        .encodeToString(
            cert.getEncoded())
    + "\n-----END CERTIFICATE-----";
```

**Modern code:**
```java
// Encode to PEM
String pem = PEMEncoder.of()
    .encodeToString(cert);
// Decode from PEM
var cert = PEMDecoder.of()
    .decode(pemString);
```

**Summary:** Encode and decode cryptographic objects in PEM format natively.

**Explanation:** The PEM API provides standard encoding and decoding for certificates, keys, and other cryptographic objects in PEM format. No more manually wrapping Base64 with BEGIN/END headers.

**Why it is better:**
- **No manual Base64**: PEM headers, line wrapping, and Base64 are handled automatically.
- **Bidirectional**: Encode to PEM and decode from PEM with one API.
- **Standard format**: Produces RFC 7468-compliant PEM output.

---

## RandomGenerator interface

**Legacy approach (Java 8):** new Random() / ThreadLocalRandom
**Modern approach (Java 17+):** RandomGenerator factory

**Legacy code:**
```java
// Hard-coded to one algorithm
Random rng = new Random();
int value = rng.nextInt(100);

// Or thread-local, but still locked in
int value = ThreadLocalRandom.current()
    .nextInt(100);
```

**Modern code:**
```java
// Algorithm-agnostic via factory
var rng = RandomGenerator.of("L64X128MixRandom");
int value = rng.nextInt(100);

// Or get a splittable generator
var rng = RandomGeneratorFactory
    .of("L64X128MixRandom").create();
```

**Summary:** Use the RandomGenerator interface to choose random-number algorithms by name without coupling to a specific class.

**Explanation:** JDK 17 introduced RandomGenerator as a common interface for RNG implementations. Instead of hard-coding new Random() or ThreadLocalRandom, select algorithms by name through a factory and switch between algorithms optimized for different use cases (speed, statistical quality, or splittability).

**Why it is better:**
- **Algorithm-agnostic**: Choose the best RNG algorithm by name without changing the code structure.
- **Better algorithms**: Access modern LXM generators with strong statistical properties.
- **Unified API**: One interface covers Random, ThreadLocalRandom, SplittableRandom, and more.

---

## Strong random-number generation

**Legacy approach (Java 8):** new SecureRandom()
**Modern approach (Java 9+):** getInstanceStrong()

**Legacy code:**
```java
// Default algorithm — may not be
// the strongest available
SecureRandom random =
    new SecureRandom();
byte[] bytes = new byte[32];
random.nextBytes(bytes);
```

**Modern code:**
```java
// Platform's strongest algorithm
SecureRandom random =
    SecureRandom.getInstanceStrong();
byte[] bytes = new byte[32];
random.nextBytes(bytes);
```

**Summary:** Obtain the platform’s strongest SecureRandom implementation.

**Explanation:** getInstanceStrong() returns the SecureRandom implementation configured as strongest on the platform. This is controlled by the securerandom.strongAlgorithms security property.

**Why it is better:**
- **Strongest available**: Selects the strongest configured algorithm for the platform.
- **Explicit intent**: Clearly communicates that strong randomness is required.
- **Configurable**: Administrators can change the strong algorithm through security properties.

---

## TLS 1.3 by default

**Legacy approach (Java 8):** Manual TLS configuration
**Modern approach (Java 11+):** Default TLS 1.3

**Legacy code:**
```java
SSLContext ctx =
    SSLContext.getInstance("TLSv1.2");
ctx.init(null, trustManagers, null);
SSLSocketFactory factory =
    ctx.getSocketFactory();
// Must specify protocol version
```

**Modern code:**
```java
// TLS 1.3 is the default!
var client = HttpClient.newBuilder()
    .sslContext(SSLContext.getDefault())
    .build();
// Already using TLS 1.3
```

**Summary:** TLS 1.3 is enabled by default—no explicit protocol configuration is required.

**Explanation:** Java 11 added TLS 1.3 support and made it the preferred protocol. HttpClient uses it automatically. No need to specify protocol versions manually for secure connections.

**Why it is better:**
- **Safer**: TLS 1.3 removes obsolete cipher suites and handshake patterns.
- **Faster handshake**: TLS 1.3 completes in one round trip instead of two.
- **Zero configuration**: Secure by default—no explicit protocol selection is needed.

---
