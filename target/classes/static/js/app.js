async function callfunction(){
    const shopcode = document.getElementById("shopcode").value;
    const amount = document.getElementById("amount").value;
    if (!shopcode || !amount) {
        document.getElementById("result").innerText = "Please select shopcode and enter amount";
        return;
        }
    const url = `http://localhost:8080/giftcard/cardgenerate/${encodeURIComponent(shopcode)}`;
    try {
        const response = await fetch(url, { method: 'GET' });
        if (!response.ok) {
            const errorText = await response.text();
            document.getElementById("result").innerText = `Error ${response.status}: ${errorText}`;
            return;
            }
        const data = await response.text();
        document.getElementById("result").innerText = "Generated Giftcard Number: " + data;
        await uploadcard();
        } catch (err) {
            document.getElementById("result").innerText = "Network error: " + err.message;
             }
}
async function uploadcard(){
    const amount= document.getElementById("amount").value;
    const shopcode = document.getElementById("shopcode").value;
    const resultText = document.getElementById("result").innerText || '';
    const prefix = 'Generated Giftcard Number:';
    const code = resultText.includes(prefix) ? resultText.replace(prefix, '').trim() : '';
    if (!code) {
        document.getElementById("result").innerText = 'something is went wrong, please try again';
        return;
    }
    const expiredate = expired();
    const status = 'ACTIVE';

    const url = 'http://localhost:8080/giftcard/post';
    const payload = {
        shopname: document.getElementById("shopcode").options[document.getElementById("shopcode").selectedIndex].text || shopcode,
        shopcode: shopcode,
        code: code,
        amount: parseFloat(amount),
        status: status,
        expireDate: expiredate
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        if (!response.ok) {
            const err = await response.text();
            document.getElementById("result").innerText = `Save failed: ${response.status} ${err}`;
            return;
        }
        const saved = await response.json();
        document.getElementById("result").innerText = `Saved GiftCard: ${saved.code}`;
    } catch (err) {
        document.getElementById("result").innerText = 'Network error: ' + err.message;
    }
}
function expired(){const currentDate = new Date();
    let month = currentDate.getMonth() + 1;
    let year = currentDate.getFullYear() + 1; 
    month = month < 10 ? '0' + month : month;
    const formattedDate = `${month}-${year}`;
    return formattedDate;
}

async function updatecard(){
    const code = document.getElementById('update-code').value.trim();
    const amount = document.getElementById('update-amount').value;
    const expire = document.getElementById('update-expire').value;
    if(!code){ document.getElementById('result').innerText = 'Please enter code to update.'; return; }
    const url = `http://localhost:8080/giftcard/update/${encodeURIComponent(code)}`;
    const payload = {
        amount: amount ? parseFloat(amount) : undefined,
        expireDate: expire || undefined
    };
    try{
        const response = await fetch(url, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if(!response.ok){ const text = await response.text(); document.getElementById('result').innerText = `Update failed: ${response.status} ${text}`; return; }
        const updated = await response.json();
        document.getElementById('result').innerText = `Updated: ${updated.code} amount=${updated.amount} expire=${updated.expireDate}`;
    } catch(err){ document.getElementById('result').innerText = 'Network error: ' + err.message; }
}

async function redeemcard(){
    const code = document.getElementById('redeem').value.trim();
    if(!code){ 
        document.getElementById('redeem-result').innerText = 'Please enter card number to redeem.'; 
        return; 
    }
    const checkUrl = `http://localhost:8080/giftcard/check/${encodeURIComponent(code)}`;
    try{
        const checkResponse = await fetch(checkUrl, { method: 'GET' });
        if(!checkResponse.ok){ 
            const text = await checkResponse.text(); 
            document.getElementById('redeem-result').innerText = `Card not found or expired: ${response.status}`; 
            return; 
        }
        const card = await checkResponse.json();
        const confirm_msg = `Card Found!\n\nAmount: $${card.amount}\nShop: ${card.shopname || card.shopcode}\nStatus: ${card.status}\nExpire: ${card.expireDate}\n\nClick OK to redeem this card.`;
        if(window.confirm(confirm_msg)){
            const redeemUrl = `http://localhost:8080/giftcard/delete/${encodeURIComponent(code)}`;
            const redeemResponse = await fetch(redeemUrl, { method: 'DELETE' });
            if(!redeemResponse.ok){ 
                const err = await redeemResponse.text(); 
                document.getElementById('redeem-result').innerText = `Redemption failed: ${redeemResponse.status}`; 
                return; 
            }
            const result = await redeemResponse.json();
            document.getElementById('redeem-result').innerText = 'SUCCESS: Card redeemed. Amount: ' + card.amount+' rupees';
        } else {
            document.getElementById('redeem-result').innerText = 'Redemption cancelled.';
        }
    } catch(err){ 
        document.getElementById('redeem-result').innerText = 'Network error: ' + err.message; 
    }
}

async function deletecard(){
    const code = document.getElementById('delete-code').value.trim();
    if(!code){ document.getElementById('delete-result').innerText = 'Please enter code to delete.'; return; }
    const url = `http://localhost:8080/giftcard/delete/${encodeURIComponent(code)}`;
    try{
        const response = await fetch(url, { method: 'DELETE' });
        if(!response.ok){ const text = await response.text(); document.getElementById('delete-result').innerText = `Delete failed: ${response.status} ${text}`; return; }
        const res = await response.json();
        document.getElementById('delete-result').innerText = Object.keys(res)[0] + ' => ' + Object.values(res)[0];
    } catch(err){ document.getElementById('delete-result').innerText = 'Network error: ' + err.message; }
}

async function validatecard(){
    const code = document.getElementById('validate').value.trim();
    if(!code){ 
        document.getElementById('validate-result').innerText = 'Please enter card number to validate.'; 
        return; 
    }
    const url = `http://localhost:8080/giftcard/check/${encodeURIComponent(code)}`;
    try{
        const response = await fetch(url, { method: 'GET' });
        if(!response.ok){ 
            const text = await response.text(); 
            document.getElementById('validate-result').innerText = `Card Not Found or Already Expired`; 
            return; 
        }
        const card = await response.json();
        const now = new Date();
        const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
        const currentYear = now.getFullYear();
        const currentMonthYear = `${currentMonth}-${currentYear}`;
        const expireDate = card.expireDate;
        let status = 'ACTIVE';
        let statusClass = 'success';
        if(expireDate){
            const [expMonth, expYear] = expireDate.split('-');
            if(parseInt(expYear) < currentYear || (parseInt(expYear) === currentYear && parseInt(expMonth) < parseInt(currentMonth))){
                status = 'EXPIRED';
                statusClass = 'error';
            }
        }
        
    const resultMsg = `
Card Number: ${card.code}
Shop: ${card.shopname || card.shopcode}
Amount: ${card.amount} Rupees
Current Status (DB): ${card.status}
Expire Date: ${expireDate}
Current Date: ${currentMonthYear}
━━━━━━━━━━━━━━━━━━━━━━━
Validation Result: ${status}`;

    const validateEl = document.getElementById('validate-result');
    validateEl.innerText = resultMsg;
    validateEl.classList.remove('result-success','result-error');
    validateEl.classList.add(statusClass === 'error' ? 'result-error' : 'result-success');
    } catch(err){ 
        document.getElementById('validate-result').innerText = 'Network error: ' + err.message; 
    }
}

async function listcards(){
    const url = `http://localhost:8080/giftcard/giftcards`;
    const container = document.getElementById('list-result');
    container.classList.remove('result-success','result-error');
    container.innerText = 'Loading...';
    try{
        const response = await fetch(url, { method: 'GET' });
        if(!response.ok){
            const txt = await response.text();
            container.innerText = `List failed: ${response.status} ${txt}`;
            container.classList.add('result-error');
            return;
        }
        const cards = await response.json();
        if(!Array.isArray(cards) || cards.length === 0){
            container.innerText = 'No gift cards found.';
            container.classList.add('result-error');
            return;
        }

        let tbody = '';
        for(const c of cards){
            const shop = c.shopname || c.shopcode || '';
            const amount = c.amount != null ? c.amount : '';
            const expire = c.expireDate || '';
            const status = c.status || '';
            tbody += `<tr><td>${escapeHtml(c.code)}</td><td>${escapeHtml(shop)}</td><td>${escapeHtml(String(amount))}</td><td>${escapeHtml(expire)}</td><td>${escapeHtml(status)}</td></tr>`;
        }
        const tableHtml = `<table class="card-table"><thead><tr><th>Code</th><th>Shop</th><th>Amount</th><th>Expire</th><th>Status</th></tr></thead><tbody>${tbody}</tbody></table>`;

        try{
            const win = window.open('', '_blank');
            if(!win){
                container.innerHTML = tableHtml;
                container.classList.add('result-success');
                return;
            }
            const doc = win.document;
            const pageHtml = `<!doctype html><html><head><meta charset="utf-8"><title>GiftCards List</title><link rel="stylesheet" href="/style.css"></head><body><header><h1>Available GiftCards</h1></header><main><div style="max-width:1100px;margin:1rem auto;">${tableHtml}</div></main><footer><p>Satisfaction is Success</p></footer></body></html>`;
            doc.open();
            doc.write(pageHtml);
            doc.close();
            container.innerText = 'Opened list in a new tab.';
            container.classList.add('result-success');
        } catch(e){
            container.innerHTML = tableHtml;
            container.classList.add('result-success');
        }
    } catch(err){
        container.innerText = 'Network error: ' + err.message;
        container.classList.add('result-error');
    }
}


function escapeHtml(unsafe){
    if(unsafe == null) return '';
    return String(unsafe)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
