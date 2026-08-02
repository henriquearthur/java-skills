---
name: java-enterprise
description: >-
  Guide to modernizing Java Enterprise code with CDI, Jakarta EE, JPA, Jakarta Data, Jakarta REST, Reactive Messaging, declarative transactions, Spring annotations, and JSpecify null safety. Use when writing Jakarta EE or Spring applications, or migrating from EJB, JNDI, JSF managed beans, raw JDBC, SOAP, or Spring XML configuration.
license: MIT
---

# Modern Java Enterprise

A practical reference for modernizing Java Enterprise applications.

## EJB Timer vs. Jakarta Scheduler

**Before (Java EE):** EJB TimerService
**After (Jakarta EE 10+):** ManagedScheduledExecutorService

**Before:**
```java
@Stateless
public class ReportGenerator {
    @Resource
    TimerService timerService;

    @PostConstruct
// ...
```

**After:**
```java
@ApplicationScoped
public class ReportGenerator {
    @Resource
    ManagedScheduledExecutorService scheduler;

    @PostConstruct
// ...
```

**Summary:** Replace heavyweight EJB timers with Jakarta Concurrency ManagedScheduledExecutorService for simpler scheduling.

---

## EJB vs. CDI

**Before (Java EE):** EJB
**After (Jakarta EE 8+):** CDI bean

**Before:**
```java
@Stateless
public class OrderEJB {
    @EJB
    private InventoryEJB inventory;

    public void placeOrder(Order order) {
// ...
```

**After:**
```java
@ApplicationScoped
public class OrderService {
    @Inject
    private InventoryService inventory;

    @Transactional
// ...
```

**Summary:** Replace heavyweight EJBs with lightweight CDI beans for dependency injection and transactions.

---

## JDBC ResultSet mapping vs. JPA Criteria API

**Before (Java EE):** JDBC ResultSet
**After (Jakarta EE 8+):** JPA Criteria API

**Before:**
```java
String sql = "SELECT * FROM users"
    + " WHERE status = ? AND age > ?";
try (Connection con = ds.getConnection();
     PreparedStatement ps =
             con.prepareStatement(sql)) {
    ps.setString(1, status);
// ...
```

**After:**
```java
@PersistenceContext
EntityManager em;

public List<User> findActiveAboveAge(
        String status, int minAge) {
    var cb = em.getCriteriaBuilder();
// ...
```

**Summary:** Replace manual JDBC ResultSet mapping with the type-safe JPA Criteria API for dynamic queries.

---

## JDBC vs. jOOQ

**Before (raw JDBC):** Raw JDBC
**After (jOOQ):** jOOQ SQL DSL

**Before:**
```java
String sql = "SELECT id, name, email FROM users "
           + "WHERE department = ? AND salary > ?";
try (Connection con = ds.getConnection();
     PreparedStatement ps =
             con.prepareStatement(sql)) {
    ps.setString(1, department);
// ...
```

**After:**
```java
DSLContext dsl = DSL.using(ds, SQLDialect.POSTGRES);

return dsl
    .select(USERS.ID, USERS.NAME, USERS.EMAIL)
    .from(USERS)
    .where(USERS.DEPARTMENT.eq(department)
// ...
```

**Summary:** Replace string-based raw JDBC SQL with jOOQ’s type-safe, fluent SQL DSL.

---

## JDBC vs. JPA

**Before (Java EE):** JDBC
**After (Jakarta EE 8+):** JPA EntityManager

**Before:**
```java
String sql = "SELECT * FROM users WHERE id = ?";
try (Connection con = dataSource.getConnection();
     PreparedStatement ps =
             con.prepareStatement(sql)) {
    ps.setLong(1, id);
    ResultSet rs = ps.executeQuery();
// ...
```

**After:**
```java
@PersistenceContext
EntityManager em;

public User findUser(Long id) {
    return em.find(User.class, id);
}
// ...
```

**Summary:** Replace verbose JDBC boilerplate with JPA object-relational mapping and EntityManager.

---

## JNDI lookup vs. CDI injection

**Before (Java EE):** JNDI Lookup
**After (Jakarta EE 8+):** CDI @Inject

**Before:**
```java
public class OrderService {
    private DataSource ds;

    public void init() throws NamingException {
        InitialContext ctx = new InitialContext();
        ds = (DataSource) ctx.lookup(
// ...
```

**After:**
```java
@ApplicationScoped
public class OrderService {
    @Inject
    @Resource(name = "jdbc/OrderDB")
    DataSource ds;

// ...
```

**Summary:** Replace fragile, string-based JNDI lookups with type-safe CDI injection for container-managed resources.

---

## JPA vs. Jakarta Data

**Before (Jakarta EE 8+):** JPA EntityManager
**After (Jakarta EE 11+):** Jakarta Data repository

**Before:**
```java
@PersistenceContext
EntityManager em;

public User findById(Long id) {
    return em.find(User.class, id);
}
// ...
```

**After:**
```java
@Repository
public interface Users extends CrudRepository<User, Long> {
    List<User> findByName(String name);
}
```

**Summary:** Declare a repository interface and let Jakarta Data generate the DAO implementation automatically.

---

## JSF managed bean vs. CDI named bean

**Before (Java EE):** @ManagedBean
**After (Jakarta EE 10+):** @Named + CDI

**Before:**
```java
@ManagedBean
@SessionScoped
public class UserBean implements Serializable {
    @ManagedProperty("#{userService}")
    private UserService userService;

// ...
```

**After:**
```java
@Named
@SessionScoped
public class UserBean implements Serializable {
    @Inject
    private UserService userService;

// ...
```

**Summary:** Replace the deprecated JSF @ManagedBean with CDI @Named for a unified dependency-injection model.

---

## Manual JPA transaction vs. declarative @Transactional

**Before (Java EE):** Manual transaction
**After (Jakarta EE 8+):** @Transactional

**Before:**
```java
@PersistenceContext
EntityManager em;

public void transferFunds(Long from, Long to,
                          BigDecimal amount) {
    EntityTransaction tx = em.getTransaction();
// ...
```

**After:**
```java
@ApplicationScoped
public class AccountService {
    @PersistenceContext
    EntityManager em;

    @Transactional
// ...
```

**Summary:** Replace verbose begin/commit/rollback blocks with a single @Transactional annotation.

---

## Message-driven bean vs. Reactive Messaging

**Before (Java EE):** Message-Driven Bean
**After (MicroProfile 4+):** Reactive Messaging

**Before:**
```java
@MessageDriven(activationConfig = {
    @ActivationConfigProperty(
        propertyName = "destinationType",
        propertyValue = "jakarta.jms.Queue"),
    @ActivationConfigProperty(
        propertyName = "destination",
// ...
```

**After:**
```java
@ApplicationScoped
public class OrderProcessor {
    @Incoming("orders")
    public void process(Order order) {
        // automatically deserialized from
        // the "orders" channel
// ...
```

**Summary:** Replace JMS message-driven beans with MicroProfile Reactive Messaging for simpler event processing.

---

## Servlet vs. JAX-RS

**Before (Java EE):** HttpServlet
**After (Jakarta EE 8+):** JAX-RS Resource

**Before:**
```java
@WebServlet("/users")
public class UserServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req,
                         HttpServletResponse res)
            throws ServletException, IOException {
// ...
```

**After:**
```java
@Path("/users")
public class UserResource {
    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response getUser(
            @QueryParam("id") String id) {
// ...
```

**Summary:** Replace verbose HttpServlet boilerplate with declarative JAX-RS resource classes.

---

## Singleton EJB vs. CDI @ApplicationScoped

**Before (Java EE):** @Singleton EJB
**After (Jakarta EE 8+):** @ApplicationScoped CDI

**Before:**
```java
@Singleton
@Startup
@ConcurrencyManagement(
    ConcurrencyManagementType.CONTAINER)
public class ConfigCache {
    private Map<String, String> cache;
// ...
```

**After:**
```java
@ApplicationScoped
public class ConfigCache {
    private volatile Map<String, String> cache;

    @PostConstruct
    public void load() {
// ...
```

**Summary:** Replace singleton EJBs with CDI @ApplicationScoped beans for simpler shared-state management.

---

## SOAP web services vs. Jakarta REST

**Before (Java EE):** JAX-WS / SOAP
**After (Jakarta EE 8+):** Jakarta REST / JSON

**Before:**
```java
@WebService
public class UserWebService {
    @WebMethod
    public UserResponse getUser(
            @WebParam(name = "id") String id) {
        User user = findUser(id);
// ...
```

**After:**
```java
@Path("/users")
@Produces(MediaType.APPLICATION_JSON)
public class UserResource {
    @Inject
    UserService userService;

// ...
```

**Summary:** Replace heavyweight SOAP/WSDL endpoints with clean Jakarta REST resources returning JSON.

---

## API versioning in Spring Framework 7

**Before (Spring Boot 2/3):** Manual URL-path versioning
**After (Spring Framework 7+):** Native API versioning

**Before:**
```java
// Version 1 controller
@RestController
@RequestMapping("/api/v1/products")
public class ProductControllerV1 {
    @GetMapping("/{id}")
    public ProductDtoV1 getProduct(
// ...
```

**After:**
```java
// Configure versioning once
@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
    public void configureApiVersioning(
            ApiVersionConfigurer config) {
// ...
```

**Summary:** Replace duplicated version-prefixed controllers with Spring Framework 7’s native API versioning support.

---

## Spring null safety with JSpecify

**Before (Spring 5/6):** Spring @NonNull/@Nullable
**After (Spring 7):** JSpecify @NullMarked

**Before:**
```java
import org.springframework.lang.NonNull;
import org.springframework.lang.Nullable;

public class UserService {

    @Nullable
// ...
```

**After:**
```java
import org.jspecify.annotations.NullMarked;
import org.jspecify.annotations.Nullable;

@NullMarked
public class UserService {

// ...
```

**Summary:** Spring 7 adopts JSpecify annotations, making non-null the default and reducing annotation noise.

---

## Spring XML configuration vs. annotations

**Before (Spring XML):** XML bean definitions
**After (Spring Boot 3+):** Annotation-driven beans

**Before:**
```java
<!-- applicationContext.xml -->
<beans xmlns="http://www.springframework.org/schema/beans"
    xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
    xsi:schemaLocation="http://www.springframework.org/schema/beans
        http://www.springframework.org/schema/beans/spring-beans.xsd">

// ...
```

**After:**
```java
@SpringBootApplication
public class Application {
    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }
}
// ...
```

**Summary:** Replace verbose Spring XML bean definitions with concise annotation-driven Spring Boot configuration.

---
