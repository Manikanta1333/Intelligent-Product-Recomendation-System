package com.example.demo.service;

import com.example.demo.model.Product;
import com.example.demo.repository.ProductRepository;
import com.opencsv.CSVReader;
import com.opencsv.CSVReaderBuilder;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class DemoProductSeeder implements ApplicationRunner {

    private final ProductRepository productRepository;

    public DemoProductSeeder(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws Exception {
        if (productRepository.count() > 0) {
            return;
        }

        try (CSVReader reader = new CSVReaderBuilder(
                new InputStreamReader(
                        new ClassPathResource("data/demo-products.csv").getInputStream(),
                        StandardCharsets.UTF_8))
                .build()) {
            String[] header = reader.readNext();
            if (header == null) {
                throw new IllegalStateException("Demo product CSV is empty");
            }

            Map<String, Integer> columns = columnIndexes(header);
            List<Product> products = new ArrayList<>();
            String[] row;
            int rowNumber = 1;
            while ((row = reader.readNext()) != null) {
                rowNumber++;
                if (row.length != header.length) {
                    throw new IllegalStateException(
                            "Invalid demo product CSV row " + rowNumber + ": wrong column count");
                }
                products.add(toProduct(row, columns, rowNumber));
            }

            productRepository.saveAll(products);
        }
    }

    private Map<String, Integer> columnIndexes(String[] header) {
        Map<String, Integer> columns = new HashMap<>();
        for (int i = 0; i < header.length; i++) {
            columns.put(header[i].trim(), i);
        }
        for (String required : List.of(
                "product_id", "discount", "name", "main_category", "image",
                "ratings", "no_of_ratings", "actual_price", "brand")) {
            if (!columns.containsKey(required)) {
                throw new IllegalStateException(
                        "Demo product CSV is missing required column: " + required);
            }
        }
        return columns;
    }

    private Product toProduct(String[] row, Map<String, Integer> columns, int rowNumber) {
        try {
            Product product = new Product();
            product.setProductId(Integer.valueOf(value(row, columns, "product_id")));
            product.setDiscount(integerOrNull(value(row, columns, "discount")));
            product.setName(value(row, columns, "name"));
            product.setMainCategory(value(row, columns, "main_category"));
            product.setImage(value(row, columns, "image"));
            product.setRatings(doubleOrNull(value(row, columns, "ratings")));
            product.setNoOfRatings(integerOrNull(value(row, columns, "no_of_ratings")));
            product.setActualPrice(doubleOrNull(value(row, columns, "actual_price")));
            product.setBrand(value(row, columns, "brand"));
            return product;
        } catch (NumberFormatException e) {
            throw new IllegalStateException(
                    "Invalid numeric value in demo product CSV row " + rowNumber, e);
        }
    }

    private String value(String[] row, Map<String, Integer> columns, String column) {
        return row[columns.get(column)].trim();
    }

    private Integer integerOrNull(String value) {
        return value.isEmpty() ? null : Integer.valueOf(value);
    }

    private Double doubleOrNull(String value) {
        return value.isEmpty() ? null : Double.valueOf(value);
    }
}
