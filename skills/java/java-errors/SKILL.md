---
name: java-errors
description: >-
  Guide to modernizing Java error handling with helpful NullPointerExceptions, multi-catch, null in switch, Optional.orElseThrow, Optional chaining, record-based errors, and Objects.requireNonNullElse. Use when handling exceptions, nulls, domain errors, or migrating from verbose try-catch blocks, manual null checks, or legacy custom exceptions.
license: MIT
---
# Modern Java Error Handling

A practical reference for modern Java error and null handling.

## Helpful NullPointerExceptions

**Legacy approach (Java 8):** Cryptic NPE
**Modern approach (Java 14+):** Helpful NPE

**Legacy code:**
```java
// Old NPE message:
// "NullPointerException"
// at MyApp.main(MyApp.java:42)
// Which variable was null?!
```

**Modern code:**
```java
// Modern NPE message:
// Cannot invoke "String.length()"
// because "user.address().city()"
// is null
// Exact variable identified!
```

**Summary:** The JVM reports exactly which variable was null—no guessing.

**Explanation:** Helpful NPEs describe which expression was null and which operation failed. This has been enabled by default since Java 14—no code changes are required, only a newer JDK.

**Why it is better:**
- **Exact variable**: The message identifies the null variable in the call chain.
- **Faster debugging**: No more guessing which of five chained calls was null.
- **Free upgrade**: No code changes—just run on JDK 14+.

---

## Multi-catch exception handling

**Legacy approach (Pre-Java 7):** Separate catch blocks
**Modern approach (Java 7+):** Multi-catch

**Legacy code:**
```java
try {
    process();
} catch (IOException e) {
    log(e);
} catch (SQLException e) {
    log(e);
} catch (ParseException e) {
    log(e);
}
```

**Modern code:**
```java
try {
    process();
} catch (IOException
    | SQLException
    | ParseException e) {
    log(e);
}
```

**Summary:** Catch multiple exception types in one catch block.

**Explanation:** Multi-catch handles multiple exception types with the same code. The exception variable is effectively final, so it can be rethrown without wrapping.

**Why it is better:**
- **DRY**: Write the shared handling logic once instead of three times.
- **Rethrowable**: The caught exception can be rethrown with its precise type.
- **Easy to read**: All handled types are visible in one place.

---

## null case in switch

**Legacy approach (Java 8):** Check before switch
**Modern approach (Java 21+):** case null

**Legacy code:**
```java
// Must check before switch
if (status == null) {
    return "unknown";
}
return switch (status) {
    case ACTIVE  -> "active";
    case PAUSED  -> "paused";
    default      -> "other";
};
```

**Modern code:**
```java
return switch (status) {
    case null    -> "unknown";
    case ACTIVE  -> "active";
    case PAUSED  -> "paused";
    default      -> "other";
};
```

**Summary:** Handle null directly as a switch case—without a separate check.

**Explanation:** A pattern-matching switch can handle null as a case label. This removes the need for a null check before the switch and makes null handling explicit and visible.

**Why it is better:**
- **Explicit**: Null handling is visible directly in the switch.
- **No NPE**: Switching on a null value does not throw NullPointerException.
- **All in one**: All cases, including null, in one switch expression.

---

## Optional chaining

**Legacy approach (Java 8):** Nested null checks
**Modern approach (Java 9+):** Optional pipeline

**Legacy code:**
```java
String city = null;
if (user != null) {
    Address addr = user.getAddress();
    if (addr != null) {
        city = addr.getCity();
    }
}
if (city == null) city = "Unknown";
```

**Modern code:**
```java
String city = Optional.ofNullable(user)
    .map(User::address)
    .map(Address::city)
    .orElse("Unknown");
```

**Summary:** Replace nested null checks with an Optional pipeline.

**Explanation:** Optional.map() chains nullable values and stops at the first null. orElse() supplies the default value. This removes the pyramid of nested null checks.

**Why it is better:**
- **Chainable**: Each .map() handles null transparently.
- **Linear flow**: Read from left to right instead of nested if blocks.
- **NPE-safe**: null is handled at every stage—no unexpected NPE.

---

## Optional.orElseThrow() without a supplier

**Legacy approach (Java 8):** get() or orElseThrow(supplier)
**Modern approach (Java 10+):** orElseThrow()

**Legacy code:**
```java
// Risky: get() throws if empty, no clear intent
String value = optional.get();

// Verbose: supplier just for NoSuchElementException
String value = optional
    .orElseThrow(NoSuchElementException::new);
```

**Modern code:**
```java
// Clear intent: throws NoSuchElementException if empty
String value = optional.orElseThrow();
```

**Summary:** Use Optional.orElseThrow() as a clearer, more expressive alternative to get().

**Explanation:** Optional.get() is widely considered a code smell because it hides the possibility of failure. Argument-less orElseThrow(), added in Java 10, does the same thing while making the intent explicit—the developer expects a value and wants an exception if it is absent.

**Why it is better:**
- **Self-documenting**: orElseThrow() clearly signals that absence is unexpected.
- **Avoids get()**: Static-analysis tools flag get() as risky; orElseThrow() is idiomatic.
- **Less boilerplate**: There is no need to pass a supplier for the default NoSuchElementException.

---

## Record-based error responses

**Legacy approach (Java 8):** Map or verbose class
**Modern approach (Java 16+):** Error records

**Legacy code:**
```java
// Verbose error class
public class ErrorResponse {
    private final int code;
    private final String message;
    // constructor, getters, equals,
    // hashCode, toString...
}
```

**Modern code:**
```java
public record ApiError(
    int code,
    String message,
    Instant timestamp
) {
    public ApiError(int code, String msg) {
        this(code, msg, Instant.now());
    }
}
```

**Summary:** Use records for concise, immutable error response types.

**Explanation:** Records are a good fit for error responses: they are immutable, provide equals/hashCode for comparison, and provide toString for logging. Custom constructors can add validation or defaults.

**Why it is better:**
- **Concise**: Define error types in three lines instead of thirty.
- **Immutable**: Error data cannot be modified accidentally after creation.
- **Automatic toString**: Ideal for logging—it displays all fields automatically.

---

## Objects.requireNonNullElse()

**Legacy approach (Java 8):** Ternary null check
**Modern approach (Java 9+):** requireNonNullElse()

**Legacy code:**
```java
String name = input != null
    ? input
    : "default";
// easy to get the order wrong
```

**Modern code:**
```java
String name = Objects
    .requireNonNullElse(
        input, "default"
    );
```

**Summary:** Obtain a non-null value with a clear default without a ternary.

**Explanation:** requireNonNullElse returns the first argument when it is non-null; otherwise it returns the second. The default must also be non-null—it throws an NPE if both are null, catching bugs early.

**Why it is better:**
- **Clear intent**: The method name describes exactly what it does.
- **Null-safe default**: The default is also checked for null.
- **Readable**: Better than a ternary for simple null-or-default logic.

---
