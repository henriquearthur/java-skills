---
name: java-strings
description: >-
  Guide to modernizing Java String handling with String.isBlank, strip, repeat, lines, formatted, indent, transform, and chars as a stream. Use when writing or reviewing code that manipulates strings, or migrating from trim, isEmpty, StringUtils, String.format, or manual character loops.
license: MIT
---
# Modern Java Strings

A practical reference for using modern Java String APIs.

## String characters as a stream

**Legacy approach (Java 8):** Manual loop
**Modern approach (Java 9+):** Stream with chars()

**Legacy code:**
```java
for (int i = 0; i < str.length(); i++) {
    char c = str.charAt(i);
    if (Character.isDigit(c)) {
        process(c);
    }
}
```

**Modern code:**
```java
str.chars()
    .filter(Character::isDigit)
    .forEach(c -> process((char) c));
```

**Summary:** Process string characters as a stream pipeline.

**Explanation:** String.chars() returns an IntStream of character values for functional processing. For Unicode support, codePoints() handles supplementary characters correctly.

**Why it is better:**
- **Chainable**: Use filter, map, and collect on character streams.
- **Declarative**: Describe what to do, not how to iterate.
- **Unicode-ready**: codePoints() handles emojis and supplementary characters correctly.

---

## String.formatted()

**Legacy approach (Java 8):** String.format()
**Modern approach (Java 15+):** formatted()

**Legacy code:**
```java
String msg = String.format(
    "Hello %s, you are %d",
    name, age
);
```

**Modern code:**
```java
String msg =
    "Hello %s, you are %d"
    .formatted(name, age);
```

**Summary:** Call formatted() directly on the template string.

**Explanation:** String.formatted() is an instance method equivalent to String.format(), called on the format string itself. The reading flow is more natural from left to right.

**Why it is better:**
- **Natural reading**: Template.formatted(args) reads better than String.format(template, args).
- **Chainable**: It can be chained with other string methods.
- **Less verbose**: It removes the redundant static String.format() call.

---

## String.indent() and transform()

**Legacy approach (Java 8):** Manual indentation
**Modern approach (Java 12+):** indent() / transform()

**Legacy code:**
```java
String[] lines = text.split("\n");
StringBuilder sb = new StringBuilder();
for (String line : lines) {
    sb.append("    ").append(line)
      .append("\n");
}
String indented = sb.toString();
```

**Modern code:**
```java
String indented = text.indent(4);

String result = text
    .transform(String::strip)
    .transform(s -> s.replace(" ", "-"));
```

**Summary:** Indent text and chain string transformations fluently.

**Explanation:** indent(n) adds n spaces to each line. transform(fn) applies any function and returns the result, enabling fluent string transformations.

**Why it is better:**
- **Built-in**: Indentation is a common operation—now it is one call.
- **Chainable**: transform() enables fluent string pipelines.
- **Clean code**: No manual line splitting or StringBuilder loops.

---

## String.isBlank()

**Legacy approach (Java 8):** trim().isEmpty()
**Modern approach (Java 11+):** isBlank()

**Legacy code:**
```java
boolean blank =
    str.trim().isEmpty();
// or: str.trim().length() == 0
```

**Modern code:**
```java
boolean blank = str.isBlank();
// handles Unicode whitespace too
```

**Summary:** Check for blank strings with one method call.

**Explanation:** isBlank() returns true when the string is empty or contains only whitespace, including Unicode whitespace that trim() does not detect.

**Why it is better:**
- **Self-documenting**: isBlank() says exactly what it checks.
- **Unicode-aware**: Handles all Unicode whitespace, not only ASCII.
- **No allocation**: No intermediate string is created after stripping whitespace.

---

## String.lines() for splitting lines

**Legacy approach (Java 8):** split("\\n")
**Modern approach (Java 11+):** lines()

**Legacy code:**
```java
String text = "one\ntwo\nthree";
String[] lines = text.split("\n");
for (String line : lines) {
    System.out.println(line);
}
```

**Modern code:**
```java
String text = "one\ntwo\nthree";
text.lines().forEach(IO::println);
```

**Summary:** Use String.lines() to split text into a stream of lines without regex overhead.

**Explanation:** String.lines() returns a Stream<String> of lines split by \n, \r, or \r\n. It is more efficient and lazy than split(), avoids regex compilation, and integrates naturally with the Streams API.

**Why it is better:**
- **Lazy streaming**: Lines are produced on demand rather than all at once as with split().
- **Universal line endings**: Handles \n, \r, and \r\n automatically without regex.
- **Streams integration**: Returns a Stream for direct use with filter, map, and collect.

---

## String.repeat()

**Legacy approach (Java 8):** StringBuilder loop
**Modern approach (Java 11+):** repeat()

**Legacy code:**
```java
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 3; i++) {
    sb.append("abc");
}
String result = sb.toString();
```

**Modern code:**
```java
String result = "abc".repeat(3);
// "abcabcabc"
```

**Summary:** Repeat a string n times without a loop.

**Explanation:** String.repeat(int) returns the string concatenated with itself n times. It handles edge cases cleanly: repeat(0) returns an empty string and repeat(1) returns the same string.

**Why it is better:**
- **One line**: Replace five lines of StringBuilder code with one call.
- **Optimized**: The implementation is optimized for large repetitions.
- **Clear intent**: repeat(3) communicates the intent immediately.

---

## String.strip() vs. trim()

**Legacy approach (Java 8):** trim()
**Modern approach (Java 11+):** strip()

**Legacy code:**
```java
// trim() only removes ASCII whitespace
// (chars <= U+0020)
String clean = str.trim();
```

**Modern code:**
```java
// strip() removes all Unicode whitespace
String clean = str.strip();
String left  = str.stripLeading();
String right = str.stripTrailing();
```

**Summary:** Use Unicode-aware whitespace stripping: strip(), stripLeading(), and stripTrailing().

**Explanation:** trim() removes only characters ≤ U+0020 (ASCII control characters and space). strip() uses Character.isWhitespace(), which handles Unicode whitespace such as non-breaking and ideographic spaces.

**Why it is better:**
- **Correct for Unicode**: Handles whitespace characters across scripts.
- **Directional**: Use stripLeading() and stripTrailing() to strip one side only.
- **Fewer bugs**: Avoid unexpected whitespace in international text.

---
