---
name: java-concurrency
description: >-
  Guide to modernizing Java concurrency with virtual threads, structured concurrency, scoped values, CompletableFuture, the Process API, StableValue, lock-free lazy initialization, and try-with-resources for ExecutorService. Use when writing concurrent, asynchronous, or parallel code, or when migrating from legacy Thread, synchronized, or Callable patterns.
license: MIT
---
# Modern Java Concurrency

A practical reference for writing modern concurrent Java code.

## Chaining with CompletableFuture

**Legacy approach (Pre-Java 8):** Blocking Future.get()
**Modern approach (Java 8+):** CompletableFuture

**Legacy code:**
```java
Future<String> future =
    executor.submit(this::fetchData);
String data = future.get(); // blocks
String result = transform(data);
```

**Modern code:**
```java
CompletableFuture.supplyAsync(
    this::fetchData
)
.thenApply(this::transform)
.thenAccept(IO::println);
```

**Summary:** Chain asynchronous operations without blocking by using CompletableFuture.

**Explanation:** CompletableFuture enables non-blocking asynchronous pipelines. Chain operations with thenApply, thenCompose, and thenAccept. Handle errors with exceptionally(). Combine multiple futures with allOf and anyOf.

**Why it is better:**
- **Chainable**: Compose asynchronous stages into a readable pipeline.
- **Non-blocking**: No thread sits idle waiting for results.
- **Error handling**: Use exceptionally() and handle() for clean error recovery.

---

## Concurrent HTTP with virtual threads

**Legacy approach (Java 8):** Thread Pool + URLConnection
**Modern approach (Java 21+):** Virtual Threads + HttpClient

**Legacy code:**
```java
ExecutorService pool =
    Executors.newFixedThreadPool(10);
List<Future<String>> futures =
    urls.stream()
    .map(u -> pool.submit(
        () -> fetchUrl(u)))
    .toList();
// manual shutdown, blocking get()
```

**Modern code:**
```java
try (var exec = Executors
    .newVirtualThreadPerTaskExecutor()) {
    var results = urls.stream()
        .map(u -> exec.submit(
            () -> client.send(req(u),
                ofString()).body()))
        .toList().stream()
        .map(Future::join).toList();
}
```

**Summary:** Fetch many URLs concurrently with virtual threads and HttpClient.

**Explanation:** Virtual threads make it practical to use one thread per HTTP request. Combined with HttpClient, they replace complex asynchronous callback patterns with simple blocking code that scales.

**Why it is better:**
- **One thread per request**: No pool sizing—one virtual thread per URL.
- **Simple code**: Write direct, readable blocking code.
- **High throughput**: Handle thousands of concurrent requests with minimal resources.

---

## Automatic ExecutorService cleanup

**Legacy approach (Java 8):** Manual shutdown
**Modern approach (Java 19+):** try-with-resources

**Legacy code:**
```java
ExecutorService exec =
    Executors.newCachedThreadPool();
try {
    exec.submit(task);
} finally {
    exec.shutdown();
    exec.awaitTermination(
        1, TimeUnit.MINUTES);
}
```

**Modern code:**
```java
try (var exec =
        Executors.newCachedThreadPool()) {
    exec.submit(task);
}
// auto shutdown + await on close
```

**Summary:** Use try-with-resources for automatic executor shutdown.

**Explanation:** Since Java 19, ExecutorService implements AutoCloseable. Its close() method calls shutdown() and waits for tasks to finish. No more manual try/finally shutdown patterns.

**Why it is better:**
- **Automatic cleanup**: Shutdown happens automatically when the block exits.
- **No leaks**: The executor is always shut down, even when an exception occurs.
- **Familiar pattern**: The same try-with-resources pattern used for files, connections, and more.

---

## Lock-free lazy initialization

**Legacy approach (Java 8):** synchronized + volatile
**Modern approach (Java 25 (Preview)):** StableValue

**Legacy code:**
```java
class Config {
    private static volatile Config inst;
    static Config get() {
        if (inst == null) {
            synchronized (Config.class) {
                if (inst == null)
                    inst = load();
            }
        }
        return inst;
    }
}
```

**Modern code:**
```java
class Config {
    private static final
        StableValue<Config> INST =
            StableValue.of(Config::load);

    static Config get() {
        return INST.get();
    }
}
```

**Summary:** Replace double-checked locking with StableValue for lazy singletons.

**Explanation:** StableValue encapsulates lazy initialization with correct thread safety. The JVM can optimize reads after initialization, potentially making them faster than volatile reads.

**Why it is better:**
- **No boilerplate**: No volatile, synchronized, or double-null check.
- **Faster reads**: The JVM can constant-fold after initialization.
- **Correct by construction**: No subtle ordering bugs—the JVM handles them.

---

## Modern process API

**Legacy approach (Java 8):** Runtime.exec()
**Modern approach (Java 9+):** ProcessHandle

**Legacy code:**
```java
Process p = Runtime.getRuntime()
    .exec("ls -la");
int code = p.waitFor();
// no way to get PID
// no easy process info
```

**Modern code:**
```java
ProcessHandle ph =
    ProcessHandle.current();
long pid = ph.pid();
ph.info().command()
    .ifPresent(IO::println);
ph.children().forEach(
    c -> IO.println(c.pid()));
```

**Summary:** Inspect and manage operating-system processes with ProcessHandle.

**Explanation:** ProcessHandle provides PIDs, process information (command, arguments, start time, and CPU usage), parent/child relationships, and process destruction. No undocumented Process internals are needed.

**Why it is better:**
- **Complete information**: Access the PID, command, arguments, start time, and CPU usage.
- **Process tree**: Navigate parents, children, and descendants.
- **Monitoring**: onExit() returns a CompletableFuture for asynchronous monitoring.

---

## Scoped values

**Legacy approach (Java 8):** ThreadLocal
**Modern approach (Java 25):** ScopedValue

**Legacy code:**
```java
static final ThreadLocal<User> CURRENT =
    new ThreadLocal<>();
void handle(Request req) {
    CURRENT.set(authenticate(req));
    try { process(); }
    finally { CURRENT.remove(); }
}
```

**Modern code:**
```java
static final ScopedValue<User> CURRENT =
    ScopedValue.newInstance();
void handle(Request req) {
    ScopedValue.where(CURRENT,
        authenticate(req)
    ).run(this::process);
}
```

**Summary:** Share data safely across call stacks without the pitfalls of ThreadLocal.

**Explanation:** ScopedValue provides immutable, inheritable, scope-bound context. Unlike ThreadLocal, scoped values are cleaned up automatically, work with virtual threads, and cannot be changed by callees.

**Why it is better:**
- **Immutable**: Callees can read, but never modify, the scoped value.
- **Automatic cleanup**: No manual remove()—the value is limited to the block.
- **Virtual-thread safe**: Works efficiently with millions of virtual threads.

---

## Stable values

**Legacy approach (Java 8):** Double-Checked Locking
**Modern approach (Java 25 (Preview)):** StableValue

**Legacy code:**
```java
private volatile Logger logger;
Logger getLogger() {
    if (logger == null) {
        synchronized (this) {
            if (logger == null)
                logger = createLogger();
        }
    }
    return logger;
}
```

**Modern code:**
```java
private final StableValue<Logger> logger =
    StableValue.of(this::createLogger);

Logger getLogger() {
    return logger.get();
}
```

**Summary:** Thread-safe lazy initialization without volatile or synchronized.

**Explanation:** StableValue provides a lazily initialized, immutable value with built-in thread safety. No double-checked locking, volatile fields, or synchronized blocks. The JVM may optimize reads after initialization.

**Why it is better:**
- **Zero boilerplate**: No volatile, synchronized, or null checks.
- **JVM-optimized**: The JVM can fold the value after initialization.
- **Single-execution guarantee**: The supplier runs exactly once, even under contention.

---

## Structured concurrency

**Legacy approach (Java 8):** Manual thread lifecycle
**Modern approach (Java 25 (Preview)):** StructuredTaskScope

**Legacy code:**
```java
ExecutorService exec =
    Executors.newFixedThreadPool(2);
Future<User> u = exec.submit(this::fetchUser);
Future<Order> o = exec.submit(this::fetchOrder);
try {
    return combine(u.get(), o.get());
} finally { exec.shutdown(); }
```

**Modern code:**
```java
try (var scope = new StructuredTaskScope
        .ShutdownOnFailure()) {
    var u = scope.fork(this::fetchUser);
    var o = scope.fork(this::fetchOrder);
    scope.join().throwIfFailed();
    return combine(u.get(), o.get());
}
```

**Summary:** Manage the lifecycle of concurrent tasks as one unit of work.

**Explanation:** Structured concurrency treats a group of concurrent tasks as one operation. If any subtask fails, the others are cancelled. The scope prevents thread leaks and establishes clear parent-child relationships.

**Why it is better:**
- **No thread leaks**: All forked tasks finish before the scope closes.
- **Fail fast**: ShutdownOnFailure cancels the others if one fails.
- **Clear structure**: The task lifecycle matches the lexical scope in the code.

---

## Thread.sleep with Duration

**Legacy approach (Java 8):** Milliseconds
**Modern approach (Java 19+):** Duration

**Legacy code:**
```java
// What unit is 5000? ms? us?
Thread.sleep(5000);

// 2.5 seconds: math required
Thread.sleep(2500);
```

**Modern code:**
```java
Thread.sleep(
    Duration.ofSeconds(5)
);
Thread.sleep(
    Duration.ofMillis(2500)
);
```

**Summary:** Use Duration for self-documenting time values.

**Explanation:** Thread.sleep(Duration) makes the time unit explicit. No more guessing whether 5000 means milliseconds or microseconds. Use Duration.ofSeconds, ofMillis, ofMinutes, and more.

**Why it is better:**
- **Self-documenting**: Duration.ofSeconds(5) is unambiguous.
- **Unit-safe**: No risk of accidentally passing microseconds as milliseconds.
- **Composable**: Duration arithmetic with plus(), multipliedBy(), and more.

---

## Virtual threads

**Legacy approach (Java 8):** Platform Threads
**Modern approach (Java 21+):** Virtual Threads

**Legacy code:**
```java
Thread thread = new Thread(() -> {
    System.out.println("hello");
});
thread.start();
thread.join();
```

**Modern code:**
```java
Thread.startVirtualThread(() -> {
    IO.println("hello");
}).join();
```

**Summary:** Create millions of lightweight virtual threads instead of heavyweight operating-system threads.

**Explanation:** Virtual threads are lightweight threads managed by the JVM rather than the operating system. You can create millions without tuning thread pools. They are ideal for I/O-bound work such as HTTP calls and database queries.

**Why it is better:**
- **Lightweight**: Virtual threads use KB of memory; platform threads use MB.
- **Scalable**: Create millions of threads without sizing pools.
- **Simple model**: Write blocking code that scales like asynchronous code.

---
