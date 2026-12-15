package app.configuration;

import java.io.IOException;
import java.util.Properties;
import org.springframework.context.annotation.PropertySource;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;

@Configuration
@PropertySource("classpath:/sql.properties")
public class SqlPropertiesConfig {

	@Bean("sqlProperties")
	public Properties sqlProperties() throws IOException {

		Properties properties = new Properties();

		try (var inputStream = new ClassPathResource("sql.properties").getInputStream()) {

			properties.load(inputStream);
		}

		return properties;
	}
}