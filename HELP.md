# Getting Started

## Deploying on Railway

1. Create a Railway project from this GitHub repository, using the repository root. Railway builds the included `Dockerfile`.
2. Add a MySQL service and use its service name `MySQL` (or update the variable references below to match its name).
3. In the application service, add these variables:

   | Variable | Value |
   | --- | --- |
   | `DB_URL` | `jdbc:mysql://${{MySQL.MYSQLHOST}}:${{MySQL.MYSQLPORT}}/${{MySQL.MYSQLDATABASE}}?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true` |
   | `DB_USERNAME` | `${{MySQL.MYSQLUSER}}` |
   | `DB_PASSWORD` | `${{MySQL.MYSQLPASSWORD}}` |

Railway supplies `PORT` automatically. On its first start, the app imports
`data/demo-products.csv` only when the products table is empty; it won't overwrite
an existing catalog.

## Deploying the browsing frontend on Vercel

Deploy the same GitHub repository as a separate Vercel project:

1. Set the Vercel project root directory to `frontend` and the framework preset to **Other**.
2. Add the `BACKEND_URL` environment variable with the public HTTPS origin of the Railway application, without a trailing slash.
3. Deploy. Vercel serves the static browsing pages and proxies their product and recommendation requests to Railway.

This frontend currently covers product browsing and public recommendations only.
Login, cart, checkout, orders, and profile remain in the Spring application and
aren't part of the Vercel frontend.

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
