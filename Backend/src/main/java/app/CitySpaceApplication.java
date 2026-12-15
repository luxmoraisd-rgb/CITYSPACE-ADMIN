package app;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.PropertySource;

@PropertySource("classpath:sql.properties")
@SpringBootApplication
public class CitySpaceApplication {

    public static void main(String[] args) {
        SpringApplication.run(CitySpaceApplication.class, args);
    }
}