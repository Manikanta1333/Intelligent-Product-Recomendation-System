# Getting Started

## Deploying the static frontend on Vercel

1. Import this GitHub repository into Vercel.
2. Set the project root directory to `frontend` and the framework preset to **Other**.
3. Deploy. Vercel serves the bundled demo catalog and the product-browsing and popular-picks pages.

The static frontend does not need a backend URL or database. It displays the
sample catalog from `frontend/demo-products.csv`; its recommendations are ranked
by the sample products' ratings. Personalized recommendations and features such
as login, cart, and checkout still require the Spring backend.

## Database configuration

The application connects to a local MySQL database named `recommender_db` by default.
Set these environment variables when your MySQL connection differs from the defaults:

| Variable | Default |
| --- | --- |
| `DB_URL` | `jdbc:mysql://localhost:3306/recommender_db?...` |
| `DB_USERNAME` | `root` |
| `DB_PASSWORD` | empty |

Keep database credentials in environment variables rather than committing them to this repository.

### Reference Documentation
For further reference, please consider the following sections:

* [Official Apache Maven documentation](https://maven.apache.org/guides/index.html)
* [Spring Boot Maven Plugin Reference Guide](https://docs.spring.io/spring-boot/4.0.3/maven-plugin)
* [Create an OCI image](https://docs.spring.io/spring-boot/4.0.3/maven-plugin/build-image.html)
* [Spring Data JPA](https://docs.spring.io/spring-boot/4.0.3/reference/data/sql.html#data.sql.jpa-and-spring-data)
* [Thymeleaf](https://docs.spring.io/spring-boot/4.0.3/reference/web/servlet.html#web.servlet.spring-mvc.template-engines)
* [Spring Web](https://docs.spring.io/spring-boot/4.0.3/reference/web/servlet.html)

### Guides
The following guides illustrate how to use some features concretely:

* [Accessing Data with JPA](https://spring.io/guides/gs/accessing-data-jpa/)
* [Accessing data with MySQL](https://spring.io/guides/gs/accessing-data-mysql/)
* [Handling Form Submission](https://spring.io/guides/gs/handling-form-submission/)
* [Building a RESTful Web Service](https://spring.io/guides/gs/rest-service/)
* [Serving Web Content with Spring MVC](https://spring.io/guides/gs/serving-web-content/)
* [Building REST services with Spring](https://spring.io/guides/tutorials/rest/)

### Maven Parent overrides

Due to Maven's design, elements are inherited from the parent POM to the project POM.
While most of the inheritance is fine, it also inherits unwanted elements like `<license>` and `<developers>` from the parent.
To prevent this, the project POM contains empty overrides for these elements.
If you manually switch to a different parent and actually want the inheritance, you need to remove those overrides.
