
package com.ecommerceapp.store.mappers;

import com.ecommerceapp.store.dtos.UserDto;
import com.ecommerceapp.store.entities.User;

import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface UserMapper {

    UserDto toDto(User user);
}
