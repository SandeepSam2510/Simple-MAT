package com.mat.person;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PersonRepository extends JpaRepository<Person, Long> {

    Optional<Person> findByNameKey(String nameKey);

    /** Safe when two requests use a new name at the same moment. */
    @Modifying
    @Query(value = "INSERT INTO person (name, name_key, created_at) VALUES (:name, :nameKey, UTC_TIMESTAMP(6)) "
            + "ON DUPLICATE KEY UPDATE id = id", nativeQuery = true)
    void insertIfAbsent(@Param("name") String name, @Param("nameKey") String nameKey);
}
