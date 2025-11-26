package com.giftcard.mangement.controller;
import java.util.Calendar;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.giftcard.mangement.entity.GiftCard;
import java.time.YearMonth;
import com.giftcard.mangement.repository.repository;
import com.giftcard.mangement.repository.exception.ResourceNotFoundException;

@RestController
@RequestMapping("/giftcard")
public class controller {
	Calendar calendar = Calendar.getInstance();

	@Autowired
	private repository repo;

	public static Long random12() {
		return ThreadLocalRandom.current().nextLong(100000, 999999);
	}

	@GetMapping("/cardgenerate/{shopcode}")
	public String generate(@PathVariable String shopcode) {
		long random = random12();
		Calendar calendar = Calendar.getInstance();
		int year = calendar.get(Calendar.YEAR);
		String code = shopcode + random + year;
		while (repo.existsById(code)) {
			random = random12();
			code = shopcode + random + year;
		}
		return code;
	}
	
	@PostMapping("/post")
	public GiftCard giftcard(@RequestBody GiftCard giftcard) {
		return repo.save(giftcard);
	}
	
	@GetMapping("/check/{code}")
	public ResponseEntity<GiftCard> check(@PathVariable String code) {
		GiftCard card = repo.findById(code)
			.orElseThrow(() -> new ResourceNotFoundException("Gift card not found with code: " + code));
		YearMonth expiredate = card.getExpireDate();
		YearMonth nowYm = YearMonth.now();
		if (expiredate != null && nowYm.isAfter(expiredate)) {
			throw new ResourceNotFoundException("Gift card " + code + " is expirated");
		} else {
			return ResponseEntity.ok(card);
		}
	}
	
	@GetMapping("/giftcards")
	public List<GiftCard> getcards(){
		return repo.findAll();
	}
	
	@DeleteMapping("/delete/{card}")
	public ResponseEntity<Map<java.lang.String, Boolean>> deletecard(@PathVariable("card") String code){
		GiftCard giftCard = repo.findById(code)
				.orElseThrow(() -> new ResourceNotFoundException("Gift card not found with code: " + code));
		repo.delete(giftCard);
		Map<String, Boolean> response = new HashMap<>();
		response.put("card "+code+" is deleted ", Boolean.TRUE);
		return ResponseEntity.ok(response);
	}
	
	@PostMapping("/delete/{card}")
	public ResponseEntity<Map<java.lang.String, Boolean>> redeemcard(@PathVariable("card") String code){
		GiftCard giftCard = repo.findById(code)
				.orElseThrow(() -> new ResourceNotFoundException("Gift card not found with code: " + code));
		repo.delete(giftCard);
		Map<String, Boolean> response = new HashMap<>();
		response.put("card "+code+" is redeemed sucessfull ", Boolean.TRUE);
		return ResponseEntity.ok(response);
	}
	
	@PutMapping("/update/{card}")
	public ResponseEntity<GiftCard> updatecard(@PathVariable("card") String code, @RequestBody GiftCard carddetails){
		GiftCard giftCard=repo.findById(code)
				.orElseThrow(() -> new ResourceNotFoundException("Gift card not found with code: " + code));
		giftCard.setExpireDate(carddetails.getExpireDate());
		giftCard.setAmount(carddetails.getAmount());
		GiftCard updatedcard=repo.save(giftCard);
		return ResponseEntity.ok(updatedcard);
	}
	
}
