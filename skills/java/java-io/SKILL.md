---
name: java-io
description: >-
  Guide to modernizing Java I/O with Files.readString, Files.writeString, Path.of, InputStream.transferTo, modern HttpClient, console I/O, file memory mapping, deserialization filters, and effectively-final try-with-resources. Use when reading or writing files, making HTTP requests, handling I/O streams, or migrating from legacy FileReader, BufferedReader, or URLConnection.
license: MIT
---
# Modern Java I/O

A practical reference for using modern Java I/O APIs.

## Deserialization filters

**Legacy approach (Java 8):** Accept everything
**Modern approach (Java 9+):** ObjectInputFilter

**Legacy code:**
```java
// Dangerous: accepts any class
ObjectInputStream ois =
    new ObjectInputStream(input);
Object obj = ois.readObject();
// deserialization attacks possible!
```

**Modern code:**
```java
ObjectInputFilter filter =
    ObjectInputFilter.Config
    .createFilter(
        "com.myapp.*;!*"
    );
ois.setObjectInputFilter(filter);
Object obj = ois.readObject();
```

**Summary:** Restrict which classes can be deserialized to prevent attacks.

**Explanation:** ObjectInputFilter lets you allow or block classes and limit object-graph depth, array sizes, and reference counts. This protects against deserialization vulnerabilities without external libraries.

**Why it is better:**
- **Security**: Prevent deserialization of unexpected or malicious classes.
- **Fine-grained control**: Control depth, array size, references, and class patterns.
- **JVM-wide**: Define a global filter for all deserialization in the JVM.

---

## Memory-mapped files

**Legacy approach (Java 8):** MappedByteBuffer
**Modern approach (Java 22+):** MemorySegment with Arena

**Legacy code:**
```java
try (FileChannel channel =
    FileChannel.open(path,
        StandardOpenOption.READ,
        StandardOpenOption.WRITE)) {
    MappedByteBuffer buffer =
        channel.map(
            FileChannel.MapMode.READ_WRITE,
            0, (int) channel.size());
    // Limited to 2GB
    // Freed by GC, no control
}
```

**Modern code:**
```java
FileChannel channel =
    FileChannel.open(path,
        StandardOpenOption.READ,
        StandardOpenOption.WRITE);
try (Arena arena = Arena.ofShared()) {
    MemorySegment segment =
        channel.map(
            FileChannel.MapMode.READ_WRITE,
            0, channel.size(), arena);
    // No size limit
    // ...
} // Deterministic cleanup
```

**Summary:** Map files larger than 2 GB with deterministic cleanup using MemorySegment.

**Explanation:** The Foreign Function & Memory API (JEP 454) introduces MemorySegment for safe, efficient memory access. Unlike MappedByteBuffer, MemorySegment supports files larger than 2 GB (Integer.MAX_VALUE), provides deterministic cleanup through Arena, and can perform better on modern hardware.

**Why it is better:**
- **No size limit**: Map files larger than 2 GB without workarounds.
- **Deterministic cleanup**: Arena guarantees memory is released when the scope exits instead of waiting for GC.
- **Better performance**: Aligned with modern memory models and hardware.

---

## Files.mismatch()

**Legacy approach (Java 8):** Manual byte comparison
**Modern approach (Java 12+):** Files.mismatch()

**Legacy code:**
```java
// Compare two files byte by byte
byte[] f1 = Files.readAllBytes(path1);
byte[] f2 = Files.readAllBytes(path2);
boolean equal = Arrays.equals(f1, f2);
// loads both files entirely into memory
```

**Modern code:**
```java
long pos = Files.mismatch(path1, path2);
// -1 if identical
// otherwise: position of first difference
```

**Summary:** Compare two files efficiently without loading them into memory.

**Explanation:** Files.mismatch() returns the position of the first differing byte, or -1 when the files are identical. It reads lazily and stops at the first difference.

**Why it is better:**
- **Memory-efficient**: It does not load entire files into byte arrays.
- **Locates differences**: Returns the exact byte position of the first difference.
- **One call**: No manual byte-array comparison logic.

---

## Modern HTTP client

**Legacy approach (Java 8):** HttpURLConnection
**Modern approach (Java 11+):** HttpClient

**Legacy code:**
```java
URL url = new URL("https://api.com/data");
HttpURLConnection con =
    (HttpURLConnection) url.openConnection();
con.setRequestMethod("GET");
BufferedReader in = new BufferedReader(
    new InputStreamReader(con.getInputStream()));
// read lines, close streams...
```

**Modern code:**
```java
var client = HttpClient.newHttpClient();
var request = HttpRequest.newBuilder()
    .uri(URI.create("https://api.com/data"))
    .build();
var response = client.send(
    request, BodyHandlers.ofString());
String body = response.body();
```

**Summary:** Use the built-in HttpClient for clean, modern HTTP requests.

**Explanation:** HttpClient supports HTTP/1.1 and HTTP/2, asynchronous requests, WebSocket, custom executors, and connection pooling. No URLConnection casts or manual InputStream reading are needed.

**Why it is better:**
- **Builder API**: A fluent builder for requests, headers, and timeouts.
- **HTTP/2 support**: Built-in HTTP/2 with multiplexing and server push.
- **Async-ready**: sendAsync() returns CompletableFuture.

---

## InputStream.transferTo()

**Legacy approach (Java 8):** Manual copy loop
**Modern approach (Java 9+):** transferTo()

**Legacy code:**
```java
byte[] buf = new byte[8192];
int n;
while ((n = input.read(buf)) != -1) {
    output.write(buf, 0, n);
}
```

**Modern code:**
```java
input.transferTo(output);
```

**Summary:** Copy an InputStream to an OutputStream with one call.

**Explanation:** transferTo() reads all bytes from the input stream and writes them to the output stream. There is no buffer management or loop; it uses an optimized internal buffer.

**Why it is better:**
- **One line**: Replace the entire read/write loop with one method call.
- **Optimized**: The internal buffer size is tuned for performance.
- **Fewer bugs**: No off-by-one errors in buffer management.

---

## IO class for console I/O

**Legacy approach (Java 8):** System.out / Scanner
**Modern approach (Java 25+):** IO class

**Legacy code:**
```java
import java.util.Scanner;

Scanner sc = new Scanner(System.in);
System.out.print("Name: ");
String name = sc.nextLine();
System.out.println("Hello, " + name);
sc.close();
```

**Modern code:**
```java
String name = IO.readln("Name: ");
IO.println("Hello, " + name);
```

**Summary:** The new IO class provides simple, concise methods for console input and output.

**Explanation:** Java 25 introduces IO (java.io.IO) as part of the implicitly declared classes feature. It provides static println(), print(), readln(), and read() methods that replace the verbose combination of System.out and Scanner. IO.readln(prompt) displays the prompt and reads input in one call. The class is available automatically in compact source files…

**Why it is better:**
- **Dramatically simpler**: Two methods replace seven lines of Scanner setup, reading, and cleanup.
- **No resource leaks**: There is no Scanner to close—IO methods manage resources internally.
- **Beginner-friendly**: New developers can perform console I/O without learning Scanner, System.out, or import statements.

---

## Path.of() factory method

**Legacy approach (Java 8):** Paths.get()
**Modern approach (Java 11+):** Path.of()

**Legacy code:**
```java
Path path = Paths.get("src", "main",
    "java", "App.java");
```

**Modern code:**
```java
var path = Path.of("src", "main",
    "java", "App.java");
```

**Summary:** Use Path.of(), the modern factory method on the Path interface.

**Explanation:** Path.of() is a factory method added directly to the Path interface, replacing the separate Paths utility class. It is easier to discover and consistent with List.of(), Map.of(), and similar APIs.

**Why it is better:**
- **Consistent API**: It follows the .of() factory pattern used by List.of() and Set.of().
- **Easy to discover**: It is available on Path itself, not a separate Paths class.
- **One fewer class**: No utility-class import for Paths is needed.

---

## Reading files

**Legacy approach (Java 8):** BufferedReader
**Modern approach (Java 11+):** Files.readString()

**Legacy code:**
```java
StringBuilder sb = new StringBuilder();
try (BufferedReader br =
    new BufferedReader(
        new FileReader("data.txt"))) {
    String line;
    while ((line = br.readLine()) != null)
        sb.append(line).append("\n");
}
String content = sb.toString();
```

**Modern code:**
```java
String content =
    Files.readString(Path.of("data.txt"));
```

**Summary:** Read an entire file into a String with one line.

**Explanation:** Files.readString() reads an entire file into a String. It handles the charset (UTF-8 by default) and resource cleanup. For large files, use Files.lines() for lazy streaming.

**Why it is better:**
- **One line**: Replace eight lines of BufferedReader boilerplate.
- **Automatic cleanup**: The file handle is closed automatically.
- **UTF-8 by default**: Correct encoding by default—no charset confusion.

---

## try-with-resources improvement

**Legacy approach (Java 8):** Redeclare variable
**Modern approach (Java 9+):** Effectively final

**Legacy code:**
```java
Connection conn = getConnection();
// Must re-declare in try
try (Connection c = conn) {
    use(c);
}
```

**Modern code:**
```java
Connection conn = getConnection();
// Use existing variable directly
try (conn) {
    use(conn);
}
```

**Summary:** Use effectively final variables directly in try-with-resources.

**Explanation:** Java 9 allows effectively final variables to be used directly in try-with-resources without redeclaration. This is cleaner when the resource was created outside the try block.

**Why it is better:**
- **No redeclaration**: Use the existing variable name directly.
- **Less confusion**: No separate variable name inside the try block.
- **Concise**: Fewer lines with the same resource safety.

---

## Writing files

**Legacy approach (Java 8):** FileWriter + BufferedWriter
**Modern approach (Java 11+):** Files.writeString()

**Legacy code:**
```java
try (FileWriter fw =
        new FileWriter("out.txt");
    BufferedWriter bw =
        new BufferedWriter(fw)) {
    bw.write(content);
}
```

**Modern code:**
```java
Files.writeString(
    Path.of("out.txt"),
    content
);
```

**Summary:** Write a String to a file with one line.

**Explanation:** Files.writeString() writes content to a file using UTF-8 by default. Options can be passed for append, creation, and more.

**Why it is better:**
- **One line**: No writer wrapper or try-with-resources is needed.
- **Safe defaults**: UTF-8 encoding and proper file-handle cleanup.
- **Options**: Pass OpenOption flags for append, creation, and more.

---
