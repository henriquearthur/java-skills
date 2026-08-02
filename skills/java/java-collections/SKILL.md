---
name: java-collections
description: >-
  Guide to modernizing Java collections with List.of, Map.of, Set.of, SequencedCollection, Collectors.teeing, immutable copies, Map.entry, and reverse iteration. Use when creating, copying, or manipulating Java collections, or when migrating from Arrays.asList, Collections.unmodifiableList, or new ArrayList<>.
license: MIT
---
# Modern Java Collections

A practical reference for using modern Java Collections APIs.

## Collectors.teeing()

**Legacy approach (Java 8):** Two passes
**Modern approach (Java 12+):** teeing()

**Legacy code:**
```java
long count = items.stream().count();
double sum = items.stream()
    .mapToDouble(Item::price)
    .sum();
var result = new Stats(count, sum);
```

**Modern code:**
```java
var result = items.stream().collect(
    Collectors.teeing(
        Collectors.counting(),
        Collectors.summingDouble(Item::price),
        Stats::new
    )
);
```

**Summary:** Compute two aggregates in a single stream pass.

**Explanation:** Collectors.teeing() sends each element to two downstream collectors and combines their results. This avoids traversing the data twice or using a mutable accumulator.

**Why it is better:**
- **Single pass**: Process the stream once instead of twice.
- **Composable**: Combine any two collectors with a merge function.
- **Immutable result**: Combine directly into a record or value object.

---

## Immutable collection copies

**Legacy approach (Java 8):** Manual copy + wrapper
**Modern approach (Java 10+):** List.copyOf()

**Legacy code:**
```java
List<String> copy =
    Collections.unmodifiableList(
        new ArrayList<>(original)
    );
```

**Modern code:**
```java
List<String> copy =
    List.copyOf(original);
```

**Summary:** Create an immutable copy of any collection with one call.

**Explanation:** List.copyOf(), Set.copyOf(), and Map.copyOf() create immutable snapshots of existing collections. If the source is already an immutable collection, no copy is made.

**Why it is better:**
- **Smart copy**: Skip the copy when the source is already immutable.
- **One call**: No manual ArrayList construction and wrapper.
- **Any Collection**: Accept any Collection as input—without an intermediate conversion to ArrayList.

---

## Creating immutable lists

**Legacy approach (Java 8):** Verbose wrapper
**Modern approach (Java 9+):** List.of()

**Legacy code:**
```java
List<String> list =
    Collections.unmodifiableList(
        new ArrayList<>(
            Arrays.asList("a", "b", "c")
        )
    );
```

**Modern code:**
```java
List<String> list =
    List.of("a", "b", "c");
```

**Summary:** Create immutable lists in one clean expression.

**Explanation:** List.of() creates a truly immutable list—without a wrapper or defensive copy. It rejects null elements and is structurally immutable. The legacy approach required three nested calls.

**Why it is better:**
- **One call**: Replace three nested calls with one factory method.
- **Truly immutable**: It is not just a wrapper—the list itself is immutable.
- **Null-safe**: Reject null elements at creation time, failing fast.

---

## Creating immutable maps

**Legacy approach (Java 8):** Map builder pattern
**Modern approach (Java 9+):** Map.of()

**Legacy code:**
```java
Map<String, Integer> map = new HashMap<>();
map.put("a", 1);
map.put("b", 2);
map.put("c", 3);
map = Collections.unmodifiableMap(map);
```

**Modern code:**
```java
Map<String, Integer> map =
    Map.of("a", 1, "b", 2, "c", 3);
```

**Summary:** Create immutable maps inline without a builder.

**Explanation:** Map.of() accepts inline key-value pairs and returns an immutable map. For more than 10 entries, use Map.ofEntries() with Map.entry() pairs.

**Why it is better:**
- **Inline creation**: No temporary mutable map is needed.
- **Immutable result**: The map cannot be modified after creation.
- **No null keys/values**: Null entries are rejected immediately.

---

## Creating immutable sets

**Legacy approach (Java 8):** Verbose wrapper
**Modern approach (Java 9+):** Set.of()

**Legacy code:**
```java
Set<String> set =
    Collections.unmodifiableSet(
        new HashSet<>(
            Arrays.asList("a", "b", "c")
        )
    );
```

**Modern code:**
```java
Set<String> set =
    Set.of("a", "b", "c");
```

**Summary:** Create immutable sets with one factory method call.

**Explanation:** Set.of() creates a truly immutable set that rejects nulls and duplicate elements at creation time. No mutable set wrapper is needed.

**Why it is better:**
- **Concise**: One line instead of three nested calls.
- **Detect duplicates**: Throw an exception if duplicate elements are passed accidentally.
- **Immutable**: No additions or removals are possible after creation.

---

## Map.entry() factory

**Legacy approach (Java 8):** SimpleEntry
**Modern approach (Java 9+):** Map.entry()

**Legacy code:**
```java
Map.Entry<String, Integer> e =
    new AbstractMap.SimpleEntry<>(
        "key", 42
    );
```

**Modern code:**
```java
var e = Map.entry("key", 42);
```

**Summary:** Create map entries with a clean factory method.

**Explanation:** Map.entry() replaces the verbose AbstractMap.SimpleEntry constructor. It returns an immutable entry, ideal for Map.ofEntries() and stream operations.

**Why it is better:**
- **Concise**: One line instead of three, with clearer intent.
- **Immutable**: The returned entry cannot be modified.
- **Composable**: Works naturally with Map.ofEntries() for large maps.

---

## Reverse list iteration

**Legacy approach (Java 8):** Manual ListIterator
**Modern approach (Java 21+):** reversed()

**Legacy code:**
```java
for (ListIterator<String> it =
        list.listIterator(list.size());
    it.hasPrevious(); ) {
    String element = it.previous();
    System.out.println(element);
}
```

**Modern code:**
```java
for (String element : list.reversed()) {
    IO.println(element);
}
```

**Summary:** Iterate over a list in reverse order with a clean for-each loop.

**Explanation:** The SequencedCollection reversed() method returns a reverse-order view of the list. The view is backed by the original list, so no copy is made. Enhanced for-loop syntax makes reverse iteration as readable as forward iteration.

**Why it is better:**
- **Natural syntax**: Enhanced for-each instead of a verbose ListIterator.
- **No copy**: reversed() returns a view—without copy overhead.
- **Consistent API**: Works consistently with List, Deque, and SortedSet.

---

## Sequenced collections

**Legacy approach (Java 8):** Index arithmetic
**Modern approach (Java 21+):** getFirst/getLast

**Legacy code:**
```java
// Get last element
Object last = list.get(list.size() - 1);
// Get first
Object first = list.get(0);
// Reverse iteration: manual
```

**Modern code:**
```java
var last = list.getLast();
var first = list.getFirst();
var reversed = list.reversed();
```

**Summary:** Access the first and last elements and obtain reverse views with clear API methods.

**Explanation:** SequencedCollection adds getFirst(), getLast(), reversed(), addFirst(), and addLast() to List, Deque, SortedSet, and LinkedHashSet. No more size()-1 arithmetic or manual reverse iteration.

**Why it is better:**
- **Self-documenting**: getLast() is clearer than get(size()-1).
- **Reverse view**: reversed() provides a view—no copy is needed.
- **Uniform API**: Works the same way with List, Deque, and SortedSet.

---

## Typed toArray with streams

**Legacy approach (Pre-Streams):** Manual filter + copy
**Modern approach (Java 8+):** toArray(generator)

**Legacy code:**
```java
List<String> list = getNames();
List<String> filtered = new ArrayList<>();
for (String n : list) {
    if (n.length() > 3) {
        filtered.add(n);
    }
}
String[] arr = filtered.toArray(new String[0]);
```

**Modern code:**
```java
String[] arr = getNames().stream()
    .filter(n -> n.length() > 3)
    .toArray(String[]::new);
```

**Summary:** Convert streams to typed arrays with a method reference.

**Explanation:** The toArray(IntFunction) method creates a correctly typed array from a stream. The generator (String[]::new) tells the stream which array type to create.

**Why it is better:**
- **Type-safe**: No Object[] cast—the array type is correct.
- **Chainable**: Works at the end of any stream pipeline.
- **Concise**: One expression replaces the manual loop.

---

## Unmodifiable collectors

**Legacy approach (Java 8):** collectingAndThen
**Modern approach (Java 16+):** stream.toList()

**Legacy code:**
```java
List<String> list = stream.collect(
    Collectors.collectingAndThen(
        Collectors.toList(),
        Collections::unmodifiableList
    )
);
```

**Modern code:**
```java
List<String> list = stream.toList();
```

**Summary:** Collect directly into an unmodifiable list with stream.toList().

**Explanation:** Java 10 added toUnmodifiableList(), toUnmodifiableSet(), and toUnmodifiableMap() to replace the verbose collectingAndThen wrapper. For lists, Java 16 stream.toList() is an even simpler alternative—without a collect() call. Use toUnmodifiableSet() and toUnmodifiableMap() for other collection types.

**Why it is better:**
- **Shortest**: stream.toList() needs neither collect() nor a Collectors import.
- **Immutable**: The result cannot be modified—no accidental mutations.
- **Readable**: It reads naturally as the final step of any stream pipeline.

---
