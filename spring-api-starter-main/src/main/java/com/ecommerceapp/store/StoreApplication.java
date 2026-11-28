package com.ecommerceapp.store;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class StoreApplication {


    public static void main(String[] args) {
        SpringApplication.run(StoreApplication.class, args);

    }
}
