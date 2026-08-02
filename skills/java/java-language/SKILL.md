---
name: java-language
description: >-
  Guide to modernizing Java language code with records, sealed classes, pattern matching, switch expressions, text blocks, var, instanceof, unnamed variables, method references, and the FFM API. Use when writing or reviewing Java code that uses language features, or migrating from JNI, legacy switch statements, verbose loops, or data classes.
license: MIT
---
# Modern Java Language

A practical reference for using modern Java language features.

## Calling C code from Java

**Legacy approach (Java 1.1+):** JNI (Java Native Interface)
**Modern approach (Java 22+):** FFM (Foreign Function & Memory API)

**Legacy code:**
```java
public class CallCFromJava {
    static { System.loadLibrary("strlen-jni"); }
    public static native long strlen(String s);
    public static void main(String[] args) {
        long ret = strlen("Bambi");
        System.out.println("Return value " + ret); // 5
    }
}

// Run javac -h to generate the .h file, then write C:
// #include "CallCFromJava.h"
// #include <string.h>
// JNIEXPORT jlong JNICALL Java_CallCFromJava_strlen(
//     JNIEnv *env, jclass clazz, jstring str) {
//     const char* s = (*env)->GetStringUTFChars(env, str, NULL);
//     jlong len = (jlong) strlen(s);
//     (*env)->ReleaseStringUTFChars(env, str, s);
//     return len;
// }
```

**Modern code:**
```java
void main() throws Throwable {
    try (var arena = Arena.ofConfined()) {
        // Use any system library directly — no C wrapper needed
        var stdlib = Linker.nativeLinker().defaultLookup();
        var foreignFuncAddr = stdlib.find("strlen").orElseThrow();
        var strlenSig = FunctionDescriptor.of(ValueLayout.JAVA_LONG, ValueLayout.ADDRESS);
        var strlenMethod = Linker.nativeLinker() .downcallHandle(foreignFuncAddr, strlenSig);
        var ret = (long) strlenMethod.invokeExact(arena.allocateFrom("Bambi"));
        System.out.println("Return value " + ret); // 5
    }
}

// Your own C library needs no special Java annotations:
// long greet(char* name) {
//     printf("Hello %s\n", name);
//     return 0;
// }
```

**Summary:** FFM lets Java call C libraries directly without JNI boilerplate or Java-specific knowledge in the C code.

**Explanation:** Java has two approaches for calling native C/C++ code: traditional JNI and the modern FFM API. With JNI, declare a native method, run javac -h to generate a C header, and implement the function with the complicated JNI C API (JNIEnv, jstring, and so on). FFM, standardized in Java 22, removes this ceremony: the C code remains plain C—no JNI conventions required…

**Why it is better:**
- **C code stays plain C**: The C function needs no JNI annotations or JNIEnv boilerplate—any existing C library can be called as-is.
- **More flexible**: Call most existing C/C++ libraries directly without adapter code or generated headers.
- **Simpler workflow**: No need to stop, run javac -h, and implement the interface defined by a generated .h file.

---

## Compact canonical constructor

**Legacy approach (Java 16):** Explicit constructor validation
**Modern approach (Java 16+):** Compact constructor

**Legacy code:**
```java
public record Person(String name,
                     List<String> pets) {
    // Full canonical constructor
    public Person(String name,
                  List<String> pets) {
        Objects.requireNonNull(name);
        this.name = name;
        this.pets = List.copyOf(pets);
    }
}
```

**Modern code:**
```java
public record Person(String name,
                     List<String> pets) {
    // Compact constructor
    public Person {
        Objects.requireNonNull(name);
        pets = List.copyOf(pets);
    }
}
```

**Summary:** Validate and normalize record components without repeating the parameter list.

**Explanation:** Records can declare a compact canonical constructor that omits the parameter list and field assignments. The compiler assigns parameters to fields after the validation logic runs. This is ideal for precondition checks, defensive copies, and normalization.

**Why it is better:**
- **Less repetition**: There is no need to repeat the parameter list or assign each field manually.
- **Validation**: Ideal for null checks, range validation, and defensive copies.
- **Clearer intent**: Compact syntax emphasizes validation rather than boilerplate.

---

## Compact source files

**Legacy approach (Java 8):** Main-class ceremony
**Modern approach (Java 25):** void main()

**Legacy code:**
```java
public class HelloWorld {
    public static void main(String[] args) {
        System.out.println(
            "Hello, World!");
    }
}
```

**Modern code:**
```java
void main() {
    IO.println("Hello, World!");
}
```

**Summary:** Write a complete program without a class declaration or public static void main.

**Explanation:** Compact source files remove class declarations and the main method signature for simple programs. Combined with the implicit import of java.io.IO, even println is available directly.

**Why it is better:**
- **Zero ceremony**: No class, public static void main, or String[] args.
- **Beginner-friendly**: New programmers can write useful code from the first line.
- **Script-like**: Ideal for quick prototypes, scripts, and examples.

---

## Record patterns (destructuring)

**Legacy approach (Java 8):** Manual access
**Modern approach (Java 21+):** Destructuring

**Legacy code:**
```java
if (obj instanceof Point) {
    Point p = (Point) obj;
    int x = p.getX();
    int y = p.getY();
    System.out.println(x + y);
}
```

**Modern code:**
```java
if (obj instanceof Point(int x, int y)) {
    IO.println(x + y);
}
```

**Summary:** Destructure records directly in patterns—extract components in one step.

**Explanation:** Record patterns decompose record components directly in instanceof and switch. Nested patterns are also supported, enabling deep matching without intermediate variables.

**Why it is better:**
- **Direct extraction**: Access record components without calling accessors manually.
- **Nestable**: Patterns can be nested—match inner records in one expression.
- **Compact code**: Five lines become two—less ceremony with the same clarity.

---

## Sealed classes for type hierarchies

**Legacy approach (Java 8):** Open hierarchy
**Modern approach (Java 17+):** sealed permits

**Legacy code:**
```java
// Anyone can extend Shape
public abstract class Shape { }
public class Circle extends Shape { }
public class Rect extends Shape { }
// unknown subclasses possible
```

**Modern code:**
```java
public sealed interface Shape
    permits Circle, Rect {}
public record Circle(double r)
    implements Shape {}
public record Rect(double w, double h)
    implements Shape {}
```

**Summary:** Restrict which classes can extend a type, enabling exhaustive switches.

**Explanation:** Sealed classes define a closed set of subtypes. The compiler knows every possible case, enabling exhaustive pattern matching without a default branch. Combined with records, they model algebraic data types.

**Why it is better:**
- **Controlled hierarchy**: Only permitted subtypes can extend the type—no surprise subclasses.
- **Exhaustive matching**: The compiler verifies that the switch covers every case; no default is needed.
- **Algebraic data types**: Model sum types naturally—sealed plus records gives Java ADTs.

---

## Switch expressions

**Legacy approach (Java 8):** Switch statement
**Modern approach (Java 14+):** Switch expression

**Legacy code:**
```java
String msg;
switch (day) {
    case MONDAY:
        msg = "Start";
        break;
    case FRIDAY:
        msg = "End";
        break;
    default:
        msg = "Mid";
}
```

**Modern code:**
```java
String msg = switch (day) {
    case MONDAY  -> "Start";
    case FRIDAY  -> "End";
    default      -> "Mid";
};
```

**Summary:** Use switch as an expression that returns a value—no break and no fall-through.

**Explanation:** Switch expressions return a value directly, use arrow syntax to avoid fall-through bugs, and are checked for exhaustiveness by the compiler. This replaces the error-prone statement form.

**Why it is better:**
- **Returns a value**: Assign the switch result directly—no temporary variable is needed.
- **No fall-through**: Arrow syntax eliminates accidental fall-through caused by a missing break.
- **Exhaustiveness checking**: The compiler ensures that every case is covered.

---

## Unnamed variables with _

**Legacy approach (Java 8):** Unused variable
**Modern approach (Java 22+):** Placeholder _

**Legacy code:**
```java
try {
    parse(input);
} catch (Exception ignored) {
    log("parse failed");
}
map.forEach((key, value) -> {
    process(value); // key unused
});
```

**Modern code:**
```java
try {
    parse(input);
} catch (Exception _) {
    log("parse failed");
}
map.forEach((_, value) -> {
    process(value);
});
```

**Summary:** Use _ to signal intent when a variable is intentionally unused.

**Explanation:** Unnamed variables tell readers and tools that a value is deliberately ignored. No more names such as “ignored” or “unused”, and no more IDE warnings.

**Why it is better:**
- **Clear intent**: _ explicitly says “this value is not needed here”.
- **No warnings**: IDEs and linters will not flag intentionally unused variables.
- **Cleaner lambdas**: Lambdas with multiple parameters are cleaner when only some values are needed.

---
