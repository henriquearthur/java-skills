---
name: java-datetime
description: >-
  Guide to modernizing Java date and time code with java.time (LocalDate, Instant, Duration, Period), DateTimeFormatter, HexFormat, Math.clamp, and Instant precision. Use when working with dates, times, durations, formatting, or migrating from java.util.Date, Calendar, or SimpleDateFormat.
license: MIT
---
# Modern Java Date and Time

A practical reference for using modern Java date and time APIs.

## Date formatting

**Legacy approach (Pre-Java 8):** SimpleDateFormat
**Modern approach (Java 8+):** DateTimeFormatter

**Legacy code:**
```java
// Not thread-safe!
SimpleDateFormat sdf =
    new SimpleDateFormat("yyyy-MM-dd");
String formatted = sdf.format(date);
// Must synchronize for concurrent use
```

**Modern code:**
```java
DateTimeFormatter fmt =
    DateTimeFormatter.ofPattern(
        "uuuu-MM-dd");
String formatted =
    LocalDate.now().format(fmt);
// Thread-safe, immutable
```

**Summary:** Format dates with the immutable, thread-safe DateTimeFormatter.

**Explanation:** DateTimeFormatter is immutable and thread-safe, unlike SimpleDateFormat. Store it as a constant and share it freely. Predefined formatters such as ISO_LOCAL_DATE are available for common formats.

**Why it is better:**
- **Thread-safe**: Share formatters between threads without synchronization.
- **Built-in formats**: ISO_LOCAL_DATE, ISO_INSTANT, and more for standard formats.
- **Immutable**: Store formatters as static final constants safely.

---

## Duration and Period

**Legacy approach (Pre-Java 8):** Millisecond arithmetic
**Modern approach (Java 8+):** Duration / Period

**Legacy code:**
```java
// How many days between two dates?
long diff = date2.getTime()
    - date1.getTime();
long days = diff
    / (1000 * 60 * 60 * 24);
// ignores DST, leap seconds
```

**Modern code:**
```java
long days = ChronoUnit.DAYS
    .between(date1, date2);
Period period = Period.between(
    date1, date2);
Duration elapsed = Duration.between(
    time1, time2);
```

**Summary:** Calculate time differences with type-safe, precise Duration and Period values.

**Explanation:** Duration represents time-based amounts (hours, minutes, and seconds). Period represents date-based amounts (years, months, and days). Use ChronoUnit.between() for simple differences. These types make units explicit and handle calendar boundaries better than raw arithmetic.

**Why it is better:**
- **Type-safe**: Duration for time and Period for dates—no confusion.
- **Correct calculation**: Handles daylight-saving transitions and leap years explicitly.
- **Readable**: ChronoUnit.DAYS.between() reads naturally.

---

## HexFormat

**Legacy approach (Java 8):** Manual hex conversion
**Modern approach (Java 17+):** HexFormat

**Legacy code:**
```java
// Pad to 2 digits, uppercase
String hex = String.format(
    "%02X", byteValue);
// Parse hex string
int val = Integer.parseInt(
    "FF", 16);
```

**Modern code:**
```java
var hex = HexFormat.of()
    .withUpperCase();
String s = hex.toHexDigits(
    byteValue);
byte[] bytes =
    hex.parseHex("48656C6C6F");
```

**Summary:** Convert between hexadecimal strings and byte arrays with HexFormat.

**Explanation:** HexFormat provides bidirectional hexadecimal encoding and decoding for bytes, ints, and arrays. Configure delimiters, prefixes, suffixes, and case. No more manual formatting or parsing.

**Why it is better:**
- **Bidirectional**: Convert bytes to hex and hex to bytes with one API.
- **Configurable**: Delimiters, prefixes, suffixes, and case.
- **Array support**: Encode and decode complete byte arrays at once.

---

## Instant with nanosecond precision

**Legacy approach (Java 8):** Milliseconds
**Modern approach (Java 9+):** Nanoseconds

**Legacy code:**
```java
// Millisecond precision only
long millis =
    System.currentTimeMillis();
// 1708012345678
```

**Modern code:**
```java
// Microsecond/nanosecond precision
Instant now = Instant.now();
// 2025-02-15T20:12:25.678901234Z
long nanos = now.getNano();
```

**Summary:** Obtain timestamps with microsecond or nanosecond precision.

**Explanation:** Java 9 improved clock resolution so Instant.now() captures microsecond precision on most platforms (nanoseconds on some). The legacy currentTimeMillis() provides only milliseconds.

**Why it is better:**
- **Higher precision**: Microsecond/nanosecond timestamps instead of milliseconds.
- **Type-safe**: Instant carries its precision—no ambiguous longs.
- **UTC-based**: Instant is always in UTC—no timezone confusion.

---

## java.time API fundamentals

**Legacy approach (Pre-Java 8):** Date + Calendar
**Modern approach (Java 8+):** java.time.*

**Legacy code:**
```java
// Mutable, confusing, zero-indexed months
Calendar cal = Calendar.getInstance();
cal.set(2025, 0, 15); // January = 0!
Date date = cal.getTime();
// not thread-safe
```

**Modern code:**
```java
LocalDate date = LocalDate.of(
    2025, Month.JANUARY, 15);
LocalTime time = LocalTime.of(14, 30);
Instant now = Instant.now();
// immutable, thread-safe
```

**Summary:** Use clear, immutable date/time types instead of Date and Calendar.

**Explanation:** java.time provides LocalDate, LocalTime, LocalDateTime, Instant, and ZonedDateTime—all immutable and thread-safe. Months are one-based. No more Calendar.JANUARY = 0 confusion.

**Why it is better:**
- **Immutable**: Date/time values cannot be modified accidentally.
- **Clear API**: Month.JANUARY, not 0. DayOfWeek.MONDAY, not 2.
- **Thread-safe**: No synchronization is needed—share values freely between threads.

---

## Math.clamp()

**Legacy approach (Java 8):** Nested min/max
**Modern approach (Java 21+):** Math.clamp()

**Legacy code:**
```java
// Clamp value between min and max
int clamped =
    Math.min(Math.max(value, 0), 100);
// or: min and max order confusion
```

**Modern code:**
```java
int clamped =
    Math.clamp(value, 0, 100);
// value constrained to [0, 100]
```

**Summary:** Clamp a value between bounds with one clear call.

**Explanation:** Math.clamp(value, min, max) constrains a value to [min, max]. It is clearer than nested Math.min/Math.max and is available for int, long, float, and double.

**Why it is better:**
- **Self-documenting**: clamp(value, min, max) is unambiguous.
- **Less error-prone**: No accidental reversal of min/max order.
- **All numeric types**: Works with int, long, float, and double.

---
