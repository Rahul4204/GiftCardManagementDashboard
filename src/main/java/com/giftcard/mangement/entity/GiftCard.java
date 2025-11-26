package com.giftcard.mangement.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.YearMonth;

@Entity
@Table(name = "giftcard")
public class GiftCard {

	@Column(name = "shopcode")
	private String shopcode;

	@Id
	@Column(name = "code")
	private String code;

	@Column(name = "amount")
	private double amount;

	@Column(name = "status")
	private String status;

	@Column(name = "expireDate")
	@Convert(converter = YearMonthAttributeConverter.class)
	@JsonFormat(pattern = "MM-yyyy")
	private YearMonth expireDate;
	
	public GiftCard() {
		
	}
	public GiftCard(String shopcode, String code, double amount, String status, YearMonth expireDate) {
		super();
		this.shopcode = shopcode;
		this.code = code;
		this.amount = amount;
		this.status = status;
		this.expireDate = expireDate;
	}

	public String getShopcode() {
		return shopcode;
	}

	public void setShopcode(String shopcode) {
		this.shopcode = shopcode;
	}

	public String getCode() {
		return code;
	}

	public void setCode(String code) {
		this.code = code;
	}

	public double getAmount() {
		return amount;
	}

	public void setAmount(double amount) {
		this.amount = amount;
	}

	public String getStatus() {
		return status;
	}

	public void setStatus(String status) {
		this.status = status;
	}

	public YearMonth getExpireDate() {
		return expireDate;
	}

	public void setExpireDate(YearMonth expireDate) {
		this.expireDate = expireDate;
	}
	
}
