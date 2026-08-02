---
name: java-tooling
description: >-
  Guide to Java development tools and resources: JShell, single-file execution, multi-file source programs, JFR profiling, AOT class preloading, compact object headers, JUnit 6 with JSpecify, and the embedded HTTP server. Use when configuring a development environment, profiling, prototyping, or running Java scripts.
license: MIT
---
# Modern Java Tooling

A practical reference for using modern Java ecosystem tooling.

## AOT class preloading

**Legacy approach (Java 8):** Cold start on every launch
**Modern approach (Java 25):** AOT cache

**Legacy code:**
```java
// Every startup:
// - Load 10,000+ classes
// - Verify bytecode
// - JIT compile hot paths
// Startup: 2-5 seconds
```

**Modern code:**
```java
// Training run:
$ java -XX:AOTCacheOutput=app.aot \
    -cp app.jar com.App
// Production:
$ java -XX:AOTCache=app.aot \
    -cp app.jar com.App
```

**Summary:** Cache class loading and compilation for faster startup.

**Explanation:** AOT class preloading caches classes loaded and linked during a training run. Later launches load classes from the cache, skipping verification and linking. Combined with AOT compilation, this can substantially reduce startup time.

**Why it is better:**
- **Faster startup**: Skip class loading, verification, and linking.
- **Cached state**: The training run captures the classes’ warm state.
- **No code changes**: Works with existing applications—just add JVM flags.

---

## Embedded HTTP server

**Legacy approach (Java 8):** External server / framework
**Modern approach (Java 18+):** CLI jwebserver

**Legacy code:**
```java
// Install and configure a web server
// (Apache, Nginx, or embedded Jetty)

// Or write boilerplate with com.sun.net.httpserver
HttpServer server = HttpServer.create(
    new InetSocketAddress(8080), 0);
server.createContext("/", exchange -> { ... });
server.start();
```

**Modern code:**
```java
// Terminal: serve current directory
$ jwebserver

// Or use the  API(JDK 18+)
var server = SimpleFileServer.createFileServer(
    new InetSocketAddress(8080),
    Path.of("."),
    OutputLevel.VERBOSE);
server.start();
```

**Summary:** Java 18 includes a minimal built-in HTTP server for prototyping and serving files.

**Explanation:** JDK 18 added a simple, dependency-free HTTP server available through the jwebserver command-line tool or the SimpleFileServer API. It serves static files from a directory without configuration. The CLI is ideal for quick prototypes, tests, and file sharing; the API supports programmatic use…

**Why it is better:**
- **Zero configuration**: Run jwebserver in any directory without installation, configuration, or dependencies.
- **Built into the JDK**: Included in every JDK 18+ installation and available on any machine with Java.
- **Ideal for prototyping**: Serve static files instantly to test HTML, APIs, or front-end development.

---

## Compact object headers

**Legacy approach (Java 8):** 128-bit headers
**Modern approach (Java 25):** 64-bit headers

**Legacy code:**
```java
// Default: 128-bit object header
// = 16 bytes overhead per object
// A boolean field object = 32 bytes!
// Mark word (64) + Klass pointer (64)
```

**Modern code:**
```java
// -XX:+UseCompactObjectHeaders
// 64-bit object header
// = 8 bytes overhead per object
// 50% less header memory
// More objects fit in cache
```

**Summary:** Halve object-header size for better memory density and cache use.

**Explanation:** Compact object headers reduce per-object overhead from 128 bits to 64 bits on 64-bit platforms. This saves memory and improves cache utilization, especially for applications with many small objects.

**Why it is better:**
- **50% smaller headers**: 8 bytes instead of 16 per object.
- **Better cache use**: More objects fit in CPU cache lines.
- **Higher density**: Fit more objects in the same heap size.

---

## JFR profiling

**Legacy approach (Java 8):** External profiler
**Modern approach (Java 9+):** Java Flight Recorder

**Legacy code:**
```java
// Install VisualVM / YourKit / JProfiler
// Attach to running process
// Configure sampling
// Export and analyze
// External tool required
```

**Modern code:**
```java
// Start with profiling enabled
$ java -XX:StartFlightRecording=
    filename=rec.jfr MyApp

// Or attach to running app:
$ jcmd <pid> JFR.start
```

**Summary:** Profile any Java application with the built-in Flight Recorder without external tools.

**Explanation:** Java Flight Recorder (JFR) is a low-overhead profiler built into the JVM. It captures CPU, memory, GC, I/O, thread, and custom events with minimal performance impact (~1%).

**Why it is better:**
- **Built-in**: No external profiler to install or license.
- **Low overhead**: ~1% performance impact—safe for production use.
- **Rich events**: CPU, memory, GC, threads, I/O, locks, and custom events.

---

## JShell for prototyping

**Legacy approach (Java 8):** Create file + compile + run
**Modern approach (Java 9+):** jshell REPL

**Legacy code:**
```java
// 1. Create Test.java
// 2. javac Test.java
// 3. java Test
// Just to test one expression!
```

**Modern code:**
```java
$ jshell
jshell> "hello".chars().count()
$1 ==> 5
jshell> List.of(1,2,3).reversed()
$2 ==> [3, 2, 1]
```

**Summary:** Experiment with Java expressions interactively without creating files.

**Explanation:** JShell is a Read-Eval-Print Loop for Java. Test expressions, explore APIs, and prototype code without creating files, compiling, or writing a main method. It includes Tab completion and inline documentation.

**Why it is better:**
- **Instant feedback**: Enter an expression and see the result immediately.
- **No files needed**: No .java files and no compilation step.
- **API exploration**: Tab completion helps discover methods and parameters.

---

## JUnit 6 with JSpecify null safety

**Legacy approach (JUnit 5):** API without annotations
**Modern approach (JUnit 6):** @NullMarked API

**Legacy code:**
```java
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class UserServiceTest {

    // JUnit 5: no null contracts on the API
    // Can assertEquals() accept null? Check source...
    // Does fail(String) allow null message? Unknown.

    @Test
    void findUser_found() {
        // Is result nullable?  APIdoesn't say
        User result = service.findById("u1");
        assertNotNull(result);
        assertEquals("Alice", result.name());
    }

    @Test
    void findUser_notFound() {
        // Hope this returns null, not throws...
        assertNull(service.findById("missing"));
    }
}
```

**Modern code:**
```java
import org.junit.jupiter.api.Test;
import org.jspecify.annotations.NullMarked;
import org.jspecify.annotations.Nullable;
import static org.junit.jupiter.api.Assertions.*;

@NullMarked  // all refs non-null unless @Nullable
class UserServiceTest {

    // JUnit 6  APIis @NullMarked:
    // assertNull(@Nullable Object actual)
    // assertEquals(@Nullable Object, @Nullable Object)
    // fail(@Nullable String message)

    @Test
    void findUser_found() {
        // IDE warns: findById returns @Nullable User
        @Nullable User result = service.findById("u1");
        assertNotNull(result); // narrows type to non-null
        assertEquals("Alice", result.name()); // safe
    }

    @Test
    void findUser_notFound() {
        @Nullable User result = service.findById("missing");
        assertNull(result); // IDE confirms null expectation
    }
}
```

**Summary:** JUnit 6 adopts JSpecify @NullMarked, making nullness contracts explicit across the assertions API.

**Explanation:** JUnit 5 shipped without standard nullness annotations, leaving developers to guess whether assertion parameters or return values could be null. JUnit 6 adopts JSpecify throughout its module: @NullMarked makes unannotated types non-null by default, while @Nullable marks exceptions. Assertions explicitly annotates parameters such as assertNull(…

**Why it is better:**
- **Explicit contracts**: @NullMarked in the JUnit 6 module documents null semantics directly in the API—no need to read source code.
- **Compile-time safety**: IDEs and analyzers warn when null is passed where non-null is expected, catching bugs before tests run.
- **Ecosystem standard**: JSpecify is adopted by Spring, Guava, and others for consistent null semantics across the stack.

---

## Multi-file source launcher

**Legacy approach (Java 8):** Compile everything first
**Modern approach (Java 22+):** Source launcher

**Legacy code:**
```java
$ javac *.java
$ java Main
// Must compile all files first
// Need a build tool for dependencies
```

**Modern code:**
```java
$ java Main.java
// Automatically finds and compiles
// other source files referenced
// by Main.java
```

**Summary:** Run multi-file programs without an explicit compilation step.

**Explanation:** Java 22+ can automatically compile referenced source files when launching from a .java file. This makes small multi-file programs as easy to run as scripts, without Maven or Gradle.

**Why it is better:**
- **Zero configuration**: No build tool is needed for small multi-file programs.
- **Automatic resolution**: Referenced classes are found and compiled automatically.
- **Like a script**: Run multi-file programs like scripts.

---

## Single-file execution

**Legacy approach (Java 8):** Two-step compilation
**Modern approach (Java 11+):** Direct execution

**Legacy code:**
```java
$ javac HelloWorld.java
$ java HelloWorld
// Two steps every time
```

**Modern code:**
```java
$ java HelloWorld.java
// Compiles and runs in one step
// Also works with shebangs:
#!/usr/bin/java --source 25
```

**Summary:** Run single-file Java programs directly without javac.

**Explanation:** The Java launcher can compile and run a single source file in one command. With Unix shebang support, Java files can work as scripts. No separate compilation step is required.

**Why it is better:**
- **One command**: java File.java compiles and runs in one step.
- **Like a script**: Add a shebang line to make .java files executable scripts.
- **Beginner-friendly**: Beginners can run code immediately without learning build tools.

---
