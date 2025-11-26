package com.giftcard.mangement.repository;


import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.giftcard.mangement.entity.GiftCard;

@Repository
public interface repository extends JpaRepository<GiftCard, String> {

}
